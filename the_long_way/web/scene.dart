/// The full-screen pixel scene behind battles and meetings. All art is drawn in code.
library;

import 'dart:js_interop';
import 'dart:math';

import 'package:web/web.dart';

import 'art.dart';

/// The scene is always this tall. Its width follows the screen.
const sceneH = 160;
const _ground = 62;

/// How light or shadow travels when a verse is spoken or a Trial strikes.
class _Beam {
  _Beam(this.x0, this.y0, this.x1, this.y1, this.color, {this.dark = false});
  final double x0, y0, x1, y1;
  final String color;
  final bool dark;
  double age = 0;
}

/// A mote that flies off, slows and goes out.
class _Mote {
  _Mote(this.x, this.y, this.vx, this.vy, this.life, this.color, this.size);
  double x, y, vx, vy, life;
  final String color;
  final int size;
}

class _Ring {
  _Ring(this.x, this.y, this.color, this.reach);
  final double x, y, reach;
  final String color;
  double age = 0;
}

class Actor {
  double x = 0, y = 0;

  /// Seconds of each effect left to play.
  double hurt = 0, lunge = 0, glow = 0;
  double fade = 1;
  bool leaving = false, down = false;
}

class Backdrop {
  const Backdrop(
    this.sky,
    this.far,
    this.near,
    this.sand,
    this.sandDark, {
    this.night = false,
    this.water = false,
    this.pool = false,
    this.camp = true,
    this.pillar = true,
    this.indoors = false,
    this.palms = false,
    this.reeds = false,
    this.mount = false,
  });
  final List<String> sky;
  final String far, near, sand, sandDark;
  final bool night, water, pool, camp, pillar, indoors, palms, reeds, mount;
}

const backdrops = {
  'goshen': Backdrop(
    ['#5f8fb0', '#8fb0b0', '#c9c69a', '#e8c98a', '#f0b878'],
    '#a87350',
    '#8f5f45',
    '#dfb67c',
    '#c9985c',
    camp: false,
    pillar: false,
    palms: true,
    reeds: true,
  ),
  'stars': Backdrop(
    ['#0a0c26', '#111434', '#1a1d47', '#262a5c', '#3c3a70'],
    '#241f4a',
    '#1b173a',
    '#4f466b',
    '#40385c',
    night: true,
    camp: false,
    pillar: false,
  ),
  'oasis': Backdrop(
    ['#4f9fb5', '#74b8bd', '#9dcfc3', '#c8e0bd', '#ecebc0'],
    '#7f9a6a',
    '#5d7a4e',
    '#9aa85c',
    '#7f8f4b',
    camp: false,
    palms: true,
    reeds: true,
  ),
  'cliffs': Backdrop(
    ['#e59a6a', '#eab07a', '#f0c78e', '#f5dba6', '#f8ebc4'],
    '#b06a4c',
    '#8a4f40',
    '#d9a066',
    '#bd8450',
    camp: false,
    pillar: false,
  ),
  'home': Backdrop(
    ['#3a2430', '#4a2c30', '#5e3a35', '#6b4538', '#75503c'],
    '#5e3a35',
    '#4a2c30',
    '#8c6248',
    '#75503c',
    camp: false,
    pillar: false,
    indoors: true,
  ),
  'road': Backdrop(
    ['#6fb3c9', '#8cc4cd', '#abd4cf', '#cde2cc', '#ecebc6'],
    '#c98d5e',
    '#b3774c',
    '#dfb67c',
    '#c9985c',
    camp: false,
  ),
  'sea': Backdrop(
    ['#120f2e', '#1b1740', '#272054', '#392b66', '#523a74'],
    '#1d4a66',
    '#17384f',
    '#9a7358',
    '#7d5a4b',
    night: true,
    water: true,
  ),
  'marah': Backdrop(
    ['#6fb3c9', '#8cc4cd', '#abd4cf', '#cde2cc', '#ecebc6'],
    '#c98d5e',
    '#b3774c',
    '#e3b877',
    '#c9985c',
    pool: true,
  ),
  'desert': Backdrop(
    ['#5fa3c4', '#86bccb', '#aed0cc', '#d6dfc2', '#f3e3b4'],
    '#c07f58',
    '#a0664a',
    '#e0b074',
    '#c4905a',
  ),
  'mount': Backdrop(
    ['#1a1430', '#2c1f42', '#452b54', '#683a5a', '#94505a'],
    '#2f2140',
    '#241a34',
    '#8a6660',
    '#6b4c50',
    night: true,
    pillar: false,
    mount: true,
  ),
  'dusk': Backdrop(
    ['#3a2a63', '#6b3a70', '#a34d6b', '#d56d5a', '#f2a65a'],
    '#6d3d5c',
    '#55304f',
    '#b97a55',
    '#965c47',
  ),
  'night': Backdrop(
    ['#0d0f2b', '#141739', '#1d2149', '#2b2c5a', '#443a68'],
    '#2b2350',
    '#211b40',
    '#7d5f63',
    '#634a55',
    night: true,
  ),
};

