/// Every world tile and character, drawn in code and cached as small images.
library;

import 'dart:js_interop';
import 'dart:math';

import 'package:web/web.dart';

const tileSize = 16;

HTMLCanvasElement _canvas(int w, int h) =>
    (document.createElement('canvas') as HTMLCanvasElement)
      ..width = w
      ..height = h;

/// A little grid of colours that can outline itself.
class Pix {
  Pix(this.w, this.h) : cells = List.filled(w * h, null);
  final int w, h;
  final List<String?> cells;

  void dot(num x, num y, String c) {
    final i = x.round(), j = y.round();
    if (i >= 0 && j >= 0 && i < w && j < h) cells[j * w + i] = c;
  }

  void box(num x, num y, num bw, num bh, String c) {
    for (var j = 0; j < bh; j++) {
      for (var i = 0; i < bw; i++) {
        dot(x + i, y + j, c);
      }
    }
  }

  void blob(num cx, num cy, num rx, num ry, String c) {
    for (var j = -ry; j <= ry; j++) {
      for (var i = -rx; i <= rx; i++) {
        if (i * i / (rx * rx + .1) + j * j / (ry * ry + .1) <= 1) {
          dot(cx + i, cy + j, c);
        }
      }
    }
  }

  void outline(String c) {
    final was = [...cells];
    bool full(int x, int y) =>
        x >= 0 && y >= 0 && x < w && y < h && was[y * w + x] != null;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        if (was[y * w + x] != null) continue;
        if (full(x - 1, y) ||
            full(x + 1, y) ||
            full(x, y - 1) ||
            full(x, y + 1)) {
          cells[y * w + x] = c;
        }
      }
    }
  }

  HTMLCanvasElement image({bool flip = false}) {
    final canvas = _canvas(w, h);
    final ctx = canvas.getContext('2d')! as CanvasRenderingContext2D;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        final c = cells[y * w + x];
        if (c == null) continue;
        ctx.fillStyle = c.toJS;
        ctx.fillRect(flip ? w - 1 - x : x, y, 1, 1);
      }
    }
    return canvas;
  }
}

// ----------------------------------------------------------------- people

class Look {
  const Look({
    this.skin = '#c68a5c',
    this.shade = '#a06a45',
    this.hair = '#3a2430',
    required this.robe,
    required this.fold,
    this.trim = '#e8c15a',
    this.head = 'hair',
    this.cloth = '#ecdcb9',
    this.beard,
    this.long = true,
    this.staff = false,
    this.child = false,
  });
  final String skin, shade, hair, robe, fold, trim, head, cloth;
  final String? beard;
  final bool long, staff, child;
}

const looks = {
  'you': Look(robe: '#b5533c', fold: '#8c3b33', head: 'band', long: false),
  'you_girl': Look(
    robe: '#b5533c',
    fold: '#8c3b33',
    head: 'long',
    hair: '#2f1c26',
  ),
  'caleb': Look(
    robe: '#4d7a5c',
    fold: '#365a48',
    head: 'wrap',
    beard: '#5b3a35', //
    trim: '#d9a441',
    staff: true,
  ),
  'miriam': Look(
    robe: '#4a6fa5',
    fold: '#35527f',
    head: 'veil',
    cloth: '#4a6fa5',
  ),
  'moses': Look(
    robe: '#8f3f3a',
    fold: '#6d2f32',
    head: 'wrap',
    beard: '#e6e0d6', //
    hair: '#d8d2c8',
    staff: true,
    cloth: '#f3ead6',
  ),
  'aaron': Look(
    robe: '#e6d8b8',
    fold: '#c2b08c',
    head: 'wrap',
    beard: '#b9b2aa', //
    trim: '#6c4f9c',
    cloth: '#d9c9a4',
  ),
  'mother': Look(
    robe: '#a5674f',
    fold: '#80493e',
    head: 'veil',
    cloth: '#d9a86c',
  ),
  'sister': Look(robe: '#d9a441', fold: '#b07d30', child: true),
  'elder': Look(
    robe: '#7d7596',
    fold: '#5d5676',
    beard: '#efeae2',
    hair: '#efeae2', //
    head: 'wrap',
    cloth: '#a9a2bd',
    staff: true,
  ),
  'man': Look(robe: '#6f8f8a', fold: '#50706d', beard: '#3a2430', long: false),
  'woman': Look(
    robe: '#8a5f86',
    fold: '#694567',
    head: 'veil',
    cloth: '#c9a6b8',
  ),
  'child': Look(robe: '#7fa36b', fold: '#5d7f4e', child: true),
  'shepherd': Look(
    robe: '#a98a5e',
    fold: '#836845',
    head: 'wrap',
    beard: '#4a3034', //
    cloth: '#d8c49a',
    staff: true,
  ),
  'trader': Look(
    robe: '#3f8f94',
    fold: '#2d6b72',
    head: 'wrap',
    beard: '#2f2028',
    cloth: '#d2603f',
  ),
  'taskmaster': Look(
    robe: '#f0e8d8',
    fold: '#cfc3ab',
    head: 'nemes',
    cloth: '#d9a441', //
    skin: '#b0764a',
    shade: '#8c5a38',
    trim: '#2f6fa0',
    long: false,
  ),
  'meri': Look(
    robe: '#f0e8d8',
    fold: '#cfc3ab',
    skin: '#b0764a',
    shade: '#8c5a38', //
    hair: '#1f1722',
    child: true,
    trim: '#2f9fa0',
    head: 'bob',
  ),
};

