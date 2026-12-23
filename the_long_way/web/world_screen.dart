/// Walking about: the map, the controls and the conversations.
library;

import 'dart:async';
import 'dart:js_interop';
import 'dart:math';

import 'package:the_long_way/battle/content.dart';
import 'package:the_long_way/world/content.dart';
import 'package:the_long_way/world/state.dart';
import 'package:the_long_way/world/story.dart';
import 'package:the_long_way/world/world.dart';
import 'package:web/web.dart';

import 'art.dart';
import 'battle_screen.dart';
import 'dom.dart';
import 'meet_screen.dart';
import 'menu_screen.dart' as pages;
import 'shop_screen.dart';
import 'sound.dart';

/// Pointer positions can be fractions of a pixel, but package:web types them
/// as whole numbers and throws.
extension type _Touch(JSObject _) implements JSObject {
  external double get clientX;
  external double get clientY;
}

/// Something drawn between tiles, sliding towards where it really is.
class _Glide {
  _Glide(this.x, this.y);
  double x, y;

  /// Steps still to walk in a story scene.
  final path = <(int, int)>[];
  Dir dir = Dir.down;
  bool moving = false;

  /// Walks the story path if there is one, or heads for ([x], [y]).
  void follow(num x, num y, double amount) {
    if (path.isEmpty) return towards(x, y, amount);
    final (px, py) = path.first;
    towards(px, py, amount);
    if (!moving) path.removeAt(0);
  }

  void towards(num tx, num ty, double amount) {
    final dx = tx - x, dy = ty - y;
    moving = dx.abs() + dy.abs() > 0.01;
    if (!moving) return;
    dir = dx.abs() > dy.abs()
        ? (dx > 0 ? Dir.right : Dir.left)
        : (dy > 0 ? Dir.down : Dir.up);
    x += dx.clamp(-amount, amount);
    y += dy.clamp(-amount, amount);
  }
}

class WorldScreen {
  WorldScreen(
    this.content,
    this.battles,
    this.state, {
    required this.save,
    required this.toTitle,
    required this.showEnding,
  }) : world = World(content, state) {
    _settle();
  }

  static const _pace = 5.2;

  final WorldContent content;
  final GameContent battles;
  final GameState state;
  final World world;
  final void Function() save, toTitle;
  final Future<void> Function() showEnding;

  final canvas = el('canvas', 'world-canvas') as HTMLCanvasElement;
  late final ctx = canvas.getContext('2d')! as CanvasRenderingContext2D;
  final _dark = document.createElement('canvas') as HTMLCanvasElement;
  final _goal = el('p', 'goal')..setAttribute('aria-live', 'polite');
  final _place = el('p', 'place');
  final _talk = el('div', 'talk-area')..setAttribute('aria-live', 'polite');
  final _fade = el('div', 'fade');
  late final _act = button('act', 'Look', act);
  late final HTMLElement _root = _build();

  Dir? held;

  /// A press too quick for a frame to notice still moves one step.
  Dir? _nudge;
  bool busy = false;

  /// Speeds time up. Only the AUTO build changes it.
  double haste = 1;

  /// Told about every meeting. Only the AUTO build listens.
  void Function(Meeting)? onMeeting;

  double _t = 0;
  late _Glide _me;
  List<_Glide> _friends = [];
  final List<(int, int)> _trail = [];
  final Map<String, _Glide> _roamers = {};
  Completer<void>? _tap;

  /// Finishes the line being written out, if one is.
  void Function()? _hurry;

  // Story scenes.
  (num, num)? _gaze;
  double _camX = 0, _camY = 0;
  bool _camSet = false;
  ({String? id, String sign, double until})? _emote;
  double _shake = 0, _glow = 0, _part = 99;

  // ------------------------------------------------------------- page

  HTMLElement _build() {
    final pad = el('div', 'pad', [
      for (final d in Dir.values) el('i', 'pad-${d.name}'),
    ])..setAttribute('aria-hidden', 'true');
    void aim(PointerEvent e) {
      final touch = _Touch(e);
      final box = pad.getBoundingClientRect();
      var dx = touch.clientX - box.left - box.width / 2;
      var dy = touch.clientY - box.top - box.height / 2;
      // The game may be lying on its side.
      if (sideways) (dx, dy) = (dy, -dx);
      held = dx.abs() + dy.abs() < 10
          ? null
          : dx.abs() > dy.abs()
          ? (dx > 0 ? Dir.right : Dir.left)
          : (dy > 0 ? Dir.down : Dir.up);
      pad.setAttribute('data-dir', held?.name ?? '');
    }

    void release() {
      held = null;
      pad.setAttribute('data-dir', '');
    }

    void on(String type, void Function(PointerEvent e) f) =>
        pad.addEventListener(type, f.toJS);
    on('pointerdown', (e) {
      e.preventDefault();
      sound.unlock();
      pad.setPointerCapture(e.pointerId);
      aim(e);
      _nudge = held;
    });
    on('pointermove', (e) {
      if (pad.hasPointerCapture(e.pointerId)) aim(e);
    });
    on('pointerup', (_) => release());
    on('pointercancel', (_) => release());
    return el('main', 'world', [
      canvas,
      el('div', 'bars'),
      _goal,
      _place,
      button('menu-button', 'Menu', openMenu),
      pad,
      _act,
      _talk,
      _fade,
    ]);
  }

