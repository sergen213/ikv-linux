# TopkapiPerf2: interim findings (unfinished; stopped at the request budget)

Setup: bench.sh (2743x1543, view 7, camera 0.6/0.35/46, kwin --virtual ikv-topkapi2 at 60 Hz, flock -x per run).
Medians of steady 30-frame GPU windows. sclk = median GPU shader clock while the client ran (hwmon freq1_input).

| run | settings | GPU total ms | scene | opaque | sclk MHz |
|---|---|---|---|---|---|
| b1fg-ring | user (RT physical, FSR3 bal, FG), vsync | 18.70 | 15.54 | 8.49 | 1937 |
| b1fg-far | same, Drezin | 12.68 | 7.85 | 6.70 | 1365 |
| b1nofg-ring | no FG, vsync | 14.98 | 12.98 | 6.15 | 2727 |
| b1nofg-far | no FG, vsync | 9.21 | 6.48 | 5.57 | 1499 |
| v0exp0-ring | no FG, IKV_VSYNC=0 (full load) | 14.99 | 13.00 | 6.40 | 2760 |
| v0exp1-ring | same, foliage traces no rays | 9.34 | 7.34 | 7.12 | 2714 |
| L1on/L1off-ring | hidden layers (alpha==1) on / off, full load | 15.12 / 15.03 | | | 2755 |

## Frame generation "3.3 ms"
Not FG work: the 60 Hz virtual output caps the FG render rate at 30 fps, the GPU then idles >50 % and DPM drops the
shader clock (1365-1937 MHz vs 2727). Every pass is slower at the lower clock. Measured FG work with the new
flowMs/interpolateMs/hudMs marks (b1fg-ring at 1937 MHz): optical flow 0.57, interpolation 0.31, HUD 0.05,
real-frame copy ~0.01 ms = 0.94 ms, i.e. ~0.65 ms at full clock: already at the typical FSR3 cost; nothing large left
to cut without changing output. Use IKV_VSYNC=0 (MAILBOX, new benchmark knob) for matched-clock comparisons.
Separate finding (not fixed): the FG log reports submitToRealDisplayMs 138-148 ms on the 60 Hz output (FIFO queue
of 4 images kept full + present copies queued behind the next frame on the single queue): input latency, not GPU ms.

## Topkapı stones
At full load the whole ring-vs-Drezin difference is the blended foliage: no foliage rays (exp1) 9.34 vs 14.99 ms,
Drezin 9.2. Opaque (tower floor) is not the problem at full clock (6.4 vs 5.6).
Exact hidden-layer culling (scene_layer.frag key prepass, discard of foliage fragments under a later alpha==1 fragment)
works (prepass 0.04 ms, verified by debug discards) but saves nothing: leaf texels with alpha exactly 1 are rare, so
almost no pixel has a fully covering fragment. Remaining runs at stop time: per-ray attribution (exp64 skip foliage
sun ray, exp32 skip foliage GI/reflection, exp2 opaque foliage sun ray, exp4 opaque secondary rays) and a
covering-alpha threshold sweep (IKV_RT_LAYER_ALPHA 0.98/0.9/0.75/0.5, inexact); results land in metrics/ and
attrib-v0.log / thr.log.

## Per-ray attribution (full load, no FG, ring; baseline 14.99 ms)
| knob | change | GPU total | saved |
|---|---|---|---|
| exp1 | foliage traces no rays | 9.34 | 5.65 |
| exp32 | foliage: no GI/reflection rays (sky irradiance) | 12.33 | 2.66 |
| exp64 | foliage: no sun ray | 13.30 | 1.69 |
| exp2 | foliage sun ray opaque (no alpha test) | 13.82 | 1.17 |
| exp4 | all secondary (GI/reflection) rays opaque | 12.89 | 2.10 (opaque 6.40 -> 3.93) |
Reading: foliage GI/reflection rays (~2.7 ms) and the foliage sun ray's alpha-tested traversal (~1.2 of 1.7 ms) dominate;
opaque surfaces' GI/reflection rays through alpha-tested leaves cost ~2.5 ms (exp4). Each of these changes the image
(not parity-checked); candidates for a look-preserving fix: sparse/half-rate foliage GI+reflection with the guided
resolve filling (as sparse far GI does), and a cheaper alpha test for secondary rays crossing canopies.

## Covering-alpha threshold sweep (hidden layers, inexact below 1.0; baseline 15.03-15.12 ms)
0.98: 14.86 | 0.9: 14.70 | 0.75: 14.38 | 0.5: 13.92 ms. Even an aggressive (visibly lossy) 0.5 saves only ~1.1 ms:
layer overdraw is not the main cost; the per-fragment rays of the visible foliage layer are. Drop the hidden-layer
prepass; pursue sparse foliage GI/reflection and cheaper canopy alpha tests instead.
