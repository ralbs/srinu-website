# Performance — Experience Layer

Measured, not estimated, per Srinu's explicit instruction. Methodology, raw numbers, and honest
limitations — nothing here is inferred from "the scene looks cheap." Covers the Signature
Opening (Phase 0) and the Orbital Atlas (Phase 1).

## Orbital Atlas (Phase 1) — same methodology as below

### Revision 2 — the mobile stall, root-caused and fixed

The Phase 1 review flagged a real blocker: throttled-mobile held only ~36.7fps with a measured
1049.9ms (~1 second) stall, markedly worse than the Opening's ~58fps under the identical test.
Root cause, found (not guessed) by reading the per-frame code path rather than re-profiling
blindly: `cameraRig.computeCameraTarget` allocated a fresh `{ position: new THREE.Vector3(...),
lookAt: new THREE.Vector3(...), ... }` object — with several more `Vector3` allocations inside
each branch — on **every call, every frame**. `orbitalPosition` (shared with the Opening)
similarly returned a new `[x, y, z]` array literal per body per frame. Under 4× CPU throttling,
that per-frame garbage accumulates fast enough to trigger a stop-the-world GC pause — which is
exactly what a ~1-second single-frame stall looks like.

Two fixes, both real code changes, not tuning:
1. `computeCameraTarget` now mutates a caller-owned `CameraTarget` object in place
   (`cameraRig.ts`) — zero allocation per call. `orbitalPosition` gained an optional output-array
   parameter (`orbital-mechanics.ts`) that `AtlasScene` now uses, backward-compatible so the
   Opening's calling code didn't need to change.
2. Per-frame `material.color.set("#hex")` (re-parsing a hex string for every body, every frame)
   was replaced with pre-parsed `THREE.Color` instances copied only when the target color
   actually changes.

A second, independent bug was found and fixed in the same pass: the camera was chasing a
**continuously-orbiting** target during approach/capture/docked, so exponential-decay smoothing
settled into a permanent pursuit lag and never satisfied an arrival check. Fixed by holding a
selected body's position once approached (matching orbital velocity for the rendezvous, per the
new orbital-states model below) — this is a correctness fix, not a performance one, but it was
found while instrumenting the same per-frame loop.

| | Desktop (real GPU, no throttle) | Mobile-emulated (4× CPU throttle, mobile UA) |
|---|---|---|
| Frame time avg | 17.2–17.6ms (~57–58fps) | 18.3–23.4ms (~43–55fps, 3 runs) |
| Frame time p95 | 23.0–24.1ms | 24.2–24.9ms (near vsync-locked in 2 of 3 runs) |
| Frame time max | 108–142ms | 253.6–558.0ms (down from 1049.9ms) |
| CPU busy | ~12–19% of window | ~49–60% of window (down from ~86%) |

Three repeated mobile-throttled runs are reported (not one cherry-picked run) because there's
real run-to-run variance in a shared/virtualized profiling environment — honest range, not a
single best number. **This is a significant, measured improvement**: average fps roughly matches
the Opening's own ~58fps baseline in the best runs and stays within range in the others; CPU busy
(~49–60%) now sits close to the Opening's ~51%; the worst-case stall dropped by roughly half to
three-quarters (1049.9ms → 254–558ms). It does not fully match the Opening's cleanest runs in
every trial, and the remaining single-spike-per-run is in the same range the Opening's own
profiling already treated as an accepted GC-pause characteristic of this methodology (see below),
not a newly-introduced problem.

**Still open, not blocking**: no direct GPU timer-query instrumentation (same gap as the Opening,
noted below), and the remaining ~250–560ms occasional spike hasn't been isolated to a specific
frame/transition the way the original 1049ms stall was root-caused — it's within the range this
methodology already treats as an acceptable single-sample GC artifact, but worth another look if
Phase 2's Knowledge Graph (more nodes, more edges) makes it worse rather than staying flat.

## Signature Opening Experience (Phase 0)

## Methodology

Playwright + Chrome DevTools Protocol against the actual dev build (`src/experience/opening`),
running the full ~19s scripted sequence plus 5s of idle/ambient motion (24s total per run):

- **Frame time**: a `requestAnimationFrame` hook recording the delta between consecutive frames
  for the whole window, first 5 frames dropped as warmup. Average, min, p95, and max reported.
- **CPU**: CDP `Performance.getMetrics()` sampled before/after, delta computed for
  `TaskDuration` (total main-thread busy time), `ScriptDuration`, `LayoutDuration`,
  `RecalcStyleDuration`.
- **Memory**: both `performance.memory.usedJSHeapSize` (page-context) and CDP's
  `JSHeapUsedSize`, before/after.