  void openMenu() {
    if (busy) return;
    sound.play(Sfx.open);
    pages.openMenu(
      content,
      battles,
      world,
      close: () {
        save();
        open();
      },
      toTitle: toTitle,
    );
  }

  void open() {
    show(_root);
    held = null;
    sound.tune(world.light == 'night' ? 'night' : world.map.music);
    animate(canvas, _frame, every: 15);
  }

  /// Starts a new game, or simply carries on.
  Future<void> begin() async {
    open();
    if (!state.flags.contains('begun')) {
      await run((steps: ['!warp home s'], entity: null));
    }
  }

  void key(Dir? dir) {
    held = dir;
    if (dir != null) _nudge = dir;
  }

  /// The A button: speak, look, or carry on reading.
  void act() {
    sound.unlock();
    if (_hurry case final hurry?) {
      _hurry = null;
      hurry();
      return;
    }
    if (_tap case final tap?) {
      _tap = null;
      tap.complete();
      return;
    }
    if (busy || _me.moving) return;
    final met = world.interact();
    if (met != null) run(met);
  }

  /// Puts everyone where they belong at once, after arriving somewhere.
  void _settle() {
    _me = _Glide(state.x + 0.0, state.y + 0.0);
    _friends = [
      for (var i = 1; i < 5; i++) _Glide(state.x + 0.0, state.y + 0.0),
    ];
    _trail
      ..clear()
      ..add((state.x, state.y));
    _roamers.clear();
    _gaze = null;
    _camSet = false;
    _glow = 0;
  }

  /// The name of a place, for a moment, on arriving.
  void _announce() {
    sound.tune(world.light == 'night' ? 'night' : world.map.music);
    _place
      ..textContent = world.map.name
      ..classList.remove('on');
    _place.offsetWidth; // Starts the animation again.
    _place.classList.add('on');
  }

  // ------------------------------------------------------------- story

  Future<void> run(Meeting meeting) async {
    if (busy) return;
    busy = true;
    _nudge = null;
    _root.classList.add('story');
    onMeeting?.call(meeting);
    final script = ScriptRun(world, meeting);
    for (var beat = script.next(); beat != null; beat = script.next()) {
      switch (beat) {
        case Line(:final text, :final speaker, :final ref):
          await _say(
            [
              if (speaker != null) el('span', 'speaker', speaker),
              el('span', ref == null ? 'said' : 'scripture', text),
              if (ref != null) el('span', 'ref', '$ref, KJV'),
            ],
            scripture: ref != null,
            face: _faceOf(speaker, meeting.entity),
          );
        case Ask(:final text, :final options):
          script.choose(await _choose(text, options));
        case Learned(:final verse):
          sound.play(Sfx.pray);
          final v = battles.verses[verse]!;
          await _say([
            el('span', 'speaker', 'A new verse to carry'),
            el('span', 'scripture', v.text),
            el('span', 'ref', [
              '${v.ref}${v.excerpt ? ' (part)' : ''}',
              virtueTag(v.virtue),
            ]),
          ], scripture: true);
        case Joined(:final member):
          sound.play(Sfx.win);
          final m = battles.members[member]!;
          await _say([
            el('span', 'speaker', '${m.name} walks with you'),
            el('span', 'said', '${m.skill.name}: ${m.skill.hint}.'),
          ], face: member);
        case Fight(:final encounter):
          await _fight(battles.encounters[encounter]!);
        case Travel():
          _fade.classList.add('on');
          await _wait(260);
          _settle();
          _fade.classList.remove('on');
          _announce();
        case Card(:final title, :final subtitle):
          _fade.classList.add('on');
          await _wait(260);
          _settle();
          _fade.append(
            el('div', 'card', [el('p', 'step', title), el('h2', '', subtitle)]),
          );
          await _tapped();
          _fade.textContent = '';
          _fade.classList.remove('on');
        case Walk(:final who, :final path):
          await _walk(who, path);
        case Emote(:final who, :final sign):
          sound.play(Sfx.step);
          _emote = (id: who?.id, sign: sign, until: _t + .9);
          await _wait(750);
        case Pause(:final milliseconds):
          await _wait(milliseconds);
        case Gaze(:final at):
          _gaze = at;
          await _wait(650);
        case Effect(:final name):
          await _effect(name);
        case Trade(:final shop):
          await openShop(content, state, shop);
          open();
        case Encountered(:final creature):
          await _flash();
          await meetAnimal(
            content,
            state,
            content.creatures[creature]!,
            _backdrop,
          );
          _emote = null;
          open();
        case Ending():
          save();
          await showEnding();
          open();
      }
    }
    // Something may have pushed the player back.
    if (!_me.moving) _me.towards(state.x, state.y, 0);
    _gaze = null;
    save();
    busy = false;
    _root.classList.remove('story');
  }

