"""Measure field instability on a held shot. Use HOLD, FIELDS and LOSSLESS in render.py.

Example from the project directory
    HOLD=17 FIELDS=20 LOSSLESS=1 python3 -B art/stills/render.py school 2592 17 tape 1024 /tmp/fields
    python3 -B art/stills/stability.py /tmp/fields

Each result is in 8-bit luma codes. Sort by exposure time, discard two
warmup exposures, and crop 4% from each edge to exclude head switching.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image


def luma(filename):
    with Image.open(filename) as image:
        rgb = np.asarray(image.convert('RGB'), dtype=np.float32)
    y, x = [max(1, round(0.04 * n)) for n in rgb.shape[:2]]
    crop = rgb[y:-y, x:-x]
    return .299 * crop[..., 0] + .587 * crop[..., 1] + .114 * crop[..., 2]


def analyse(directory):
    files = sorted(Path(directory).glob('*.png'), key=lambda p: float(p.stem))[2:]
    if len(files) < 6:
        raise ValueError(f'{directory} needs at least eight held PNG exposures')
    # Welford variance and consecutive differences use constant memory.
    average = luma(files[0])
    variance, parity, diff = (np.zeros_like(average) for _ in range(3))
    previous = None
    n = len(files) // 2 * 2
    for i, path in enumerate(files[:n]):
        plane = luma(path)
        delta = plane - average
        average += delta / (i + 1)
        variance += delta * (plane - average)
        parity += plane * (-1 if i % 2 else 1)
        if i:
            diff += np.abs(previous - plane)
        previous = plane
    rms = np.sqrt(np.maximum(0, variance / n))
    parity = abs(parity * (2 / n))
    diff /= n - 1
    # Compare relative ranks, to include enough edges at each resolution.
    gy, gx = np.gradient(average)
    detail = np.hypot(gx, gy)
    bottom, high = np.percentile(detail, [40, 95])
    edges, flat = detail >= high, detail <= bottom
    print(f'{directory} {n} fields')
    for label, region in [('edges', edges), ('flat', flat)]:
        print(f'  {label}   temporal std mean {rms[region].mean():.3f}  '
              f'95th {np.percentile(rms[region], 95):.3f}  '
              f'mean abs change {diff[region].mean():.3f}  '
              f'odd-even {parity[region].mean():.3f}  '
              f'gradient {detail[region].mean():.3f}')
    print(f'  luma 5/50/95 {np.round(np.percentile(average, [5, 50, 95]), 2)}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('paths', nargs='+')
    for path in parser.parse_args().paths:
        analyse(path)