/// [facing] is down, up or side (looking right). [stride] is 0, 1 or 2.
Pix _person(Look l, String facing, int stride) {
  final p = Pix(18, 25);
  final small = l.child ? 5 : 0;
  final top = 2 + small, side = facing == 'side', back = facing == 'up';
  final bob = stride == 0 ? 0 : 1;
  final body = top + 9 - bob;
  final hem = l.long ? 22 : 18;
  // Legs and sandals.
  for (final (i, x) in (side ? [7, 9] : [6, 10]).indexed) {
    final lift = stride == i + 1 ? 2 : 0;
    p
      ..box(x, hem - 2, 2, 24 - hem + 1 - lift, l.shade)
      ..box(x, 22 - lift, 2 + (side ? 1 : 0), 1, '#6b4530');
  }
  // Robe.
  final w = side ? 7 : 9, x0 = side ? 6 : 5;
  p.box(x0, body, w, hem - body, l.robe);
  if (l.long) p.box(x0 - 1, hem - 4, w + 2, 4, l.robe);
  p.box(x0 + (side ? 0 : w - 2), body + 1, 2, hem - body - 1, l.fold);
  p.box(x0, min(body + 6, hem - 3), w, 1, l.trim);
  if (l.long) p.box(x0 - 1, hem - 1, w + 2, 1, l.fold);
  // Arms swing against the legs.
  final swing = stride == 1 ? 1 : (stride == 2 ? -1 : 0);
  if (side) {
    p
      ..box(8 + swing, body + 1, 3, 5, l.fold)
      ..box(9 + swing * 2, body + 6, 2, 1, l.skin);
  } else {
    p
      ..box(3, body + 1, 2, 4 + swing, l.fold)
      ..box(3, body + 5 + swing, 2, 1, l.skin)
      ..box(14, body + 1, 2, 4 - swing, l.fold)
      ..box(14, body + 5 - swing, 2, 1, l.skin);
  }
  // Head.
  final h = top - bob;
  p.box(5, h + 1, 9, 8, l.skin);
  p.box(6, h, 7, 1, l.skin);
  final eye = '#2a1b2e';
  if (!back) {
    if (side) {
      p.box(11, h + 4, 1, 2, eye);
      p.box(5, h + 7, 8, 1, l.shade);
    } else {
      p
        ..box(7, h + 4, 1, 2, eye)
        ..box(11, h + 4, 1, 2, eye)
        ..box(6, h + 8, 7, 1, l.shade);
    }
    if (l.beard case final beard?) {
      side ? p.box(8, h + 6, 6, 4, beard) : p.box(6, h + 7, 7, 3, beard);
      if (!side) p.box(8, h + 7, 3, 1, l.shade);
    }
  }
  final top_ = l.head == 'veil' || l.head == 'wrap' || l.head == 'nemes'
      ? l.cloth
      : l.hair;
  p
    ..box(6, h - 1, 7, 1, top_)
    ..box(5, h, 9, 3, top_);
  final long = switch (l.head) {
    'veil' => 11,
    'nemes' => 9,
    'wrap' => 8,
    'bob' => 7,
    'long' => 10,
    _ => 5,
  };
  if (back) {
    p.box(5, h, 9, long, top_);
  } else if (side) {
    p.box(4, h + 1, 4, long - 1, top_);
  } else {
    p
      ..box(4, h + 1, 2, long - 1, top_)
      ..box(13, h + 1, 2, long - 1, top_);
  }
  if (l.head == 'long') {
    p.box(5, h + 2, 9, 1, l.trim);
  }
  if (l.head == 'band' || l.head == 'wrap' || l.head == 'nemes') {
    p.box(5, h + 2, 9, 1, l.trim);
  }
  if (l.head == 'nemes' && !back) {
    for (var y = h; y < h + 9; y += 2) {
      p.box(4, y, 2, 1, l.trim);
      if (!side) p.box(13, y, 2, 1, l.trim);
    }
  }
  p.outline('#2a1b2e');
  if (l.staff) {
    final sx = side ? 15 : 1;
    p
      ..box(sx, h + 2, 1, 22 - h, '#8a5a38')
      ..box(sx + 1, h + 2, 1, 22 - h, '#5e3a2a')
      ..box(sx - (side ? 1 : 0), h + 1, 2, 1, '#8a5a38');
  }
  return p;
}

final _people = <String, HTMLCanvasElement>{};

HTMLCanvasElement person(String look, String dir, int stride) =>
    _people.putIfAbsent('$look $dir $stride', () {
      final facing = dir == 'left' || dir == 'right' ? 'side' : dir;
      return _person(looks[look]!, facing, stride).image(flip: dir == 'left');
    });

/// A close view of a face, for beside what they say.
HTMLCanvasElement portrait(String look) =>
    _people.putIfAbsent('$look portrait', () {
      final l = looks[look]!;
      final small = l.child ? 5 : 0;
      final whole = _person(l, 'down', 0);
      final p = Pix(18, 15);
      for (var y = 0; y < 15; y++) {
        for (var x = 0; x < 18; x++) {
          final c = whole.cells[min(24, y + small) * 18 + x];
          if (c != null) p.dot(x, y, c);
        }
      }
      return p.image();
    });

// ---------------------------------------------------------------- animals

/// How an animal is put together. Drawn at two sizes from the same numbers.
class Beast {
  const Beast(
    this.coat,
    this.shade,
    this.belly, {
    this.bird = false,
    this.legs = 5,
    this.neck = 2,
    this.body = 5,
    this.deep = 3,
    this.horns = '',
    this.ears = 2,
    this.tail = 2,
    this.beak = '#e08a3a',
    this.leg = '#6b4530',
    this.wing,
  });
  final String coat, shade, belly, horns, beak, leg;
  final String? wing;
  final bool bird;
  final double legs, neck, body, deep, ears, tail;
}

