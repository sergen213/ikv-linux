#!/bin/bash
# bench.sh BUILD TAG [backends] [spots] — wave 29 Topkapı portal-stone benchmark (user resolution, view 7) on the private
# kwin_wayland --virtual socket ikv-topkapi, via analysis/porting-wave28/Horizon/bench.py (flock -x per run).
B=$1; T=$2; BK=${3:-vk-user,vk-enhanced,gl-enhanced,vk,gl}; SPOTS=${4:-stones,far}
export WAYLAND_DISPLAY=ikv-topkapi IKV_DEV_SECRETS=$HOME/.local/share/ikv-dev/secrets-w26b
O=$(cd "$(dirname "$0")" && pwd)/metrics
declare -A AT=([stones]="-8,262" [far]="0,-150" [ring]="0,285")
for s in ${SPOTS//,/ }; do
  python3 /mnt/2nd4TB/IKV/analysis/porting-wave28/Horizon/bench.py --build $B --out $O --label $T-$s --zone topkapi --at ${AT[$s]} \
    --camera 0.6,0.35,46 --view 7 --res 2743x1543 --ticks 500 --backends $BK 2>&1 | grep -E "^$T-"
done
