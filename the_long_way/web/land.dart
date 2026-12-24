/// Paints the ground of a whole map as one picture, pixel by pixel, so that
/// grass, sand, paths, water and rock meet in soft, broken edges and not in
/// squares. Painted once on arriving, then only copied to the screen.
library;

import 'dart:js_interop';
import 'dart:math';
import 'dart:typed_data';

import 'package:web/web.dart'
    show CanvasRenderingContext2D, HTMLCanvasElement, ImageData, document;

import 'art.dart';

/// Repeating noise from 0 to 1, on a 128 pixel square.
class _Noise {
  _Noise(int seed, int cell) {
    final r = Random(seed), n = 128 ~/ cell;
    final at = [for (var i = 0; i < n * n; i++) r.nextDouble()];
    double smooth(double t) => t * t * (3 - 2 * t);
    for (var y = 0; y < 128; y++) {
      for (var x = 0; x < 128; x++) {
        final cx = x ~/ cell, cy = y ~/ cell;
        final fx = smooth(x % cell / cell), fy = smooth(y % cell / cell);
        double p(int i, int j) => at[(cy + j) % n * n + (cx + i) % n];
        final top = p(0, 0) + (p(1, 0) - p(0, 0)) * fx;
        final low = p(0, 1) + (p(1, 1) - p(0, 1)) * fx;
        _v[y * 128 + x] = top + (low - top) * fy;
      }
    }
  }
  final _v = Float64List(128 * 128);
  double at(int x, int y) => _v[(y & 127) * 128 + (x & 127)];
}

final _white = _Noise(7, 1), _fine = _Noise(11, 4);
final _mid = _Noise(23, 16), _broad = _Noise(41, 64);

/// Ordered dither, which gives in-between shades that still look like pixels.
const _bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

int _abgr(String hex) {
  final v = int.parse(hex.substring(1), radix: 16);
  return 0xFF000000 | (v & 0xFF) << 16 | (v & 0xFF00) | (v >> 16 & 0xFF);
}

List<int> _ramp(List<String> hex) => [for (final h in hex) _abgr(h)];

final _ramps = {
  '.': _ramp(['#c4955a', '#d1a467', '#dcb277', '#e4bf88', '#eecd9c']),
  '"': _ramp(['#4c7038', '#5f8341', '#75964a', '#8ba956', '#a6bf68']),
  '=': _ramp(['#a97c4f', '#b98c5c', '#c69b69', '#d1a978', '#dcb98b']),
  ':': _ramp(['#a3763a', '#bd9047', '#d1a854', '#e2bf69', '#f1d68a']),
  'v': _ramp(['#56632f', '#667438', '#788642', '#8b974d', '#a0a85c']),
  '~': _ramp(['#1d4f6b', '#24607a', '#2f748b', '#43909d', '#6db8b6']),
  'z': _ramp(['#454c33', '#525b3d', '#616b49', '#757e56', '#939b6b']),
  's': _ramp(['#6b5a55', '#7d6a60', '#8f7b6c', '#a18d7b', '#b8a48f']),
  '^': _ramp(['#8d5c43', '#9f6b4c', '#b07b57', '#c08c65', '#d19f77']),
};
final _face = _ramp(['#4b2f2c', '#5f3d34', '#74493b', '#8a5944', '#a06b50']);
final _foam = _abgr('#e2f1e6'), _shallow = _abgr('#9fd6cd');
final _lip = _abgr('#ebc79b'), _root = _abgr('#33533a');

int _shade(int c, double by) {
  int part(int shift) =>
      ((c >> shift & 0xFF) * by).round().clamp(0, 255) << shift;
  return 0xFF000000 | part(16) | part(8) | part(0);
}

const _kinds = '."=:v~zs^';

/// Which kind of open ground a tile is, or null for floors, walls and roofs.
String? _kind(String t) => switch (t) {
  ',' => '.',
  '%' => '~',
  _ => _kinds.contains(t) ? t : null,
};

/// Roof, wall, window and door.
const _house = 'RWwD';

/// The ground a tile shows: its own, or whatever a tall thing stands on.
String _base(String t, int x, int y, String Function(int, int, String) under) =>
    t == 'u' || tall(t, 0, 0) != null ? under(x, y, t) : t;

