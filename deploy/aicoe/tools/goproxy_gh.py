"""Minimal GOPROXY that serves modules from GitHub codeload zips.

Needed because proxy.golang.org / golang.org / gopkg.in / go.uber.org are blocked by the
corporate proxy while github.com is allowed. Zips are repacked using the same rules as
golang.org/x/mod/zip so that the h1: hashes in go.sum still verify.
"""
import io, os, re, sys, threading, zipfile, urllib.request, urllib.error, urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "gh-cache")
os.makedirs(CACHE, exist_ok=True)
PSEUDO = re.compile(r"^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?[.-](\d{14})-([0-9a-f]{12})$")
MAJOR = re.compile(r"^v([2-9]|\d{2,})$")
lock = threading.Lock()
keylocks = {}


def klock(k):
    with lock:
        return keylocks.setdefault(k, threading.Lock())


def unescape(p):
    return re.sub(r"!([a-z])", lambda m: m.group(1).upper(), p)


def candidates(mod):
    """yield (owner/repo, [subdir candidates])"""
    parts = mod.split("/")
    host = parts[0]
    major = parts[-1] if MAJOR.match(parts[-1]) else None

    def subs(rest):
        base = list(rest)
        out = []
        if major and base and base[-1] == major:
            out.append("/".join(base[:-1]))
        out.append("/".join(base))
        return list(dict.fromkeys(out))

    if host == "github.com":
        return "/".join(parts[1:3]), subs(parts[3:])
    if host == "golang.org" and parts[1] == "x":
        return "golang/" + parts[2], subs(parts[3:])
    if host == "k8s.io":
        return "kubernetes/" + parts[1], subs(parts[2:])
    if host == "sigs.k8s.io":
        return "kubernetes-sigs/" + parts[1], subs(parts[2:])
    if host == "go.uber.org":
        return "uber-go/" + parts[1], subs(parts[2:])
    if host == "gopkg.in":
        last = parts[-1]
        name = re.sub(r"\.v\d+$", "", last)
        special = {"fsnotify": "fsnotify/fsnotify", "yaml": "go-yaml/yaml"}
        if len(parts) == 2 and name in special:
            return special[name], [""]
        if len(parts) == 2:
            return "go-%s/%s" % (name, name), [""]
        return "%s/%s" % (parts[1], name), [""]
    if host == "go.opentelemetry.io":
        if parts[1] == "otel":
            return "open-telemetry/opentelemetry-go", subs(parts[2:])
        if parts[1] == "contrib":
            return "open-telemetry/opentelemetry-go-contrib", subs(parts[2:])
        if parts[1] == "proto":
            return "open-telemetry/opentelemetry-proto-go", subs(parts[2:])
        if parts[1] == "auto":
            return "open-telemetry/opentelemetry-go-instrumentation", subs(parts[2:])
    if host == "google.golang.org":
        m = {"grpc": "grpc/grpc-go", "protobuf": "protocolbuffers/protobuf-go",
             "genproto": "googleapis/go-genproto", "api": "googleapis/google-api-go-client",
             "appengine": "golang/appengine"}
        return m[parts[1]], subs(parts[2:])
    if host == "cloud.google.com":
        return "googleapis/google-cloud-go", subs(parts[2:])
    if host == "go.etcd.io":
        if parts[1] == "etcd":
            return "etcd-io/etcd", subs(parts[2:])
        return "etcd-io/" + parts[1], subs(parts[2:])
    if host == "go.yaml.in":
        return "yaml/go-yaml", [""]
    table = {
        "helm.sh/helm/v3": "helm/helm", "oras.land/oras-go": "oras-project/oras-go",
        "gonum.org/v1/gonum": "gonum/gonum", "gomodules.xyz/jsonpatch/v2": "gomodules/jsonpatch",
        "gotest.tools/v3": "gotestyourself/gotest.tools", "go.opencensus.io": "census-instrumentation/opencensus-go",
        "filippo.io/edwards25519": "FiloSottile/edwards25519", "dario.cat/mergo": "darccio/mergo",
        "cel.dev/expr": "google/cel-spec", "go-simpler.org/musttag": "go-simpler/musttag", "honnef.co/go/tools": "dominikh/go-tools",
        "go.mongodb.org/mongo-driver": "mongodb/mongo-go-driver",
    }
    for k, v in table.items():
        if mod == k or mod.startswith(k + "/"):
            rest = mod[len(k):].strip("/")
            if not rest and major and k.endswith("/" + major):
                return v, ["", major]
            return v, subs(rest.split("/") if rest else [])
    if host == "rsc.io":
        return "rsc/" + parts[1], subs(parts[2:])
    if host == "mvdan.cc":
        return "mvdan/" + parts[1], subs(parts[2:])
    return None, []


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "gh-goproxy"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read()


def get_repo_zip(repo, ref):
    key = os.path.join(CACHE, "%s@%s.zip" % (repo.replace("/", "__"), ref.replace("/", "_")))
    with klock(key):
        return _get_repo_zip(repo, ref, key)


def _get_repo_zip(repo, ref, key):
    if os.path.exists(key):
        return open(key, "rb").read()
    last = None
    for url in ("https://codeload.github.com/%s/zip/refs/tags/%s" % (repo, ref),
                "https://codeload.github.com/%s/zip/%s" % (repo, ref)):
        try:
            data = fetch(url)
            open(key, "wb").write(data)
            return data
        except urllib.error.HTTPError as e:
            last = e
    raise last


