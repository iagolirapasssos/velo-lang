"""Makes libs/latex/latex_font.velo: a small font with the signs of mathematics.

    npm pack @fontsource/stix-two-math && tar xf fontsource-stix-two-math-*.tgz
    pip install fonttools brotli
    python3 scripts/math-font.py package/files/stix-two-math-math-400-normal.woff2

It is a part of STIX Two Math, under the SIL Open Font License 1.1 (libs/latex/OFL.txt), with another
name, as that license asks for changed fonts. What changes: only the signs that latex.velo writes stay,
the long arrows get the overlap that browsers ask for (without it they do not stretch), and the
tilde and the hat that stand alone can grow too.
"""
import base64, io, re, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parent.parent
source = (root / "libs/latex/latex.velo").read_text(encoding="utf-8")
wanted = {ord(c) for c in source if ord(c) > 0x7F} | {int(h, 16) for h in re.findall(r"\\u\{([0-9a-fA-F]+)\}", source)}
wanted |= set(range(0x20, 0x7F)) | set(range(0x1D400, 0x1D800)) | set(range(0x391, 0x3CA)) | {0x3D1, 0x3D5, 0x3D6, 0x3F0, 0x3F1, 0x3F5}
wanted |= {0x210A, 0x210B, 0x210C, 0x210D, 0x210E, 0x210F, 0x2110, 0x2111, 0x2112, 0x2113, 0x2115, 0x2118, 0x2119, 0x211A, 0x211B, 0x211C, 0x211D, 0x2124, 0x2128, 0x212C, 0x212D, 0x212F, 0x2130, 0x2131, 0x2133, 0x2134}
wanted |= set(range(0xA0, 0x180)) | set(range(0x2C6, 0x2DE)) | {0x302, 0x303, 0x305, 0x338, 0x20D7, 0x2009, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026}

font = TTFont(sys.argv[1])
options = subset.Options()
options.layout_features = []
options.name_IDs = [0, 13, 14]
options.hinting = False
options.notdef_outline = True
maker = subset.Subsetter(options)
maker.populate(unicodes=wanted)
maker.subset(font)

variants = font["MATH"].table.MathVariants
glyphs, built = variants.HorizGlyphCoverage.glyphs, variants.HorizGlyphConstruction
for one in built:
    if one.GlyphAssembly:
        parts = one.GlyphAssembly.PartRecords
        for i, part in enumerate(parts):
            if i > 0 and part.StartConnectorLength < variants.MinConnectorOverlap:
                part.StartConnectorLength = 200
            if i < len(parts) - 1 and part.EndConnectorLength < variants.MinConnectorOverlap:
                part.EndConnectorLength = 200
names = font.getBestCmap()
order = {g: i for i, g in enumerate(font.getGlyphOrder())}
pairs = dict(zip(glyphs, built))
for alone, like in ((0x2DC, 0x303), (0x2C6, 0x302)):
    pairs[names[alone]] = pairs[names[like]]
variants.HorizGlyphCoverage.glyphs = sorted(pairs, key=order.get)
variants.HorizGlyphConstruction = [pairs[g] for g in variants.HorizGlyphCoverage.glyphs]
variants.HorizGlyphCount = len(pairs)

table = font["name"]
for record, text in ((1, "Vello Math"), (2, "Regular"), (3, "Vello Math 1.0"), (4, "Vello Math"), (5, "Version 1.000"), (6, "VelloMath")):
    table.setName(text, record, 3, 1, 0x409)
if "CFF " in font:
    cff = font["CFF "].cff
    cff.fontNames = ["VelloMath"]
    cff.topDictIndex[0].FullName = cff.topDictIndex[0].FamilyName = "Vello Math"
font.flavor = "woff2"
out = io.BytesIO()
font.save(out)
data = base64.b64encode(out.getvalue()).decode()
target = root / "libs/latex/latex_font.velo"
target.write_text(f'# Vello Math, a part of STIX Two Math with another name, under the SIL Open Font License 1.1 (OFL.txt).\n# Made by scripts/math-font.py\npub let FONT = "{data}"\n', encoding="utf-8", newline="\n")
print(len(out.getvalue()), "bytes,", len(font.getGlyphOrder()), "signs")