/// [tile] gives any tile, and [under] the ground beneath something standing on
/// it. [mx] and [my] tiles are added around the map.
HTMLCanvasElement paintLand(
  int width,
  int height,
  int mx,
  int my,
  String Function(int x, int y) tile,
  String Function(int x, int y, String t) under,
) {
  final tw = width + mx * 2, th = height + my * 2;
  final w = tw * 16, h = th * 16;
  final real = List.filled(tw * th, '.'), bare = List.filled(tw * th, '');
  final kind = Uint8List(tw * th);
  for (var y = 0; y < th; y++) {
    for (var x = 0; x < tw; x++) {
      final t = tile(x - mx, y - my);
      real[y * tw + x] = t;
      final base = _base(t, x - mx, y - my, under);
      bare[y * tw + x] = _kind(base) == null && !_house.contains(t) ? base : '';
      final k = _kind(base) ?? _kind(under(x - mx, y - my, t)) ?? '.';
      kind[y * tw + x] = _kinds.indexOf(k);
    }
  }
  int kindAt(int x, int y) =>
      kind[y.clamp(0, th - 1) * tw + x.clamp(0, tw - 1)];

  // How far each water tile is from land, up to three tiles.
  final wet = {5, 6};
  final deep = Float64List(tw * th);
  for (var y = 0; y < th; y++) {
    for (var x = 0; x < tw; x++) {
      if (!wet.contains(kindAt(x, y))) continue;
      var d = 3;
      for (var j = -2; j <= 2; j++) {
        for (var i = -2; i <= 2; i++) {
          if (!wet.contains(kindAt(x + i, y + j))) {
            d = min(d, max(i.abs(), j.abs()));
          }
        }
      }
      deep[y * tw + x] = d.toDouble();
    }
  }
  double deepAt(int x, int y) =>
      deep[y.clamp(0, th - 1) * tw + x.clamp(0, tw - 1)];

  // First, what each pixel is, how near it is to something else, and what.
  final what = Uint8List(w * h), other = Uint8List(w * h);
  final edge = Float32List(w * h), depth = Float32List(w * h);
  final share = Float64List(_kinds.length);
  for (var y = 0; y < h; y++) {
    for (var x = 0; x < w; x++) {
      final i = y * w + x;
      final gx =
          (x + .5) / 16 -
          .5 +
          (_fine.at(x, y) - .5) * .34 +
          (_mid.at(x + 40, y) - .5) * .3;
      final gy =
          (y + .5) / 16 -
          .5 +
          (_fine.at(x + 64, y + 31) - .5) * .34 +
          (_mid.at(x, y + 77) - .5) * .3;
      final tx = gx.floor(), ty = gy.floor();
      final fx = gx - tx, fy = gy - ty;
      final a = kindAt(tx, ty), b = kindAt(tx + 1, ty);
      final c = kindAt(tx, ty + 1), d = kindAt(tx + 1, ty + 1);
      if (wet.contains(a) || wet.contains(b) || wet.contains(d)) {
        depth[i] =
            (deepAt(tx, ty) * (1 - fx) + deepAt(tx + 1, ty) * fx) * (1 - fy) +
            (deepAt(tx, ty + 1) * (1 - fx) + deepAt(tx + 1, ty + 1) * fx) * fy;
      }
      if (a == b && a == c && a == d) {
        what[i] = other[i] = a;
        edge[i] = 1;
        continue;
      }
      share[a] = share[b] = share[c] = share[d] = 0;
      share[a] += (1 - fx) * (1 - fy);
      share[b] += fx * (1 - fy);
      share[c] += (1 - fx) * fy;
      share[d] += fx * fy;
      var best = a, next = -1;
      for (final k in [b, c, d]) {
        if (share[k] > share[best]) best = k;
      }
      for (final k in [a, b, c, d]) {
        if (k != best && (next < 0 || share[k] > share[next])) next = k;
      }
      what[i] = best;
      other[i] = next;
      edge[i] = share[best] - share[next];
    }
  }

  // Then its colour.
  final out = Uint32List(w * h);
  const rock = 8, tallness = 13;
  final toFoot = Uint8List(w); // Rows of rock still below, in each column.
  for (var y = h - 1; y >= 0; y--) {
    for (var x = 0; x < w; x++) {
      final i = y * w + x, k = what[i], e = edge[i];
      final dither = (_bayer[(y & 3) * 4 + (x & 3)] / 16 - .47) * .9;
      final white = _white.at(x, y), broad = _broad.at(x, y);
      final mid = _mid.at(x, y), fine = _fine.at(x, y);
      final ramp = _ramps[_kinds[k]]!;
      int pick(double level) =>
          ramp[(level + dither).round().clamp(0, ramp.length - 1)];
      var c = 0;
      if (k != rock) toFoot[x] = 0;
      switch (k) {
        case 0: // Sand, blown into ripples.
          var v = 1.1 + broad * 1.6 + mid * .9;
          final ripple = sin(y * .85 + mid * 9 + x * .16);
          if (broad > .42 && ripple > .72) v += .8;
          if (broad > .42 && ripple < -.86) v -= .7;
          if (white > .985) v -= 1.4;
          c = pick(v);
          if (wet.contains(other[i])) {
            if (e < .5) c = _shade(c, .84);
          } else if (other[i] == rock && e < .5) {
            c = _shade(c, .92);
          }
        case 1 || 4: // Grass, and the tangle animals hide in.
          var v = .8 + broad * 1.7 + mid * 1.1;
          final blade = _white.at(x + (y ~/ 3) * 5, y ~/ 3);
          if (blade > .84) v += 1.1;
          if (blade < .13) v -= 1.1;
          c = pick(v);
          final low = other[i] != 1 && other[i] != 4;
          if (low && e < .16) c = _root;
          if (low && e >= .16 && e < .34 && blade > .5) c = ramp[4];
        case 2: // Trodden earth, darker where its edges crumble.
          var v = 1.7 + mid * 1.2 + (broad - .5);
          if (sin(y * .5 + fine * 5) > .9) v -= .8;
          if (white > .97) v += 1.2;
          if (white < .02) v -= 1.3;
          if (e < .24) v -= 1.3;
          c = pick(v);
        case 3: // Barley in rows.
          final row = (x + (mid * 3).floor()) % 4;
          var v =
              1.2 +
              broad * 1.2 +
              (row == 0
                  ? -1.2
                  : row == 2
                  ? 1.2
                  : .3);
          if (_white.at(x, y ~/ 4) > .8) v += 1;
          if (e < .2) v -= 1.2;
          c = pick(v);
        case 5 || 6: // Water: deep, then shallow, then foam.
          final d = depth[i];
          var v = 3.7 - d * 1.35 + (mid - .5) * 1.1;
          if (sin(y * .7 + mid * 11) > .93 && fine > .5) v += 1;
          c = pick(v);
          if (!wet.contains(other[i])) {
            if (e < .13) {
              c = k == 5 ? _foam : ramp[4];
            } else if (e < .3 && k == 5) {
              c = _shallow;
            }
          }
        case 7: // The floor of the sea.
          var v = .9 + broad * 1.7 + mid * 1.2;
          if (sin(y * .6 + mid * 8) > .8) v += .7;
          if (white > .985) v = 4.4;
          c = pick(v);
          if (wet.contains(other[i]) && e < .4) c = _shade(c, .8);
        default: // Rock: a lit top, and a face where it drops away.
          if (toFoot[x] < 40) toFoot[x]++;
          final up = toFoot[x];
          final cut = tallness + (fine * 3).floor();
          final open = y == h - 1 || up > 30;
          if (!open && up <= cut) {
            final streak = _white.at(x ~/ 3, 5);
            var v = up / cut * 3.4 - .3 + (streak - .5) * 1.8;
            if ((up + (mid * 4).floor()) % 5 == 0) v -= 1.2;
            c = up == cut
                ? _lip
                : _face[(v + dither).round().clamp(0, _face.length - 1)];
          } else {
            var v = 1 + broad * 1.5 + mid * 1.3;
            final layer = (y + (mid * 13).floor()) % 9;
            if (layer == 0) v -= 1.5;
            if (layer == 1) v += .9;
            if (white > .96) v -= .9;
            c = pick(v);
            if (e < .14) c = _lip;
          }
      }
      out[i] = c;
    }
  }

  // High ground throws its shadow down and to the right.
  for (var y = h - 1; y >= 0; y--) {
    for (var x = w - 1; x >= 0; x--) {
      final i = y * w + x;
      if (what[i] == rock) continue;
      var dark = false;
      for (var s = 1; s <= 5 && !dark; s++) {
        final sx = x - s, sy = y - s;
        dark = sx >= 0 && sy >= 0 && what[sy * w + sx] == rock;
      }
      if (dark) out[i] = _shade(out[i], .74);
    }
  }

  final canvas = document.createElement('canvas') as HTMLCanvasElement
    ..width = w
    ..height = h;
  final ctx = canvas.getContext('2d')! as CanvasRenderingContext2D;
  ctx.putImageData(
    ImageData(Uint8ClampedList.view(out.buffer).toJS, w, h.toJS),
    0,
    0,
  );
  String look(List<String> from, int x, int y) =>
      x < 0 || y < 0 || x >= tw || y >= th ? ' ' : from[y * tw + x];
  _dress(ctx, tw, th, (x, y) => look(real, x, y), (x, y) => look(bare, x, y));
  return canvas;
}