def resolve(mod, ver):
    """returns (zipfile.ZipFile of repo, top prefix, subdir, go.mod text)"""
    repo, subdirs = candidates(mod)
    if not repo:
        raise KeyError("no mapping for " + mod)
    v = ver.replace("+incompatible", "")
    pm = PSEUDO.match(v)
    errs = []
    fallback = None
    for sub in subdirs:
        if pm:
            refs = [pm.group(2)]
        else:
            refs = []
            if sub:
                refs.append(sub + "/" + v)
            if not sub:
                refs.append(v)
            elif MAJOR.match(sub.split("/")[-1]):
                parent = "/".join(sub.split("/")[:-1])
                refs.append((parent + "/" + v) if parent else v)
        for ref in refs:
            try:
                data = get_repo_zip(repo, ref)
            except Exception as e:
                errs.append("%s %s: %s" % (repo, ref, e))
                continue
            z = zipfile.ZipFile(io.BytesIO(data))
            top = z.namelist()[0].split("/")[0] + "/"
            gm = top + (sub + "/" if sub else "") + "go.mod"
            try:
                text = z.read(gm).decode()
                m = re.search(r"^module\s+(\S+)", text, re.M)
                declared = m.group(1).strip('"') if m else None
            except KeyError:
                text, declared = None, None
            if declared == mod:
                return z, top, sub, text
            if declared is None and fallback is None:
                fallback = (z, top, sub, text)
            else:
                errs.append("%s declares %s, wanted %s (sub=%r)" % (repo, declared, mod, sub))
    if fallback:
        return fallback
    raise RuntimeError("; ".join(errs) or "unresolved")


def is_vendored(name):
    if name.startswith("vendor/"):
        return True
    if "/vendor/" in name:
        # x/mod/zip keeps a historical offset bug for nested vendor dirs (golang.org/issue/31562)
        return "/" in name[len("/vendor/"):]
    return False


GOSUM = {}
_gs = os.environ.get("GOSUM_FILE")
if _gs and os.path.exists(_gs):
    for _l in open(_gs):
        _p = _l.split()
        if len(_p) == 3 and not _p[1].endswith("/go.mod"):
            GOSUM[(_p[0], _p[1])] = _p[2]


def h1(files):
    import hashlib, base64
    s = "".join("%s  %s\n" % (hashlib.sha256(files[n]).hexdigest(), n) for n in sorted(files))
    return "h1:" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()


def build_zip(mod, ver):
    z, top, sub, _ = resolve(mod, ver)
    root = top + (sub + "/" if sub else "")
    names = [i for i in z.infolist() if i.filename.startswith(root) and not i.filename.endswith("/")]
    nested = set()
    for i in names:
        rel = i.filename[len(root):]
        if rel.endswith("/go.mod") and rel != "go.mod":
            nested.add(rel[: -len("go.mod")])
    base = {}
    for i in names:
        rel = i.filename[len(root):]
        if any(rel.startswith(n) for n in nested):
            continue
        if any(p in (".git", ".hg", ".bzr", ".svn") for p in rel.split("/")[:-1]):
            continue
        if ((i.external_attr >> 16) & 0o170000) == 0o120000:
            continue
        base[rel] = z.read(i)
    want = GOSUM.get((mod, ver))
    variants = []
    for keep_modtxt in (True, False):
        for lic in (True, False):
            f = {}
            for rel, data in base.items():
                if rel.startswith("vendor/") and not (keep_modtxt and rel == "vendor/modules.txt"):
                    continue
                if "/vendor/" in rel and is_vendored(rel):
                    continue
                f["%s@%s/%s" % (mod, ver, rel)] = data
            if lic and sub and ("LICENSE" not in base):
                try:
                    f["%s@%s/LICENSE" % (mod, ver)] = z.read(top + "LICENSE")
                except KeyError:
                    pass
            variants.append(f)
    chosen = variants[0]
    if want:
        for f in variants:
            if h1(f) == want:
                chosen = f
                break
        else:
            sys.stderr.write("NOMATCH %s@%s\n" % (mod, ver)); sys.stderr.flush()
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zo:
        for n, d in chosen.items():
            zo.writestr(n, d)
    return out.getvalue()


def get_mod(mod, ver):
    try:
        z, top, sub, text = resolve(mod, ver)
    except RuntimeError as e:
        raise
    return (text if text is not None else "module %s\n" % mod).encode()


class Srv(ThreadingHTTPServer):
    request_queue_size = 512
    daemon_threads = True


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send(self, code, body=b"", ctype="text/plain"):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urllib.parse.unquote(self.path.split("?")[0]).lstrip("/")
        try:
            if "/@v/" not in path:
                return self.send(404, b"not found")
            mod, rest = path.split("/@v/", 1)
            mod = unescape(mod)
            if rest == "list":
                return self.send(200, b"")
            ver, ext = rest.rsplit(".", 1)
            ver = unescape(ver)
            if rest.endswith(".info"):
                resolve(mod, ver)
                return self.send(200, ('{"Version":"%s","Time":"2024-01-01T00:00:00Z"}' % ver).encode(), "application/json")
            if ext == "mod":
                body = get_mod(mod, ver)
                return self.send(200, body)
            if ext == "zip":
                bk = os.path.join(CACHE, "built-" + (mod + "@" + ver).replace("/", "_").replace("!", "") + ".zip")
                with klock(bk):
                    if os.path.exists(bk):
                        body = open(bk, "rb").read()
                    else:
                        body = build_zip(mod, ver)
                        open(bk, "wb").write(body)
                return self.send(200, body, "application/zip")
            return self.send(404, b"unsupported")
        except Exception as e:
            sys.stderr.write("MISS %s : %s\n" % (path, e))
            sys.stderr.flush()
            return self.send(404, str(e).encode())


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8099
    Srv(("127.0.0.1", port), H).serve_forever()
