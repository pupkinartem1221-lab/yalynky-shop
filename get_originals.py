"""Download the original Yalynky Shop photos and rebuild img/w exactly as in the original session:
1) 35 photos from the source shop + 4 Unsplash backgrounds (same URLs),
2) convert to webp (PIL, quality 78, method 6; dec-* max 800 px wide, c-*/s-* max 600),
3) blur the competitor's green logo with the final blurlogo.py + sleeve2.py logic (webp quality 80).
logo.webp is left as it is (the original logo was the owner's own upload, not on any site).
Usage: python3 get_originals.py <repo_dir> [cache_dir]"""
import cv2, numpy as np, glob, os, shutil, sys, subprocess, tempfile
from PIL import Image

REPO = os.path.abspath(sys.argv[1])
CACHE = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else tempfile.mkdtemp(prefix='yal_')
P = os.path.join(CACHE, 'p') + '/'; U = os.path.join(CACHE, 'u') + '/'
D = os.path.join(REPO, 'img', 'w') + '/'
BK = os.path.join(CACHE, 'w-orig') + '/'
for d in (P, U, D, BK): os.makedirs(d, exist_ok=True)
SKIP = ('c-', 's-', 'hero', 'banner', 'logo', 'pot-snow')
B = 'https://xn--80apgcl9h.com.ua/wp-content/uploads/'
PHOTOS = """kov-green.jpg 2026/08/IMG_4188-600x600.jpg
kov-green2.jpg 2026/08/IMG_0777_decorated_1200x1600-600x600.jpg
fin-green.jpg 2026/08/finska_green-600x600.jpg
fin-green2.jpg 2026/08/finska_green2-600x600.jpg
vid-green.jpg 2026/08/IMG_4597-600x600.jpg
vid-green2.jpg 2026/08/videnska_green2-600x600.jpg
santa.jpg 2026/10/IMG_5116-600x600.jpg
santa2.jpg 2026/10/IMG_0824_decorated_1200x1600-600x600.jpg
kov-blue.jpg 2026/08/IMG_4345-600x600.jpg
kov-blue2.jpg 2026/08/IMG_0790_decorated_1200x1600-600x600.jpg
fin-blue.jpg 2026/08/IMG_4429-600x600.jpg
fin-blue2.jpg 2026/08/IMG_0795_decorated_1200x1600-600x600.jpg
lap-blue.jpg 2026/08/IMG_5618_4-600x600.jpg
lap-blue2.jpg 2026/08/IMG_0845_decorated_1200x1600-600x600.jpg
kov2-blue.jpg 2026/08/IMG_4684-600x600.jpg
kov2-blue2.jpg 2026/08/IMG_0809_decorated_1200x1600-600x600.jpg
ver-snow.jpg 2026/08/IMG_5034-600x600.jpg
ver-snow2.jpg 2026/08/IMG_0821_decorated_1200x1600-600x600.jpg
kov-snow.jpg 2026/08/IMG_5064-600x600.jpg
kov-snow2.jpg 2026/08/IMG_0823_decorated_1200x1600-600x600.jpg
bel-snow.jpg 2026/10/IMG_4662-600x600.jpg
bel-snow2.jpg 2026/10/IMG_0807_decorated_1200x1600-600x600.jpg
pot-snow.jpg 2026/08/IMG_0813-gray-background-600x600.jpg
pot-snow2.jpg 2026/08/IMG_0823-gray-background-600x600.jpg
dec-green.jpg 2026/08/IMG_0777_decorated_1200x1600.jpg
dec-blue.jpg 2026/08/IMG_0790_decorated_1200x1600.jpg
dec-snow.jpg 2026/08/IMG_0821_decorated_1200x1600.jpg
dec-santa.jpg 2026/10/IMG_0824_decorated_1200x1600.jpg
c-green.webp 2026/09/yalynka-colour-branch-green-20260902.webp
c-blue.webp 2026/09/yalynka-colour-branch-blue-20260902.webp
c-snow.webp 2026/09/yalynka-colour-branch-snow-20260902.webp
c-two.webp 2026/09/yalynka-colour-branch-two-colour-20260902.webp
s-green.webp 2026/09/yalynka-showcase-foliage-green-pe-20260904.webp
s-blue.webp 2026/09/yalynka-showcase-foliage-blue-pe-20260904.webp
s-snow.webp 2026/09/yalynka-showcase-foliage-snow-pe-20260904.webp"""
UNSPLASH = [('hero', 'photo-1512474932049-78ac69ede12c', 1800), ('hero-m', 'photo-1512474932049-78ac69ede12c', 900),
            ('banner', 'photo-1545622783-b3e021430fee', 1500), ('banner-m', 'photo-1545622783-b3e021430fee', 800)]