// o outline, s skin, d skin shade, h hair, c cloth, k cloth shade,
// a accent, w linen, b wood, e eye, r beard
const _you = [
  '',
  '.....oooooo.....',
  '....ohhhhhho....',
  '...ohhhhhhhho...',
  '...oaaaaaaaao...',
  '...ohhhssssso...',
  '...ohhsssesso...',
  '...ohhsssssso...',
  '....ohdsssdo....',
  '.....oodddo.....',
  '....owwccwwo....',
  '...owwccccwwo...',
  '...oscccccoso...',
  '...osccccccso...',
  '...osccccccso...',
  '...odaaaaaado...',
  '....occcccco....',
  '....occkccco....',
  '....okckccko....',
  '.....osooso.....',
  '.....osooso.....',
  '.....odoodo.....',
  '.....obbobbo....',
  '......oo.oo.....',
];
final _girl = [
  ..._you.sublist(0, 8),
  '...ohhdsssdo....',
  '...ohhhdddo.....',
  '...ohhhwccwwo...',
  '...ohhwcccwwo...',
  ..._you.sublist(12),
];
const _caleb = [
  '.............oo.',
  '.....oooooo.obo.',
  '....owwwwwwoobo.',
  '...owwwwwwwwobo.',
  '...oaaaaaaaaobo.',
  '...owwhssssoobo.',
  '...owwhssesoobo.',
  '...owwrssssoobo.',
  '...owwrrrrroobo.',
  '....okrrrrroobo.',
  '...ocwrrrrcoobo.',
  '..occcwrrcccobo.',
  '..occcwwwcccsbo.',
  '..occcwwwcccsbo.',
  '..okccwwwccoobo.',
  '..okccaaaccoobo.',
  '...occwwwcco.bo.',
  '...occwwwcco.bo.',
  '...okcwwwcko.bo.',
  '...okcwwwcko.bo.',
  '...okkwwwkko.bo.',
  '....oossoso..bo.',
  '....obbobbo..oo.',
  '.....oo.oo......',
];
const _miriam = [
  '',
  '.....oooooo.....',
  '....occcccco....',
  '...occcccccco...',
  '...ocaaaaaaao...',
  '...occhssssso...',
  '...occhssesso...',
  '...occhssssso...',
  '...occcdsssdo...',
  '...occccdddo....',
  '...ockwwwwwo.oo.',
  '..occkwwwwwsoaao',
  '..occkwwwwwssawa',
  '..ockkwwwwwsoaao',
  '..ockowwwwwo.oo.',
  '..ockoaaaaao....',
  '..okkowwwwwo....',
  '...okwwwwwwwo...',
  '...owwwkwwwwo...',
  '...owwwkwwwwo...',
  '..owwwkwwwkwwo..',
  '..oaaaaaaaaaao..',
  '...oobboobboo...',
  '',
];
const _skin = {'s': '#c68a5c', 'd': '#a06a45', 'o': '#2a1b2e', 'e': '#2a1b2e'};
final _party = {
  'you_girl': (
    _girl,
    {
      ..._skin,
      'h': '#2f1c26', 'c': '#b5533c', 'k': '#8c3b33', 'a': '#e8c15a', //
      'w': '#e9d9b8', 'b': '#6b4530',
    },
  ),
  'you': (
    _you,
    {
      ..._skin,
      'h': '#3a2430', 'c': '#b5533c', 'k': '#8c3b33', 'a': '#e8c15a', //
      'w': '#e9d9b8', 'b': '#6b4530',
    },
  ),
  'caleb': (
    _caleb,
    {
      ..._skin,
      'h': '#4a3034', 'r': '#5b3a35', 'c': '#4d7a5c', 'k': '#365a48', //
      'a': '#d9a441', 'w': '#ecdcb9', 'b': '#8a5a38',
    },
  ),
  'miriam': (
    _miriam,
    {
      ..._skin,
      'h': '#3a2430', 'c': '#4a6fa5', 'k': '#35527f', 'a': '#e8b84f', //
      'w': '#f0e3c8', 'b': '#6b4530',
    },
  ),
};

class Scene {
  Scene(
    this.canvas,
    String backdrop,
    this.trialIds,
    this.partyIds, {
    this.helper,
    this.wild,
  }) : ctx = pen(canvas),
       look = backdrops[backdrop]!;

  final HTMLCanvasElement canvas;
  final CanvasRenderingContext2D ctx;
  final Backdrop look;
  final List<String> trialIds, partyIds;

  /// The animal helping the party, and one being met.
  final String? helper, wild;
  final helperActor = Actor(), wildActor = Actor();

  /// How near a wild animal has come, from 0 to 1.
  double near = 0;
  double _near = 0;

  /// People on the move across the dunes, for the title.
  bool procession = false;

  final _beams = <_Beam>[];
  final _motes = <_Mote>[];
  final _rings = <_Ring>[];
  final _luck = Random();
  bool _quiet = false;

  /// How long light takes to cross from one side to the other.
  static const flight = .36;

  /// A verse leaves [from] as light and reaches Trial [to].
  void speak(int from, int to, String color) {
    if (_quiet) return;
    final a = party[from], b = trials[to];
    _beams.add(
      _Beam(a.x + 26, a.y + 14, b.x, b.y - _height(to) / 2 - 5, color),
    );
  }

  /// Shadow leaves Trial [from] and reaches [to].
  void threaten(int from, int to) {
    if (_quiet) return;
    final a = trials[from], b = party[to];
    _beams.add(
      _Beam(
        a.x - 14,
        a.y - _height(from) / 2,
        b.x + 16,
        b.y + 22,
        '#4b3a80',
        dark: true,
      ),
    );
  }

  /// Light breaks over a Trial. A verse that suits it breaks brighter.
  void burst(int trial, String color, {bool strong = false}) {
    if (_quiet) return;
    final x = trials[trial].x, y = trials[trial].y - _height(trial) / 2 - 5;
    _rings.add(_Ring(x, y, color, strong ? 58 : 30));
    if (strong) _rings.add(_Ring(x, y, '#fff4dc', 38));
    for (var i = 0; i < (strong ? 46 : 20); i++) {
      final way = _luck.nextDouble() * 2 * pi;
      final speed = 20 + _luck.nextDouble() * (strong ? 110 : 60);
      _motes.add(
        _Mote(
          x,
          y,
          cos(way) * speed,
          sin(way) * speed,
          .4 + _luck.nextDouble() * .6,
          i.isEven ? color : '#fff4dc',
          i % 4 == 0 ? 2 : 1,
        ),
      );
    }
  }

  /// A Trial comes apart into light, which rises.
  void dissolve(int trial) {
    if (_quiet) return;
    final h = _height(trial);
    for (var i = 0; i < 70; i++) {
      _motes.add(
        _Mote(
          trials[trial].x + (_luck.nextDouble() - .5) * h * .9,
          trials[trial].y - _luck.nextDouble() * h,
          (_luck.nextDouble() - .3) * 26,
          -14 - _luck.nextDouble() * 50,
          .7 + _luck.nextDouble() * 1.1,
          i % 3 == 0 ? '#fff4dc' : '#ffd98a',
          i % 5 == 0 ? 2 : 1,
        ),
      );
    }
  }

  /// Something good rises around [member].
  void lift(int member, String color) {
    if (_quiet) return;
    for (var i = 0; i < 22; i++) {
      _motes.add(
        _Mote(
          party[member].x + _luck.nextDouble() * 32,
          party[member].y + 46 - _luck.nextDouble() * 20,
          0,
          -18 - _luck.nextDouble() * 40,
          .5 + _luck.nextDouble() * .7,
          i % 3 == 0 ? '#fff4dc' : color,
          i % 4 == 0 ? 2 : 1,
        ),
      );
    }
  }