/// Buildings, floors, shadows and small things lying about.
void _dress(
  CanvasRenderingContext2D ctx,
  int tw,
  int th,
  String Function(int, int) at,
  String Function(int, int) bare,
) {
  void box(String c, num x, num y, num w, num h, [double alpha = 1]) {
    ctx
      ..globalAlpha = alpha
      ..fillStyle = c.toJS
      ..fillRect(x, y, w, h)
      ..globalAlpha = 1;
  }

  const ink = '#1a1020';
  for (var y = 0; y < th; y++) {
    for (var x = 0; x < tw; x++) {
      final t = at(x, y), sx = x * 16, sy = y * 16;
      final v = ((x * 3747 + y * 6682 + x * y * 97) >> 3) & 15;
      // Floors first, then shadows, so that whatever comes next covers them.
      if (bare(x, y) case final floor when floor.isNotEmpty) {
        ctx.drawImage(ground(floor, v, 0), sx, sy);
      }
      if (_house.contains(t) && !_house.contains(at(x + 1, y))) {
        final from = _house.contains(at(x, y - 1)) ? 0 : 6;
        final foot = _house.contains(at(x, y + 1)) ? 16 : 19;
        box(ink, sx + 16, sy + from, 5, foot - from, .26);
      }
      switch (t) {
        case 'P' || 'A' || 'T' || 'o' || 'b':
          final (w, rise) = switch (t) {
            'P' => (22, 7),
            'A' => (24, 7),
            'T' => (34, 6),
            _ => (15, 4),
          };
          for (var k = 0; k < rise; k++) {
            final half = w / 2 * sqrt(1 - pow((k + .5) / rise * 2 - 1, 2));
            box(ink, (sx + 12 - half).round(), sy + 10 + k, half * 2, 1, .26);
          }
        case '"' when v % 5 == 0:
          final c = const ['#f0a08a', '#f7dc85', '#efe6f5'][(x + y) % 3];
          for (final (dx, dy) in [(3, 5), (10, 9), (6, 12)]) {
            box('#3f6335', sx + dx, sy + dy + 1, 1, 2);
            box(c, sx + dx - 1, sy + dy, 3, 1);
            box(c, sx + dx, sy + dy - 1, 1, 3);
            box('#d08a3a', sx + dx, sy + dy, 1, 1);
          }
        case ',':
          for (final (dx, dy, w) in [(3, 5, 4), (10, 11, 3), (11, 3, 2)]) {
            box(ink, sx + dx + 1, sy + dy + 2, w, 1, .25);
            box('#a5825f', sx + dx, sy + dy, w, 2);
            box('#cdae88', sx + dx, sy + dy, w - 1, 1);
          }
        case '.' when v == 3 && (x + y) % 3 == 0:
          // A dry tuft.
          for (final (i, l) in [3, 5, 4, 6, 3].indexed) {
            box(
              i.isEven ? '#9a8a4a' : '#b9a55e',
              sx + 5 + i,
              sy + 12 - l,
              1,
              l,
            );
          }
        case 's' when v == 2:
          box('#ead9c6', sx + 5, sy + 9, 3, 2);
          box('#c9a98f', sx + 6, sy + 10, 2, 1);
        case 's' when v == 3 || v == 9:
          for (var i = 0; i < 3; i++) {
            box('#4f7f62', sx + 6 + i * 2, sy + 6 - i % 2 * 2, 1, 6);
          }
      }
      if (_house.contains(t)) _building(box, t, x, y, v, at);
    }
  }
  // Walls indoors stand up from the floor.
  for (var y = 0; y < th; y++) {
    for (var x = 0; x < tw; x++) {
      if (!'in'.contains(at(x, y))) continue;
      if ('in '.contains(at(x, y + 1)) || y + 1 >= th) continue;
      box(ink, x * 16, y * 16 + 16, 16, 4, .3);
      box(ink, x * 16, y * 16 + 13, 16, 3, .35);
    }
  }
}

