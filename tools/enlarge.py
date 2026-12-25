"""Makes a small product picture larger and keeps it the same picture: python -I tools/enlarge.py <file> <out.png> <2 or 3 times> <folder with realesrgan-ncnn-vulkan.exe and its models>
Needs numpy and Pillow. Then cut it: node tools/pictures.mjs <file> <name> <widths> --large <out.png>

An AI enlarger on its own redraws faces and small print (D52). Here it only hints at how the edges run (D53):
1. two networks enlarge the picture 8 ways, turned and mirrored; what they make up differs each time, so the average loses it and keeps what is really there
2. the result is corrected until it shrinks back to the file we were given
3. the outermost rim, and what is half see-through, stays plain, or a dark line stands round the box
Measured on five publisher's files that were halved first: 5 dB nearer to the real large picture than what a browser shows, 2 dB nearer than the best way without a network.
It cannot bring back what the small file does not hold, and shrinking back alone proves little: a wrong picture can be made to do that too. So a larger real file always wins, and somebody looks at every face and letter next to the original before it goes on the site."""
import io, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageCms

NETS = [('realesr-animevideov3', None), ('realesrgan-x4plus', 4)]


def cubic(n_in, n_out):  # one axis of a bicubic resize, wide enough not to alias when it shrinks
    scale = n_in / n_out
    x = np.abs(((np.arange(n_out) + .5) * scale)[:, None] - (np.arange(n_in) + .5)) / max(scale, 1)
    m = np.where(x < 1, 1.5 * x**3 - 2.5 * x**2 + 1, np.where(x < 2, -.5 * x**3 + 2.5 * x**2 - 4 * x + 2, 0))
    return (m / m.sum(1, keepdims=True)).astype(np.float32)


def resize(a, h, w):
    return np.einsum('ij,jkc,lk->ilc', cubic(a.shape[0], h), a, cubic(a.shape[1], w), optimize=True)


def lock(x, small, rounds=30):  # until x shrinks back to the small picture
    for _ in range(rounds):
        x = x + resize(small - resize(x, *small.shape[:2]), *x.shape[:2])
    return np.clip(x, 0, 1)


def to_img(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))


def enlarge(small, times, nets):
    h, w = small.shape[0] * times, small.shape[1] * times
    total = 0
    with tempfile.TemporaryDirectory() as tmp:
        src, out = Path(tmp, 'in.png'), Path(tmp, 'out.png')
        for k in range(8):
            to_img(np.rot90(small, k % 4)[:, ::-1 if k > 3 else 1]).save(src)
            for name, scale in NETS:
                out.unlink(missing_ok=True)  # so a run that writes nothing stops here
                run = subprocess.run([str(nets / 'realesrgan-ncnn-vulkan.exe'), '-i', str(src), '-o', str(out), '-n', name, '-s', str(scale or times)], capture_output=True, text=True, cwd=nets)
                if not out.exists():
                    sys.exit(run.stderr)
                big = np.asarray(Image.open(out).convert('RGB'), np.float32) / 255
                total = total + resize(np.rot90(big[:, ::-1 if k > 3 else 1], -(k % 4)), h, w)
    return lock(total / (8 * len(NETS)), small)


def bleed(rgb, a):  # the colour of a cut-out's rim goes on under the see-through part, so no grey line appears round the box
    solid = np.pad(a > .5, ((24, 24), (24, 24), (0, 0))).astype(np.float32)
    rgb = np.pad(rgb, ((24, 24), (24, 24), (0, 0)))
    colour, weight = rgb * solid, solid
    for _ in range(24):
        near = [(np.roll(colour, s, (0, 1)), np.roll(weight, s, (0, 1))) for s in ((0, 1), (0, -1), (1, 0), (-1, 0))]
        c, n = sum(p[0] for p in near), sum(p[1] for p in near)
        fresh = (weight == 0) & (n > 0)
        colour, weight = np.where(fresh, c / np.maximum(n, 1), colour), np.where(fresh, 1, weight)
    return np.where(solid > 0, rgb, np.where(weight > 0, colour, .5))[24:-24, 24:-24]


def inside(a):  # 1 where the picture is solid and so are its neighbours
    s = np.pad(a > .98, ((1, 1), (1, 1), (0, 0)))
    return np.min([np.roll(s, (y, x), (0, 1)) for y in (-1, 0, 1) for x in (-1, 0, 1)], 0)[1:-1, 1:-1].astype(np.float32)


def like(a, b):  # dB: how near two pictures are on average, higher is nearer
    return 10 * np.log10(1 / max(float(((a - b) ** 2).mean()), 1e-9))


if __name__ == '__main__':
    if len(sys.argv) != 5 or sys.argv[3] not in ('2', '3'):
        sys.exit(__doc__)
    file, out, times, nets = sys.argv[1], sys.argv[2], int(sys.argv[3]), Path(sys.argv[4]).resolve()
    im = Image.open(file)
    rgba = im.convert('RGBA')
    if im.info.get('icc_profile'):
        rgb = ImageCms.profileToProfile(im.convert('RGB'), ImageCms.ImageCmsProfile(io.BytesIO(im.info['icc_profile'])), ImageCms.createProfile('sRGB'))
        rgb.putalpha(rgba.getchannel('A'))
        rgba = rgb
    px = np.asarray(rgba.crop(rgba.getchannel('A').getbbox()), np.float32) / 255
    a = px[..., 3:]
    big = enlarge(bleed(px[..., :3], a), times, nets)
    small = np.concatenate([px[..., :3] * a, a], 2)
    plain, whole = np.clip(resize(small, *big.shape[:2]), 0, 1), np.clip(resize(inside(a), *big.shape[:2]), 0, 1)
    both = np.concatenate([big * plain[..., 3:], plain[..., 3:]], 2) * whole + plain * (1 - whole)
    big_a = np.where(both[..., 3:] < .02, 0, both[..., 3:])
    done = Image.fromarray((np.concatenate([np.where(big_a > 0, np.minimum(both[..., :3] / np.maximum(big_a, .02), 1), big), big_a], 2) * 255 + .5).astype(np.uint8))
    d = np.asarray(done, np.float32) / 255  # what the file will hold
    d[..., :3] *= d[..., 3:]
    back = like(resize(d, *px.shape[:2]), small)
    print(f'{Path(out).name}: {done.width} wide, shrunk back it is the original to {back:.1f} dB')
    if back < 40:
        sys.exit('not the same picture any more: not written')
    done.save(out)
