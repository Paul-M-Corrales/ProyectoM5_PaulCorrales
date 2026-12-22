"""Convierte los PNG originales de src/assets a WebP en src/assets/backdrops.
Los originales no se modifican. Uso: python scripts/optimize-backdrops.py  (requiere Pillow)."""
from pathlib import Path
from PIL import Image

ASSETS = Path(__file__).resolve().parent.parent / "src" / "assets"
OUT = ASSETS / "backdrops"
NAMES = ["todas", "teclados", "mouse", "auriculares", "monitores", "placas-de-video", "procesadores",
         "memorias-ram", "sillas", "gabinetes", "joysticks", "almacenamiento", "accesorios",
         "carrito", "favoritos", "checkout", "mis-compras", "perfil"]

OUT.mkdir(exist_ok=True)
for name in NAMES:
    Image.open(ASSETS / f"{name}.png").convert("RGB").save(OUT / f"{name}.webp", "WEBP", quality=84, method=6)

login = Image.open(ASSETS / "login-gamer.png").convert("RGB")
login.save(ASSETS / "login-gamer.webp", "WEBP", quality=84, method=6)
login.resize((960, round(960 * login.height / login.width)), Image.LANCZOS).save(
    ASSETS / "login-gamer-960.webp", "WEBP", quality=82, method=6)