  void _effects(double dt) {
    for (final b in _beams) {
      b.age += dt / flight;
      final arc = b.dark ? 16.0 : 26.0;
      for (var i = 0; i < 26; i++) {
        final p = b.age - i * .017;
        if (p < 0 || p > 1) continue;
        final wave = sin(p * 14 + i) * (b.dark ? 4 : 3) * (i % 3 - 1);
        final x = b.x0 + (b.x1 - b.x0) * p;
        final y = b.y0 + (b.y1 - b.y0) * p - sin(p * pi) * arc + wave;
        final size = i < 4 ? 4 : (i < 12 ? 3 : 2);
        ctx.globalAlpha = 1 - i / 28;
        _r(i < 3 && !b.dark ? '#ffffff' : b.color, x, y, size, size);
        if (b.dark && i < 8) _r('#c79bf0', x + 1, y + 1, 1, 1);
      }
    }
    _beams.removeWhere((b) => b.age > 1.45);
    for (final r in _rings) {
      r.age += dt / .45;
      final far = r.reach * sqrt(min(1, r.age));
      ctx.globalAlpha = max(0, 1 - r.age);
      for (var i = 0; i < 90; i++) {
        final way = i / 45 * pi;
        _r(r.color, r.x + cos(way) * far, r.y + sin(way) * far * .8, 2, 2);
      }
    }
    _rings.removeWhere((r) => r.age > 1);
    for (final m in _motes) {
      m
        ..life -= dt
        ..x += m.vx * dt
        ..y += m.vy * dt
        ..vx *= 1 - dt * 1.6
        ..vy *= 1 - dt * 1.6;
      ctx.globalAlpha = (m.life * 2.5).clamp(0, 1).toDouble();
      _r(m.color, m.x, m.y, m.size, m.size);
    }
    _motes.removeWhere((m) => m.life <= 0);
    ctx.globalAlpha = 1;
  }

  late final party = [for (final _ in partyIds) Actor()];
  late final trials = [for (final _ in trialIds) Actor()];

  int sceneW = 0;
  final _still = document.createElement('canvas') as HTMLCanvasElement;
  late CanvasRenderingContext2D _pen = ctx;

  /// Matches the picture to the screen's shape. The parts that never move are
  /// painted once and kept.
  void _fit() {
    final box = canvas.parentElement;
    if (box == null || box.clientHeight == 0) return;
    final w = (sceneH * box.clientWidth / box.clientHeight).round().clamp(
      200,
      520,
    );
    if (w == sceneW) return;
    sceneW = w;
    canvas
      ..width = w
      ..height = sceneH;
    _still
      ..width = w
      ..height = sceneH;
    for (final (i, a) in party.indexed) {
      a
        ..x = procession ? w * .84 - i * 36 : w * .25 - i * 30
        ..y = procession ? 88 + i % 2 * 5 : (i == 1 ? 34 : 28);
    }
    helperActor
      ..x = w * .25 + 34
      ..y = 78;
    for (final (i, a) in trials.indexed) {
      a
        ..x = w * (trials.length == 1 ? .73 : .6 + i * .23)
        ..y = trials.length == 1 ? 81 : 78 + i * 4;
    }
    _pen = pen(_still);
    _paint();
    _pen = ctx;
  }

  int selected = 0;
  int? active;
  int mask = 0;
  bool guard = false, rally = false;
  double _t = 0, _shake = 0;

  void shake() => _shake = 0.25;

  /// Where a head is, as a share of the scene, for placing labels.
  (double, double) partyHead(int i) =>
      ((party[i].x + 16) / sceneW, (party[i].y - 4) / sceneH);
  (double, double) trialHead(int i) =>
      (trials[i].x / sceneW, (trials[i].y - _height(i)) / sceneH);
  double _height(int i) => switch (trialIds[i]) {
    'longing' || 'hiding' => 74,
    'hoarding' => 46,
    'doubt' => 54,
    'weariness' => 42,
    'fear' => 56,
    'craving' => 44,
    'hopelessness' => 50,
    _ => 38,
  };

  void _r(String color, num x, num y, num w, num h) {
    _pen
      ..fillStyle = color.toJS
      ..fillRect(x.round(), y.round(), w, h);
  }

  void draw(double dt, {bool still = false}) {
    _fit();
    if (sceneW == 0) return;
    _quiet = still;
    if (!still) _t += dt;
    _shake = max(0, _shake - dt);
    ctx.save();
    if (_shake > 0 && !still) ctx.translate(sin(_t * 90).sign * 2, 0);
    _backdrop();
    for (final (i, a) in trials.indexed) {
      _tick(a, dt);
      if (a.fade > 0) _trial(i, a);
    }
    if (wild != null) _wild(dt);
    if (procession) _walkers();
    for (final i in [0, 2, 1].where((i) => i < party.length)) {
      _tick(party[i], dt);
      _member(i, party[i]);
    }
    if (helper != null) {
      _tick(helperActor, dt);
      final a = helperActor;
      final leap = a.lunge > 0 ? sin(a.lunge / .6 * pi) : 0;
      ctx.globalAlpha = .3;
      _r('#1a1020', a.x + 3, a.y - 2, 24, 3);
      ctx.globalAlpha = 1;
      if (a.glow > 0) {
        ctx.globalAlpha = .5;
        _r('#ffe9a8', a.x + 14, a.y - 36 + (_t * 30) % 14, 2, 20);
        ctx.globalAlpha = 1;
      }
      final beast = animal(
        helper!,
        size: 1.5,
        stride: leap > 0 || sin(_t * 1.6) > .8 ? 1 : 0,
      );
      ctx.drawImage(
        beast,
        (a.x + leap * 60).round(),
        (a.y - beast.height - leap * 16).round(),
      );
    }
    if (trials.length > 1 && active != null) {
      final a = trials[selected];
      final top = a.y - _height(selected) - 12 + (sin(_t * 6) > 0 ? 1 : 0);
      for (var k = 0; k < 4; k++) {
        _r('#ffd98a', a.x - 4 + k, top + k, 8 - k * 2, 1);
      }
    }
    if (guard) _guard();
    _effects(dt);
    ctx.restore();
  }

  void _tick(Actor a, double dt) {
    a
      ..hurt = max(0, a.hurt - dt)
      ..lunge = max(0, a.lunge - dt)
      ..glow = max(0, a.glow - dt);
    if (a.leaving) a.fade = max(0, a.fade - dt * 1.1);
  }

