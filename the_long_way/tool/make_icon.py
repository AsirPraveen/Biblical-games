"""Draws the app icon as pixel art: python -I tool/make_icon.py [preview.png]"""
import math, sys

N, S = 36, 3  # a 36 pixel grid on Android's 108 unit icon
def blank(): return [[None] * N for _ in range(N)]
back, front = blank(), blank()
for y in range(N):
    for x in range(N):
        back[y][x] = '#0F0B2A' if y < 10 else '#1A1442' if y < 17 else '#2A1F57'
for x, y in [(9, 8), (13, 11), (26, 9), (24, 14), (10, 15), (28, 16), (5, 5), (31, 4), (18, 4)]:
    back[y][x] = '#F3E7CC'
def dune(top, colour, grid):
    for x in range(N):
        for y in range(round(top(x)), N): grid[y][x] = colour
dune(lambda x: 22 + 1.8 * math.sin(x / 5), '#6E4A5B', back)
for y in range(0, 26):  # the pillar of fire, out of the top of the picture
    sway = round(math.sin(y / 3.4) * .7)
    for wide, colour in [(4, '#A83A2E'), (3, '#E8692F'), (2, '#F7A83B'), (1, '#FFE9A8')]:
        for x in range(18 - wide, 18 + wide): front[y][x + sway] = colour
dune(lambda x: 24.5 + 1.6 * math.sin(x / 6 + 2.6), '#D99A58', front)
dune(lambda x: 28.5 + 1.2 * math.sin(x / 4 + 1), '#B8743F', front)
person = [' ww ', 'wssw', ' ss ', 'rrrr', 'rrrr', 'rrrr', ' dd ']
for left, foot, robe in [(9, 29, '#2F6F8F'), (14, 30, '#7A2E3A'), (23, 29, '#3E6B45')]:
    ink = {'w': '#F3E7CC', 's': '#B9794F', 'r': robe, 'd': '#2A1B2E'}
    for j, row in enumerate(person):
        for i, c in enumerate(row):
            if c != ' ': front[foot - len(person) + j][left + i] = ink[c]

def save(name, grid):
    paths = {}
    for y, row in enumerate(grid):
        x = 0
        while x < N:
            end = x
            while end < N and row[end] == row[x]: end += 1
            if row[x]: paths.setdefault(row[x], []).append(
                f'M{x*S},{y*S}h{(end-x)*S}v{S}h-{(end-x)*S}z')
            x = end
    with open(f'android/app/src/main/res/drawable/{name}.xml', 'w', newline='\n') as f:
        f.write('<vector xmlns:android="http://schemas.android.com/apk/res/android" '
                'android:width="108dp" android:height="108dp" '
                'android:viewportWidth="108" android:viewportHeight="108">\n')
        for colour, d in paths.items():
            f.write(f'  <path android:fillColor="{colour}" android:pathData="{"".join(d)}" />\n')
        f.write('</vector>\n')
save('icon_back', back); save('icon_front', front)
if len(sys.argv) > 1:
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (N * 10, N * 10)); d = ImageDraw.Draw(im)
    for grid in (back, front):
        for y in range(N):
            for x in range(N):
                if grid[y][x]: d.rectangle([x*10, y*10, x*10+9, y*10+9], fill=grid[y][x])
    mask = Image.new('L', im.size); ImageDraw.Draw(mask).ellipse([60, 60, 300, 300], fill=255)
    out = Image.new('RGB', im.size, '#888'); out.paste(im, mask=mask); out.save(sys.argv[1])