const beasts = {
  'dove': Beast(
    '#a9b3c4',
    '#7d879c',
    '#d9b9c4', //
    bird: true,
    legs: 2,
    neck: 1.2,
    body: 4,
    deep: 2.6,
    tail: 3,
    leg: '#d2604f',
    beak: '#4a3a48',
    wing: '#8a94a9',
  ),
  'stork': Beast(
    '#f5f1e6',
    '#d3cbbb',
    '#ffffff', //
    bird: true,
    legs: 7,
    neck: 5,
    body: 4,
    deep: 2.6,
    tail: 2,
    leg: '#d2502f',
    beak: '#d2502f',
    wing: '#2a2430',
  ),
  'raven': Beast(
    '#3a3450',
    '#231f35',
    '#4b4468', //
    bird: true,
    legs: 2.4,
    neck: 1.6,
    body: 4.4,
    deep: 2.6,
    tail: 4,
    leg: '#1c1828',
    beak: '#1c1828',
    wing: '#2a2540',
  ),
  'ostrich': Beast(
    '#3a3036',
    '#241d24',
    '#efe6da', //
    bird: true,
    legs: 7,
    neck: 7,
    body: 4.8,
    deep: 3.4,
    tail: 3,
    leg: '#d9a58c',
    beak: '#d9a58c',
    wing: '#efe6da',
  ),
  'eagle': Beast(
    '#8a5a34',
    '#5e3a26',
    '#c98f4e', //
    bird: true,
    legs: 3,
    neck: 2,
    body: 4.8,
    deep: 3.4,
    tail: 4,
    leg: '#e8b84f',
    beak: '#e8b84f',
    wing: '#6b4229',
  ),
  'fox': Beast(
    '#e0a864',
    '#b57c42',
    '#f7ecd6', //
    legs: 4,
    neck: .6,
    body: 4.6,
    deep: 2.2,
    ears: 4,
    tail: 6,
  ),
  'ass': Beast(
    '#cfa980',
    '#a37d5b',
    '#f0e2cc', //
    legs: 6,
    neck: 3.4,
    body: 5.4,
    deep: 3,
    ears: 4,
    tail: 3,
  ),
  'coney': Beast(
    '#9c7654',
    '#775539',
    '#c9a57e', //
    legs: 1.4,
    neck: 0,
    body: 5,
    deep: 3.2,
    ears: 1,
    tail: 0,
  ),
  'ibex': Beast(
    '#b58a5e',
    '#86613f',
    '#ecdcc0', //
    legs: 5,
    neck: 2.6,
    body: 5,
    deep: 3,
    ears: 1,
    tail: 1,
    horns: 'swept',
  ),
  'hind': Beast(
    '#c98f58',
    '#9b6638',
    '#f5e6cb', //
    legs: 6.4,
    neck: 4,
    body: 4.8,
    deep: 2.6,
    ears: 3,
    tail: 1.4,
  ),
};

/// Facing right. [size] is 1 on the map and 2 in close view.
Pix _beast(Beast b, double size, int f) {
  final k = size, p = Pix((20 * k).round(), (22 * k).round());
  final foot = 20.5 * k, cx = 9 * k;
  final cy = foot - (b.legs + b.deep) * k + (f == 1 ? .5 * k : 0);
  // Legs: two for a bird, four for a beast. They pass each other as it walks.
  final spread = b.bird ? 1.2 : b.body - 1.4;
  final step = f == 1 ? 1 : 0;
  for (final (dx, back)
      in b.bird
          ? [(-spread + step, true), (spread - step, false)]
          : [
              (-spread + 1.4 - step, true), (spread - 1 + step, true), //
              (-spread + step, false), (spread + .4 - step, false),
            ]) {
    p.box(
      cx + dx * k,
      cy,
      max(1, .9 * k),
      foot - cy, //
      b.bird ? b.leg : (back ? b.shade : b.coat),
    );
    p.box(cx + dx * k, foot - k * .6, max(1, 1.4 * k), k * .8, b.leg);
  }
  // Tail.
  for (var i = 0.0; i < b.tail * k; i += .5) {
    final droop = b.bird ? i * .25 : (b.tail > 5 ? i * .35 : i * .9);
    p.blob(
      cx - b.body * k - i + k,
      cy - k * .6 + droop, //
      k * .3,
      b.tail > 5 ? k * 1.3 : k * .8,
      b.bird ? b.shade : b.coat,
    );
  }
  if (b.tail > 5) p.blob(cx - (b.body + 4) * k, cy + k * 1.4, k, k, b.belly);
  // Body, lit from above.
  p
    ..blob(cx, cy, b.body * k, b.deep * k, b.coat)
    ..blob(
      cx + k,
      cy + b.deep * k * .55,
      b.body * .7 * k,
      b.deep * .45 * k, //
      b.belly,
    );
  if (b.wing case final wing?) {
    p
      ..blob(cx - k * .8, cy - k * .3, b.body * .72 * k, b.deep * .6 * k, wing)
      ..blob(cx - k * 3, cy + k * .3, b.body * .4 * k, b.deep * .35 * k, wing);
  }
  // Neck and head.
  final hx = cx + (b.body - .4 + b.neck * (b.bird ? .15 : .5)) * k;
  final hy = cy - (b.deep * .5 + b.neck) * k;
  final thick = b.bird ? (b.neck > 4 ? .7 : 1.4) : 1.5;
  final from = cx + (b.body - 1.6) * k;
  for (var i = 0.0; i <= 1; i += .05) {
    p.blob(
      from + (hx - from) * i,
      cy + (hy - cy) * i, //
      thick * k,
      thick * k,
      b.bird && b.neck > 6 ? b.beak : b.coat,
    );
  }
  final face = b.bird && b.neck > 6 ? b.beak : b.coat;
  p.blob(hx, hy, (b.bird ? 1.7 : 2) * k, (b.bird ? 1.6 : 1.7) * k, face);
  if (b.bird) {
    final len = b.neck == 5 ? 4.6 : 2.2;
    for (var i = 0.0; i < len * k; i++) {
      p.box(
        hx + 1.5 * k + i,
        hy - k * .2 + (i > len * k - k ? 1 : 0), //
        1,
        max(1, k * (1 - i / (len * k)) * 1.1),
        b.beak == face ? b.leg : b.beak,
      );
    }
  } else {
    p
      ..blob(hx + 1.7 * k, hy + k * .6, 1.5 * k, k, b.belly)
      ..box(hx + 2.8 * k, hy + k * .1, k * .9, k * .8, '#2a1b2e');
    for (var i = 0.0; i < b.ears * k; i++) {
      p
        ..box(hx - k * 1.2 - i * .3, hy - k - i, max(1, k * .9), 1, b.shade)
        ..box(hx - k * .1 - i * .1, hy - k - i, max(1, k * .9), 1, b.coat);
    }
  }
  if (b.horns == 'swept') {
    for (var i = 0.0; i < 1; i += .04) {
      final a = i * pi * .8;
      p.box(
        hx - (1 - cos(a)) * 2.4 * k,
        hy - k * 1.4 - sin(a) * 4 * k, //
        max(1, k * (1.4 - i)),
        max(1, k * (1.4 - i)),
        (i * 20).floor().isEven ? '#6b5340' : '#8f7458',
      );
    }
  }
  p.outline('#2a1b2e');
  // The eye last, so that nothing covers it.
  p.box(hx + k * .3, hy - k * .5, max(1, k * .8), max(1, k), '#1c1220');
  if (k > 1) p.dot(hx + k * .3, hy - k * .5, '#fff4dc');
  return p;
}