  static const _faces = {
    'Mother': 'mother', 'Tirzah': 'sister', 'Zadok': 'elder', //
    'Caleb': 'caleb', 'Miriam': 'miriam', 'Moses': 'moses', 'Meri': 'meri',
    'Officer': 'man', 'Taskmaster': 'taskmaster', 'Trader': 'trader',
    'Pharaoh': 'taskmaster', 'Old woman': 'woman', 'Aaron': 'aaron',
  };

  String? _faceOf(String? speaker, Entity? from) {
    if (speaker == null) return null;
    final look = from?.def.name == speaker ? from!.def.look : _faces[speaker];
    return looks.containsKey(look) ? look : null;
  }

  /// The scene behind meetings, to suit the place.
  String get _backdrop => switch (world.map.id) {
    'goshen' => 'goshen',
    'shore' => 'night',
    'road' || 'farshore' => 'road',
    'elim' || 'wilds' => world.light == 'night' ? 'night' : 'oasis',
    'marah' => 'marah',
    _ => 'cliffs',
  };

  Future<void> _walk(Entity? who, List<Dir> path) async {
    // The world has already moved them, so work back to where they began.
    var (x, y) = who == null ? (state.x, state.y) : (who.x, who.y);
    final stops = <(int, int)>[];
    for (final d in path.reversed) {
      stops.insert(0, (x, y));
      x -= d.dx;
      y -= d.dy;
    }
    final glide = who == null
        ? _me
        : _roamers.putIfAbsent(who.id, () => _Glide(x + 0.0, y + 0.0));
    glide.path.addAll(stops);
    while (glide.path.isNotEmpty && canvas.isConnected) {
      await _wait(30);
    }
  }

  Future<void> _effect(String name) async {
    switch (name) {
      case 'shake':
        sound.play(Sfx.heavy);
        if (!calm) _shake = .5;
        await _wait(500);
      case 'flash':
        await _flash(1);
      case 'glow':
        _glow = 1;
        await _wait(500);
      case 'part':
        sound.play(Sfx.heavy);
        _part = 0;
        if (!calm) _shake = 2.2;
        await _wait(2600);
    }
  }

  /// Light, once or three times, before something happens.
  Future<void> _flash([int times = 2]) async {
    if (times > 1) sound.play(Sfx.meet);
    if (calm) return;
    for (var i = 0; i < times; i++) {
      _fade.classList.add('flash');
      await _wait(110);
      _fade.classList.remove('flash');
      await _wait(130);
    }
  }

  Future<void> _wait(int ms) =>
      Future<void>.delayed(Duration(milliseconds: ms ~/ haste));

  Future<void> _tapped() {
    final tap = _tap = Completer<void>();
    return tap.future;
  }

  Future<void> _say(
    List<HTMLElement> parts, {
    bool scripture = false,
    String? face,
  }) async {
    final box = button('talk${scripture ? ' page-of-scripture' : ''}', [
      if (face != null)
        picture(portrait(face == 'you' ? state.look : face), 'face'),
      el('span', 'words', parts),
    ], act);
    _talk
      ..textContent = ''
      ..append(box);
    final said = parts.where((p) => p.matches('.said, .scripture'));
    if (settings.letters > 0 && said.isNotEmpty) await _write(said.first);
    box.classList.add('ready');
    await _tapped();
    _talk.textContent = '';
  }

