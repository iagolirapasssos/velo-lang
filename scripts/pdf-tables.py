"""Makes libs/pdf/pdf_tables.velo: names of letters, encodings and the widths of the 14 fonts that every PDF reader has.
    pip install fonttools pymupdf; python3 scripts/pdf-tables.py zapfdingbats.txt
    (that file is in github.com/adobe-type-tools/agl-aglfn, without its lines of #)"""
import re, sys
from pathlib import Path
from fontTools import agl
from fontTools.cffLib import cffStandardStrings
from fontTools.ttLib.standardGlyphOrder import standardGlyphOrder
from fontTools.encodings.StandardEncoding import StandardEncoding
import pymupdf
root = Path(__file__).resolve().parent.parent
names = {}
for n, u in agl.AGL2UV.items():
    if u < 0x530 or 0x1E00 <= u < 0x2800 or 0xFB00 <= u < 0xFB07: names[n] = u
for i, (n, u) in enumerate(sorted((n, u) for n, u in agl.AGL2UV.items() if re.match(r"^a\d+$", n))): names[n] = u
zapf = {}
for l in open(sys.argv[1]): a, b = l.split(";"); zapf[a] = int(b, 16)
names.update(zapf)
names.update(onesuperior=0xB9, twosuperior=0xB2, threesuperior=0xB3)
uni2name = {}
for n, u in names.items():
    if u not in uni2name or n in standardGlyphOrder or n in cffStandardStrings: uni2name[u] = n
def enc(codec, extra={}):
    out = []
    for c in range(256):
        if c in extra: out.append(extra[c]); continue
        if c < 32: out.append(""); continue
        try: u = ord(bytes([c]).decode(codec))
        except Exception: out.append(""); continue
        n = uni2name.get(u, "")
        out.append(n if not n.startswith("afii") else "")
    return out
def pack(l):
    s = " ".join(x or "." for x in l)
    return re.sub(r"( \.)+$", "", s)
win = enc("cp1252", {0x27: "quotesingle", 0x60: "grave", 0xA0: "space", 0xAD: "hyphen", 0x7F: "bullet", 0x81: "bullet", 0x8D: "bullet", 0x8F: "bullet", 0x90: "bullet", 0x9D: "bullet", 0xB5: "mu", 0xB7: "periodcentered"})
mac = enc("mac_roman", {0xCA: "space", 0xDB: "currency", 0xF0: "", 0xB5: "mu", 0xE1: "periodcentered", 0xBD:"Omega", 0xC6:"Delta"})
std = ["" if x == ".notdef" else x for x in StandardEncoding]
def widths(code, encoding):
    f = pymupdf.Font(code)
    out = []
    for c, n in enumerate(encoding):
        u = names.get(n)
        if not n or u is None: out.append(0); continue
        w = round(f.glyph_advance(u) * 1000)
        # three signs that this copy of the fonts does not have, from the metrics that Adobe publishes
        if w == 0 and n in ("mu", "onesuperior", "twosuperior", "threesuperior"): w = {"helv": (556, 333), "hebo": (611, 333), "tiro": (500, 300), "tibo": (556, 300), "tiit": (500, 300), "tibi": (576, 300)}[code][n != "mu"]
        out.append(w)
    return " ".join(map(str, out[32:]))