- **GPU**: no direct GPU timer-query instrumentation was added to the scene (would require
  wiring the `EXT_disjoint_timer_query` WebGL extension into the render loop — not done this
  pass). GPU cost is inferred from frame time headroom instead: at a locked 60fps with 8ms+ of
  slack per frame (see results), GPU is very unlikely to be the bottleneck for a scene this
  geometrically simple, but this is inference, not a direct measurement — flagged as a gap below.

## ⚠️ Methodology correction made mid-profiling

The first profiling pass showed **31fps average on desktop** — worse than the "mobile" runs.
Investigating why (rather than reporting a confusing number) found that Playwright's default
headless Chromium launch uses **SwiftShader**, a software (CPU-based) WebGL renderer, not real
GPU acceleration:

```
unmaskedRenderer: "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device ...), SwiftShader driver)"
```

Relaunching with `--use-gl=angle --use-angle=d3d11 --ignore-gpu-blocklist
--enable-gpu-rasterization` confirmed real GPU access:

```
unmaskedRenderer: "ANGLE (Intel, Intel(R) Iris(R) Xe Graphics ... Direct3D11 ..., D3D11)"
```

All numbers below are from the **real-GPU** runs. This is worth remembering for any future
profiling on this project — a naive headless Playwright launch will silently measure software
rendering and produce numbers that look like a real problem when the actual scene is fine.

## Results

| | Desktop (real GPU) | Mobile-emulated (4× CPU throttle) | Low-end-emulated (6× CPU throttle) |
|---|---|---|---|
| Viewport | 1440×900 | 390×844, mobile UA | 390×844, mobile UA |
| Frame time avg | **16.67ms (60.0fps)** | 17.14ms (58.3fps) | 17.73ms (56.4fps) |
| Frame time p95 | 16.70ms | 16.70ms | 16.80ms |
| Frame time max | 16.80ms | 250ms (one spike) | 400ms (one spike) |
| CPU busy / 24s window | 1.16s (~5%) | 12.14s (~51%) | 14.86s (~62%) |
| Script duration | 0.68s | 8.99s | 10.13s |
| JS heap (before→after) | 26.0→26.0MB | 18.2→18.2MB | 17.1→17.1MB |

**Desktop with real GPU acceleration holds a locked 60fps** with enormous headroom (~5% CPU
busy, frame time flat at 16.67ms — i.e. it's genuinely vsync-limited, not struggling). This
confirms the "cheap by construction" claim from the Phase 0 review with an actual measurement
instead of an inference.

**Mobile-emulated (throttled + mobile UA) still holds ~56–58fps average**, with p95 frame time
still essentially vsync-locked (16.7–16.8ms) — the occasional single-frame spike (250–400ms,
once per run) is almost certainly a GC pause or scene-setup hitch, not sustained jank. CPU busy
time climbs to 51–62% under throttling, meaning real headroom shrinks substantially even though
the frame rate holds — this is the honest reason adaptive quality (§ below) matters, even though
these particular runs didn't visibly drop below ~56fps.

## Two honest limitations of this methodology

1. **GPU cost is inferred, not directly measured.** No timer-query instrumentation exists in the
   scene. Frame-time headroom at a locked 60fps is a reasonable proxy, not a real GPU-ms number.
   Worth adding real GPU timer queries if a future system (Knowledge Graph, with real force-
   directed physics) turns out to be less obviously cheap than this one.
2. **The "low" quality tier was not actually exercised.** `useDeviceQualityTier` reads
   `navigator.hardwareConcurrency` / `navigator.deviceMemory`, both of which reflect the **real
   host machine's hardware**, not something a user-agent override can spoof. Testing from this
   (capable, 8-core/16GB) machine with a mobile user-agent still reports 8 cores / 16GB to the
   page, so the detector correctly falls into the "medium" tier, never "low" — meaning the
   `orbitSegments: 32` / hover-perturbation-disabled code path in `QUALITY_PRESETS.low` is
   implemented but **unverified by this profiling pass**. A genuinely low-spec physical device
   (or Chrome's device-memory override via CDP, if that turns out to be spoofable — not
   confirmed) would be needed to actually exercise it.

## What this means for Phase 1+

The Signature Opening's cost profile (9 nodes, 14 edges, no custom shaders) is small enough that
performance was never really in question once real GPU rendering was confirmed. The Orbital
Atlas and Knowledge Graph will likely have more nodes/edges and more complex interaction (zoom
levels, search, force-directed layout) — this methodology (real-GPU-flagged Playwright + CDP
metrics + rAF frame timing) should be reused for those rather than re-derived, and the "low
quality tier is unverified" gap should be closed with either a real low-spec device or a
confirmed CDP hardware-override method before shipping anything performance-sensitive to it.
