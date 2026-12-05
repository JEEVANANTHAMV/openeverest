#!/usr/bin/env python3
"""helm post-renderer: publish the API server on hostPort 8030 and roll it with Recreate
(a hostPort cannot be held by the old and the new pod at the same time)."""
import re, sys
docs = sys.stdin.read().split("\n---\n")
out = []
for d in docs:
    if re.search(r"^kind: Deployment$", d, re.M) and re.search(r"^  name: everest-server$", d, re.M):
        d = d.replace("type: RollingUpdate", "type: Recreate")
        d = re.sub(r"^(\s*)- containerPort: 8030$", r"\1- containerPort: 8030\n\1  hostPort: 8030", d, flags=re.M)
    out.append(d)
sys.stdout.write("\n---\n".join(out))
