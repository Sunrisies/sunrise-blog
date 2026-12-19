"""Run via SSH on the blog host. Only targets a private network namespace.

Uses the installed Caddy image and a read-only snapshot path. The test server
has no external interface and exits after 75s even if the controller stops.
"""
import concurrent.futures
import gzip
import http.client
import json
import math
import os
from pathlib import Path
import secrets
import socket
import ssl
import statistics
import subprocess
import tempfile
import threading
import time

SITE = Path("/home/docker/caddy/www/sunrise-blog").resolve()
HOST = "blog.sunrise1024.top"
NAME = "blog-bench-" + secrets.token_hex(5)
MIB = 1024**2


def run(*args, **options):
    return subprocess.check_output(args, text=True, timeout=12, **options).strip()


def snapshot():
    ticks = list(map(int, Path("/proc/stat").read_text().splitlines()[0].split()[1:9]))
    mem = next(line for line in Path("/proc/meminfo").read_text().splitlines() if line.startswith("MemAvailable:"))
    return sum(ticks), ticks[3] + ticks[4], int(mem.split()[1]) // 1024


def sample():
    start = snapshot()
    time.sleep(.6)
    end = snapshot()
    return round(100*(1-(end[1]-start[1])/max(1,end[0]-start[0])), 1), end[2]


def client(cert):
    # This function runs only inside the temporary container's loopback network.
    if {name for _, name in socket.if_nameindex()} != {"lo"}:
        raise RuntimeError("Expected loopback only")
    context = ssl.create_default_context(cafile=cert)
    article = "/posts/" + next(p.name for p in sorted((SITE/"posts").iterdir())
                                 if len(p.name) == 36 and (p/"index.html").is_file()) + "/"
    paths = ["/", "/posts/", "/tags/", article]
    expected = {p: (SITE / p.lstrip("/") / "index.html" if p.endswith("/") else SITE / p.lstrip("/")).read_bytes()
                for p in paths}
    for level in [1, 4, 8, 16, 32]:
        busy, available = sample()
        if available < 400 or busy > 55:
            print(json.dumps(dict(stop="busy before stage", busy=busy, available=available)), flush=True)
            break
        barrier = threading.Barrier(level+1, timeout=5)
        stop = threading.Event()
        errors = []
        latencies = []
        sizes = []
        handshakes = []

        def worker(i):
            conn = http.client.HTTPSConnection("127.0.0.1", 8443, context=context, timeout=2)
            try:
                t = time.perf_counter()
                conn.connect()
                handshakes.append((time.perf_counter()-t)*1000)
                barrier.wait()
                valid = set()
                while not stop.is_set() and time.monotonic() < deadline:
                    path = paths[i % len(paths)]
                    i += 1
                    t = time.perf_counter()
                    conn.request("GET", path, headers={"Host": HOST, "Accept-Encoding": "gzip"})
                    res = conn.getresponse()
                    body = res.read()
                    ms = (time.perf_counter()-t)*1000
                    if res.status != 200 or not body:
                        raise ValueError(f"{path} status={res.status}")
                    if path not in valid:
                        plain = gzip.decompress(body) if res.getheader("Content-Encoding") == "gzip" else body
                        if plain != expected[path]:
                            raise ValueError("response mismatch: " + path)
                        valid.add(path)
                    sizes.append(len(body))
                    latencies.append(ms)
            except Exception as exc:
                stop.set()
                errors.append(str(exc))
                barrier.abort()
            finally:
                conn.close()

        with concurrent.futures.ThreadPoolExecutor(max_workers=level) as pool:
            jobs = [pool.submit(worker, i) for i in range(level)]
            before = snapshot()
            started = time.monotonic()
            deadline = started+3
            try:
                barrier.wait()
            except threading.BrokenBarrierError:
                stop.set()
            reason = None
            while not stop.is_set() and time.monotonic() < deadline:
                stop.wait(min(.25, max(0,deadline-time.monotonic())))
                if snapshot()[2] < 400:
                    reason = "low available memory"
                    stop.set()
            for job in jobs:
                job.result()
        elapsed = time.monotonic()-started
        after = snapshot()
        host_busy = round(100*(1-(after[1]-before[1])/max(1,after[0]-before[0])), 1)
        latencies.sort()
        def pct(n):
            return round(latencies[math.ceil(n*len(latencies))-1], 2) if latencies else None
        row = dict(connections=level, seconds=round(elapsed,2), ok=len(latencies), errors=errors,
                   rps=round(len(latencies)/elapsed,1), p50_ms=pct(.5), p95_ms=pct(.95), p99_ms=pct(.99),
                   host_busy_pct=host_busy, available_mib=after[2], response_mib=round(sum(sizes)/MIB,2),
                   handshake_median_ms=round(statistics.median(handshakes),2) if handshakes else None)
        if errors or not latencies or host_busy >= 85 or pct(.95) > 250 or reason:
            row["stop"] = reason or "error or pressure threshold"
        print(json.dumps(row),flush=True)
        if "stop" in row:
            break
        time.sleep(1)


def main():
    busy, available = sample()
    if busy > 55 or available < 500:
        raise SystemExit("Host busy, skipping")
    image = run("docker","inspect","-f","{{.Image}}","caddy")
    with tempfile.TemporaryDirectory(prefix="blog-bench-") as tmp:
        cert = tmp+"/cert.pem"
        run("openssl","req","-x509","-newkey","ec","-pkeyopt","ec_paramgen_curve:prime256v1",
            "-nodes","-days","1","-subj","/CN="+HOST,"-addext","subjectAltName=IP:127.0.0.1,DNS:"+HOST,
            "-keyout",tmp+"/key.pem","-out",cert,stderr=subprocess.DEVNULL)
        Path(tmp+"/Caddyfile").write_text("""{
    admin off
    auto_https off
    persist_config off
}
https://:8443 {
    bind 127.0.0.1
    tls /bench/cert.pem /bench/key.pem
    root * /site
    encode zstd gzip
    try_files {path} {path}/ {path}/index.html
    file_server
}
""")
        cid = run("docker","run","--rm","-d","--name",NAME,"--network","none","--pull=never",
                  "--memory=160m","--memory-swap=160m","--cpus=.75","--pids-limit=64",
                  "--read-only","--cap-drop=ALL","--cap-add=NET_BIND_SERVICE","--security-opt=no-new-privileges",
                  "--tmpfs","/data:size=4m","--tmpfs","/config:size=4m",
                  "-v",str(SITE)+":/site:ro","-v",tmp+":/bench:ro",
                  "--entrypoint","/usr/bin/timeout",image,"75","caddy","run","--config","/bench/Caddyfile")
        try:
            time.sleep(.8)
            pid = run("docker","inspect","-f","{{.State.Pid}}",cid)
            if not pid.isdigit() or int(pid) < 2:
                raise RuntimeError("Test instance unavailable")
            source = (SOURCE if "SOURCE" in globals() else Path(__file__).read_text()).rsplit('if __name__ ==',1)[0]
            result = subprocess.run(["nsenter","-t",pid,"-n","nice","-n","15","python3","-B","-"],
                input=source+"\nclient("+repr(cert)+")\n",text=True,timeout=50)
            result.check_returncode()
        finally:
            subprocess.run(["docker","rm","-f",cid], stdout=subprocess.DEVNULL,timeout=10)


if __name__ == "__main__":
    main()
