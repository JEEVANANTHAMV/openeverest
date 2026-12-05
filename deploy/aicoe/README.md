# AiCOE deployment (OpenEverest + Coolify-style UI)

One command rebuilds and redeploys everything (UI, server, controller, images, chart, providers):

```
MOM_PASS=<registry VM ssh password> KUBE_PASS=<cluster host ssh password> ./deploy/aicoe/redeploy.sh
```
Flags: `--skip-ui`, `--skip-go` reuse the previous build output. Needs Git Bash, node, python+paramiko and Go 1.27.1
(`GO_ROOT`, default `/c/Users/aicoe/gotool/go`). Passwords come from the environment and are never stored.

What it does: builds the UI into `public/dist`, builds `everest-api` and `everest-controller`, tars `package/`, uploads it to the
registry VM (172.16.34.71), which builds both images, pushes them to its registry and runs `package/install.sh`. That ships the chart to the
cluster host (10.41.53.21) and runs `package/remote-install.sh`: `helm upgrade --install` of the OpenEverest chart (hostPort 8030) plus the
four Percona providers (PostgreSQL, MySQL, MongoDB, XtraDB) from `oci://ghcr.io/openeverest/charts`, pulled through the corporate proxy.


- `openeverest/` – OpenEverest (Go API + React UI). The UI theme was restyled; the API is unchanged.
- `coolify/` – Coolify source, used only as the design reference (palette, type, radii).
- `package/` – deployable bundle: `Dockerfile`, `bin/everest-api`, `crds/`, `k8s/`, `install.sh`.
- `tools/goproxy_gh.py` – local GOPROXY that serves modules from GitHub (the corporate proxy blocks proxy.golang.org).

## Where the look lives
`openeverest/ui/packages/design/src/themes/` (`base/BaseTheme.tsx` palette, type, component shapes;
`everest/EverestTheme.tsx` brand colours and the sidebar/app-bar shell). Dark is the default mode; a mode saved in
localStorage still wins. Font: Inter (`@fontsource/inter`).

## Rebuild
1. UI (Git Bash, so `rm` exists for the package scripts):
   `cd openeverest/ui && npm_config_script_shell='C:\Program Files\Git\bin\bash.exe' EVEREST_OUT_DIR=<abs>/openeverest/public/dist npx pnpm@9.4.0 build`
2. Server (embeds `public/dist`):
   `GOSUM_FILE=openeverest/go.sum python -I tools/goproxy_gh.py 8099 &`
   `GOPROXY=http://127.0.0.1:8099 GOSUMDB=off GOFLAGS=-mod=mod NO_PROXY=127.0.0.1 CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags "-s -w" -o package/bin/everest-api ./cmd`
   (every module zip is checked against `go.sum`; go.mod/go.sum stay unchanged)
3. Ship: tar `package/`, copy to the registry VM, run `install.sh` there (it needs `KUBE_SSH_PASS` for the cluster host).

## Deployed
Namespace `openeverest-system`, Deployment `everest-server`, image `172.16.34.71:5000/openeverest/everest-server:coolify-ui-1`,
hostPort **8030** (`http://10.41.53.21:8030`). Admin user is `admin`; the initial password is printed once by `install.sh`
and kept in Secret `everest-accounts`.

## Not included
The controller (`./cmd/controller`) cannot be built from public sources: `go.sum` pins `github.com/google/cel-go v0.31.0`,
which has no tag on GitHub. Database operators are not installed either (the cluster has no internet), so creating
database instances will not provision anything yet.