final _animals = <String, HTMLCanvasElement>{};

/// [stride] is 0 or 1. [size] 1 is 20x22 pixels; 2 is twice that.
HTMLCanvasElement animal(
  String id, {
  int stride = 0,
  double size = 1,
  bool left = false,
}) => _animals.putIfAbsent(
  '$id $stride $size $left',
  () => _beast(beasts[id]!, size, stride).image(flip: left),
);

// ------------------------------------------------------------ props, beasts

final _things = <String, HTMLCanvasElement>{};

/// Anything drawn standing on its tile. Null for things with no picture.
HTMLCanvasElement? thing(String look, int frame) {
  final frames =
      const {'fire': 4, 'bead': 4, 'lamb': 2, 'goat': 2, 'stele': 2}[look] ?? 1;
  // The old stones glimmer now and then.
  final f = look == 'stele' ? (frame % 13 == 0 ? 1 : 0) : frame % frames;
  final key = '$look $f';
  if (_things[key] case final ready?) return ready;
  final p = _thing(look, f);
  return p == null ? null : _things[key] = p.image();
}

Pix? _thing(String look, int f) {
  final p = Pix(18, 20);
  switch (look) {
    case 'lamb':
      p
        ..blob(8, 12, 5, 3.4, '#f3ecdf')
        ..blob(8, 14, 4, 1.6, '#d5c9b8')
        ..box(4, 15, 2, 3, '#4a3a3a')
        ..box(10, 15, 2, 3, '#4a3a3a')
        ..box(12, 8 + f, 4, 4, '#5a4644')
        ..box(11, 7 + f, 3, 2, '#f3ecdf')
        ..dot(14, 9 + f, '#fff');
    case 'goat':
      p
        ..blob(8, 12, 5, 3, '#8a5a3c')
        ..box(4, 14, 2, 4, '#5e3a2a')
        ..box(10, 14, 2, 4, '#5e3a2a')
        ..box(12, 7 + f, 4, 5, '#a8714c')
        ..box(13, 4 + f, 1, 3, '#e6d8b8')
        ..box(13, 12 + f, 2, 2, '#e6d8b8')
        ..dot(14, 9 + f, '#2a1b2e');
    case 'straw':
      for (final (x, h) in [(5, 7), (7, 9), (9, 8), (11, 10), (13, 6)]) {
        p.box(x, 18 - h, 1, h, '#e9c866');
        p.box(x + 1, 19 - h, 1, h - 1, '#b98f3e');
      }
      p.box(5, 14, 10, 2, '#8a5a38');
    case 'bead':
      p.box(8, 14, 3, 3, '#d2402f');
      p.dot(8, 14, '#ffb59c');
      if (f == 1) p.box(9, 8, 1, 5, '#fff4dc');
      if (f == 1) p.box(7, 10, 5, 1, '#fff4dc');
      return p..outline('#4a1a20');
    case 'hyssop':
      for (var i = 0; i < 6; i++) {
        p
          ..box(4 + i * 2, 9 - i % 3, 1, 9 + i % 3, '#5d8a4a')
          ..box(4 + i * 2, 6 - i % 3, 2, 4, '#7f6fc4');
      }
    case 'fire':
      p
        ..box(3, 16, 12, 2, '#5e3a2a')
        ..box(5, 15, 8, 1, '#8a5a38')
        ..blob(9, 11, 4, 4 + f % 2, '#d2502f')
        ..blob(9 + (f - 1.5) * .6, 11, 2.6, 4, '#f0913f')
        ..blob(9, 13, 1.6, 2, '#ffe9a8');
      return p;
    case 'claypit':
      p
        ..blob(9, 14, 8, 4.5, '#7d4a34')
        ..blob(9, 14, 6, 3, '#5e3528')
        ..box(6, 13, 4, 1, '#9c6448');
    case 'mould':
      p
        ..box(3, 12, 12, 5, '#8a5a38')
        ..box(5, 13, 3, 3, '#4a2c26')
        ..box(10, 13, 3, 3, '#4a2c26');
    case 'sign':
      p
        ..box(5, 6, 8, 12, '#b9a78c')
        ..box(11, 7, 2, 11, '#8f7d68')
        ..box(6, 5, 6, 1, '#cfc0a6')
        ..box(7, 9, 3, 1, '#8f7d68')
        ..box(7, 12, 3, 1, '#8f7d68');
    case 'stele':
      p
        ..box(4, 1, 10, 17, '#a39a92')
        ..box(5, 0, 8, 1, '#bdb4aa')
        ..box(12, 2, 2, 16, '#7a7078')
        ..box(4, 2, 1, 14, '#c9c0b4');
      for (var y = 0; y < 5; y++) {
        p.box(6, 3 + y * 3, 5 - y % 2, 1, f == 0 ? '#6f86a8' : '#9fc4e8');
      }
    case 'glyph_chain' || 'glyph_door' || 'glyph_guest':
      p
        ..box(3, 7, 12, 11, '#8f8790')
        ..box(4, 6, 10, 1, '#b3aab0')
        ..box(13, 8, 2, 10, '#6a6270');
      const cut = '#e8c98a';
      if (look == 'glyph_chain') {
        p
          ..box(5, 10, 3, 3, cut)
          ..box(6, 11, 1, 1, '#4a4350')
          ..box(9, 10, 3, 3, cut)
          ..box(10, 11, 1, 1, '#4a4350')
          ..box(7, 13, 3, 3, cut)
          ..box(8, 14, 1, 1, '#4a4350');
      } else if (look == 'glyph_door') {
        p
          ..box(6, 9, 6, 7, cut)
          ..box(7, 10, 3, 6, '#4a4350');
      } else {
        p
          ..box(7, 9, 2, 2, cut)
          ..box(6, 11, 4, 3, cut)
          ..box(6, 14, 1, 2, cut)
          ..box(9, 14, 1, 2, cut)
          ..box(11, 9, 1, 7, cut);
      }
    case 'hatch':
      p
        ..box(2, 8, 14, 10, '#6b4530')
        ..box(3, 9, 12, 8, '#8a5a38')
        ..box(3, 12, 12, 1, '#5e3a2a')
        ..box(8, 14, 2, 2, '#c9c0b4');
    case 'drywell':
      p
        ..blob(9, 13, 7, 4.5, '#a08c72')
        ..blob(9, 12, 5, 2.6, '#1f1722')
        ..box(3, 14, 12, 1, '#7d6b58');
    case _:
      return null;
  }
  return p..outline('#2a1b2e');
}

