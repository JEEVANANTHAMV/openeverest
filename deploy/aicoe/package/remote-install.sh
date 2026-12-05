#!/usr/bin/env bash
# Runs on the cluster host. Args: <dir with chart/ helm/> 
set -euo pipefail
DIR="$1"; NS=openeverest-system
PROXY=http://172.16.205.246:9090           # corporate proxy: reaches ghcr.io, docker.io, github.io
KUBE_NOPROXY="localhost,127.0.0.1,10.0.0.0/8,172.16.0.0/12,.consul,.local,.svc,.cluster.local"   # the kubeconfig API server is k8master.service.consul
cd "${DIR}"
chmod +x helm/postrender.py   # file modes do not survive every archive tool

# 1. A first manual install (plain manifests) is replaced by the chart. Keep the admin password.
ADMIN_PASS=""
managed="$(kubectl -n "${NS}" get deploy everest-server -o jsonpath='{.metadata.labels.app\.kubernetes\.io/managed-by}' 2>/dev/null || true)"
if kubectl -n "${NS}" get secret everest-accounts >/dev/null 2>&1; then
  ADMIN_PASS="$(kubectl -n "${NS}" get secret everest-accounts -o jsonpath='{.data.users\.yaml}' | base64 -d | sed -n 's/.*passwordHash: *"\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' | head -1)"
fi
if kubectl -n "${NS}" get deploy everest-server >/dev/null 2>&1 && [ "${managed}" != "Helm" ]; then
  echo ">> removing the earlier manifest-based install"
  kubectl delete namespace "${NS}" --wait=true
  kubectl delete clusterrole,clusterrolebinding openeverest-server --ignore-not-found
  kubectl get crd -o name | grep -E 'openeverest\.io$' | xargs -r kubectl delete --wait=true
fi
if [ -z "${ADMIN_PASS}" ]; then ADMIN_PASS="$(openssl rand -hex 16)"; NEW_PASS=1; fi

# 2. OpenEverest itself (server + controller + CRDs + RBAC + webhooks)
kubectl get ns "${NS}" >/dev/null 2>&1 || kubectl create namespace "${NS}"
kubectl get ns aicoe-databases >/dev/null 2>&1 || kubectl create namespace aicoe-databases   # the only namespace the UI offers for databases
helm upgrade --install openeverest ./chart -n "${NS}" -f helm/values.yaml \
  --set-string server.initialAdminPassword="${ADMIN_PASS}" \
  --post-renderer "$(pwd)/helm/postrender.py" --wait --timeout 5m
[ -z "${NEW_PASS:-}" ] || echo "INITIAL ADMIN PASSWORD: ${ADMIN_PASS}"

# 3. Providers (each brings its upstream operator). Images are pulled by the nodes via the proxy.
export HTTPS_PROXY="${PROXY}" HTTP_PROXY="${PROXY}" NO_PROXY="${KUBE_NOPROXY}"
helm repo add percona https://percona.github.io/percona-helm-charts/ >/dev/null 2>&1 || true
helm repo update >/dev/null
# Each operator watches only its own namespace (it must read its own pod) and the database namespace:
# a cluster-wide cache on a big shared cluster does not finish syncing before the liveness probe restarts it.
for spec in provider-percona-postgresql:0.7.2:pg-operator provider-percona-server-mysql:0.3.2:ps-operator             provider-percona-server-mongodb:0.6.1:psmdb-operator provider-percona-xtradb-cluster:0.5.1:pxc-operator; do
  IFS=: read -r name ver op <<< "${spec}"
  echo ">> provider ${name} ${ver}"
  helm upgrade --install "${name}" "oci://ghcr.io/openeverest/charts/${name}" --version "${ver}"     -n "${NS}" --set "${op}.watchAllNamespaces=false" --set "${op}.watchNamespace=${NS}\,aicoe-databases"     --wait --timeout 8m
done

# The charts cap operators at 200m CPU. On a busy node that throttles them while they sync their caches, the
# liveness probe kills them first and they CrashLoop (nothing is then reconciled: no config, no backups).
# helm resets this on every upgrade, so it is applied after the loop.
for d in $(kubectl -n "${NS}" get deploy -o name | grep -- '-operator$'); do
  kubectl -n "${NS}" set resources "${d}" --limits=cpu=2,memory=1Gi >/dev/null
  kubectl -n "${NS}" patch "${d}" --type=json -p '[
    {"op":"add","path":"/spec/template/spec/containers/0/livenessProbe/timeoutSeconds","value":5},
    {"op":"add","path":"/spec/template/spec/containers/0/livenessProbe/failureThreshold","value":12},
    {"op":"add","path":"/spec/template/spec/containers/0/livenessProbe/initialDelaySeconds","value":60}]' >/dev/null 2>&1 || true
  echo ">> operator ${d##*/}: cpu limit 2, tolerant liveness"
done
unset HTTPS_PROXY HTTP_PROXY NO_PROXY

kubectl -n "${NS}" get pods -o wide
kubectl get providers.core.openeverest.io 2>&1 || true
