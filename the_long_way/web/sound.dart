/// Small synthesised sounds and music, so there are no audio files to license.
library;

import 'dart:async';
import 'dart:js_interop';
import 'dart:math';

import 'package:web/web.dart';

enum Sfx {
  tick([(620, 0, .03)]),
  open([(392, 0, .06)]),
  step([(523, 0, .05), (659, .05, .06)]),
  right([(523, 0, .1), (659, .08, .1), (784, .16, .18)]),
  wrong([(262, 0, .14), (233, .12, .2)]),
  hit([(330, 0, .08), (220, .05, .1)]),
  strong([(440, 0, .07), (660, .05, .08), (880, .1, .2)]),
  hurt([(150, 0, .12), (110, .06, .14)]),
  heavy([(95, 0, .3), (70, .08, .35)]),
  flee([(700, 0, .1), (560, .09, .1), (420, .18, .1), (280, .27, .25)]),
  pray([(392, 0, .3), (494, .12, .3), (587, .24, .4)]),
  song([(440, 0, .2), (523, .15, .2), (659, .3, .2), (587, .45, .35)]),
  coin([(988, 0, .06), (1319, .06, .16)]),
  call([(880, 0, .07), (1175, .07, .07), (988, .14, .16)]),
  meet([(196, 0, .1), (262, .1, .1), (196, .2, .1), (330, .3, .3)]),
  win([(392, 0, .15), (523, .14, .15), (659, .28, .15), (784, .42, .5)]);

  const Sfx(this.notes);

  /// Pitch in hertz, start and length in seconds.
  final List<(num, double, double)> notes;
}

/// A looping tune. Each letter is a step of the scale from `a` upwards, `.`
/// holds, and `-` rests. All of these were written for this game.
class Tune {
  const Tune(
    this.beat,
    this.root,
    this.scale,
    this.lead,
    this.bass, [
    this.drum = '',
  ]);

  /// Seconds for one character.
  final double beat;

  /// Pitch of the lowest note, in hertz.
  final double root;
  final List<int> scale;
  final String lead, bass, drum;
}

// Old-sounding scales, in semitones.
const _hijaz = [0, 1, 4, 5, 7, 8, 10];
const _minor = [0, 2, 3, 5, 7, 8, 10];
const _bright = [0, 2, 4, 5, 7, 9, 10];

const tunes = {
  'title': Tune(
    .3,
    146.8,
    _hijaz,
    'e...h..gfe..c...d..edcb.a.......', //
    'a.......d.......e.......a.......',
  ),
  'home': Tune(
    .32,
    174.6,
    _bright,
    'e..gh.g.e..dc...d..fg.f.e.......', //
    'a...e...a...e...d...g...a.......',
  ),
  'goshen': Tune(
    .24,
    146.8,
    _minor,
    'a.c.e.e.d.c.b.a.c.e.g.g.f.e.d...', //
    'a...a...d...d...e...e...a...a...',
    'x...o...x.o.o...',
  ),
  'road': Tune(
    .2,
    164.8,
    _bright,
    'e.g.h...i.h.g.e.f.g.e.c.d.......', //
    'a..ae...d..da...d..dg...e..ea...',
    'x..ox.o.x..ox.oo',
  ),
  'night': Tune(
    .36,
    130.8,
    _hijaz,
    'e.......f..e....d.......b...a...', //
    'a.......a.......d.......a.......',
  ),
  'sea': Tune(
    .17,
    146.8,
    _hijaz,
    'h.hgh...i.ihg...f.fef...g.gfe...', //
    'a.a.a.a.d.d.d.d.b.b.b.b.a.a.a.a.',
    'x.o.x.oox.o.xoxo',
  ),
  'song': Tune(
    .17,
    196,
    _bright,
    'e.ghi.h.g.ghe...d.efg.e.d.c.a...', //
    'a.e.a.e.d.a.d.a.e.b.e.b.a.e.a...',
    'x.ooxoo.x.ooxoxo',
  ),
  'desert': Tune(
    .34,
    130.8,
    _minor,
    'e...----g.f.e...c...----d.c.a...', //
    'a.......a.......f.......e.......',
  ),
  'cave': Tune(
    .42,
    123.5,
    _hijaz,
    'h---e---f---b---g---d---e---a---', //
    'a...............b...............',
  ),
  'elim': Tune(
    .27,
    174.6,
    _bright,
    'h.g.e.g.h.j.i.h.g.e.f.g.e...c...', //
    'a.e.a.e.d.a.d.a.g.d.g.d.a.e.a...',
  ),
  'mount': Tune(
    .38,
    110,
    _hijaz,
    'a.......e.......h...g...f...e...', //
    'a.......a.......d.......e.......',
    'x.......x...x...',
  ),
  'battle': Tune(
    .14,
    146.8,
    _hijaz,
    'h.h.gfe.f.f.edc.e.e.dcb.a.b.c.e.', //
    'a.a.a.a.d.d.d.d.e.e.e.e.a.a.a.a.',
    'x.o.xxo.x.o.xoxo',
  ),
  'boss': Tune(
    .15,
    110,
    _hijaz,
    'o..n..l.k..l..n.m..l..i.h...k.l.', //
    'a.aab.b.a.aad.d.a.aab.b.e.ed.b..',
    'x.xox.ooxxxox.oo',
  ),
};

