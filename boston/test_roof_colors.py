import gzip
from hashlib import sha256
import json
from contextlib import redirect_stderr
from io import StringIO
import sys
import unittest

from roof_colors import BOSTON, HERE, MANIFEST, SOURCE, attach, cores, identity, tint

sys.path.insert(0, str(HERE.parent / 'walk/aerial-roofs'))
from sample import FT, ORIGIN, TO_IMAGE


class BostonRoofs(unittest.TestCase):
    def test_setback_and_parallax(self):
        # Rings are in half feet. Both roof levels are in survey feet.
        outside = [0, 0, 400, 0, 400, 400, 0, 400]
        inside = [100, 100, 300, 100, 300, 300, 100, 300]
        building = [12, [[20, [outside]], [70, [inside]]]]
        (top, _, upper), (base, _, deck) = list(cores([building]))
        self.assertEqual((top, base), ((0, 1, 0), (0, 0, 0)))
        self.assertGreater(upper.area, 610)
        self.assertLess(upper.area, (100 * FT - 5) ** 2)
        self.assertEqual(len(deck.interiors), 1)
        self.assertGreater(upper.distance(deck), 5)
        from shapely.geometry import Point

        center = Point(*TO_IMAGE.transform(*(ORIGIN + 100)))
        self.assertTrue(upper.contains(center))
        self.assertFalse(deck.contains(center))
        self.assertEqual(list(cores([[0, [[410, [inside]]]]])), [])

    def test_reject_wrong_snapshot(self):
        data = {'buildings': [[8, [[37, [[0, 0, 9, 0, 0, 9]]]]]], 'roofColors': [[[0x707070]]]}
        self.assertNotEqual(identity(data['buildings']), identity(data['buildings'] + data['buildings']))
        with redirect_stderr(StringIO()) as log:
            attach(data)
        self.assertIn('geometry changed', log.getvalue())
        self.assertNotIn('roofColors', data)

    def test_frozen_swatch_alignment(self):
        data = json.loads(gzip.decompress(BOSTON.read_bytes()))
        expected = data.pop('roofColors')
        table = json.loads(SOURCE.read_text())
        self.assertEqual(table['buildingsSha256'], identity(data['buildings']))
        attach(data)
        self.assertEqual(expected, data['roofColors'])
        self.assertEqual(tint('0080ff'), 0x2283e3)
        with self.assertRaises(ValueError):
            tint('000xyz')
        manifest = [line.split() for line in MANIFEST.read_text().splitlines()]
        self.assertEqual(len({name for _, name in manifest}), 23)
        for digest, name in manifest:
            self.assertEqual(len(bytes.fromhex(digest)), sha256().digest_size)
            self.assertRegex(name, r'^19TCG\d{6}\.jp2$')


if __name__ == '__main__':
    unittest.main()
