"""Tiny password-SSH helper (paramiko). Passwords come from the environment, never argv.
  ssh_run.py HOST USER --put LOCAL REMOTE
  ssh_run.py HOST USER COMMAND...        (RS_PW = ssh password, RS_STDIN = optional text sent to stdin)
"""
import os, sys, threading, paramiko

host, user = sys.argv[1], sys.argv[2]
c = paramiko.SSHClient()
c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect(host, username=user, password=os.environ["RS_PW"], timeout=20, allow_agent=False, look_for_keys=False)
if sys.argv[3] == "--put":
    c.open_sftp().put(sys.argv[4], sys.argv[5])
    print("uploaded", sys.argv[5])
    sys.exit(0)
i, o, e = c.exec_command(" ".join(sys.argv[3:]), timeout=3600)
if os.environ.get("RS_STDIN"):
    i.write(os.environ["RS_STDIN"] + "\n"); i.flush(); i.channel.shutdown_write()

def pump(src, dst):
    for line in iter(src.readline, ""):
        dst.write(line); dst.flush()

t = threading.Thread(target=pump, args=(e, sys.stderr)); t.start()
pump(o, sys.stdout); t.join()
sys.exit(o.channel.recv_exit_status())