// ------------------------------------------------------------------ tiles

/// Ground tiles fill their square. [v] varies them so they do not repeat.
String groundOf(String t) => switch (t) {
  'P' || 'S' || 'r' || '"' => '"',
  ':' => ':',
  _ => '.',
};

final _tiles = <String, HTMLCanvasElement>{};

HTMLCanvasElement ground(String t, int v, int frame) {
  final frames = t == '~' || t == '%' || t == 'z' ? 4 : 1;
  final key = '$t ${v % 16} ${frame % frames}';
  return _tiles.putIfAbsent(
    key,
    () => _ground(t, v % 16, frame % frames).image(),
  );
}

Pix _ground(String t, int v, int f) {
  final p = Pix(16, 16);
  final r = Random(t.codeUnitAt(0) * 31 + v);
  void speck(String c, int n, [int w = 1]) {
    for (var i = 0; i < n; i++) {
      p.box(r.nextInt(16), r.nextInt(16), w, 1, c);
    }
  }

  switch (t) {
    case '"':
      p.box(0, 0, 16, 16, '#7f9a4f');
      speck('#6d8945', 9, 2);
      if (v % 7 == 0) {
        final c = v == 0 ? '#e88f7a' : (v == 7 ? '#f4d06f' : '#e9dff0');
        p
          ..box(4, 5, 2, 2, c)
          ..box(11, 10, 2, 2, c)
          ..dot(5, 7, '#5d7a3e');
      }
      for (var i = 0; i < 4; i++) {
        final x = r.nextInt(14), y = 2 + r.nextInt(12);
        p
          ..box(x, y, 1, 2, '#a3b862')
          ..box(x + 1, y - 1, 1, 3, '#5d7a3e');
      }
    case ':':
      p.box(0, 0, 16, 16, '#cda256');
      for (var x = 1; x < 16; x += 3) {
        for (var y = r.nextInt(3); y < 16; y += 5) {
          p
            ..box(x, y, 1, 3, '#ebc977')
            ..box(x + 1, y + 1, 1, 2, '#a87c3e');
        }
      }
    case '=':
      p.box(0, 0, 16, 16, '#d2aa78');
      speck('#c09663', 7, 3);
      speck('#e2c091', 5, 2);
    case 'z':
      // Water nobody can drink.
      p.box(0, 0, 16, 16, '#5f6a48');
      for (var i = 0; i < 3; i++) {
        final x = (r.nextInt(16) + f) % 16, y = 2 + i * 5 + r.nextInt(2);
        p
          ..box(x, y, 5, 1, '#8a9360')
          ..box(x - 3, y + 2, 4, 1, '#4a5239');
      }
      if (v % 5 == 0) p.box(6, 8, 2 + f % 2, 2, '#a3a872');
    case 'v':
      p.box(0, 0, 16, 16, '#7f8a47');
      speck('#6a753b', 12, 3);
      speck('#98a05a', 6, 2);
    case 'd':
      p.box(0, 0, 16, 16, '#5b5068');
      speck('#4d4359', 9, 3);
      speck('#6c6079', 5, 2);
      if (v % 6 == 0) p.box(4, 9, 3, 2, '#7a6e86');
    case 'n':
      p.box(0, 0, 16, 16, '#332a45');
      for (var y = 0; y < 16; y += 5) {
        final x = r.nextInt(9);
        p
          ..box(x, y, 6, 2, '#43385a')
          ..box(x + 1, y + 2, 7, 2, '#271f38');
      }
    case 'l':
      p.box(0, 0, 16, 16, '#a06a4c');
      p
        ..blob(8, 9, 7, 8, '#6b4335')
        ..blob(8, 10, 5.4, 7.4, '#1c1530')
        ..box(3, 14, 10, 2, '#2a2040');
    case '~':
      p.box(0, 0, 16, 16, '#2f7088');
      for (var i = 0; i < 3; i++) {
        final x = (r.nextInt(16) + f * 2) % 16, y = 2 + i * 5 + r.nextInt(2);
        p
          ..box(x, y, 5, 1, '#5aa0ae')
          ..box(x - 3, y + 2, 4, 1, '#255a72');
      }
    case '%':
      // The standing water: light falls down through it.
      p.box(0, 0, 16, 16, '#24607c');
      for (var x = 0; x < 16; x += 3) {
        final y = (r.nextInt(16) + f * 4) % 16;
        p
          ..box(x, y, 1, 7, '#4b97ab')
          ..box(x + 1, (y + 7) % 16, 1, 6, '#1a4a66');
      }
      if (v == 1) {
        p
          ..box(6, 7, 4, 2, '#f0a45c')
          ..box(5, 6, 1, 4, '#f0a45c');
      }
    case 's':
      p.box(0, 0, 16, 16, '#8f7a68');
      speck('#7a6758', 8, 3);
      speck('#a8937e', 5, 2);
      if (v == 2) p.box(5, 9, 3, 2, '#e9d9c8');
      if (v == 3) p.box(10, 4, 1, 4, '#5f8f6a');
    case '_' || 'm' || 't' || 'h' || 'j':
      p.box(0, 0, 16, 16, '#b98c62');
      speck('#a87b54', 6, 4);
      if (t == 'm') {
        p
          ..box(1, 2, 14, 13, '#8f3f3a')
          ..box(3, 2, 2, 13, '#e8c15a')
          ..box(11, 2, 2, 13, '#e8c15a');
      }
    case 'i':
      p.box(0, 0, 16, 16, '#8c6248');
      for (var y = 0; y < 16; y += 4) {
        p.box(0, y + 3, 16, 1, '#75503c');
        p.box((y * 2 + v * 4) % 16, y, 1, 3, '#75503c');
      }
    case 'R':
      p.box(0, 0, 16, 16, '#c9976a');
      speck('#b98659', 6, 3);
      speck('#dbb086', 3, 2);
    case 'W' || 'w' || 'D':
      p.box(0, 0, 16, 16, '#a87350');
      for (var y = 0; y < 16; y += 4) {
        p.box(0, y + 3, 16, 1, '#925f42');
        p.box((y * 3 + v * 5) % 16, y, 1, 3, '#925f42');
      }
      p.box(0, 0, 16, 2, '#7d5038');
      if (t == 'D') {
        p
          ..box(2, 1, 12, 15, '#6b4530')
          ..box(4, 3, 8, 13, '#2a1b2e')
          ..box(4, 3, 8, 1, '#8a5a38');
      }
      if (t == 'w') {
        p
          ..box(5, 5, 6, 6, '#6b4530')
          ..box(6, 6, 4, 4, '#2a1b2e');
      }
    case '^':
      p.box(0, 0, 16, 16, '#a06a4c');
      for (var y = 1; y < 16; y += 4) {
        final x = r.nextInt(8);
        p
          ..box(x, y, 7, 1, '#bd8560')
          ..box(x + 3, y + 1, 7, 2, '#84533e');
      }
    case ' ':
      p.box(0, 0, 16, 16, '#15122e');
    default:
      p.box(0, 0, 16, 16, '#dfb67c');
      speck('#d0a469', 4, 3);
      speck('#ecca98', 4, 2);
      // Wind ripples.
      if (v % 4 == 1) {
        p
          ..box(2, 6, 6, 1, '#cda166')
          ..box(8, 7, 5, 1, '#cda166')
          ..box(2, 5, 6, 1, '#eccb9c');
      }
      if (t == ',') {
        p
          ..box(3, 5, 3, 2, '#b08a62')
          ..box(10, 11, 2, 2, '#b08a62')
          ..box(11, 3, 1, 1, '#94704e');
      }
  }
  return p;
}

