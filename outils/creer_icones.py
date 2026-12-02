"""Crée les icônes du Labo (ampoule néon sur fond sombre) avec Pillow."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

DOSSIER = Path(__file__).resolve().parent.parent / "icones"
DOSSIER.mkdir(exist_ok=True)


def icone(taille):
    k = 4  # sur-échantillonnage
    T = taille * k
    s = T / 512
    im = Image.new("RGB", (T, T), "#070B18")
    halo = Image.new("RGB", (T, T), "#000000")
    h = ImageDraw.Draw(halo)
    h.ellipse([int(136 * s), int(70 * s), int(376 * s), int(310 * s)], fill="#806A20")
    halo = halo.filter(ImageFilter.GaussianBlur(int(40 * s)))
    im = Image.blend(im, halo, 0.0)
    im.paste(halo, (0, 0), halo.convert("L"))
    d = ImageDraw.Draw(im)
    # grille
    for i in range(0, 512, 64):
        d.line([(int(i * s), 0), (int(i * s), T)], fill="#0F1E44", width=max(1, int(2 * s)))
        d.line([(0, int(i * s)), (T, int(i * s))], fill="#0F1E44", width=max(1, int(2 * s)))
    # fils rouge et bleu
    d.line([(int(60 * s), int(440 * s)), (int(200 * s), int(440 * s)), (int(220 * s), int(380 * s))], fill="#FF4D5E", width=int(22 * s))
    d.line([(int(452 * s), int(440 * s)), (int(312 * s), int(440 * s)), (int(292 * s), int(380 * s))], fill="#3D8BFF", width=int(22 * s))
    # ampoule
    d.ellipse([int(166 * s), int(100 * s), int(346 * s), int(280 * s)], fill="#FFF3B0", outline="#FFE45C", width=int(10 * s))
    d.polygon([(int(206 * s), int(255 * s)), (int(306 * s), int(255 * s)), (int(290 * s), int(320 * s)), (int(222 * s), int(320 * s))], fill="#FFF3B0")
    for j in range(3):
        y = 322 + j * 22
        d.rounded_rectangle([int(214 * s), int(y * s), int(298 * s), int((y + 18) * s)], radius=int(6 * s), fill="#A9B9D1" if j % 2 == 0 else "#6F819D")
    d.line([(int(232 * s), int(320 * s)), (int(232 * s), int(200 * s)), (int(256 * s), int(170 * s)), (int(280 * s), int(200 * s)), (int(280 * s), int(320 * s))], fill="#E0A800", width=int(9 * s))
    # cadre néon
    d.rounded_rectangle([int(14 * s), int(14 * s), int(498 * s), int(498 * s)], radius=int(80 * s), outline="#22E4FF", width=int(10 * s))
    return im.resize((taille, taille), Image.LANCZOS)


for t in (180, 192, 512):
    icone(t).save(DOSSIER / f"icone-{t}.png")
    print("ok", t)
sys.exit(0)