  /// Sky, hills and ground: everything that keeps still.
  void _paint() {
    final band = _ground / look.sky.length;
    for (final (i, c) in look.sky.indexed) {
      _r(c, 0, i * band, sceneW, band + 1);
      if (i > 0) {
        for (var x = i.isEven ? 0 : 2; x < sceneW; x += 4) {
          _r(c, x, (i * band).round() - 1, 2, 1);
          _r(c, x + 2, (i * band).round() - 3, 1, 1);
        }
      }
    }
    if (look.night && !look.mount) {
      // A thin moon.
      final mx = sceneW * .93;
      for (var y = -8; y <= 8; y++) {
        final w = sqrt(64 - y * y);
        final cut = sqrt(max(0, 60 - (y - 1) * (y - 1))) - 4;
        _r('#f3e7cd', mx + cut, 20 + y, max(0, w - cut), 1);
      }
    } else if (!look.indoors && !look.mount) {
      final sx = sceneW * .84;
      for (final (r, a) in [(26, .1), (18, .16), (11, .9)]) {
        _pen.globalAlpha = a;
        for (var y = -r; y <= r; y++) {
          final w = sqrt(r * r - y * y);
          _r('#fff4d0', sx - w, 24 + y, w * 2, 1);
        }
      }
      _pen.globalAlpha = 1;
    }
    if (look.indoors) {
      for (var y = 6; y < _ground; y += 9) {
        _r('#6b4538', 0, y, sceneW, 1);
        for (var x = y * 5 % 23; x < sceneW; x += 23) {
          _r('#6b4538', x, y - 8, 1, 8);
        }
      }
      final dx = sceneW * .5;
      _r('#33202c', dx - 17, _ground - 62, 34, 62);
      _r('#8a5a38', dx - 21, _ground - 66, 42, 4);
      _r('#8a5a38', dx - 21, _ground - 62, 4, 62);
      _r('#8a5a38', dx + 17, _ground - 62, 4, 62);
    } else if (look.water) {
      _r(look.far, 0, _ground - 24, sceneW, 24);
    } else {
      for (var x = 0; x < sceneW; x++) {
        final far = _ground - 34 + sin(x / 41 + 1) * 9 + sin(x / 9) * 1.5;
        _pen.globalAlpha = .45;
        _r(look.far, x, far, 1, _ground - far + 1);
        _pen.globalAlpha = 1;
        // Slopes that face the light are paler.
        String slope(String c, double turn) => turn < -.12
            ? mix(c, '#fff0c8', look.night ? .07 : .16)
            : turn > .12
            ? mix(c, '#2a1440', .16)
            : c;
        final a = _ground - 22 + sin(x / 26) * 6 + sin(x / 11 + 2) * 2;
        _r(look.far, x, a, 1, _ground - a + 1);
        final lit = slope(look.far, cos(x / 26) * .23 + cos(x / 11 + 2) * .18);
        _r(lit, x, a, 1, 4 + x % 3);
        _r(lit, x, a + 7, 1, x.isEven ? 2 : 0);
        _r(mix(look.far, '#fff0c8', look.night ? .16 : .34), x, a, 1, 1);
        final b = _ground - 10 + sin(x / 38 + 4) * 6;
        _r(look.near, x, b, 1, max(0, _ground - b + 1));
        _r(slope(look.near, cos(x / 38 + 4) * .3), x, b, 1, 3 + x % 2);
        if (b < _ground) {
          _r(mix(look.near, '#fff0c8', look.night ? .14 : .28), x, b, 1, 1);
        }
      }
      if (look.mount) {
        // The mountain, filling half the sky.
        final mid = sceneW * .2;
        for (var y = 6; y < _ground; y++) {
          final half = 12 + (y - 6) * 2.1;
          for (var x = -half; x < half; x++) {
            final rough = sin(x * .23 + y * .31) + sin(x * .11 - y * .17);
            final edge = half - x.abs() + rough * 2;
            if (edge < 0) continue;
            _r(
              edge < 2 && x < 0
                  ? '#c06a4a'
                  : rough > .9
                  ? '#5a3a4c'
                  : (x < rough * 9 ? '#3c2740' : '#1c1228'),
              mid + x,
              y,
              1,
              1,
            );
          }
        }
      }
      if (look.camp) {
        for (final x in [.06, .17, .4, .57, .93]) {
          _tent(sceneW * x, _ground - 2 + (x * 100) % 3);
        }
      }
    }
    // Ground, darker towards the front.
    _r(look.sand, 0, _ground, sceneW, sceneH - _ground);
    for (var i = 0; i < 150; i++) {
      final y = _ground + 2 + i * 17 % (sceneH - _ground);
      _r(look.sandDark, i * 47 % sceneW, y, 3 + (y - _ground) ~/ 9, 1);
    }
    if (!look.indoors) {
      // Ripples of wind-blown sand, wider the nearer they are.
      final crest = mix(look.sand, '#fff0c8', look.night ? .1 : .26);
      for (var i = 0; i < 15; i++) {
        final base = _ground + 5 + i * i * .42 + i;
        for (var x = 0; x < sceneW; x++) {
          if (sin(x / 31 + i * 2.3) + sin(x / 13 + i) < .15) continue;
          final y = base + sin(x / (13 + i) + i * 1.7) * (1 + i * .22);
          _r(crest, x, y, 1, 1);
          _r(look.sandDark, x, y + 1, 1, 1);
        }
      }
      for (var i = 0; i < 13; i++) {
        final x = (i * 83 + 19) % sceneW, y = _ground + 8 + i * 29 % 60;
        final w = 2 + (y - _ground) ~/ 14 + i % 2;
        _r(mix(look.sandDark, '#2a1440', .5), x, y + 1, w + 2, 1);
        _r(mix(look.sandDark, '#2a1440', .22), x, y - 1, w, 2);
        _r(mix(look.sand, '#fff0c8', .3), x, y - 1, max(1, w - 2), 1);
      }
    }
    for (var i = 0; i < 5; i++) {
      _pen.globalAlpha = .1;
      _r('#1a1020', 0, _ground + 34 + i * 14, sceneW, sceneH);
    }
    _pen.globalAlpha = 1;
    if (procession) {
      for (var x = 0; x < sceneW; x++) {
        final y = _dune(x);
        _r('#9a7672', x, y, 1, 1);
        _r('#6b4f5c', x, y + 1, 1, 9);
      }
    }
    if (look.palms) {
      _palm(sceneW * .04, _ground + 8, 62);
      _palm(sceneW * .13, _ground + 2, 44);
      _palm(sceneW * .97, _ground + 6, 58);
    }
    if (look.reeds) {
      for (var i = 0; i < 34; i++) {
        final x = i < 17 ? i * 2.6 : sceneW - (i - 16) * 2.6;
        final h = 9 + i * 7 % 12;
        _r(i.isEven ? '#5d7a3e' : '#7d9a55', x, _ground + 13 - h, 1, h);
        if (i % 4 == 0) _r('#b98f5c', x, _ground + 11 - h, 2, 4);
      }
    }
  }

