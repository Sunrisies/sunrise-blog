"""Low-rate public HTTP timing and Linux resource sampling and optional bounded probes."""
import argparse
import datetime
import json
import math
from pathlib import Path
import statistics
import subprocess
import time

IP = "175.27.135.250"
BLOG = "blog.sunrise1024.top"
REFERENCE = "sunrise1024.top"
# Sent over stdin only with --ssh. Default sampling is read-only. --probe adds a temporary file.
LINUX = r'''
import json, os, shutil, time

def cpu():
    with open("/proc/stat") as f:
        return list(map(int, f.readline().split()[1:9]))

def swap():
    with open("/proc/vmstat") as f:
        return {k: int(v) for k,v in map(str.split,f) if k in ("pswpin","pswpout")}

start_swap = swap()
before = cpu()
time.sleep(5)
ticks = [end - start for end, start in zip(cpu(), before)]
total = sum(ticks) or 1
with open("/proc/meminfo") as f:
    mem = {line.split(":")[0]: int(line.split()[1]) for line in f}
path = "/home/docker/caddy/www/sunrise-blog"
if not os.path.isdir(path):
    path = "/"
disk = shutil.disk_usage(path)
result = dict(
    swap_pages={k: v-start_swap[k] for k,v in swap().items()},
    logical_cpus=os.cpu_count(), load_1_5_15=os.getloadavg(),
    cpu_busy_pct=round(100*(total-ticks[3]-ticks[4])/total, 1),
    iowait_pct=round(100*ticks[4]/total, 1), steal_pct=round(100*ticks[7]/total, 1),
    ram_mib=mem["MemTotal"]//1024, available_mib=mem["MemAvailable"]//1024,
    swap_used_mib=(mem["SwapTotal"]-mem["SwapFree"])//1024,
    disk_path=path, disk_free_gib=round(disk.free/2**30, 1),
    disk_used_pct=round(100*disk.used/disk.total, 1), sample_seconds=5)
if PROBE:
    import tempfile, subprocess, zlib
    os.nice(15)
    if os.getloadavg()[0] >= os.cpu_count() or result["available_mib"] < 256 or result["iowait_pct"] > 10:
        result["probe_skipped"] = "busy host"
    else:
        page = os.path.join(path, "index.html")
        if path != "/" and os.path.isfile(page):
            with open(page,"rb") as f:
                data = f.read(1024*1024)
            if data:
                start = time.monotonic()
                count = 0
                while time.monotonic()-start < 0.6:
                    compressed = zlib.compress(data, 6)
                    count += 1
                result["compression"] = dict(html_bytes=len(data), compressed_bytes=len(compressed),
                    mean_ms=round(1000*(time.monotonic()-start)/count,3), iterations=count)
        if shutil.disk_usage("/var/tmp").free > 1024**3:
            with tempfile.NamedTemporaryFile(dir="/var/tmp",prefix="blog-bench-") as tmp:
                for mode, opts in [
                    ("write", ["if=/dev/zero","of="+tmp.name,"oflag=direct","conv=fdatasync"]),
                    ("read", ["if="+tmp.name,"of=/dev/null","iflag=direct"])]:
                    start = time.monotonic()
                    try:
                        subprocess.run(["ionice","-c3","dd","bs=1M","count=32","status=none",*opts],
                                       capture_output=True,check=True,timeout=5)
                        if os.stat(tmp.name).st_size != 32*1024**2:
                            raise ValueError("incomplete sample")
                        result[mode+"_mib_s"] = round(32/(time.monotonic()-start),1)
                    except (OSError,ValueError,subprocess.SubprocessError) as exc:
                        result["disk_error"] = type(exc).__name__
                        break
print(json.dumps(result))
'''


def request(host, secure):
    scheme, port = ("https", 443) if secure else ("http", 80)
    fmt = "%{http_code} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total} %{size_download}"
    result = subprocess.run([
        "curl", "-q", "-sS", "--noproxy", "*", "--max-time", "6", "--connect-timeout", "3",
        "--resolve", f"{host}:{port}:{IP}", "--compressed", "--max-filesize", "2097152",
        "-o", "/dev/null", "-w", fmt, f"{scheme}://{host}/",
    ], capture_output=True, text=True, timeout=9)
    code, tcp, tls, first, end, size = map(float, result.stdout.split())
    sample = dict(status=int(code), seconds=end, bytes=int(size))
    if result.returncode or code != (200 if secure else 308):
        sample["error"] = result.stderr.strip() or f"HTTP {int(code)}"
    else:
        sample.update(tcp_ms=tcp*1000, tls_ms=(tls-tcp)*1000 if secure else None,
                      ttfb_ms=first*1000, total_ms=end*1000)
    return sample


def summary(rows):
    ok = [r for r in rows if "error" not in r]
    out = dict(success=len(ok), attempts=len(rows))
    for key in ("tcp_ms", "tls_ms", "ttfb_ms", "total_ms", "bytes"):
        values = sorted(r[key] for r in ok if r[key] is not None)
        if values:
            out[key] = dict(median=round(statistics.median(values), 1),
                            p95=round(values[math.ceil(.95*len(values))-1], 1))
    if len(ok) < len(rows):
        out["first_error"] = next(r["error"] for r in rows if "error" in r)
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ssh", help="SSH alias or user@host for this Linux server")
    parser.add_argument("--identity", help="Local SSH private key path")
    parser.add_argument("--samples", type=int, default=20, choices=range(1, 31))
    parser.add_argument("--probe", action="store_true", help="With --ssh: 0.6s HTML compression + 32 MiB temporary direct I/O in /var/tmp")
    args = parser.parse_args()
    if args.probe and not args.ssh:
        parser.error("--probe requires --ssh")
    report = dict(utc=datetime.datetime.now(datetime.timezone.utc).isoformat(), ip=IP)
    if args.ssh:
        cmd = ["ssh", "-oBatchMode=yes", "-oStrictHostKeyChecking=yes", "-oConnectTimeout=5"]
        if args.identity:
            cmd += ["-i", str(Path(args.identity).expanduser()), "-oIdentitiesOnly=yes"]
        proc = subprocess.run(cmd + ["--", args.ssh, "python3 -B -"], input=f"PROBE={args.probe}\n"+LINUX,
                              text=True, capture_output=True, timeout=30)
        report["linux"] = json.loads(proc.stdout) if not proc.returncode else {"error": proc.stderr.strip()}
    targets = {"blog_https": (BLOG, True), "blog_http_redirect": (BLOG, False),
               "nuxt_https": (REFERENCE, True)}
    data = {name: [] for name in targets}
    for _ in range(args.samples):
        for name, params in targets.items():
            rows = data[name]
            if len(rows) >= 3 and all("error" in r for r in rows[-3:]):
                continue
            rows.append(request(*params))
            time.sleep(.5)
    report["summary"] = {name: summary(rows) for name, rows in data.items()}
    report["samples"] = data
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
