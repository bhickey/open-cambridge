"""Derive sRGB swatches for the Boston river district. See roof-colors.md."""

from argparse import ArgumentParser
import gzip
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

HERE = Path(__file__).resolve().parent
SOURCE = HERE / 'roof-colors.json'
BOSTON = HERE.parent / 'walk/boston.json.gz'
MANIFEST = HERE / 'roof-sources.sha256'


def compact(value):
    return json.dumps(value, separators=(',', ':')).encode()


def identity(buildings):
    # No parcel or model IDs survive the Boston bake. Bind to every half-foot
    # coordinate, part, step height and base, including their exact ordering.
    return sha256(compact(buildings)).hexdigest()


def tint(rgb):
    # Same channel curve as viewer/aerial-roof.mjs, before linear lighting.
    if not re.fullmatch('[0-9a-f]{6}', rgb):
        raise ValueError(f'Invalid sRGB swatch {rgb}')
    return int.from_bytes(bytes(int(34.5 + .755 * v) for v in bytes.fromhex(rgb)), 'big')


def attach(data, path=SOURCE):
    """Attach only matching roof colors. The viewer retains its palette for omissions."""
    frozen = json.loads(path.read_text())
    data.pop('roofColors', None)
    if frozen['buildingsSha256'] != identity(data['buildings']):
        print('Boston roof geometry changed. Review and rerun boston/roof_colors.py.', file=sys.stderr)
        return
    colors = []
    for (_, steps), codes in zip(data['buildings'], frozen['swatches'], strict=True):
        if codes is None:
            colors.append(None)
            continue
        row = []
        for (_, rings), group in zip(steps, codes, strict=True):
            if len(rings) != len(group):
                raise ValueError('Roof swatch count does not match the ring count')
            row.append([tint(code) if code is not None else None for code in group])
        colors.append(row)
    data['roofColors'] = colors


def cores(buildings):
    """Inset the exposed part of each roof, accounting for higher setbacks."""
    import numpy as np
    import shapely as shp
    from sample import FT, ORIGIN, TO_IMAGE

    def polygon(ring):
        xy = np.reshape(ring, (-1, 2)) / 2 + ORIGIN
        return shp.make_valid(shp.Polygon(np.column_stack(TO_IMAGE.transform(*xy.T))))

    for i, (_, steps) in enumerate(buildings):
        covered = shp.Polygon()
        for j in reversed(range(len(steps))):
            height, rings = steps[j]
            inset = max(1.5, height * FT * .12)
            for k, ring in enumerate(rings):
                shape = polygon(ring)
                if not shape.area:
                    continue
                # A taller neighbor can lean onto a lower deck in a ground ortho.
                core = shape.buffer(-inset).difference(covered)
                if core.area >= 9:
                    yield (i, j, k), height, core
                if j or len(rings) > 1:
                    covered = covered.union(shape.buffer(inset))


def sample_roofs(buildings, folder, fetch, out):
    from sample import measure, images

    if fetch:
        folder.mkdir(exist_ok=True, parents=True)
    rows = list(cores(buildings))
    selected = measure(rows, images(folder, fetch, MANIFEST), join_edges=True)
    result = [None] * len(buildings)
    for (i, j, k), (_, color) in selected.items():
        if result[i] is None:
            result[i] = [[None] * len(rings) for _, rings in buildings[i][1]]
        result[i][j][k] = color
    lines = ',\n'.join(compact(row).decode() for row in result)
    out.write_text('{\n"buildingsSha256":"' + identity(buildings) + '",\n"swatches":[\n' + lines + '\n]}\n')
    print(f'{len(selected)} swatches from {len(rows)} eligible insets, '
          f'{len(result) - result.count(None)} of {len(result)} buildings')


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path, nargs='?', help='Directory of source images')
    parser.add_argument('--fetch', action='store_true')
    parser.add_argument('--out', type=Path, default=SOURCE)
    parser.add_argument('--pack', action='store_true', help='Refresh only the roof field of walk/boston.json.gz')
    args = parser.parse_args()
    if not args.folder and (args.fetch or not args.pack):
        parser.error('Provide a tile directory for sampling or use --pack alone with the frozen output')
    data = json.loads(gzip.decompress(BOSTON.read_bytes()))
    if args.folder:
        sys.path.insert(0, str(HERE.parent / 'walk/aerial-roofs'))
        sample_roofs(data['buildings'], args.folder, args.fetch, args.out)
    if args.pack:
        attach(data, args.out)
        if 'roofColors' not in data:
            raise SystemExit('Kept the existing Boston file')
        BOSTON.write_bytes(gzip.compress(compact(data), 9, mtime=0))


if __name__ == '__main__':
    main()
