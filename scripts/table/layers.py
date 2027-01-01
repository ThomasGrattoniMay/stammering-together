"""Cuts the renders into the layers the website moves: floor, one picture per seat, the table, and what each seat brings.
   A seat keeps its own shadow: the floor is photographed with and without the chairs, and the difference becomes transparency."""
import json, math, sys
import numpy as np
from PIL import Image, ImageFilter
import bpy
SRC, OUT = "/tmp/scene/out/", "../../public/table/"
SEATS = dict(organisations=-90, events=-45, resources=0, services=45, invitation=90, people=135, families=180, peers=225)
import os; os.makedirs(OUT, exist_ok=True)

def read(name):                                   # 16-bit, which Pillow cannot read
    im = bpy.data.images.load(SRC + name + ".png"); w, h = im.size
    im.colorspace_settings.name = "Non-Color"; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a)
    return a.reshape(h, w, 4)[::-1]
def resize(a, w, h): return np.stack([np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.BICUBIC)) for i in range(a.shape[2])], -1)
def save(a, name, q):
    a = np.clip(a, 0, 1)                          # the print: a little brighter and warmer, with a soft shoulder
    c = a[..., :3] * np.array([1.165, 1.15, 1.105]); a[..., :3] = np.where(c > .8, .8 + .2 * np.tanh((c - .8) / .2), c)
    a = a + (np.random.default_rng(1).random(a.shape[:2])[..., None] - .5) * np.array([1, 1, 1, 0][:a.shape[2]]) * .014   # fine grain, and no banding
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT + name + ".webp", quality=q, method=6, alpha_quality=90, exact=False)

def near_mask(mask, px):                          # metres to the nearest chair, near enough
    small = Image.fromarray((mask > .5).astype(np.uint8) * 255).resize((mask.shape[1] // 8, mask.shape[0] // 8)); d, a = np.zeros((small.height, small.width), np.float32), np.asarray(small) > 127
    while not a.all() and d.max() < 1.2 * px / 8: small = small.filter(ImageFilter.MaxFilter(3)); b = np.asarray(small) > 127; d[~a] += 1; a = b
    return np.asarray(Image.fromarray(d).resize(mask.shape[::-1], Image.BICUBIC)) * 8 / px

def layers(full, bare, mask, seats, radius, prefix, metres, tail):
    """full and bare: the same view with and without the things. mask: where the things themselves are."""
    h, w, _ = full.shape; px = w / metres
    ratio = np.clip((full[..., :3].sum(-1) + 1e-3) / (bare[..., :3].sum(-1) + 1e-3), 0, 1)
    shade = np.clip((1 - ratio - .018) / .982, 0, 1)
    shade = np.asarray(Image.fromarray((shade * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(px * .0025))) / 255
    yy, xx = np.mgrid[0:h, 0:w]; x, y = (xx - w / 2) / px, (yy - h / 2) / px
    if prefix == "seat": shade = shade * np.clip((metres / 2 - .02 - np.maximum(np.abs(x), np.abs(y))) / .5, 0, 1) ** .8 * .5 * np.exp(-np.maximum(near_mask(mask, px) - .05, 0) / .16)   # a chair keeps only the soft shade close to it
    alpha = mask + (1 - mask) * shade
    rgb = np.where(alpha[..., None] > 1e-3, full[..., :3] * mask[..., None] / np.maximum(alpha, 1e-3)[..., None], 0)
    # Every pixel belongs to the nearest seat, with shadows pulled back towards the light that cast them.
    pull = (1 - mask) * tail; x = x - pull; y = y - pull * .84
    d = np.stack([np.hypot(x - radius * (1.13 if k == "invitation" and prefix == "seat" else 1) * math.cos(math.radians(a)), y - radius * (1.13 if k == "invitation" and prefix == "seat" else 1) * math.sin(math.radians(a))) for k, a in seats.items()])
    near = d.argmin(0); made = {}
    def soft(m): return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((w // 8, h // 8)).filter(ImageFilter.GaussianBlur(px * .07 / 8)).resize((w, h), Image.BICUBIC)) / 255
    for i, k in enumerate(seats):                 # shadows that run together are shared out without an edge
        a = alpha * np.where(mask > .02, near == i, soft(near == i) if prefix == "seat" else near == i); ys, xs = np.where(a > .012)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        save(np.dstack([rgb, a])[y0:y1, x0:x1], f"{prefix}-{k}", 93)
        made[k] = [round(float(v), 4) for v in ((x0 - w / 2) / px, (y0 - h / 2) / px, (x1 - x0) / px, (y1 - y0) / px)]
    return made

floor = read("floor"); chairs = read("chairs"); H, W = chairs.shape[:2]
fw = floor.shape[1]; c = int(round(fw * 4.1 / 8 / 2)); cy, cx = floor.shape[0] // 2, fw // 2
bare = resize(floor[cy - c:cy + c, cx - c:cx + c], W, H)
info = dict(seat=layers(chairs, bare, read("chairmask")[..., 3], SEATS, 1.28, "seat", 4.1, .2))
table, objects = read("table"), read("objects")
info["thing"] = layers(objects, table, read("objectmask")[..., 3], SEATS, .87, "thing", 2.3, .02)
light = read("light")   # the floor the website shows has no cast shadow from the table; table-scene.ts draws a faint shade at its edge
save(light[..., :3], "floor", 92); save(table, "table", 92); os.path.exists(SRC + "detail.png") and save(read("detail")[..., :3], "detail", 88)
json.dump(info, open("../../src/components/home/table-layers.json", "w"), separators=(",", ":"))
edge = np.concatenate([light[:40, :, :3].reshape(-1, 3), light[-40:, :, :3].reshape(-1, 3)]).mean(0); print("edge #" + "".join("%02x" % int(v * 255) for v in edge), info)
