# vellocv

Computer vision with the names of OpenCV, in pure VelloScript: `use vellocv as cv`. It runs in the terminal, in pages, in the phone and in executables, without installing anything.

The guide, with examples and a comparison of speed: [Computer vision and OCR](https://iagolirapasssos.github.io/velo-lang/docs/vision.html). Every function: [reference](https://iagolirapasssos.github.io/velo-lang/docs/libs-reference.html#vellocv).

| File | What it has |
|---|---|
| `cv_core.velo` | the picture (`Mat`), colors, sizes, perspective, arithmetic, histograms |
| `cv_filter.velo` | blurs, borders, limits, morphology, distances, pyramids |
| `cv_shape.velo` | contours, connected parts, areas, hulls, moments |
| `cv_find.velo` | templates, lines, circles, corners, ORB, homography, optical flow, k-means |
| `cv_draw.velo` | lines, shapes, text, maps of heat |
| `cv_read.velo` | files, QR codes in photos, sheets of paper |
| `vellocv.velo` | joins the parts |

Tests: `velo run vellocv_test.velo`. The expected numbers came from OpenCV 5.0.

## Differences from OpenCV

- Sizes and points are lists, `[x, y]`. Lists of results are plain lists, and not arrays inside arrays.
- `cv.min_` and `cv.max_` are `cv2.min` and `cv2.max`.
- Lines with `thickness: 3` have 3 dots. OpenCV 5 draws some of them thicker.
- `minAreaRect` gives the angle from 0 to 90, as in OpenCV 4.5 and later. The first point of a polygon and the order of labels may be different.
- Colors converted to HSV, HLS and Lab may be 1 unit away, because of rounding.

## Credits

The names and the behavior follow [OpenCV](https://opencv.org) (Apache 2.0). No code was copied, and this is not a part of that project. The methods are from their authors: J. Canny (borders), N. Otsu (limit), S. Suzuki and K. Abe (contours), D. Douglas and T. Peucker (simpler shapes), R. Duda and P. Hart (lines), C. Harris and M. Stephens, J. Shi and C. Tomasi (corners), E. Rosten and T. Drummond (FAST), E. Rublee and others (ORB), B. Lucas and T. Kanade (optical flow), M. Fischler and R. Bolles (RANSAC), P. Felzenszwalb and D. Huttenlocher (distances). The letters of `putText` are the strokes of A. V. Hershey (1967), in the public domain.