final _tall = <String, (HTMLCanvasElement, int)>{};

/// Things taller than their square, with the pixels they rise above it.
(HTMLCanvasElement, int)? tall(String t, int v, int frame) {
  final frames = const {'S': 4, 'P': 2, 'v': 2, 'h': 3}[t] ?? 1;
  final f = (t == 'P' || t == 'v' ? frame ~/ 4 + v : frame) % frames;
  final key = '$t ${v % 2} $f';
  if (_tall[key] case final ready?) return ready;
  final made = _makeTall(t, v % 2, f);
  if (made == null) return null;
  return _tall[key] = (made.$1.image(), made.$2);
}

(Pix, int)? _makeTall(String t, int v, int f) {
  const ink = '#2a1b2e';
  switch (t) {
    case 'P':
      final p = Pix(34, 40);
      for (var y = 13; y < 37; y++) {
        final x = 16 + ((y - 13) / 9).floor() * (v == 0 ? -1 : 1);
        p.box(x, y, 3, 1, y.isEven ? '#8a5a38' : '#a8714c');
      }
      for (final (dx, dy, len) in [
        (-1, -.2, 13), (1, -.2, 13), (-1, .55, 12), (1, .55, 12), //
        (-.5, -.8, 9), (.5, -.8, 9), (-.4, 1, 9), (.4, 1, 9),
      ]) {
        for (var k = 0; k < len; k++) {
          final x = 17 + dx * k + (k > 6 ? f : 0);
          final y = 12 + dy * k * .7 + k * k * .035;
          p
            ..box(x, y, 2, 2, k.isEven ? '#5d8a4a' : '#77a659')
            ..box(x, y + 2, 1, 1, '#3f6a3c');
        }
      }
      p
        ..box(14, 14, 2, 3, '#a8402f')
        ..box(19, 14, 2, 3, '#a8402f')
        ..outline(ink);
      return (p, 24);
    case 'A':
      final p = Pix(30, 32);
      p
        ..box(14, 16, 3, 14, '#6b4530')
        ..box(10, 14, 5, 2, '#6b4530')
        ..box(16, 12, 5, 2, '#6b4530')
        ..blob(10, 11, 8, 4, '#5d7a3e')
        ..blob(20, 8, 8, 4, '#6d8945')
        ..blob(14, 6, 7, 3.4, '#84a054');
      return (p..outline(ink), 16);
    case 'T':
      final p = Pix(34, 30);
      for (var y = 0; y < 24; y++) {
        final w = 3 + y * 1.2;
        p.box(17 - w / 2, 4 + y, w, 1, y % 6 < 4 ? '#6d4a3c' : '#855c48');
      }
      for (var y = 0; y < 15; y++) {
        p.box(17 - y / 3, 13 + y, y / 1.5 + 1, 1, '#33202c');
      }
      p.box(16, 1, 2, 4, '#8a5a38');
      return (p..outline(ink), 12);
    case 'o':
      final p = Pix(16, 17);
      p
        ..blob(8, 10, 6, 4.6, '#9c826c')
        ..blob(7, 8, 4, 2.6, '#bda28a')
        ..box(5, 14, 8, 1, '#75604f');
      return (p..outline(ink), 1);
    case 'r':
      final p = Pix(16, 24);
      for (var i = 0; i < 7; i++) {
        final x = 1 + i * 2, h = 13 + (i * 7 + v * 3) % 8;
        p
          ..box(x, 23 - h, 1, h, i.isEven ? '#7d9a55' : '#5d7a3e')
          ..box(x, 21 - h, 2, 3, '#b98f5c');
      }
      return (p, 8);
    case 'v':
      final p = Pix(18, 21);
      // A dark, tangled foot, then blades that lean every way.
      p
        ..blob(9, 17, 8, 3, '#4b5630')
        ..blob(5 + v * 6, 14, 4, 3, '#56632f');
      for (var i = 0; i < 13; i++) {
        final x = 1 + (i * 7 + v * 5) % 16, h = 7 + (i * 11 + v * 7) % 9;
        final lean = (i * 5 + v) % 5 - 2 + (f == 1 ? 1 : 0);
        final c = const ['#7d8641', '#99994f', '#66723a', '#b3a75a'][i % 4];
        for (var k = 0; k < h; k++) {
          p.dot(x + lean * k * k / (h * h), 20 - k, c);
        }
        if (i % 3 == 0) {
          p.box(x + lean, 19 - h, 1, 3, i % 2 == 0 ? '#ecd38c' : '#d9b56a');
        }
      }
      return (p, 5);
    case 'e':
      final p = Pix(16, 22);
      p
        ..box(0, 0, 16, 22, '#6b4530')
        ..box(1, 2, 14, 5, '#3a2430')
        ..box(1, 9, 14, 5, '#3a2430')
        ..box(1, 16, 14, 4, '#3a2430')
        ..box(2, 4, 3, 3, '#b5653f')
        ..box(7, 3, 2, 4, '#4a6fa5')
        ..box(11, 4, 3, 3, '#d9a441')
        ..box(3, 11, 4, 3, '#d9a441')
        ..box(9, 10, 3, 4, '#b5653f')
        ..box(4, 17, 7, 3, '#8f7d68');
      return (p..outline(ink), 6);
    case 'b':
      final p = Pix(16, 20);
      for (var y = 0; y < 4; y++) {
        for (var x = 0; x < 3; x++) {
          p
            ..box(1 + x * 5, 3 + y * 4, 4, 3, '#b87a52')
            ..box(1 + x * 5, 5 + y * 4, 4, 1, '#8c573c');
        }
      }
      return (p..outline(ink), 4);
    case 'f':
      final p = Pix(16, 16);
      p
        ..box(0, 7, 16, 2, '#8a5a38')
        ..box(0, 11, 16, 2, '#6b4530')
        ..box(3, 4, 2, 11, '#a8714c')
        ..box(11, 4, 2, 11, '#a8714c');
      return (p, 0);
    case 'j':
      final p = Pix(16, 18);
      p
        ..blob(8, 11, 5, 5, '#b5653f')
        ..box(6, 3, 5, 3, '#b5653f')
        ..box(5, 3, 7, 1, '#d98a5a')
        ..box(4, 10, 9, 1, '#e9d9b8')
        ..box(11, 8, 2, 6, '#8c4a30');
      return (p..outline(ink), 2);
    case 't':
      final p = Pix(16, 18);
      p
        ..box(0, 6, 16, 6, '#a8714c')
        ..box(0, 12, 16, 2, '#7d5038')
        ..box(2, 14, 2, 3, '#6b4530')
        ..box(12, 14, 2, 3, '#6b4530')
        ..box(5, 7, 5, 3, '#ecdcb9');
      return (p, 2);
    case 'h':
      final p = Pix(16, 18);
      p
        ..blob(8, 12, 7, 5, '#7d6b58')
        ..blob(8, 11, 5, 3, '#33202c')
        ..blob(8, 10, 3, 2 + f % 2, '#f0913f')
        ..box(7 + f % 2, 8, 2, 3, '#ffe9a8');
      return (p..outline(ink), 2);
    case 'S':
      final p = Pix(18, 18);
      p
        ..blob(9, 10, 7, 5, '#a08c72')
        ..blob(9, 10, 5, 3.4, '#2f7f96')
        ..box(6 + f, 9, 4, 1, '#a6dbe0')
        ..box(10 - f, 11, 3, 1, '#6fb9c6');
      return (p..outline(ink), 1);
  }
  return null;
}