  void _palm(num x, num y, int tall) {
    for (var i = 0; i < tall; i++) {
      final lean = i * i / (tall * 9);
      _r(i % 4 < 2 ? '#6b4530' : '#8a5a38', x + lean, y - i, 3, 1);
    }
    final top = x + tall / 9 + 1, ty = y - tall;
    for (final (dx, dy) in [
      (-1.0, .1), (1.0, .1), (-.9, .6), (.9, .6), (-.5, -.6), (.5, -.6), //
    ]) {
      for (var k = 0; k < 20; k++) {
        final fx = top + dx * k, fy = ty + dy * k * .6 + k * k * .035;
        _r(k.isEven ? '#4a6f3f' : '#5d8a4a', fx, fy, 3, 2);
        _r('#365a34', fx, fy + 2, 1, 2);
      }
    }
  }

  void _backdrop() {
    ctx.drawImage(_still, 0, 0);
    if (look.night && !look.mount) {
      for (var i = 0; i < 70; i++) {
        if (sin(_t * 1.5 + i * 2.4) < -.7) continue;
        final x = (i * 97 + i * i * 13) % sceneW, y = (i * i * 7 + i * 3) % 58;
        _r(i % 9 == 0 ? '#ffd98a' : '#e9dff0', x, y, i % 11 == 0 ? 2 : 1, 1);
      }
    } else if (!look.indoors && !look.mount) {
      for (var i = 0; i < 4; i++) {
        final x = (_t * (2 + i) + i * 131) % (sceneW + 90) - 60;
        final y = 8 + i * 11;
        ctx.globalAlpha = .55;
        _r('#fffdf2', x, y + 3, 44 - i * 4, 3);
        _r('#fffdf2', x + 8, y, 24 - i * 2, 3);
        _r('#fffdf2', x + 4, y + 6, 26, 1);
        ctx.globalAlpha = 1;
      }
    }
    if (look.pillar) _pillar();
    if (look.mount) _mountain();
    if (look.indoors) {
      _lamp();
    } else if (look.water) {
      for (var y = _ground - 21; y < _ground; y += 4) {
        for (var x = 0; x < sceneW; x += 24) {
          final dx = (sin(_t + y) * 5 + x + y * 7) % sceneW;
          _r(y < _ground - 12 ? '#3f7791' : '#2d6079', dx, y, 9, 1);
        }
      }
      // Firelight on the water.
      for (var y = _ground - 23; y < _ground; y += 3) {
        final w = 6 + (y - _ground + 24) / 3 + sin(_t * 4 + y) * 3;
        _r('#e58a4a', sceneW * .5 - w / 2, y, w, 1);
      }
    }
    if (look.pool) {
      final mid = sceneW * .5;
      for (var i = 0; i < 10; i++) {
        final w = 84 * sin((i + 1) / 11 * pi);
        _r(i < 2 ? '#7a8a5a' : '#5f8d84', mid - w / 2, _ground + 3 + i, w, 1);
      }
      _r('#a9c9b4', mid - 14 + sin(_t) * 4, _ground + 8, 12, 1);
    }
    // Dust in the light.
    for (var i = 0; i < 16; i++) {
      final x = (i * 53 + _t * (5 + i % 5)) % sceneW;
      final y = 14 + (i * 37 + sin(_t * .6 + i) * 9) % 80;
      ctx.globalAlpha = .25 + sin(_t + i) * .2;
      _r(look.night || look.indoors ? '#ffd98a' : '#fff8e0', x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  /// The animal being met, coming nearer as it learns to trust.
  void _wild(double dt) {
    _near += (near - _near).clamp(-dt * .5, dt * .5);
    final a = wildActor;
    _tick(a, dt);
    final x = sceneW * (.82 - _near * .18) + (1 - a.fade) * 160;
    final hop = a.glow > 0 ? (sin(_t * 12)).abs() * 5 : 0;
    final shiver = a.hurt > 0 ? sin(_t * 70) * 1.5 : 0;
    final y = 42 + _near * 4;
    ctx.globalAlpha = .3;
    _r('#1a1020', x - 14, y + 40, 32, 4);
    ctx.globalAlpha = a.fade.clamp(0, 1).toDouble();
    ctx.drawImage(
      animal(
        wild!,
        size: 2,
        left: !a.leaving,
        stride: a.leaving || (near - _near).abs() > .01
            ? ((_t * 8).floor() % 2)
            : (sin(_t * 1.3) > .85 ? 1 : 0),
      ),
      (x - 20 + shiver).round(),
      (y - hop).round(),
    );
    ctx.globalAlpha = 1;
  }

  /// Exodus 19:18: fire on the mountain, and smoke like a furnace.
  void _mountain() {
    final mid = sceneW * .2;
    for (var y = 0; y < 16; y++) {
      final w = 6 + y * 2.2 + sin(_t * 7 + y) * 3;
      ctx.globalAlpha = .8;
      _r('#c9533f', mid - w / 2 + sin(_t * 3 + y / 3) * 2, y, w.round(), 1);
      _r('#ffb45a', mid - w / 4 + sin(_t * 3 + y / 3) * 2, y, w ~/ 2, 1);
    }
    for (var i = 0; i < 30; i++) {
      final life = (_t * .12 + i / 30) % 1, side = (i * 37 % 100) / 50 - 1;
      final x = mid + side * (14 + life * 120) + sin(_t + i) * 3;
      final w = (14 + life * 40).round();
      ctx.globalAlpha = .34 * sin(life * pi);
      _r('#54465f', x - w / 2, 22 - life * 16, w, 6);
      _r('#6d5b74', x - w / 3, 19 - life * 16, w ~/ 2, 4);
    }
    // A far fork of lightning, now and then. It never fills the sky.
    final beat = _t % 5;
    if (beat < .22 && !_quiet) {
      var x = mid + ((_t ~/ 5) * 71 % 160) - 80;
      ctx.globalAlpha = .9;
      for (var y = 0; y < _ground - 14; y += 3) {
        x += ((y * 7 + (_t ~/ 5) * 13) % 7) - 3;
        _r('#f2eaff', x, y, 2, 3);
      }
    }
    ctx.globalAlpha = 1;
  }

  void _lamp() {
    final flick = sin(_t * 9), x = sceneW * .5 - 82;
    for (final (w, a) in [(74, .08), (50, .12), (24, .2)]) {
      ctx.globalAlpha = a;
      _r('#ffd98a', x - w / 2 - flick, 42 - w / 2, w, w);
    }
    ctx.globalAlpha = 1;
    _r('#b5653f', x - 6, 50, 13, 4);
    _r('#8a5a38', x - 9, 54, 19, 2);
    _r('#ffe9a8', x - 1, 44 - flick, 3, 6);
  }

  void _tent(num x, num y) {
    for (var i = 0; i < 11; i++) {
      _r(look.night ? '#4a3550' : '#7a4a42', x - i, y - 11 + i, i * 2, 1);
      if (i > 4) {
        _r(
          look.night ? '#d98a4b' : '#4a2c35',
          x - (i - 4) / 2,
          y - 11 + i,
          i - 4,
          1,
        );
      }
    }
  }

  /// Exodus 13:21: cloud by day, fire by night.
  void _pillar() {
    final fire = look.night;
    final colors = fire
        ? ['#7a3355', '#c9533f', '#f0913f', '#ffd98a']
        : ['#d8e0d8', '#e8ebe0', '#f5f3e8', '#fffdf5'];
    final mid = sceneW * (procession ? .8 : .5);
    for (var y = 0; y < _ground; y += 2) {
      final sway = sin(y / 13 - _t * (fire ? 2.6 : 0.7)) * 3;
      final flick = sin(y / 5 + _t * (fire ? 7 : 1)) * 2;
      for (final (i, c) in colors.indexed) {
        final w =
            26 -
            i * 7 +
            flick +
            (y > _ground - 18 ? (y - _ground + 18) / 2 : 0);
        ctx.globalAlpha = i == 0 ? 0.45 : 0.85;
        _r(c, mid + sway - w / 2, y, max(1, w.round()), 2);
      }
    }
    ctx.globalAlpha = 1;
  }

  static final _figures = <String, HTMLCanvasElement>{};

  /// A person seen close: plain, lit up by a blow, or kneeling.
  static HTMLCanvasElement _figure(String id, String pose) =>
      _figures.putIfAbsent('$id $pose', () {
        final (rows, palette) = _party[id]!;
        final p = Pix(16, 24);
        for (final (y, row) in rows.indexed) {
          // The weary kneel: skip some rows so the figure sinks.
          final down = pose == 'down';
          if (down && y >= 13 && y < 20) continue;
          for (var x = 0; x < row.length; x++) {
            if (palette[row[x]] case final c?) {
              p.dot(x, y + (down && y < 13 ? 7 : 0), c);
            }
          }
        }
        final big = p.doubled()..light('#2a1b2e', deep: 2, by: .2);
        return (pose == 'struck' ? big.flat('#fff4dc') : big).image();
      });

  void _member(int i, Actor a) {
    final push = a.lunge > 0 ? sin(a.lunge / 0.4 * pi) * 14 : 0;
    final jolt = a.hurt > 0 ? -5 : 0;
    final x = a.x + push + jolt;
    final breath = a.down || sin(_t * 2.6 + i * 1.7) < .3 ? 0 : 1;
    ctx.globalAlpha = 0.3;
    _r('#1a1020', x + 3, a.y + 45, 27, 4);
    _r('#1a1020', x, a.y + 46, 33, 2);
    ctx.globalAlpha = 1;
    if (active == i) {
      final dy = sin(_t * 6) > 0 ? 1 : 0;
      for (var k = 0; k < 5; k++) {
        _r('#2a1b2e', x + 9 + k, a.y - 9 + k + dy, 13 - k * 2, 2);
      }
      for (var k = 0; k < 4; k++) {
        _r('#ffd98a', x + 11 + k, a.y - 8 + k + dy, 9 - k * 2, 1);
      }
    }
    if (a.glow > 0 || (rally && !a.down)) {
      ctx.globalAlpha = a.glow > 0 ? 0.55 : 0.22;
      final lift = (_t * 24) % 16;
      for (var k = 0; k < 8; k++) {
        _r('#ffe9a8', x + k * 4.4, a.y + 38 - (lift + k * 11) % 48, 1, 8);
      }
      ctx.globalAlpha = 1;
    }
    final figure = _figure(
      partyIds[i],
      a.hurt > .12
          ? 'struck'
          : a.down
          ? 'down'
          : 'up',
    );
    final sx = x.round(), sy = a.y.round();
    if (breath == 0) {
      ctx.drawImage(figure, sx, sy);
    } else {
      // Breathing: all but the feet sinks by a pixel.
      ctx
        ..drawImage(figure, 0, 34, 32, 14, sx, sy + 34, 32, 14)
        ..drawImage(figure, 0, 0, 32, 34, sx, sy + 1, 32, 34);
    }
  }

  /// The long low dune they walk along.
  static double _dune(num x) => 104 + sin(x / 47 + 1) * 4 + sin(x / 21) * 1.2;

  /// The people crossing the dunes, with their flocks and herds (Exodus 12:38).
  void _walkers() {
    const line = [
      'moses', 'aaron', 'man', 'lamb', 'goat', 'woman', 'child', 'elder', //
      'camel', 'girl', 'man', 'lamb', 'lamb', 'mother', 'child', 'ass',
      'woman', 'man', 'goat', 'elder', 'camel', 'man',
    ];
    final known = [
      for (final w in line)
        if (looks.containsKey(w) ||
            beasts.containsKey(w) ||
            thing(w, 0) != null)
          w,
    ];
    final round = max(sceneW + 60, known.length * 24);
    for (final (i, who) in known.indexed) {
      final x = (_t * 7 - i * 24) % round - 30;
      if (x > sceneW) continue;
      final step = (_t * 4 + i * .7).floor();
      final img = looks.containsKey(who)
          ? person(who, 'right', step % 4)
          : beasts.containsKey(who)
          ? animal(who, stride: step % 2)
          : thing(who, step)!;
      ctx.globalAlpha = .3;
      _r('#150d24', x + 1, _dune(x + 8) - 1, 15, 2);
      ctx.globalAlpha = 1;
      ctx.drawImage(img, x.round(), (_dune(x + 8) - img.height + 1).round());
    }
  }

  void _guard() {
    ctx.globalAlpha = 0.35 + sin(_t * 5) * 0.1;
    for (var y = -26; y <= 26; y += 1) {
      final x = sceneW * .44 + sqrt(1 - y * y / 729) * 9;
      _r('#bfe3ff', x + 6, 60 + y, 2, 1);
      if (y % 3 == 0) _r('#f2faff', x + 7, 60 + y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  void _trial(int i, Actor a) {
    final id = trialIds[i];
    final h = _height(i);
    final halfW = switch (id) {
      'longing' || 'hiding' => 34.0,
      'hoarding' => 27.0,
      'doubt' => 15.0,
      'weariness' => 32.0,
      'craving' => 24.0,
      'fear' => 17.0,
      'hopelessness' => 28.0,
      _ => 21.0,
    };
    final (rim, body, core) = switch (id) {
      'fear' => ('#8f7fc9', '#4b3a80', '#251a47'),
      'grumbling' => ('#a3b07a', '#64744f', '#3b4838'),
      'craving' => ('#f0a45c', '#b8483a', '#6e2436'),
      'hopelessness' => ('#8ea3ad', '#546874', '#2c3844'),
      'hoarding' => ('#ecc95a', '#9a6f28', '#4f3417'),
      'doubt' => ('#a9d6d6', '#3f7580', '#173640'),
      'weariness' => ('#cfa8bc', '#7f5a72', '#432c42'),
      'hiding' => switch (mask) {
        0 => ('#e0b0a0', '#8a4a58', '#3d1f36'),
        1 => ('#a9a0cf', '#554a86', '#241d45'),
        _ => ('#b8a48c', '#6b5242', '#33241f'),
      },
      _ => switch (mask) {
        0 => ('#ffe2a0', '#e0a040', '#9c5a30'),
        1 => ('#c8b0a8', '#7a5a68', '#3d2a40'),
        _ => ('#9aa8b8', '#4d5870', '#262b40'),
      },
    };
    final lunge = a.lunge > 0 ? -sin(a.lunge / 0.4 * pi) * 12 : 0;
    final drift = sin(_t * 1.7 + i * 2) * 2;
    final cx = a.x + lunge + (a.hurt > 0 ? 4 : 0) + (1 - a.fade) * 34;
    final cy = a.y - h / 2 + drift - 5;
    ctx.globalAlpha = 0.3 * a.fade;
    _r('#1a1020', cx - halfW * .7, a.y + 1, halfW * 1.4, 3);
    ctx.globalAlpha = a.fade;
    for (var y = -h / 2; y < h / 2; y += 1) {
      final v = y / (h / 2);
      // Trailing, ragged hem.
      final wave = sin(y / 4 + _t * 4 + i) * 1.6;
      var w = sqrt(max(0, 1 - pow(v, id == 'fear' ? 4 : 2))) * halfW;
      if (id == 'fear') w *= 0.62 + 0.38 * v.abs();
      if (id == 'doubt') w *= .75 + .4 * sin(v * 2.6 + _t).abs();
      if (id == 'weariness') w *= .72 + .5 * max(0, v);
      if (id == 'grumbling') w += sin(y * .9 + _t * 2) * 1.5;
      for (var x = -w; x < w; x += 1) {
        if (v > .45 && sin(x * .9 + _t * 5) > 1.5 - v * 1.4) {
          continue;
        }
        // Break apart into wisps when fleeing.
        if (a.leaving && (x * 7 + y * 13).abs() % 10 / 10 > a.fade + .1) {
          continue;
        }
        final d = max(x.abs() / max(1, w), v.abs());
        final edge = d + sin(x * .7 + y * .5 + _t * 3) * .06;
        final color = a.hurt > 0.12
            ? '#fff4dc'
            : edge > .86
            ? rim
            : edge > .55
            ? body
            : core;
        _r(color, cx + x + wave, cy + y, 1, 1);
      }
    }
    if (a.hurt <= 0.12) _face(id, cx, cy);
    ctx.globalAlpha = 1;
  }

  void _face(String id, double x, double y) {
    final blink = sin(_t * 1.3) > .97;
    void eye(num dx, num dy, num w, num h, String c, [String? pupil]) {
      if (blink) {
        return _r(c, x + dx, y + dy + h / 2, w, 1);
      }
      _r(c, x + dx, y + dy, w, h);
      if (pupil != null) _r(pupil, x + dx, y + dy + h / 2 - 1, 2, 2);
    }

    void mouth(num dx, num dy, num w, double speed) {
      final open = 1 + (sin(_t * speed + dx) + 1) * 2;
      _r('#1c2018', x + dx, y + dy, w, open + 1);
      _r('#e8e4c0', x + dx + 1, y + dy, w - 2, 1);
    }

    switch (id) {
      case 'fear':
        eye(-9, -13, 6, 8, '#f4efff', '#251a47');
        eye(2, -13, 6, 8, '#f4efff', '#251a47');
        _r('#120b28', x - 4, y + 1, 7, 8 + sin(_t * 3) * 2);
      case 'grumbling':
        eye(-10, -8, 5, 2, '#f2f0c8');
        eye(2, -8, 5, 2, '#f2f0c8');
        mouth(-13, 0, 9, 9);
        mouth(1, -1, 11, 7);
        mouth(-6, 7, 10, 11);
      case 'hopelessness':
        // Bowed under a load of bricks.
        for (var k = 0; k < 6; k++) {
          _r('#9c6448', x - 22 + k % 3 * 15, y - 30 + k ~/ 3 * 7, 13, 6);
          _r('#6e4334', x - 22 + k % 3 * 15, y - 25 + k ~/ 3 * 7, 13, 1);
        }
        eye(-12, -4, 7, 3, '#d9e6ea');
        eye(4, -4, 7, 3, '#d9e6ea');
        _r('#d9e6ea', x - 9, y + 2 + (_t * 6) % 12, 1, 3);
        _r('#1c242e', x - 6, y + 8, 11, 2);
      case 'craving':
        eye(-12, -14, 5, 4, '#ffe9a8', '#4a1428');
        eye(4, -14, 5, 4, '#ffe9a8', '#4a1428');
        final gape = 11 + sin(_t * 2.5) * 3;
        _r('#2a0b1c', x - 15, y - 5, 28, gape);
        for (var k = 0; k < 7; k++) {
          _r('#ffe9c8', x - 14 + k * 4, y - 5, 2, 3);
          _r('#ffe9c8', x - 12 + k * 4, y - 8 + gape, 2, 3);
        }
      case 'hoarding':
        // Arms wrapped round more jars than it can hold.
        eye(-11, -13, 5, 5, '#fff0b8', '#3a2410');
        eye(4, -13, 5, 5, '#fff0b8', '#3a2410');
        _r('#2a1a0e', x - 6, y - 4, 10, 2);
        for (final (dx, dy) in [
          (-17, 4),
          (-6, 1),
          (6, 4),
          (-11, 11),
          (1, 11),
        ]) {
          _r('#c9784a', x + dx, y + dy, 9, 9);
          _r('#e8a06a', x + dx, y + dy, 3, 8);
          _r('#8a4a30', x + dx + 1, y + dy - 2, 7, 2);
          _r('#fffdf2', x + dx + 2, y + dy - 3, 5, 1);
        }
        final hug = sin(_t * 2) * 1.5;
        _r('#ecc95a', x - 24 + hug, y + 8, 14, 4);
        _r('#ecc95a', x + 10 - hug, y + 8, 14, 4);
      case 'doubt':
        // One eye open, one eye half shut, and a mark that is never finished.
        eye(-8, -15, 6, 7, '#eafcff', '#123038');
        eye(3, -12, 6, 3, '#eafcff', '#123038');
        final sway = sin(_t * 1.6) * 2;
        for (final (dx, dy, w, h) in [
          (-4, 0, 8, 2), (3, 1, 3, 5), (-1, 5, 5, 2), (-1, 6, 3, 4), //
        ]) {
          _r('#bfeaf0', x + dx + sway, y + dy, w, h);
        }
        if (sin(_t * 2.2) > -.4) _r('#bfeaf0', x - 1 + sway, y + 13, 3, 3);
      case 'weariness':
        // Folded over itself, with lids it cannot lift.
        for (final dx in [-14, 5]) {
          _r('#f0dbe6', x + dx, y - 6, 9, 4);
          _r('#7f5a72', x + dx - 1, y - 7, 11, 3);
          _r('#432c42', x + dx, y - 2, 9, 1);
        }
        _r('#2a1a2a', x - 4, y + 4, 8 + sin(_t * 1.2) * 2, 3);
        for (final (i, side) in [-1, 1].indexed) {
          for (var k = 0; k < 14; k++) {
            _r('#cfa8bc', x + side * (20 + k * .3), y - 4 + k + i, 4, 1);
          }
        }
      case 'hiding':
        if (mask == 0) {
          // Broken ground, and wide eyes over it.
          eye(-14, -20, 9, 9, '#fff4ea', '#3d1f36');
          eye(4, -20, 9, 9, '#fff4ea', '#3d1f36');
          _r('#1f0f1c', x - 5, y - 6, 8, 5 + sin(_t * 6) * 2);
          for (var k = 0; k < 5; k++) {
            final jump = sin(_t * 9 + k * 2) * 2;
            _r('#b98a78', x - 26 + k * 11, y + 8 + jump, 9, 7);
            _r('#6b4448', x - 26 + k * 11, y + 14 + jump, 9, 3);
          }
        } else if (mask == 1) {
          // A cloak held up in both hands, one eye at the gap.
          for (var k = 0; k < 9; k++) {
            _r(
              k.isEven ? '#7a6cb4' : '#5f5398',
              x - 27 + k * 6 + sin(_t * 2 + k),
              y - 22,
              5,
              44,
            );
          }
          _r('#14102a', x - 2, y - 18, 8, 13);
          eye(-1, -14, 6, 5, '#f4efff', '#241d45');
          _r('#d9b8c8', x - 7, y - 12, 5, 7);
          _r('#d9b8c8', x + 6, y - 12, 5, 7);
        } else {
          // A shut door, with light coming in underneath.
          _r('#8a6a4c', x - 17, y - 27, 34, 52);
          for (var k = 0; k < 4; k++) {
            _r('#6b4f38', x - 16 + k * 8, y - 25, 7, 49);
          }
          _r('#3a2a20', x - 17, y - 14, 34, 3);
          _r('#3a2a20', x - 17, y + 10, 34, 3);
          _r('#d9a441', x + 9, y - 3, 4, 5);
          ctx.globalAlpha *= .7 + sin(_t * 3) * .3;
          _r('#ffe9a8', x - 16, y + 24, 32, 2);
        }
      case _:
        if (mask == 0) {
          // A mirage of home: pyramid, sun and steaming pots.
          _r('#fff0c0', x + 8, y - 22, 7, 7);
          for (var k = 0; k < 16; k++) {
            _r(k.isEven ? '#ffd27a' : '#f5bf62', x - k, y - 14 + k, k * 2, 1);
          }
          for (final dx in [-16, 6]) {
            _r('#5a2c28', x + dx, y + 9, 11, 8);
            _r('#7d3f30', x + dx - 1, y + 8, 13, 2);
            for (var k = 0; k < 3; k++) {
              _r(
                '#fff0d0',
                x + dx + 5 + sin(_t * 3 + k) * 2,
                y + 5 - k * 3,
                1,
                2,
              );
            }
          }
        } else if (mask == 1) {
          for (final (dx, dy) in [(-20, 0), (-5, -8), (10, 0)]) {
            _r('#b8a4a0', x + dx, y + dy, 10, 16);
            _r('#1c1224', x + dx + 2, y + dy + 3, 6, 13);
          }
          eye(-9, -24, 5, 4, '#ffd8b0', '#3d2a40');
          eye(5, -24, 5, 4, '#ffd8b0', '#3d2a40');
        } else {
          for (var row = 0; row < 3; row++) {
            for (var k = -3; k < 3; k++) {
              final dx = k * 9 + row * 3,
                  dy = -4 + row * 11 + (k.isEven ? 1 : 0);
              _r('#c3cfda', x + dx, y + dy, 8, 5);
              _r('#262b40', x + dx + 2, y + dy + 2, 4, 1);
            }
          }
          eye(-12, -22, 7, 3, '#ff9a6a');
          eye(5, -22, 7, 3, '#ff9a6a');
        }
    }
  }
}
