#!/usr/bin/env bash
# Complete flow, run from Git Bash on the Windows build machine:
#   UI build -> Go build (server + controller) -> package -> upload to the registry VM -> install on the cluster
#
#   MOM_PASS=...  KUBE_PASS=...  ./deploy/aicoe/redeploy.sh [--skip-ui] [--skip-go]
#
# Prereqs on this machine: node 22+/24, python 3 with paramiko, Go 1.27.1 unpacked at $GO_ROOT.
# The corporate proxy blocks proxy.golang.org, so Go modules come from tools/goproxy_gh.py (GitHub-backed).
set -euo pipefail
export MSYS_NO_PATHCONV=1   # Git Bash must not rewrite remote paths like /home/...

HERE="$(cd "$(dirname "$0")" && pwd)"      # deploy/aicoe
REPO="$(cd "$HERE/../.." && pwd)"               # repository root (ui/, go.mod, ...)
GO_ROOT="${GO_ROOT:-/c/Users/aicoe/gotool/go}"
WORK="${WORK:-${TMPDIR:-/tmp}/oe-build}"
REG_VM="${REG_VM:-172.16.34.71}";  REG_USER="${REG_USER:-mom}"
TAG="${TAG:-coolify-ui-1}"
: "${MOM_PASS:?set MOM_PASS (ssh password of ${REG_USER}@${REG_VM})}"
: "${KUBE_PASS:?set KUBE_PASS (ssh password of the cluster host)}"
SKIP_UI=0; SKIP_GO=0
for a in "$@"; do case "$a" in --skip-ui) SKIP_UI=1;; --skip-go) SKIP_GO=1;; *) echo "unknown flag $a"; exit 2;; esac; done
mkdir -p "$WORK"
winpath() { cygpath -w "$1" 2>/dev/null || echo "$1"; }

if [ "$SKIP_UI" = 0 ]; then
  echo "== 1/5 UI build"
  ( cd "$REPO/ui"
    export npm_config_script_shell='C:\Program Files\Git\bin\bash.exe'   # package scripts use rm
    export EVEREST_OUT_DIR="$(winpath "$REPO/public/dist")"
    npx -y pnpm@9.4.0 install --frozen-lockfile --config.engine-strict=false
    npx -y pnpm@9.4.0 build )
fi

if [ "$SKIP_GO" = 0 ]; then
  echo "== 2/5 Go build (server + controller)"
  export GOROOT="$GO_ROOT" PATH="$GO_ROOT/bin:$PATH" GOPATH="$WORK/gopath" GOTOOLCHAIN=local
  export GOPROXY=http://127.0.0.1:8099 GOSUMDB=off NO_PROXY=127.0.0.1,localhost CGO_ENABLED=0 GOOS=linux GOARCH=amd64
  export GOSUM_FILE="$(winpath "$REPO/go.sum")"
  python -I "$(winpath "$HERE/tools/goproxy_gh.py")" 8099 & PROXY_PID=$!
  trap 'kill $PROXY_PID 2>/dev/null || true' EXIT
  sleep 2
  mkdir -p "$HERE/package/bin"
  ( cd "$REPO"
    GOFLAGS=-mod=mod go build -trimpath -ldflags "-s -w" -o "$HERE/package/bin/everest-api" ./cmd
    # go.sum pins cel-go v0.31.0, which has no public tag; the controller is built against v0.30.0
    # through a throw-away modfile so the repo's go.mod/go.sum stay untouched.
    cp go.mod "$WORK/ctl.mod"; cp go.sum "$WORK/ctl.sum"
    sed -i 's#github.com/google/cel-go v0.31.0#github.com/google/cel-go v0.30.0#' "$WORK/ctl.mod"
    GOFLAGS="-mod=mod -modfile=$(winpath "$WORK/ctl.mod")" go build -trimpath -ldflags "-s -w" \
      -o "$HERE/package/bin/everest-controller" ./cmd/controller )
  kill $PROXY_PID 2>/dev/null || true; trap - EXIT
fi
[ -s "$HERE/package/bin/everest-api" ] && [ -s "$HERE/package/bin/everest-controller" ] || { echo "binaries missing in package/bin"; exit 1; }

echo "== 3/5 package"
TGZ="$WORK/openeverest-package.tgz"
rm -f "$TGZ"
( cd "$HERE" && tar -czf "$(winpath "$TGZ")" package ) 2>/dev/null || ( cd "$HERE" && tar -czf "$TGZ" package )

echo "== 4/5 upload to ${REG_USER}@${REG_VM}"
export RS_PW="$MOM_PASS"
python -I "$(winpath "$HERE/tools/ssh_run.py")" "$REG_VM" "$REG_USER" --put "$(winpath "$TGZ")" "openeverest-package.tgz"

echo "== 5/5 build images on the registry VM and install on the cluster"
RS_STDIN="$KUBE_PASS" python -I "$(winpath "$HERE/tools/ssh_run.py")" "$REG_VM" "$REG_USER" \
  "rm -rf ~/openeverest-pkg && mkdir ~/openeverest-pkg && tar xzf ~/openeverest-package.tgz -C ~/openeverest-pkg 2>/dev/null; \
   read -r KUBE_SSH_PASS; export KUBE_SSH_PASS TAG=${TAG}; cd ~/openeverest-pkg/package && bash install.sh 2>&1"
echo "== finished: http://10.41.53.21:8030"
