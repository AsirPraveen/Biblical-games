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
    final ease = Float64List(cell);
    for (var i = 0; i < cell; i++) {
      final t = i / cell;
      ease[i] = t * t * (3 - 2 * t);
    }
    for (var j = 0; j < n; j++) {
      for (var i = 0; i < n; i++) {
        final a = at[j * n + i], b = at[j * n + (i + 1) % n];
        final c = at[(j + 1) % n * n + i];
        final d = at[(j + 1) % n * n + (i + 1) % n];
        for (var y = 0; y < cell; y++) {
          for (var x = 0; x < cell; x++) {
            final top = a + (b - a) * ease[x], low = c + (d - c) * ease[x];
            _v[(j * cell + y) * 128 + i * cell + x] =
                top + (low - top) * ease[y];
          }
        }
      }
    }
  }
  final _v = Float64List(128 * 128);

  @pragma('dart2js:prefer-inline')
  @pragma('dart2js:index-bounds:trust')
  double at(int x, int y) => _v[(y & 127) * 128 + (x & 127)];
}

final _white = _Noise(7, 1), _fine = _Noise(11, 4);
final _mid = _Noise(23, 16), _broad = _Noise(41, 64);

/// Gets the slow part done before the first map is needed.
void warmLand() =>
    _white.at(0, 0) + _fine.at(0, 0) + _mid.at(0, 0) + _broad.at(0, 0);

/// Ordered dither, which gives in-between shades that still look like pixels.
const _bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

int _abgr(String hex) {
  final v = int.parse(hex.substring(1), radix: 16);
  return 0xFF000000 | (v & 0xFF) << 16 | (v & 0xFF00) | (v >> 16 & 0xFF);
}

Uint32List _ramp(List<String> hex) =>
    Uint32List.fromList([for (final h in hex) _abgr(h)]);

