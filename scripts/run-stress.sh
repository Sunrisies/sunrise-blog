#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .backup/benchmarks
ssh -oBatchMode=yes -oStrictHostKeyChecking=yes -oConnectTimeout=5 root@175.27.135.250 \
  "python3 -B -c 'import sys; SOURCE=sys.stdin.read(); exec(compile(SOURCE, \"stress.py\", \"exec\"))'" \
  <scripts/stress.py | tee ".backup/benchmarks/stress-$(date +%Y%m%d-%H%M%S).jsonl"