L = []
L.append("# pdf_tables.velo - part of pdf.velo. Made by scripts/pdf-tables.py: do not change by hand")
L.append(f'pub let AGL = "{" ".join(f"{n} {u:x}" for n, u in sorted(names.items()))}"')
L.append(f'pub let WIN = "{pack(win)}"'); L.append(f'pub let MAC = "{pack(mac)}"'); L.append(f'pub let STD = "{pack(std)}"')
L.append(f'pub let CFF_NAMES = "{" ".join(cffStandardStrings)}"')
L.append(f'pub let TT_NAMES = "{" ".join(standardGlyphOrder)}"')
S = {0x20+i: n for i, n in enumerate("space exclam universal numbersign existential percent ampersand suchthat parenleft parenright asteriskmath plus comma minus period slash zero one two three four five six seven eight nine colon semicolon less equal greater question congruent Alpha Beta Chi Delta Epsilon Phi Gamma Eta Iota theta1 Kappa Lambda Mu Nu Omicron Pi Theta Rho Sigma Tau Upsilon sigma1 Omega Xi Psi Zeta bracketleft therefore bracketright perpendicular underscore radicalex alpha beta chi delta epsilon phi gamma eta iota phi1 kappa lambda mu nu omicron pi theta rho sigma tau upsilon omega1 omega xi psi zeta braceleft bar braceright similar".split())}
S.update({0xA0+i: n for i, n in enumerate("Euro Upsilon1 minute lessequal fraction infinity florin club diamond heart spade arrowboth arrowleft arrowup arrowright arrowdown degree plusminus second greaterequal multiply proportional partialdiff bullet divide notequal equivalence approxequal ellipsis arrowvertex arrowhorizex carriagereturn aleph Ifraktur Rfraktur weierstrass circlemultiply circleplus emptyset intersection union propersuperset reflexsuperset notsubset propersubset reflexsubset element notelement angle gradient registerserif copyrightserif trademarkserif product radical dotmath logicalnot logicaland logicalor arrowdblboth arrowdblleft arrowdblup arrowdblright arrowdbldown lozenge angleleft registersans copyrightsans trademarksans summation parenlefttp parenleftex parenleftbt bracketlefttp bracketleftex bracketleftbt bracelefttp braceleftmid braceleftbt braceex . angleright integral integraltp integralex integralbt parenrighttp parenrightex parenrightbt bracketrighttp bracketrightex bracketrightbt bracerighttp bracerightmid bracerightbt".split())})
sym = ["" if S.get(c, "") == "." else S.get(c, "") for c in range(256)]
Z = {0x20: "space"}
order = "a1 a2 a202 a3 a4 a5 a119 a118 a117 a11 a12 a13 a14 a15 a16 a105 a17 a18 a19 a20 a21 a22 a23 a24 a25 a26 a27 a28 a6 a7 a8 a9 a10 a29 a30 a31 a32 a33 a34 a35 a36 a37 a38 a39 a40 a41 a42 a43 a44 a45 a46 a47 a48 a49 a50 a51 a52 a53 a54 a55 a56 a57 a58 a59 a60 a61 a62 a63 a64 a65 a66 a67 a68 a69 a70 a71 a72 a73 a74 a203 a75 a204 a76 a77 a78 a79 a81 a82 a83 a84 a97 a98 a99 a100".split()
Z.update({0x21+i: n for i, n in enumerate(order)})
o2 = "a101 a102 a103 a104 a106 a107 a108 a112 a111 a110 a109 a120 a121 a122 a123 a124 a125 a126 a127 a128 a129 a130 a131 a132 a133 a134 a135 a136 a137 a138 a139 a140 a141 a142 a143 a144 a145 a146 a147 a148 a149 a150 a151 a152 a153 a154 a155 a156 a157 a158 a159 a160 a161 a163 a164 a196 a165 a192 a166 a167 a168 a169 a170 a171 a172 a173 a162 a174 a175 a176 a177 a178 a179 a193 a180 a199 a181 a200 a182 . a201 a183 a184 a197 a185 a194 a198 a186 a195 a187 a188 a189 a190 a191".split()
Z.update({0xA1+i: n for i, n in enumerate(o2)})
zd = ["" if Z.get(c, "") == "." else Z.get(c, "") for c in range(256)]
L.append(f'pub let SYMBOL = "{pack(sym)}"'); L.append(f'pub let ZAPF = "{pack(zd)}"')
W = {"Helvetica": ("helv", win), "Helvetica-Bold": ("hebo", win), "Times-Roman": ("tiro", win), "Times-Bold": ("tibo", win), "Times-Italic": ("tiit", win), "Times-BoldItalic": ("tibi", win), "Symbol": ("symb", sym), "ZapfDingbats": ("zadb", zd)}
L.append("# from the character 32 on, in thousandths of the size")
L.append("pub let WIDTHS = {" + ", ".join(f'"{k}": "{widths(c, e)}"' for k, (c, e) in W.items()) + "}")
(root / "libs/pdf/pdf_tables.velo").write_text("\n".join(L) + "\n", encoding="utf-8", newline="\n")
print(len("\n".join(L)))