  /// Writes a line out letter by letter. The box keeps its full size.
  Future<void> _write(HTMLElement line) async {
    final text = line.textContent!;
    final shown = el('span', ''), rest = el('span', 'unwritten', text);
    line
      ..textContent = ''
      ..append(shown)
      ..append(rest);
    var hurried = false;
    _hurry = () => hurried = true;
    final clock = Stopwatch()..start();
    while (!hurried && _talk.isConnected) {
      final n = clock.elapsedMilliseconds * settings.letters * haste ~/ 1000;
      if (n >= text.length) break;
      shown.textContent = text.substring(0, n);
      rest.textContent = text.substring(n);
      await Future<void>.delayed(const Duration(milliseconds: 25));
    }
    _hurry = null;
    line.textContent = text;
  }

  Future<int> _choose(String text, List<String> options) async {
    final picked = Completer<int>();
    _talk
      ..textContent = ''
      ..append(
        el('div', 'talk', [
          el('span', 'said', text),
          for (final (i, o) in options.indexed)
            button('choice', o, () => picked.complete(i))
              ..setAttribute('data-pick', ''),
        ]),
      );
    final i = await picked.future;
    _talk.textContent = '';
    return i;
  }

  /// Returns once the fight is won. Losing lets the player try again.
  Future<void> _fight(Encounter encounter) async {
    await _flash();
    while (true) {
      final ended = Completer<bool>();
      BattleScreen(
        battles,
        content,
        state,
        encounter,
        onEnd: ended.complete,
      ).open();
      if (await ended.future) break;
      final again = Completer<void>();
      show(
        el('main', 'rest page', [
          el('h2', '', 'You are weary'),
          el(
            'p',
            'story',
            'You sit down and rest until your strength comes back. '
                'Every verse you learned is still with you.',
          ),
          el(
            'p',
            'note',
            'A Trial shows its next move one round ahead. When a heavy blow is '
                'coming, Stand still halves it.',
          ),
          button('primary', 'Try again', again.complete),
        ]),
      );
      await again.future;
    }
    open();
    if (encounter.beads > 0) {
      state.change('bead', encounter.beads);
      sound.play(Sfx.coin);
      await _say([
        el(
          'span',
          'said',
          'Where it stood, ${encounter.beads} red beads lie in the dust.',
        ),
      ]);
    }
    if (state.friend case final id?) {
      final was = CreatureDef.level(state.flock[id]!);
      state.flock[id] = state.flock[id]! + 1;
      if (CreatureDef.level(state.flock[id]!) > was) {
        final c = content.creatures[id]!;
        sound.play(Sfx.win);
        await _say([
          el('span', 'speaker', '${c.name}: bond ${was + 1} of 4'),
          el(
            'span',
            'said',
            'You have been through a lot together. ${BattleScreen.helpText(c.helper(state.flock[id]!))}.',
          ),
        ]);
      }
    }
  }

  // ------------------------------------------------------------- each frame

  void _frame(double dt) {
    dt *= haste;
    _t += dt;
    final pace = _pace * dt;
    final before = _me.moving;
    if (!busy) {
      final wish = held ?? _nudge;
      if (!_me.moving && wish != null) {
        _nudge = null;
        final from = (state.x, state.y);
        if (world.step(wish)) {
          _trail.insert(0, from);
          if (_trail.length > 5) _trail.removeLast();
        }
      }
    }
    _me.follow(state.x, state.y, pace);
    if (!_me.moving) _me.dir = world.facing;
    _shake = max(0, _shake - dt);
    if (_part < 99) _part += dt * 4;
    for (final (i, f) in _friends.indexed) {
      final (x, y) = _trail[min(i, _trail.length - 1)];
      f.towards(x, y, pace);
    }
    for (final e in world.entities) {
      if (e.def.kind != Kind.wisp && e.def.kind != Kind.npc) continue;
      final g = _roamers.putIfAbsent(e.id, () => _Glide(e.x + 0.0, e.y + 0.0));
      g.follow(e.x, e.y, dt * (g.path.isEmpty ? 2.4 : 4.2));
      if (!g.moving) g.dir = e.dir;
    }
    if (!busy) {
      Meeting? met;
      if (before && !_me.moving) {
        met = world.arrive();
        if (met == null) save();
      }
      if (!_me.moving) met ??= world.tick(dt);
      // The pursuer keeps coming while the player walks.
      if (_me.moving && world.map.pursuer != null) met ??= world.tick(dt);
      if (met != null) run(met);
    }
    final goal = world.goal;
    if (_goal.textContent != goal) _goal.textContent = goal;
    final near = busy ? null : world.facingEntity;
    final label = _tap != null || _hurry != null
        ? 'Next'
        : near?.def.kind == Kind.npc
        ? 'Talk'
        : 'Look';
    if (_act.textContent != label) _act.textContent = label;
    _act.classList.toggle(
      'lit',
      near != null || _tap != null || _hurry != null,
    );
    _draw();
  }

