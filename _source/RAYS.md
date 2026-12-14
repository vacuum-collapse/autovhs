# Light through the gaps

**Ray tracing** in Tape settings controls the strength of static shadowing and nearby diffuse colour. The default is 58%. Set it to zero to skip the extra lighting work, or to 100% to study the result. Changes take effect when the next tape starts. The raw `clean` view shows the scene lighting independently of the colour and tape controls.

| View | Existing lighting | Mild tracing | Full contribution |
| --- | --- | --- | --- |
| Kitchen | [Off](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&at=25.9&paused&clean&rays=0) | [Default](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&at=25.9&paused&clean) | [Full](https://vacuum-collapse.github.io/autovhs/?start=house&seed=2592&at=25.9&paused&clean&rays=1) |
| The other bedroom | [Off](https://vacuum-collapse.github.io/autovhs/?start=showroom&seed=1996&at=23.5&paused&clean&rays=0) | [Default](https://vacuum-collapse.github.io/autovhs/?start=showroom&seed=1996&at=23.5&paused&clean) | [Full](https://vacuum-collapse.github.io/autovhs/?start=showroom&seed=1996&at=23.5&paused&clean&rays=1) |

The room worker traces short rays on the CPU before it hands the mesh to WebGL. It builds a temporary spatial index of opaque triangles, then traverses cells along each ray until an actual triangle is hit. A ray can pass between adjacent objects inside the same cell. The index is released with the bake. The usual vertex stream carries the resulting light. There is no separate per-frame ray buffer or device extension.

Each receiving patch estimates the strongest light by incident energy. Up to three rays sample the area of that fitting. Other sources supply fill and reduce the depth of the shadow. Four hemisphere samples gather nearby occlusion and an estimate of diffuse colour from the first lit surfaces they meet. An edge-aware smoothing step blends adjacent patches on the same connected surface. The original lighting and circuit weights remain under the control of the walk.

## Limits

This is a low-sample static approximation. The strongest source contributes an extra visibility term out to 2.1 m and the diffuse return reaches 1.28 m. It works primarily on flat opaque surfaces near the walking route. Thin or moving parts, lit screens, lettering and glass are excluded where they could cast a false fixed shadow. Tiny triangles under 11.5 square centimetres are omitted. The original prologue keeps its offline light bake. Short moving contacts still use camera depth. The mirrors and varnished floor retain their reflected camera passes.

The additional work costs room generation time. The number of probes varies with the geometry. A fresh seed, the same bookmark and the same controls reproduce the lighting without a temporal sampling pattern.

Run `node check-rays.mjs` for direct triangle comparisons, an 8 mm opening, a coloured occluder, material bounds, six seeded rooms and deterministic repeat generation. Use `CONTROLS='rays=0'` or `CONTROLS='rays=1'` with the still renderer to compare both ends of the control.