final _wisps = <String, HTMLCanvasElement>{};

/// A Trial roaming the map.
HTMLCanvasElement wisp(String look, int frame) {
  final f = frame % 4;
  return _wisps.putIfAbsent('$look $f', () {
    final (rim, body) = switch (look) {
      'fear' => ('#8f7fc9', '#372a66'),
      'grumbling' => ('#a3b07a', '#4c5b40'),
      'craving' => ('#f0a45c', '#8f2f34'),
      _ => ('#8ea3ad', '#3b4b58'),
    };
    final p = Pix(18, 22);
    final sway = const [0, 1, 0, -1][f];
    p
      ..blob(9 + sway, 9, 6, 6.5, rim)
      ..blob(9 + sway, 9, 4.6, 5, body);
    for (var x = 4; x < 15; x += 2) {
      p.box(x - sway, 13, 1, 3 + (x + f) % 4, rim);
    }
    p
      ..box(6 + sway, 7, 2, 3, '#fff4dc')
      ..box(10 + sway, 7, 2, 3, '#fff4dc')
      ..box(7 + sway, 11, 4, 1 + f % 2, '#fff4dc')
      ..outline('#1c1530');
    return p.image();
  });
}

// ------------------------------------------------------------------ items

final _icons = <String, HTMLCanvasElement>{};