  void _fit() {
    final view = canvas.parentElement!;
    final w = view.clientWidth, h = view.clientHeight;
    final dpr = window.devicePixelRatio;
    // Whole device pixels per art pixel keeps the art crisp.
    // Rooms are small, so come closer.
    final map = world.map;
    final rows = map.inside ? min(184, map.height * 16 + 8) : 184;
    final zoom = max(1, (h * dpr / rows).round());
    final cw = max(1, (w * dpr / zoom).ceil());
    final ch = max(1, (h * dpr / zoom).ceil());
    if (canvas.width == cw && canvas.height == ch) return;
    canvas
      ..width = cw
      ..height = ch;
    canvas.style
      ..width = '${cw * zoom / dpr}px'
      ..height = '${ch * zoom / dpr}px';
    _dark
      ..width = cw
      ..height = ch;
  }

  void _box(String color, num x, num y, num w, num h, [double alpha = 1]) {
    ctx
      ..globalAlpha = alpha
      ..fillStyle = color.toJS
      ..fillRect(x.round(), y.round(), w.round(), h.round())
      ..globalAlpha = 1;
  }

  static int _camera(double at, int view, int size) => size <= view
      ? -((view - size) ~/ 2)
      : (at - view / 2).round().clamp(0, size - view);

  void _draw() {
    _fit();
    final vw = canvas.width, vh = canvas.height;
    final map = world.map;
    // The view glides to whatever the story is showing.
    final (lookX, lookY) = _gaze ?? (_me.x, _me.y);
    if (!_camSet) {
      _camX = lookX + 0.0;
      _camY = lookY + 0.0;
    }
    _camSet = true;
    final ease = _gaze != null || busy ? .14 : 1.0;
    _camX += (lookX - _camX) * ease;
    // Keep people clear of the box they are speaking in.
    final lift = busy && _talk.childElementCount > 0 ? 2.2 : 0;
    _camY += (lookY + lift - _camY) * ease;
    final jolt = _shake > 0 ? (sin(_t * 80) * 2).round() : 0;
    final cx = _camera(_camX * 16 + 8, vw, map.width * 16) + jolt;
    final cy = _camera(_camY * 16 + 8, vh, map.height * 16);
    final frame = calm ? 0 : (_t * 4).floor();
    final light = world.light;
    _box('#15122e', 0, 0, vw, vh);

    final standing = <(num, void Function())>[];
    void stand(num foot, HTMLCanvasElement img, num x, num y) =>
        standing.add((foot, () => ctx.drawImage(img, x.round(), y.round())));

    // Out of doors, the land carries on past the edge of the map.
    final beyond = map.inside ? 0 : 60;
    final x0 = max(-beyond, (cx / 16).floor() - 1);
    final x1 = min(map.width - 1 + beyond, (cx + vw) ~/ 16 + 1);
    final y0 = max(-beyond, (cy / 16).floor() - 1);
    final y1 = min(map.height - 1 + beyond, (cy + vh) ~/ 16 + 2);
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        final t = _land(x, y);
        final v = ((x * 3747 + y * 6682 + x * y * 97) >> 3) & 15;
        final up = tall(t, v, frame + x);
        final sx = x * 16 - cx, sy = y * 16 - cy;
        ctx.drawImage(
          ground(up != null || t == 'u' ? _under(x, y, t) : t, v, frame),
          sx,
          sy,
        );
        _edges(t, x, y, sx, sy);
        if (up != null) {
          final (img, rise) = up;
          stand(
            // Thicket covers the feet of whoever stands in it.
            t == 'S' ? y - 0.5 : (t == 'v' ? y + .6 : y + 0.4),
            img,
            t == 'T' ? sx - 1 : sx + (16 - img.width) / 2,
            sy - rise,
          );
        }
      }
    }

    for (final e in world.entities) {
      final sx = e.x * 16 - cx, sy = e.y * 16 - cy;
      switch (e.def.kind) {
        case Kind.npc || Kind.prop || Kind.pickup:
          final look = e.def.look;
          if (look == null) break;
          if (looks.containsKey(look)) {
            final g = _roamers[e.id];
            final gx = (g?.x ?? e.x) * 16 - cx, gy = (g?.y ?? e.y) * 16 - cy;
            final f = g != null && g.moving
                ? const [1, 0, 2, 0][(_t * 9).floor() % 4]
                : calm || (_t * 1.1 + e.homeX) % 3 > 0.35
                ? 0
                : 1;
            _shadow(gx, gy);
            stand(
              (g?.y ?? e.y) + .5,
              person(look, (g?.dir ?? e.dir).name, f),
              gx - 1,
              gy - 10,
            );
          } else if (beasts.containsKey(look)) {
            _shadow(sx, sy);
            stand(
              e.y + .5,
              animal(look, stride: sin(_t * 2 + e.homeX) > .7 ? 1 : 0),
              sx - 2,
              sy - 6,
            );
          } else if (look == 'tree') {
            final (img, rise) = tall('A', 0, 0)!;
            stand(e.y + .4, img, sx - 7, sy - rise);
          } else if (thing(look, frame + e.homeX) case final img?) {
            final g = _roamers[e.id];
            stand(
              e.y + .3,
              img,
              (g?.x ?? e.x) * 16 - cx - 1,
              (g?.y ?? e.y) * 16 - cy - 4,
            );
          }
        case Kind.wisp:
          final g = _roamers[e.id];
          if (g == null) break;
          final bob = calm ? 0 : sin(_t * 3 + e.homeX) * 2;
          _shadow(g.x * 16 - cx, g.y * 16 - cy);
          stand(
            g.y + .5,
            wisp(e.def.look!, frame),
            g.x * 16 - cx - 1,
            g.y * 16 - cy - 9 + bob,
          );
        case Kind.trigger when e.def.look != null:
          stand(e.y - .5, thing(e.def.look!, 0)!, sx - 1, sy - 4);
        case Kind.trigger || Kind.spot:
          break;
      }
    }

    void walker(String look, _Glide g, double back) {
      final sx = g.x * 16 - cx, sy = g.y * 16 - cy;
      final stride = g.moving ? const [1, 0, 2, 0][(_t * 9).floor() % 4] : 0;
      _shadow(sx, sy);
      stand(g.y + .5 - back, person(look, g.dir.name, stride), sx - 1, sy - 10);
    }

    final walking = [
      ...state.party.skip(1),
      if (state.friend != null) state.friend!,
    ];
    for (final (i, look) in walking.indexed) {
      final f = _friends[i];
      // Hidden while standing on the very same spot as the player.
      if ((f.x - _me.x).abs() + (f.y - _me.y).abs() < .3) continue;
      if (!beasts.containsKey(look)) {
        walker(look, f, .01 * (i + 1));
        continue;
      }
      final sx = f.x * 16 - cx, sy = f.y * 16 - cy;
      _shadow(sx, sy);
      stand(
        f.y + .45,
        animal(
          look,
          left: f.dir == Dir.left || f.dir == Dir.up,
          stride: f.moving ? (_t * 8).floor() % 2 : 0,
        ),
        sx - 2,
        sy - 6,
      );
    }
    walker(state.look, _me, 0);

    if (world.pillar case (final px, final py)) {
      standing.add((
        py + .5,
        () => _pillar(px * 16 + 8 - cx, py * 16 + 14 - cy, light == 'night'),
      ));
    }
    standing.sort((a, b) => a.$1.compareTo(b.$1));
    for (final (_, draw) in standing) {
      draw();
    }
    if (world.pursuerX case final edge?) _dust(edge * 16 - cx, vh);
    _night(light, cx, cy, vw, vh);
    _air(light, cx, cy, vw, vh);
    if (_emote case final e? when e.until > _t) _bubble(e.id, e.sign, cx, cy);
  }

  /// Weather and light: what makes each place feel like itself.
  void _air(String light, int cx, int cy, int vw, int vh) {
    final map = world.map;
    final t = calm ? 0.0 : _t;
    double wrap(double v, int size) => v % size;
    void motes(int n, String color, double dx, double dy, int w, double alpha) {
      for (var i = 0; i < n; i++) {
        final sway = sin(t * (.6 + i % 4 * .2) + i) * 8;
        _box(
          color,
          wrap(i * 71.0 + t * dx * (1 + i % 3 * .4) + sway - cx * .9, vw + 20) -
              10,
          wrap(i * 43.0 + t * dy * (1 + i % 5 * .2) - cy * .9, vh + 10) - 5,
          w,
          1,
          alpha * (.55 + .45 * sin(t * 2 + i * 1.7)),
        );
      }
    }

    if (!map.inside && light == 'day') {
      // Cloud shadows sliding over the land.
      for (var i = 0; i < 3; i++) {
        final x = wrap(i * 190.0 + t * 7 - cx, vw + 240) - 120;
        final y = wrap(i * 97.0 + t * 2 - cy, vh + 120) - 60;
        for (var k = -20; k <= 20; k += 2) {
          final w = sqrt(400 - k * k) * 5;
          _box('#1a1040', x - w / 2, y + k * 1.4, w, 3, .07);
        }
      }
    }
    switch (map.id) {
      case 'shur' || 'marah' || 'road':
        motes(34, '#fbe6bd', 46, 5, 7, .4);
      case 'shore' || 'seabed':
        motes(26, '#cfe6ea', -60, 26, 4, .4);
      case 'elim' || 'wilds' || 'goshen' when light == 'day':
        motes(14, '#fffbe6', 9, 5, 2, .6);
      case 'elim' || 'wilds':
        motes(26, '#ffe28a', 6, 3, 2, .9);
      case 'vault' || 'hollow' || 'oldhouse':
        motes(16, '#9fc4e8', 3, -4, 1, .8);
    }
    if (_glow > 0) {
      // Something shining in the west, where Egypt is.
      final g = ctx.createLinearGradient(0, 0, vw * .7, 0)
        ..addColorStop(0, 'rgba(255,170,70,.6)')
        ..addColorStop(1, 'rgba(255,170,70,0)');
      ctx
        ..fillStyle = g
        ..fillRect(0, 0, vw, vh);
    }
    final edge =
        ctx.createRadialGradient(
            vw / 2,
            vh / 2,
            vh * .55,
            vw / 2,
            vh / 2,
            vw * .72, //
          )
          ..addColorStop(0, 'rgba(16,8,40,0)')
          ..addColorStop(1, 'rgba(16,8,40,.42)');
    ctx
      ..fillStyle = edge
      ..fillRect(0, 0, vw, vh);
  }

  /// A sign over somebody's head.
  void _bubble(String? id, String sign, int cx, int cy) {
    final g = id == null ? _me : _roamers[id];
    if (g == null) return;
    final x = (g.x * 16 - cx).round(), y = (g.y * 16 - cy - 27).round();
    _box('#2a1b2e', x, y, 16, 13);
    _box('#fff8e6', x + 1, y + 1, 14, 11);
    _box('#2a1b2e', x + 6, y + 13, 4, 2);
    _box('#fff8e6', x + 7, y + 12, 2, 2);
    const red = '#c0392b';
    switch (sign) {
      case '!':
        _box(red, x + 7, y + 3, 2, 5);
        _box(red, x + 7, y + 9, 2, 2);
      case '?':
        _box(red, x + 5, y + 3, 5, 2);
        _box(red, x + 9, y + 4, 2, 2);
        _box(red, x + 7, y + 6, 2, 2);
        _box(red, x + 7, y + 9, 2, 2);
      case _:
        for (var i = 0; i < 3; i++) {
          _box('#5b5068', x + 3 + i * 4, y + 6, 2, 2);
        }
    }
  }

  void _shadow(num sx, num sy) => _box('#1a1020', sx + 3, sy + 13, 11, 3, .28);

  String _land(int x, int y) {
    final map = world.map;
    final inside = x >= 0 && y >= 0 && x < map.width && y < map.height;
    if (inside && _part < 99 && map.rows[y][x] == 'q') {
      // The sea opens from the shore outwards.
      if ((x - 17) + (y - 7).abs() * .6 > _part) return '~';
    }
    if (inside || map.inside) return world.tile(x, y);
    final edge = world.tile(
      x.clamp(0, map.width - 1),
      y.clamp(0, map.height - 1),
    );
    // Do not repeat a palm or rock for ever; only ground, cliff and water.
    return '^~z%"=s.'.contains(edge) ? edge : map.fill;
  }

  /// The ground beneath a palm, tent or rock: whatever is around it.
  String _under(int x, int y, [String t = '']) {
    if (t == 'v') return t;
    if (t == 'e') return '_';
    for (final d in Dir.values) {
      if (_land(x + d.dx, y + d.dy) == '"') return '"';
    }
    return world.map.fill;
  }

  void _edges(String t, int x, int y, int sx, int sy) {
    bool same(int dx, int dy, String set) =>
        set.contains(_land(x + dx, y + dy));
    switch (t) {
      case '~' || 'z':
        const wet = '~z% ';
        if (!same(0, -1, wet)) {
          _box('#8a6a4c', sx, sy, 16, 2);
          _box('#a9d3cf', sx, sy + 2, 16, 1);
        }
        if (!same(0, 1, wet)) _box('#a9d3cf', sx, sy + 14, 16, 2);
        if (!same(-1, 0, wet)) _box('#a9d3cf', sx, sy, 2, 16);
        if (!same(1, 0, wet)) _box('#a9d3cf', sx + 14, sy, 2, 16);
      case '%':
        if (same(0, 1, 'so')) _box('#c5e6e2', sx, sy + 12 + (x % 2), 16, 4);
        if (same(0, -1, 'so')) _box('#c5e6e2', sx, sy, 16, 3 + (x % 2));
      case 'R':
        if (!same(0, -1, 'R')) _box('#e9c79c', sx, sy, 16, 3);
        if (!same(-1, 0, 'R')) _box('#e9c79c', sx, sy, 2, 16);
        if (!same(1, 0, 'R')) _box('#9c6f4b', sx + 14, sy, 2, 16);
      case 'W' || 'w' || 'D':
        if (!same(-1, 0, 'WwD')) _box('#7d5038', sx, sy, 1, 16);
        if (!same(1, 0, 'WwD')) _box('#7d5038', sx + 15, sy, 1, 16);
        final marked =
            t == 'D' &&
            world.map.id == 'goshen' &&
            state.flags.contains('zadok_marked') &&
            y == 13;
        if (marked) {
          _box('#8c1f24', sx + 2, sy + 1, 12, 1);
          _box('#8c1f24', sx + 2, sy + 2, 1, 7);
          _box('#8c1f24', sx + 13, sy + 2, 1, 7);
        }
      case '^':
        if (!same(0, 1, '^ ')) _box('#6b4335', sx, sy + 12, 16, 4);
        if (!same(0, -1, '^ ')) _box('#c99268', sx, sy, 16, 2);
    }
  }

  /// Exodus 13:21: cloud by day, fire by night.
  void _pillar(num x, num foot, bool fire) {
    final colors = fire
        ? ['#7a3355', '#c9533f', '#f0913f', '#ffd98a']
        : ['#cfd8d2', '#e4e8de', '#f5f3e8', '#fffdf5'];
    final t = calm ? 0 : _t;
    for (var y = foot; y > -8; y -= 2) {
      final sway = sin(y / 15 - t * (fire ? 2.4 : .6)) * 3;
      final flick = sin(y / 5 + t * (fire ? 7 : 1)) * 2;
      for (final (i, c) in colors.indexed) {
        final w = max(1, 26 - i * 7 + flick);
        _box(c, x + sway - w / 2, y, w, 2, i == 0 ? .45 : .85);
      }
    }
  }

  /// The chariots' dust, rolling in from the left.
  void _dust(double edge, int vh) {
    if (edge < -20) return;
    _box('#2a1b2e', 0, 0, max(0, edge - 14), vh, .9);
    for (var y = 0; y < vh; y += 6) {
      final reach = edge + sin(y * .7 + _t * 5) * 7;
      _box('#5e4650', reach - 26, y, 22, 6, .8);
      _box('#8f7a68', reach - 8, y + 1, 8, 4, .55);
    }
  }

  void _night(String light, int cx, int cy, int vw, int vh) {
    final (shade, reach) = switch (light) {
      'night' => ('rgba(14,11,46,.6)', 64.0),
      'lamp' => ('rgba(28,10,30,.55)', 44.0),
      'cave' => ('rgba(8,6,28,.8)', 58.0),
      _ => ('', 0.0),
    };
    if (shade.isEmpty) return;
    final d = _dark.getContext('2d')! as CanvasRenderingContext2D;
    d
      ..globalCompositeOperation = 'source-over'
      ..clearRect(0, 0, vw, vh)
      ..fillStyle = shade.toJS
      ..fillRect(0, 0, vw, vh)
      ..globalCompositeOperation = 'destination-out';
    void lamp(num x, num y, double r) {
      final g = d.createRadialGradient(x, y, r * .2, x, y, r)
        ..addColorStop(0, 'rgba(0,0,0,.95)')
        ..addColorStop(1, 'rgba(0,0,0,0)');
      d
        ..fillStyle = g
        ..fillRect(x - r, y - r, r * 2, r * 2);
    }

    final flick = calm ? 0.0 : sin(_t * 8) * 2;
    lamp(_me.x * 16 + 8 - cx, _me.y * 16 + 4 - cy, reach);
    for (final (x, y) in [
      for (final e in world.entities)
        if (e.def.look == 'fire' || e.def.look == 'stele') (e.x, e.y),
      ...world.map.find('h'),
      ...world.map.find('t'),
    ]) {
      lamp(x * 16 + 8 - cx, y * 16 + 8 - cy, 58 + flick);
    }
    if (world.pillar case (final x, final y)) {
      for (var k = 0; k < 4; k++) {
        lamp(x * 16 + 8 - cx, y * 16 - k * 34 - cy, 90 + flick);
      }
    }
    ctx.drawImage(_dark, 0, 0);
  }
}
