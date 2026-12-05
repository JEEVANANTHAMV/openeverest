#!/usr/bin/env bash
# Runs ON the registry VM (172.16.34.71) from the unpacked package directory.
#   1. builds the server and controller images and pushes them to the local registry
#   2. ships the chart to the cluster host (10.41.53.21) and installs OpenEverest + providers there
# Needs: docker, ssh, scp. The cluster-host password is read from KUBE_SSH_PASS (never stored on disk).
set -euo pipefail

# The cluster pulls from the registry's public address. This VM's docker daemon sends that
# address through the corporate web gateway, so the push goes through loopback (same registry).
REGISTRY="${REGISTRY:-172.16.34.71:5000}"
LOCAL_REGISTRY="${LOCAL_REGISTRY:-127.0.0.1:5000}"
TAG="${TAG:-coolify-ui-1}"
KUBE_HOST="${KUBE_HOST:-10.41.53.21}"
KUBE_USER="${KUBE_USER:-ubuntu}"
HERE="$(cd "$(dirname "$0")" && pwd)"

for spec in "everest-server:Dockerfile" "everest-controller:Dockerfile.controller"; do
  name="${spec%%:*}"; file="${spec##*:}"
  echo ">> building ${LOCAL_REGISTRY}/openeverest/${name}:${TAG}"
  docker build --build-arg "CERTS_IMAGE=${LOCAL_REGISTRY}/alpine:3.19" \
    -t "${LOCAL_REGISTRY}/openeverest/${name}:${TAG}" -f "${HERE}/${file}" "${HERE}"
  echo ">> pushing (cluster pulls it as ${REGISTRY}/openeverest/${name}:${TAG})"
  docker push "${LOCAL_REGISTRY}/openeverest/${name}:${TAG}"
done

# Non-interactive ssh with a password, without leaving it on disk or in the process list.
askpass="$(mktemp)"
trap 'rm -f "${askpass}"' EXIT
cat > "${askpass}" <<'ASKPASS'
#!/bin/sh
printf '%s\n' "$KUBE_SSH_PASS"
ASKPASS
chmod 700 "${askpass}"
export SSH_ASKPASS="${askpass}" SSH_ASKPASS_REQUIRE=force DISPLAY=none
SSH_OPTS=(-o StrictHostKeyChecking=accept-new -o LogLevel=ERROR -o PubkeyAuthentication=no)

REMOTE_DIR="/tmp/openeverest-package"
echo ">> shipping the chart to ${KUBE_USER}@${KUBE_HOST}"
ssh "${SSH_OPTS[@]}" "${KUBE_USER}@${KUBE_HOST}" "rm -rf ${REMOTE_DIR} && mkdir -p ${REMOTE_DIR}"
scp "${SSH_OPTS[@]}" -r "${HERE}/chart" "${HERE}/helm" "${HERE}/remote-install.sh" "${KUBE_USER}@${KUBE_HOST}:${REMOTE_DIR}/"

echo ">> installing on the cluster"
ssh "${SSH_OPTS[@]}" "${KUBE_USER}@${KUBE_HOST}" "bash ${REMOTE_DIR}/remote-install.sh ${REMOTE_DIR}; rc=\$?; rm -rf ${REMOTE_DIR}; exit \$rc"
echo ">> done: http://${KUBE_HOST}:8030"