def fetch(url, out):
    if os.path.exists(out) and os.path.getsize(out) > 0: return 'cached'
    r = subprocess.run(['curl', '-s', '-L', '-A', 'Mozilla/5.0', '-o', out, '-w', '%{http_code}', url], capture_output=True, text=True)
    return r.stdout

def sleeve_box(img):
    H, W = img.shape[:2]
    (cx, cy), R = biggest_left(green(img, True), W, H); R = max(R, W * .045)
    x0, y0, x1, y1 = [int(v) for v in (max(0, cx - 6 * R), max(0, cy - 1.5 * R), max(1, cx - .5 * R), min(H, cy + 8.5 * R))]
    z = img[y0:y1, x0:x1].astype(int)
    b, g, r = z[..., 0], z[..., 1], z[..., 2]
    mx, mn = z.max(2), z.min(2)
    white = ((mn >= 150) & (mx - mn <= 40)).astype(np.uint8)
    k = max(3, int(R * .35)) | 1
    near = cv2.dilate(white, np.ones((k, k), np.uint8))
    sat = (mx - mn) / np.maximum(mx, 1)
    ink = ((g - r >= 24) & (g - b >= -8) & (sat >= .15) & (mx >= 85) & (near > 0)).astype(np.uint8) * 255
    ink = cv2.morphologyEx(ink, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(cv2.dilate(ink, np.ones((5, 5), np.uint8)))
    boxes = []
    full = np.zeros((H, W), np.uint8)
    for i in range(1, n):
        bx, by, bw, bh, a = st[i]
        if a < R * R * .04: continue
        boxes.append((x0 + bx, y0 + by, x0 + bx + bw, y0 + by + bh))
        full[y0:y1, x0:x1][lab == i] = 255
    sleeve_box.mask = full
    return boxes, R


def green(img, strict):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    h, s, v = [hsv[..., i].astype(int) for i in range(3)]
    b, g, r = [img[..., i].astype(int) for i in range(3)]
    if strict:
        m = (h >= 38) & (h <= 80) & (s >= 110) & (v >= 120) & (g - r >= 45) & (g - b >= 25)
    else:
        m = (h >= 35) & (h <= 85) & (s >= 70) & (v >= 105) & (g - r >= 22) & (g - b >= 8)
    return m.astype(np.uint8) * 255

def biggest_left(m, W, H):
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    best = None
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if x > W * .62 or y < H * .2 or y > H * .6: continue
        if best is None or a > best[1]: best = (i, a)
    if not best: return None
    pts = np.column_stack(np.where(lab == best[0]))[:, ::-1].astype(np.float32)
    return cv2.minEnclosingCircle(pts)

def zone_bbox(m, x0, y0, x1, y1, W, H, min_area):
    x0, y0, x1, y1 = [int(max(0, v)) for v in (x0, y0, x1, y1)]
    x1, y1 = min(W, x1), min(H, y1)
    if x1 <= x0 or y1 <= y0: return None
    sub = m[y0:y1, x0:x1].copy()
    sub = cv2.morphologyEx(sub, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(sub)
    boxes = [st[i] for i in range(1, n) if st[i][4] >= min_area]
    if not boxes: return None
    xs = [b[0] for b in boxes]; ys = [b[1] for b in boxes]
    xe = [b[0] + b[2] for b in boxes]; ye = [b[1] + b[3] for b in boxes]
    return (x0 + min(xs), y0 + min(ys), x0 + max(xe), y0 + max(ye))

def process(path, out_mask=None):
    img = cv2.imread(path); H, W = img.shape[:2]
    c = biggest_left(green(img, True), W, H)
    if not c: return None
    (cx, cy), R = c
    R = max(R, W * .045)
    mask = np.zeros((H, W), np.uint8)
    # 1) chest circle — generous ellipse
    cv2.ellipse(mask, (int(cx), int(cy)), (int(R * 1.55), int(R * 1.6)), 0, 0, 360, 255, -1)
    found = ['chest']
    # 2) cap badge — above the face: the best single blob of a plausible size
    capz = green(img, False)
    x0, y0, x1, y1 = [int(v) for v in (max(0, cx - 2.2 * R), max(0, cy - 7.5 * R), min(W, cx + 1.8 * R), max(1, cy - 2.8 * R))]
    if y1 > y0 and x1 > x0:
        sub = cv2.morphologyEx(capz[y0:y1, x0:x1], cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        n, lab, st, cen = cv2.connectedComponentsWithStats(sub)
        best = None
        for i in range(1, n):
            bx, by, bw, bh, a = st[i]
            if a < R * R * .06 or bw > 2.2 * R or bh > 1.8 * R: continue
            if best is None or a > st[best][4]: best = i
        if best is not None:
            bx, by, bw, bh, a = st[best]; pad = R * .35
            ccx, ccy = x0 + bx + bw / 2, y0 + by + bh / 2
            cv2.ellipse(mask, (int(ccx), int(ccy)), (int(min(bw / 2 + pad, 1.3 * R)), int(min(bh / 2 + pad, 1.1 * R))), 0, 0, 360, 255, -1)
            found.append('cap')
    # 3) sleeve print — green ink on the white sleeve
    bbs, _ = sleeve_box(img)
    if bbs:
        k = max(3, int(R * .45)) | 1
        mask = np.maximum(mask, cv2.dilate(sleeve_box.mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))))
    if bbs: found.append('sleeve x%d' % len(bbs))
    # 4) manual boxes for photos where the sleeve print is grey, not green (600px images)
    MANUAL = {'kov-snow.webp': (59, 244, 86, 330), 'fin-green.webp': (26, 244, 52, 330), 'kov-snow2.webp': (59, 248, 86, 330)}
    mb = MANUAL.get(os.path.basename(path))
    if mb:
        cv2.rectangle(mask, mb[:2], mb[2:], 255, -1); found.append('manual')
    # feathered blend with a strong blur
    feather = cv2.GaussianBlur(mask, (0, 0), R * .25).astype(np.float32)[..., None] / 255.
    blur = cv2.GaussianBlur(img, (0, 0), R * .45)
    blur = cv2.GaussianBlur(blur, (0, 0), R * .3)
    out = (img * (1 - feather) + blur * feather).astype(np.uint8)
    if out_mask is not None: out_mask.append((os.path.basename(path), mask))
    return out, found


if __name__ == '__main__':
    bad = []
    for line in PHOTOS.splitlines():
        name, path = line.split()
        code = fetch(B + path, P + name); print(code, name, os.path.getsize(P + name) if os.path.exists(P + name) else 0)
        if code not in ('200', 'cached'): bad.append(name)
    for n, pid, w in UNSPLASH:
        code = fetch(f'https://images.unsplash.com/{pid}?w={w}&q=80', U + n + '.jpg'); print(code, n + '.jpg')
        if code not in ('200', 'cached'): bad.append(n)
    if bad: sys.exit('DOWNLOAD FAILED: ' + ', '.join(bad))
    # 2) convert exactly like the original session (logo excluded: kept as is)
    for f in sorted(glob.glob(P + '*.jpg') + glob.glob(P + '*.webp') + glob.glob(U + '*.jpg')):
        im = Image.open(f).convert('RGB')
        base = os.path.splitext(os.path.basename(f))[0]
        mw = 800 if base.startswith('dec-') else (600 if base.startswith(('c-', 's-')) else 10000)
        if im.width > mw: im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
        im.save(D + base + '.webp', 'WEBP', quality=78, method=6)
    # 3) blur the competitor's logo (final blurlogo.py logic)
    files = [f for f in sorted(glob.glob(D + '*.webp')) if not os.path.basename(f).startswith(SKIP)]
    for f in files:
        name = os.path.basename(f)
        src = BK + name
        shutil.copy(f, src)
        res = process(src)
        if not res: print('NO LOGO', name); continue
        out, found = res
        cv2.imwrite(f, out, [cv2.IMWRITE_WEBP_QUALITY, 80])
        print(name, found)
    print('done:', len(glob.glob(D + '*.webp')), 'webp in img/w')