typedef _Box = void Function(String c, num x, num y, num w, num h, [double a]);

/// Mud brick, plastered and whitened by the sun, with a flat roof to sit on.
void _building(
  _Box box,
  String t,
  int x,
  int y,
  int v,
  String Function(int, int) at,
) {
  final sx = x * 16, sy = y * 16;
  bool roof(int dx, int dy) => at(x + dx, y + dy) == 'R';
  bool wall(int dx) => _house.contains(at(x + dx, y));
  final r = Random(x * 91 + y * 57);
  if (t == 'R') {
    box('#d3a273', sx, sy, 16, 16);
    for (var i = 0; i < 9; i++) {
      final c = i.isEven ? '#c79466' : '#deb185';
      box(c, sx + r.nextInt(13), sy + r.nextInt(16), 2 + r.nextInt(4), 1);
    }
    if (roof(-1, 0) && roof(1, 0) && roof(0, 1) && v % 3 == 0) {
      if (v.isEven) {
        // A reed mat, for the cool of the evening.
        box('#1a1020', sx + 2, sy + 5, 13, 9, .2);
        box('#b98f4e', sx + 1, sy + 4, 13, 9);
        for (var i = 0; i < 13; i += 3) {
          box('#8f3f3a', sx + 1 + i, sy + 4, 1, 9);
        }
      } else {
        // Figs drying on a tray.
        box('#1a1020', sx + 3, sy + 5, 11, 8, .2);
        box('#8a5a38', sx + 2, sy + 4, 11, 8);
        for (var i = 0; i < 6; i++) {
          box('#6f3f5f', sx + 3 + i % 3 * 3, sy + 5 + i ~/ 3 * 3, 2, 2);
        }
      }
    }
    // A low wall runs round the roof.
    if (!roof(0, -1)) {
      box('#f2d6ad', sx, sy, 16, 3);
      box('#a87650', sx, sy + 3, 16, 2);
    }
    if (!roof(-1, 0)) {
      box('#f2d6ad', sx, sy, 3, 16);
      box('#b58359', sx + 3, sy + 3, 1, 13);
    }
    if (!roof(1, 0)) {
      box('#e3c094', sx + 13, sy, 3, 16);
      box('#a87650', sx + 15, sy, 1, 16);
    }
    if (!roof(0, 1)) {
      box('#f2d6ad', sx, sy + 12, 16, 3);
      box('#8a5a40', sx, sy + 15, 16, 1);
    }
    return;
  }
  // The front, in shade under the roof edge.
  box('#b87f58', sx, sy, 16, 16);
  for (var row = 0; row < 4; row++) {
    for (var i = 0; i < 2; i++) {
      if (r.nextInt(3) == 0) continue;
      final bx = sx + (i * 8 + row * 4 + x * 3) % 12;
      box('#a46d4a', bx, sy + 4 + row * 3, 5, 2);
      box('#c8906a', bx, sy + 4 + row * 3, 5, 1);
    }
  }
  box('#6b4335', sx, sy, 16, 2);
  box('#92603f', sx, sy + 2, 16, 1);
  for (final i in [2, 10]) {
    // Beam ends.
    box('#4a2f2c', sx + i, sy + 1, 3, 3);
    box('#8a5a38', sx + i, sy + 1, 2, 2);
  }
  box('#8a5a40', sx, sy + 14, 16, 2);
  if (!wall(-1)) box('#d6a27a', sx, sy + 2, 1, 14);
  if (!wall(1)) box('#7d4f3a', sx + 14, sy, 2, 16);
  if (t == 'D') {
    box('#4a2f2c', sx + 2, sy + 3, 12, 13);
    box('#8a5a38', sx + 2, sy + 2, 12, 2);
    box('#a8714c', sx + 2, sy + 2, 12, 1);
    box('#22162a', sx + 4, sy + 5, 8, 11);
    box('#3f2a3a', sx + 4, sy + 13, 8, 3);
    // A cloth tied back in the doorway.
    box('#8f3f3a', sx + 4, sy + 5, 2, 9);
    box('#b5533c', sx + 4, sy + 5, 1, 9);
    box('#e8c15a', sx + 4, sy + 10, 2, 1);
  } else if (t == 'w') {
    box('#6b4530', sx + 4, sy + 5, 8, 7);
    box('#22162a', sx + 5, sy + 6, 6, 5);
    box('#8a5a38', sx + 7, sy + 6, 1, 5);
    box('#e0b48a', sx + 4, sy + 12, 8, 1);
  }
}
