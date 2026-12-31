# Boston roof colors in Walk

The river district uses one spring aerial color per exposed roof section where enough consistent pixels survive. High and Light use the same colors. Generic pitched and flat roofs retain their earlier palettes on sections without an accepted swatch. Walk still draws windows, glass, landmarks, equipment and weather separately. The far-distance blocks described in [DISTANCE.md](DISTANCE.md) use their own rendering.

## Evidence and registration

* **MassGIS (Bureau of Geographic Information), Commonwealth of Massachusetts EOTSS.** [Spring 2025 aerial imagery](https://www.mass.gov/info-details/massgis-data-2025-aerial-imagery), leaf-off. The [MassGIS FAQ](https://www.mass.gov/info-details/massgis-frequently-asked-questions) confirms that the data are in the public domain. Sources checked 2026-12-30. See the [tile index](https://s3.dualstack.us-east-1.amazonaws.com/download.massgis.digital.mass.gov/images/coq2025_jp2/COQ2025INDEX_POLY.zip) and [23 image checksums](roof-sources.sha256). No source image goes into the viewer.
* [Boston building outlines and 2021 lidar](README.md#sources), baked by [build.py](build.py). The table was made against the 9,769 buildings in `walk/boston.json.gz` at `49c91662`. The building arrays use local half-feet east and north from (761000, 2963000) in EPSG 2249, and roof heights in US survey feet above each building base. The array includes some Brookline blocks.

The [sampler](roof_colors.py) visits each building from highest step to lowest. It maps the individual rings to NAD83(2011) UTM zone 19N, EPSG 6348. On this ground ortho, a high roof can appear displaced. Inset each ring by the larger of 1.5 m and 12% of its height. Exclude higher sections and their margins from lower decks. Discard remaining areas below 9 m².

The [Walk aerial sampler](../walk/aerial-roofs/README.md) uses the native 30 cm overview of the 15 cm images. Pixel centers must lie in the remaining core. For Boston, a core crossing an image boundary can use cells from multiple tiles only if the tiles share the same disjoint 1,500 m grid and together cover the whole core. Cambridge keeps its existing single-tile rule.

The same four-band filter rejects vegetation, glare, deep shadows, insufficient coverage and mixtures with no consistent color. Use the median sRGB channels near the 60th percentile of lightness. The [frozen swatches](roof-colors.json) store the original RGB as six hexadecimal digits per accepted ring, nested by building, step and part. A null building or part preserves the palette. The hash covers every building coordinate, base height, step, ring and position in the array. If the geometry changes, the builder warns and omits the old colors until they are reviewed and resampled.

The Boston bake maps each 8-bit channel to the nearest integer to `34 + 0.755 × channel` before Walk applies linear lighting. The packed field adds 29,442 bytes to the existing compressed file. It requires no additional fetch, mesh, vertex attribute or draw pass.

## Coverage and limits

Of 11,158 roof rings, 9,765 held a large enough core. The filter accepted 8,364 swatches across 8,007 building entries. These cover 82.4% of the eligible core area. Joining complete cores at tile boundaries recovered 181 of the accepted swatches. These counts describe the table. Hand-drawn buildings still take precedence. For example, the BU Center for Computing & Data Sciences keeps its authored terraces and glass.

These colors are illustrations. The imagery can include shadows, recent changes, roof equipment or nearby vegetation. A more recent roof can differ from its 2021 outline. A swatch cannot establish material, slope, age or condition. No new roof shape or height is inferred from the photographs.

## Reproduce

A normal `python3 boston/build.py FOLDER` uses the frozen table offline. To refresh only this field of the existing file, run `python3 boston/roof_colors.py --pack`. To check the derivation use the Python 3.13 dependencies in [Walk’s sampling notes](../walk/aerial-roofs/README.md#reproduce). The first command optionally downloads roughly 450 MiB of imagery. Omit `--fetch` if the matching files are already present.

```sh
python3 boston/roof_colors.py /tmp/boston-ortho --fetch --out /tmp/boston-roof-colors.json
cmp /tmp/boston-roof-colors.json boston/roof-colors.json
python3 boston/test_roof_colors.py
python3 walk/aerial-roofs/test_sample.py
node --test viewer/boston-roofs.test.mjs viewer/boston.test.mjs viewer/boston-kenmore.test.mjs viewer/aerial-roof.test.mjs
```

For a visual check, fly west along Commonwealth Avenue from `walk.html?quality=full&light=day#point=5900,-10520` toward the CITGO sign. Compare the Kenmore Square blocks, the university roofs by the river, the broad roofs near the stadium and the setbacks over Back Bay. Repeat with `quality=standard`.