class Sound {
  double music = .7, effects = .8;
  AudioContext? _ctx;
  GainNode? _musicOut;
  String? _playing;
  double _next = 0;
  int _at = 0;
  Timer? _clock;
  AudioBuffer? _noise;

  /// Browsers only allow audio after a tap.
  void unlock() {
    try {
      _ctx ??= AudioContext();
      if (_ctx!.state == 'suspended') _ctx!.resume();
    } catch (_) {
      _ctx = null;
    }
  }

  /// Goes quiet when the game is put in the background.
  void sleep() {
    try {
      _ctx?.suspend();
    } catch (_) {}
  }

  void play(Sfx sfx) {
    final ctx = _ctx;
    if (effects <= 0 || ctx == null) return;
    for (final (pitch, start, length) in sfx.notes) {
      _note(
        ctx,
        ctx.destination,
        'triangle',
        pitch,
        ctx.currentTime + start, //
        length,
        .2 * effects,
      );
    }
  }

  void _note(
    AudioContext ctx,
    AudioNode out,
    String wave,
    num pitch,
    double at,
    double length,
    double loud,
  ) {
    final osc = ctx.createOscillator()
      ..type = wave
      ..frequency.value = pitch;
    final gain = ctx.createGain();
    gain.gain
      ..setValueAtTime(.0001, at)
      ..linearRampToValueAtTime(loud, at + .008)
      ..exponentialRampToValueAtTime(.0008, at + length);
    osc.connect(gain);
    gain.connect(out);
    osc
      ..start(at)
      ..stop(at + length + .02);
  }

  /// Plays a tune over and over. Null is silence.
  void tune(String? name) {
    if (name == _playing) return;
    _playing = name;
    _at = 0;
    _next = 0;
    // The old tune fades away under the new one.
    if ((_ctx, _musicOut) case (final ctx?, final out?)) {
      out.gain.setTargetAtTime(0, ctx.currentTime, .12);
    }
    _musicOut = null;
    _clock ??= Timer.periodic(const Duration(milliseconds: 90), (_) => _feed());
  }

  void _feed() {
    final ctx = _ctx, tune = tunes[_playing];
    if (ctx == null || tune == null || ctx.state != 'running') return;
    final out = _musicOut ??= ctx.createGain()..connect(ctx.destination);
    out.gain.setTargetAtTime(music * .5, ctx.currentTime, .1);
    if (_next < ctx.currentTime) _next = ctx.currentTime + .06;
    while (_next < ctx.currentTime + .3) {
      if (music > 0) _beat(ctx, out, tune);
      _next += tune.beat;
      _at++;
    }
  }

  void _beat(AudioContext ctx, AudioNode out, Tune t) {
    double? pitch(String line, int at) {
      final c = line[at % line.length];
      if (c == '.' || c == '-') return null;
      final n = c.codeUnitAt(0) - 97;
      final semis = t.scale[n % 7] + 12 * (n ~/ 7);
      return t.root * pow(2, semis / 12);
    }

    double hold(String line, int at) {
      var n = 1;
      while (n < 8 && line[(at + n) % line.length] == '.') {
        n++;
      }
      return n * t.beat;
    }

    // Every other time round the lead rests an octave lower, like a reply.
    final reply = (_at ~/ t.lead.length) % 4 == 2;
    if (pitch(t.lead, _at) case final p?) {
      final long = hold(t.lead, _at) + .15;
      _note(ctx, out, 'triangle', reply ? p : p * 2, _next, long, .2);
      _note(ctx, out, 'sine', reply ? p * 2 : p * 4, _next, long * .5, .035);
    }
    if (pitch(t.bass, _at) case final p?) {
      _note(ctx, out, 'sine', p, _next, hold(t.bass, _at) + .2, .24);
      _note(ctx, out, 'triangle', p * 1.5, _next, .5, .05);
    }
    if (t.drum.isEmpty) return;
    switch (t.drum[_at % t.drum.length]) {
      case 'x':
        _hit(ctx, out, 300, .16, .3);
      case 'o':
        _hit(ctx, out, 1900, .05, .1);
    }
  }

  /// A hand drum: a puff of filtered noise.
  void _hit(
    AudioContext ctx,
    AudioNode out,
    num tone,
    double length,
    double v,
  ) {
    final noise = _noise ??= _makeNoise(ctx);
    final src = ctx.createBufferSource()..buffer = noise;
    final filter = ctx.createBiquadFilter()
      ..type = 'bandpass'
      ..frequency.value = tone;
    final gain = ctx.createGain();
    gain.gain
      ..setValueAtTime(v, _next)
      ..exponentialRampToValueAtTime(.0008, _next + length);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src
      ..start(_next)
      ..stop(_next + length);
  }

  static AudioBuffer _makeNoise(AudioContext ctx) {
    final rate = ctx.sampleRate.toInt();
    final buffer = ctx.createBuffer(1, rate ~/ 4, rate);
    final data = buffer.getChannelData(0).toDart;
    final r = Random(4);
    for (var i = 0; i < data.length; i++) {
      data[i] = r.nextDouble() * 2 - 1;
    }
    return buffer;
  }
}