HTMLCanvasElement itemIcon(String id) => _icons.putIfAbsent(id, () {
  final p = Pix(16, 16);
  switch (id) {
    case 'bead':
      p
        ..blob(5, 9, 2.4, 2.4, '#d2402f')
        ..blob(10, 6, 2.4, 2.4, '#b8322a')
        ..blob(11, 11, 2.4, 2.4, '#e0563f')
        ..dot(4, 8, '#ffb59c')
        ..dot(10, 10, '#ffb59c');
    case 'stone':
      p
        ..box(3, 2, 10, 12, '#ecdcb9')
        ..box(3, 12, 10, 2, '#c9b48e');
      for (var y = 4; y < 11; y += 2) {
        p.box(5, y, 6 - y % 3, 1, '#5b5068');
      }
    case 'figcake':
      p
        ..blob(8, 9, 5.5, 4, '#8a4a50')
        ..blob(8, 7, 5, 2.4, '#b56a62')
        ..box(6, 6, 1, 1, '#f0d2a0')
        ..box(9, 7, 1, 1, '#f0d2a0');
    case 'honey':
      p.blob(8, 8, 5.5, 5, '#e8a83a');
      for (final (x, y) in [(5, 6), (9, 6), (7, 9), (11, 9), (5, 11)]) {
        p.box(x, y, 2, 2, '#a8641f');
      }
    case 'mint' || 'water':
      p
        ..blob(8, 10, 4.4, 4, id == 'mint' ? '#6fa86a' : '#a8714c')
        ..box(6, 3, 4, 4, '#8a5a38')
        ..box(6, 2, 4, 1, '#e9d9b8')
        ..box(5, 9, 2, 2, id == 'mint' ? '#b9ec9e' : '#d9a86c');
    case 'balm':
      p
        ..box(4, 7, 8, 6, '#f0e8d8')
        ..box(3, 5, 10, 2, '#2f9fa0')
        ..box(6, 9, 4, 1, '#2f9fa0');
    case 'barley' || 'straw':
      for (final (i, x) in [2, 7, 12].indexed) {
        for (var k = 0; k < 7; k++) {
          p.box(x + (1 - i) * k * .5, 7 + k, 1, 1, '#b98f3e');
        }
        p
          ..blob(x, 4, 1, 2.6, '#e9c866')
          ..dot(x, 1, '#b98f3e');
      }
    case 'greens' || 'hyssop':
      p
        ..box(8, 6, 1, 8, '#5d7a3e')
        ..blob(5, 7, 3, 2, '#7fa85a')
        ..blob(11, 6, 3, 2, '#6d9a4c')
        ..blob(8, 3, 2, 2.4, id == 'hyssop' ? '#7f6fc4' : '#93bd68');
    case 'figs':
      p
        ..blob(5, 9, 3, 3.4, '#7a4470')
        ..blob(11, 10, 3, 3.4, '#8f5480')
        ..box(5, 4, 1, 2, '#5d7a3e')
        ..box(11, 5, 1, 2, '#5d7a3e');
    case 'fish':
      p
        ..blob(7, 8, 5, 2.6, '#a9b8c4')
        ..box(12, 5, 2, 7, '#7d8fa0')
        ..box(4, 7, 1, 1, '#1c1220')
        ..box(5, 9, 6, 1, '#d5dfe6');
    case 'sandals':
      p
        ..blob(5, 8, 2, 5, '#a8714c')
        ..blob(11, 8, 2, 5, '#a8714c')
        ..box(3, 6, 5, 1, '#e8c15a')
        ..box(9, 6, 5, 1, '#e8c15a');
    case 'cloak':
      p
        ..box(5, 2, 6, 3, '#4a6fa5')
        ..box(3, 4, 10, 9, '#4a6fa5')
        ..box(7, 4, 2, 9, '#35527f')
        ..box(3, 12, 10, 1, '#e8c15a');
    case 'staff' || 'tree':
      for (var i = 0; i < 12; i++) {
        p.box(3 + i * .8, 13 - i, 2, 1, '#8a5a38');
      }
      p
        ..blob(12, 3, 1.4, 1.4, '#f3d9e0')
        ..blob(8, 5, 1.2, 1.2, '#f3d9e0');
    case 'bread':
      p
        ..blob(8, 9, 6, 3, '#e3c08a')
        ..box(5, 8, 2, 1, '#a87c4a')
        ..box(9, 9, 2, 1, '#a87c4a');
    case 'lamb' || 'goat':
      return _thing(id, 0)!.image();
    case _:
      p.blob(8, 8, 4, 4, '#b9a9c0');
  }
  return (p..outline('#2a1b2e')).image();
});
