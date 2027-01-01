# Runs a command in a pseudo terminal, for tests/cli.mjs: the input is JSON on stdin,
# {"cmd": [...], "steps": [[text to wait for, what to type], ...]}; the output is JSON {"out", "missing", "lines", "code"}.
import json, os, pty, select, sys, termios, time
job = json.load(sys.stdin)
pid, fd = pty.fork()
if pid == 0:
    os.environ["TERM"] = "xterm"
    os.execvp(job["cmd"][0], job["cmd"])
out, pos, missing = b"", 0, None
lines = [] # for each step, if the terminal was reading whole lines when the text showed up
def read(until, limit):
    global out, pos
    end = time.time() + limit
    while time.time() < end:
        if until is not None and until in out[pos:]:
            pos = out.index(until, pos) + len(until)
            return True
        if select.select([fd], [], [], 0.05)[0]:
            try: data = os.read(fd, 65536)
            except OSError: return until is None
            if not data: return until is None
            out += data
    return False
for wait, text in job["steps"]:
    if not read(wait.encode(), 20): missing = wait; break
    try: lines.append(bool(termios.tcgetattr(fd)[3] & termios.ICANON))
    except Exception: lines.append(None)
    time.sleep(0.03)
    os.write(fd, text.encode())
modes = None
if missing is not None: # how the terminal was when it stopped answering
    try:
        a = termios.tcgetattr(fd)
        modes = {"lines": bool(a[3] & termios.ICANON), "echo": bool(a[3] & termios.ECHO), "signals": bool(a[3] & termios.ISIG)}
    except Exception as e: modes = str(e)
code = None
if missing is None and read(None, 10): code = os.waitstatus_to_exitcode(os.waitpid(pid, 0)[1])
else:
    os.kill(pid, 9); os.waitpid(pid, 0)
json.dump({"out": out.decode("utf8", "replace"), "missing": missing, "lines": lines, "modes": modes, "code": code}, sys.stdout)
