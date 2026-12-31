import unittest
from contextlib import nullcontext, redirect_stdout
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import numpy as np
from rasterio import Affine, CRS
from shapely.geometry import box

from sample import inside, swatch, measure


class Samples(unittest.TestCase):
    def test_filter(self):
        roof = np.tile([165, 120, 102, 127], (200, 1))
        for color in ([67, 100, 70, 197], [24, 28, 30, 40], [250, 250, 250, 250]):
            bad = np.tile(color, (120, 1))
            self.assertIsNone(swatch(bad))
            self.assertIsNone(swatch(np.vstack((bad, roof[:80]))))
            self.assertEqual(swatch(np.vstack((bad[:35], roof))), 'a57866')

    def test_seams_and_courtyards(self):
        image = np.zeros((4, 40, 40), dtype=np.uint8)
        image[:] = np.array([100, 108, 115, 112])[:, None, None]
        image[:, 5:-5, 5:-5] = 245
        trans = Affine(1, 0, 0, 0, -1, 40)
        ring = box(1, 1, 39, 39) - box(5, 5, 35, 35)
        self.assertEqual(inside(ring, image, trans), '646c73')
        self.assertIsNone(inside(box(-1, 1, 3, 39), image, trans))


    def test_optional_join_uses_only_complete_aligned_cores(self):
        # Each half has fewer than 100 samples. Joining them should keep
        # every native cell once. A partial roof is never a valid reading.
        def image(path):
            left = int(path.name)
            rgb = np.array([102, 111, 118, 80], dtype=np.uint8)[:, None, None]
            return nullcontext(SimpleNamespace(
                crs=CRS.from_epsg(6348), count=4, res=(.15, .15), height=10000, width=10000,
                bounds=(left, 0, left + 1500, 1500), transform=Affine(.15, 0, left, 0, -.15, 1500),
                read=lambda out_shape: np.broadcast_to(rgb, out_shape),
            ))

        paths = [Path('0'), Path('1500')]
        rows = [(1, 'joined', box(1498.5, 750, 1501.5, 753.6)),
                (2, 'missing', box(-1, 50, 5, 54)),
                (3, 'whole', box(37, 72, 43, 81))]
        with patch('sample.rasterio.open', image), redirect_stdout(None):
            self.assertEqual(measure(rows, paths), {3: ('whole', '666f76')})
            self.assertEqual(measure(rows, paths, join_edges=True),
                             {1: ('joined', '666f76'), 3: ('whole', '666f76')})
            with self.assertRaises(ValueError):
                measure(rows, [Path('1')], join_edges=True)
            with self.assertRaises(ValueError):
                measure(rows, paths * 2, join_edges=True)


if __name__ == '__main__':
    unittest.main()