final _byKind = {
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

/// The same, by place in [_kinds].
final _ramps = [for (final k in _kinds.split('')) _byKind[k]!];
final _face = _ramp(['#4b2f2c', '#5f3d34', '#74493b', '#8a5944', '#a06b50']);
final _foam = _abgr('#e2f1e6'), _shallow = _abgr('#9fd6cd');
final _lip = _abgr('#ebc79b'), _root = _abgr('#33533a');

@pragma('dart2js:prefer-inline')
@pragma('dart2js:index-bounds:trust')
int _pick(Uint32List ramp, double level) {
  final at = level + .5;
  return ramp[at < 0 ? 0 : (at >= 5 ? 4 : at.toInt())];
}

int _shade(int c, double by) {
  // Only ever darkens, so nothing can overflow.
  final b = ((c >> 16 & 0xFF) * by).toInt(), g = ((c >> 8 & 0xFF) * by).toInt();
  return 0xFF000000 | b << 16 | g << 8 | ((c & 0xFF) * by).toInt();
}

const _kinds = '."=:v~zs^';

@pragma('dart2js:prefer-inline')
bool _wet(int kind) => kind == 5 || kind == 6;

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

/// A map's ground. [tile] gives any tile, and [under] the ground beneath
/// something standing on it. [mx] and [my] tiles are added around the map.
class Land {
  Land(this.width, this.height, this.mx, this.my, this.tile, this.under) {
    _look();
    _paint(0, 0, tw, th);
  }

  final int width, height, mx, my;
  final String Function(int x, int y) tile;
  final String Function(int x, int y, String t) under;

  late final int tw = width + mx * 2, th = height + my * 2;
  late final _real = List.filled(tw * th, ''), _bare = List.filled(tw * th, '');
  late final _kindOf = Uint8List(tw * th);
  late final _deep = Float64List(tw * th);

  /// Tiles of dry ground with only the same around them: no borders to work out.
  late final _plain = Uint8List(tw * th);
  late final canvas = document.createElement('canvas') as HTMLCanvasElement
    ..width = tw * 16
    ..height = th * 16;
  late final _ctx = canvas.getContext('2d')! as CanvasRenderingContext2D;

  /// Paints again wherever the map has changed.
  void refresh() {
    if (_look() case (final x0, final y0, final x1, final y1)?) {
      // Shores, depth, cliffs and shadows reach a few tiles further.
      _paint(max(0, x0 - 4), max(0, y0 - 4), min(tw, x1 + 5), min(th, y1 + 5));
    }
  }

  /// Reads the map. Returns the corners of what is new, or null.
  (int, int, int, int)? _look() {
    var (x0, y0, x1, y1) = (tw, th, -1, -1);
    for (var y = 0; y < th; y++) {
      for (var x = 0; x < tw; x++) {
        final i = y * tw + x, t = tile(x - mx, y - my);
        if (_real[i] == t) continue;
        x0 = min(x0, x);
        y0 = min(y0, y);
        x1 = max(x1, x);
        y1 = max(y1, y);
        _real[i] = t;
        final base = _base(t, x - mx, y - my, under);
        _bare[i] = _kind(base) == null && !_house.contains(t) ? base : '';
        final k = _kind(base) ?? _kind(under(x - mx, y - my, t)) ?? '.';
        _kindOf[i] = _kinds.indexOf(k);
      }
    }
    if (x1 < 0) return null;
    // How far each water tile is from land, up to three tiles.
    for (var y = 0; y < th; y++) {
      for (var x = 0; x < tw; x++) {
        var d = 0;
        if (_wet(_kindAt(x, y))) {
          d = 3;
          for (var j = -2; j <= 2; j++) {
            for (var i = -2; i <= 2; i++) {
              if (!_wet(_kindAt(x + i, y + j))) {
                d = min(d, max(i.abs(), j.abs()));
              }
            }
          }
        }
        _deep[y * tw + x] = d.toDouble();
        final k = _kindAt(x, y);
        var same = !_wet(k);
        for (var j = -1; j <= 1 && same; j++) {
          for (var i = -1; i <= 1 && same; i++) {
            same = _kindAt(x + i, y + j) == k;
          }
        }
        _plain[y * tw + x] = same ? 1 : 0;
      }
    }
    return (x0, y0, x1, y1);
  }

  int _place(int x, int y) {
    final i = x < 0 ? 0 : (x >= tw ? tw - 1 : x);
    return (y < 0 ? 0 : (y >= th ? th - 1 : y)) * tw + i;
  }

  int _kindAt(int x, int y) => _kindOf[_place(x, y)];
  double _deepAt(int x, int y) => _deep[_place(x, y)];

  /// Paints the tiles from ([x0], [y0]) up to but not including ([x1], [y1]).
  @pragma('dart2js:index-bounds:trust')
  void _paint(int x0, int y0, int x1, int y1) {
    // Rock is measured from its foot, so look some way below; shadows fall
    // from a little above and to the left.
    final left = max(0, x0 * 16 - 6), top = max(0, y0 * 16 - 6);
    final w = min(tw * 16, x1 * 16) - left;
    final h = min(th * 16, y1 * 16 + 42) - top;
    // First, what each pixel is, how near it is to something else, and what.
    final what = Uint8List(w * h), other = Uint8List(w * h);
    final edge = Float32List(w * h), depth = Float32List(w * h);
    final share = Float64List(_kinds.length);
    for (var row = 0; row < h; row++) {
      final y = top + row;
      for (var col = 0; col < w; col++) {
        final x = left + col, i = row * w + col;
        final here = (y >> 4) * tw + (x >> 4);
        if (_plain[here] == 1) {
          what[i] = other[i] = _kindOf[here];
          edge[i] = 1;
          continue;
        }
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
        // Never below -2, so this rounds down.
        final tx = (gx + 2).toInt() - 2, ty = (gy + 2).toInt() - 2;
        final fx = gx - tx, fy = gy - ty;
        final a = _kindAt(tx, ty), b = _kindAt(tx + 1, ty);
        final c = _kindAt(tx, ty + 1), d = _kindAt(tx + 1, ty + 1);
        if (_wet(a) || _wet(b) || _wet(c) || _wet(d)) {
          depth[i] =
              (_deepAt(tx, ty) * (1 - fx) + _deepAt(tx + 1, ty) * fx) *
                  (1 - fy) +
              (_deepAt(tx, ty + 1) * (1 - fx) + _deepAt(tx + 1, ty + 1) * fx) *
                  fy;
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
        if (share[b] > share[best]) best = b;
        if (share[c] > share[best]) best = c;
        if (share[d] > share[best]) best = d;
        for (var n = 0; n < 4; n++) {
          final k = n == 0 ? a : (n == 1 ? b : (n == 2 ? c : d));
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
    for (var row = h - 1; row >= 0; row--) {
      final y = top + row;
      for (var col = 0; col < w; col++) {
        final x = left + col, i = row * w + col, k = what[i], e = edge[i];
        final dither = (_bayer[(y & 3) * 4 + (x & 3)] / 16 - .47) * .9;
        final white = _white.at(x, y), broad = _broad.at(x, y);
        final mid = _mid.at(x, y), fine = _fine.at(x, y);
        final ramp = _ramps[k];
        final lone = other[i];
        var c = 0;
        if (k != rock) toFoot[col] = 0;
        switch (k) {
          case 0: // Sand, blown into ripples.
            var v = 1.1 + broad * 1.6 + mid * .9;
            final ripple = sin(y * .85 + mid * 9 + x * .16);
            if (broad > .42 && ripple > .72) v += .8;
            if (broad > .42 && ripple < -.86) v -= .7;
            if (white > .985) v -= 1.4;
            c = _pick(ramp, v + dither);
            if (_wet(lone)) {
              if (e < .5) c = _shade(c, .84);
            } else if (lone == rock && e < .5) {
              c = _shade(c, .92);
            }
          case 1 || 4: // Grass, and the tangle animals hide in.
            var v = .8 + broad * 1.7 + mid * 1.1;
            final blade = _white.at(x + (y ~/ 3) * 5, y ~/ 3);
            if (blade > .84) v += 1.1;
            if (blade < .13) v -= 1.1;
            c = _pick(ramp, v + dither);
            final low = lone != 1 && lone != 4;
            if (low && e < .16) c = _root;
            if (low && e >= .16 && e < .34 && blade > .5) c = ramp[4];
          case 2: // Trodden earth, darker where its edges crumble.
            var v = 1.7 + mid * 1.2 + (broad - .5);
            if (sin(y * .5 + fine * 5) > .9) v -= .8;
            if (white > .97) v += 1.2;
            if (white < .02) v -= 1.3;
            if (e < .24) v -= 1.3;
            c = _pick(ramp, v + dither);
          case 3: // Barley in rows.
            final stalk = (x + (mid * 3).toInt()) % 4;
            var v =
                1.2 +
                broad * 1.2 +
                (stalk == 0
                    ? -1.2
                    : stalk == 2
                    ? 1.2
                    : .3);
            if (_white.at(x, y ~/ 4) > .8) v += 1;
            if (e < .2) v -= 1.2;
            c = _pick(ramp, v + dither);
          case 5 || 6: // Water: deep, then shallow, then foam.
            final d = depth[i];
            var v = 3.7 - d * 1.35 + (mid - .5) * 1.1;
            if (sin(y * .7 + mid * 11) > .93 && fine > .5) v += 1;
            c = _pick(ramp, v + dither);
            if (!_wet(lone)) {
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
            c = _pick(ramp, v + dither);
            if (_wet(lone) && e < .4) c = _shade(c, .8);
          default: // Rock: a lit top, and a face where it drops away.
            if (toFoot[col] < 40) toFoot[col]++;
            final up = toFoot[col];
            final cut = tallness + (fine * 3).toInt();
            final open = y == th * 16 - 1 || up > 30;
            if (!open && up <= cut) {
              final streak = _white.at(x ~/ 3, 5);
              var v = up / cut * 3.4 - .3 + (streak - .5) * 1.8;
              if ((up + (mid * 4).toInt()) % 5 == 0) v -= 1.2;
              c = up == cut
                  ? _lip
                  : _face[max(0, min(4, (v + dither).round()))];
            } else {
              var v = 1 + broad * 1.5 + mid * 1.3;
              final layer = (y + (mid * 13).toInt()) % 9;
              if (layer == 0) v -= 1.5;
              if (layer == 1) v += .9;
              if (white > .96) v -= .9;
              c = _pick(ramp, v + dither);
              if (e < .14) c = _lip;
            }
        }
        out[i] = c;
      }
    }

    // High ground throws its shadow down and to the right, five pixels long.
    final reach = Uint8List(w * h);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        final i = y * w + x;
        if (what[i] == rock) {
          reach[i] = 5;
        } else if (x > 0 && y > 0 && reach[i - w - 1] > 0) {
          reach[i] = reach[i - w - 1] - 1;
          out[i] = _shade(out[i], .74);
        }
      }
    }

    final part = document.createElement('canvas') as HTMLCanvasElement
      ..width = w
      ..height = h;
    (part.getContext('2d')! as CanvasRenderingContext2D).putImageData(
      ImageData(Uint8ClampedList.view(out.buffer).toJS, w, h.toJS),
      0,
      0,
    );
    String look(List<String> from, int x, int y) =>
        x < 0 || y < 0 || x >= tw || y >= th ? ' ' : from[y * tw + x];
    _ctx
      ..save()
      ..beginPath()
      ..rect(x0 * 16, y0 * 16, (x1 - x0) * 16, (y1 - y0) * 16)
      ..clip()
      ..drawImage(part, left, top);
    _dress(
      _ctx,
      (max(0, x0 - 2), max(0, y0 - 2), min(tw, x1 + 2), min(th, y1 + 2)),
      (x, y) => look(_real, x, y),
      (x, y) => look(_bare, x, y),
    );
    _ctx.restore();
  }
}

/// Buildings, floors, shadows and small things lying about.
void _dress(
  CanvasRenderingContext2D ctx,
  (int, int, int, int) area,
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
  final (x0, y0, x1, y1) = area;
  for (var y = y0; y < y1; y++) {
    for (var x = x0; x < x1; x++) {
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
  for (var y = y0; y < y1; y++) {
    for (var x = x0; x < x1; x++) {
      if (!'in'.contains(at(x, y))) continue;
      if ('in '.contains(at(x, y + 1))) continue;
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
