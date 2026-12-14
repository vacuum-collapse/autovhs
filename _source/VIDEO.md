# Tape transfers

For a repeatable comparison, open [school 2592](https://vacuum-collapse.github.io/autovhs/?start=school&seed=2592&at=17&paused) and press **V**. Check the lettering above the entrance, diagonal door trim and the bright handrail. **Space** restarts movement. The recorder keeps the shot at the same camera pose on pause.

## Camera

The scene is rendered at the same resolution in both modes. On a sufficiently fast display it uses up to 2.35 million pixels and four coverage samples per pixel. The resolution governor still has a safety margin on slower hardware. Depth and the previous clean image guide subpixel reconstruction and reject frames across cuts. An ambient visibility pass gathers nearby depth, resolving contacts before recording.

The video path exposes this high-resolution image through a finite aperture. It samples along the direction of a pan, tilting head and forward motion, with travel scaled by depth. Lamps make local highlights spill, followed by a soft video knee. A momentary loss of focus widens the aperture. The transfer retains 480 active line estimates at every field time. The 4:3 gate uses 704 horizontal samples. Wide mode extends it. These are digital sampling dimensions for the filters, not a resolution claim for an analogue cassette.

## Recorder

The field clock runs at 60000/1001 Hz. A horizontal low-pass filter models the narrower luminance response. The two colour differences follow a much wider kernel with a slight delay. The recorder has modest time-base drift, low-level noise correlated along each line and a head switch at the lower edge. A damaged section of tape is driven by the story. The transfer rejects previous fields across movement, interruptions, missed exposures and lights going out. A high refresh rate can show a completed field more than once. This approximates a deinterlaced digitisation. There is no simulated CRT mask.

## Checks

- `node check-tape.mjs` exercises the recorder on ten refresh rates, recycles exactly three targets, checks field reuse, dropped exposures, cuts and clean mode.
- `HOLD=17 FIELDS=20 LOSSLESS=1 python3 -B art/stills/render.py school 2592 17 tape 1024 /tmp/fields` holds the same view as the tape runs. Use a fresh directory per take. Omit HOLD for a moving take. Use `STRIDE=2` to skip every second exposure.
- `python3 -B art/stills/stability.py /tmp/fields` measures changes in brightness across sequential fields on a fixed shot. It needs NumPy and Pillow. Use the same width, pose and seed to compare revisions. The moving camera and animated props are real picture changes, so measurements from different takes cannot be interpreted as a universal flicker score.

## Visual sources

- [1991 Napa facility tour](https://archive.org/details/ATourofNapaIIVHS), around 5m54s and 19m54s. Soft green light on a corridor wall, bloom above the lounge, dark detail and narrow head-switch band.
- [1991 data centre](https://archive.org/details/the-apple-western-regional-datacenter-VHS), around 9m54s. Blue cast and unlit conference room.
- [Library footage](https://archive.org/details/20190807171339), around 2m54s and 34m54s. Horizontal detail in a moving shot, fluorescent colour and window clipping. Used as an interior camera reference. The capture format is unconfirmed.
- [1991 studio tour](https://archive.org/details/richard-gillespie-kustudio-1991), around 1m00s. Paper whites under the task lamp and shoulder of dark vinyl. Capture format unconfirmed.

These observations inform original procedural filters. No footage or photos ship with the game. The offline GLES replay tests the rendering, separate from HTML overlays, audio and browser presentation.

Run `python3 -B art/stills/flat-wall.py` for the precision test. Four unbroken walls should be completely free of contact shadows. The same shader must still shade a depth step on the fifth wall. Both landscape and portrait tests cross the 1,024 pixel boundary.

## Tape Lab

[Fluorescent](https://vacuum-collapse.github.io/autovhs/?start=school&seed=2592&at=16.5) is the default recording stock. Press **N** to cycle between Fluorescent, Tungsten and Original. Press **B** for a live two-way comparison. When Original is selected, B compares against Fluorescent. The viewfinder and the microphone stay in sync. Press **S** to set the strength and copy a reproducible link.

| Link | Result |
| --- | --- |
| [Compare at the school doors](https://vacuum-collapse.github.io/autovhs/?start=school&seed=2592&at=17&paused&clean&split) | Raw pixels to the left of the white line, Fluorescent on the right, no analogue transfer. |
| [Compare inside the showroom](https://vacuum-collapse.github.io/autovhs/?start=showroom&seed=1996&split) | The same split with the camcorder running. |
| [Original stock](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&look=original) | The analogue signal without a colour adjustment. |
| [Tungsten at 65%](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&look=tungsten&strength=.65) | The alternate training condition on the apartment walk. |
| [Optical reference](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&clean&at=25.9&paused) | Neither the network nor the recorder changes the image. |

The author’s No Through Way · Tape Lab version 2 supplied the exact `film.js` and `film-weights.js` modules. The 1,156 parameters run on the camera pyramid after antialiasing. Five passes at about 160 × 120 predict the colour correction and detail gain. The current exposure guides the high-resolution correction. The two sides of the comparison share the same camera, motion, noise and tape transfer. The temporal history stays ungraded. The seven RGBA8 surfaces take about 525 KiB at 4:3 and reuse existing texture units between exposures. Everything is bundled locally and works without a model download or WebGPU.

An explicit `look=fluorescent`, `look=tungsten` or `look=original` is independent of the VHS switch. A bare `clean` bookmark stays unfiltered. `strength` ranges from 0 to 1 and defaults to 1. `split` turns on comparison. If a driver rejects the multiple render targets, the recorder falls back to Original.

Run `node check-stock.mjs` to validate the two source hashes, model layout, texture feedback, grid limits, clean output and paused changes. Run `node check-settings.mjs` to exercise the menu and URL round trips. For stills, prefix the regular capture command with `CONTROLS='look=fluorescent&split=1'`. A lossless GLES comparison of school 2592 at 10.4 and 17 seconds matched both independent halves exactly at 768 × 576. That measures the clean comparison before analogue encoding.

## Potato, second copy, camcorder and direct

**T** cycles the four versions on a running or paused shot, from the worn long-play tape to the cleanest transfer. In clean mode, T switches back to the last recording. **S** has the same choice under Recording. The stock and split comparison are independent of these settings. The unfiltered view still uses the original high-resolution scene.

* [Potato · LP](https://vacuum-collapse.github.io/autovhs/?start=school&seed=2592&at=46.6&paused=1) is the default, with the Fluorescent stock. It uses a badly overdriven consumer camera, a worn front element and long-play dubbing. Explicit links can use `transfer=potato`.
* [Camcorder](https://vacuum-collapse.github.io/autovhs/?start=mall&seed=2592&lighting=.2&at=3.8&paused=1&transfer=camera) retains the cleaner original recording. Two supplied night recording references informed the irregular blue leading edge of lamps, the trailing warm tint, soft blacks and lower resolving power of fine detail. The model approximates these traits and makes no assumption about the exact camera that recorded those images.
* [Direct](https://vacuum-collapse.github.io/autovhs/?start=mall&seed=2592&lighting=.2&at=3.8&paused=1&transfer=direct) keeps the earlier, sharper video path.
* [Second copy](https://vacuum-collapse.github.io/autovhs/?start=mall&seed=2592&lighting=.2&at=3.8&paused=1&transfer=copy) adds time-base error, more colour delay and loss of detail. It approximates generation loss in the same three buffers.
* [Under the high-bays](https://vacuum-collapse.github.io/autovhs/?start=school&seed=2592&at=46.6&paused=1) shows the dark perimeter, reflected lamps on the floor and a fine rail in front of the lens.

The LP transfer extracts two thresholds of excess light from the actual reconstructed image. Both are sampled before spatial averaging so a small lamp can contribute to glare even when the average image is dim. The half-width, half-height charge buffer has its own mip chain. The sensor combines a directional smear from the cover glass, a wider veil, vertical readout streaks and a short amplifier knee. Reflections, occlusion and light failures determine the pixels that contribute. On the recorder, the old field can briefly persist through motion. Its weight falls faster for longer frame intervals. A cut or a long stall clears that persistence. The head-change band widens, and short stressed sections of tape can slip locally. All four versions still receive the same high-resolution scene.

The consumer camera integrates a larger aperture. A broad centre-weighted brightness reading influences gain, the black pedestal and blue response. A bright local source spills into the image around it. Two slightly offset samples approximate a colour registration error. The signed difference travels with the sensor output into the colour-under encoder, where it is spread across neighbouring lines. Neutral, evenly lit patches show much less fringing than a backlit edge. The recorder applies luminance and chrominance filters independently. Signal noise, horizontal timing and phase drift increase on the copy. A skipped exposure does not alternate between raw scan lines.

On the same school 2592 view at 17 s, two sets of 25 held 1024 × 768 exposures gave 22 usable fields each. The mean absolute change at the strongest edges was 1.086 luma codes on Camcorder and 0.975 on Direct. Odd/even separation was 0.230 versus 0.166. The extra grain is visible. The older alternating-line transfer had a much larger 1.219 separation in the same scene before the gym refit. This is a fixed-camera diagnostic. Moving footage and browser presentation also need inspection.

### Repeating an optical test

Run this from the source directory in an environment with Mesa GLES and Pillow. Use isolated exposures for this test. The plate includes the colour and depth images, visibility, correction and all lens and transfer uniforms. A plate can be replayed after changing the recorder without building the world again. It excludes viewfinder and browser overlays. The recorded field history is disabled during replay.

```sh
PLATES=1 LOSSLESS=1 python3 -B art/stills/render.py school 2592 17,22.07,46.6 tape 1152 /tmp/optics
VERIFY=1 python3 -B art/stills/plates.py /tmp/camera /tmp/optics/*.plate
PARAMS='{"generation":0}' python3 -B art/stills/plates.py /tmp/direct /tmp/optics/*.plate
PARAMS='{"generation":1.61}' python3 -B art/stills/plates.py /tmp/copy /tmp/optics/*.plate
```

## Camera motion and exposure

In **S**, Motion blur controls how long the camera collects light. Auto keeps an ungraded clean reference sharp and meters the recorded image. In dim rooms the low-cost LP camera integrates across as much as 1.85 video fields. Fast uses 1/120 s, Normal 1/60 s and Slow 1/30 s. All three expose the unfiltered picture as well. Off disables integration. The independent softness and persistence of the cassette remain present.

Try [a turn on the stairs](https://vacuum-collapse.github.io/autovhs/?start=stairs&seed=2592&panic=1&shutter=60) or [a close pass with the tape bypassed](https://vacuum-collapse.github.io/autovhs/?start=switchback&seed=16&layout=original&panic=1&at=5.56&clean&shutter=60). A link can specify `shutter=30`, `shutter=60`, `shutter=120` or `shutter=off`. Leave it out for Auto.

The capture uses operator velocity and angular rates from the 72 Hz simulation. Lens travel, pitch, yaw and roll project through the current focal length. Translation falls off with depth and includes sideways motion, footsteps and bumps. The room origin is rebased across a doorway. A bookmark carries the same movement even without a previous GPU frame. A hand-operated pan can smear an otherwise still shot.

For long streaks the sensor integrates thirteen paired and central samples in approximate linear light. The cross direction retains much more detail than a large circular blur. The source is the current high-resolution image, so hidden parts of a moving door are not reconstructed. Moving props do not have independent velocity vectors. See `node check-shutter.mjs` for a 20,000-point comparison against the same world positions in independently projected neighbouring views.
