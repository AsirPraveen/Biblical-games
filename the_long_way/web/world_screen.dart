/// Walking about: the map, the controls and the conversations.
library;

import 'dart:async';
import 'dart:js_interop';
import 'dart:math';

import 'package:the_long_way/battle/content.dart';
import 'package:the_long_way/world/content.dart';
import 'package:the_long_way/world/guide.dart';
import 'package:the_long_way/world/state.dart';
import 'package:the_long_way/world/story.dart';
import 'package:the_long_way/world/world.dart';
import 'package:web/web.dart';

import 'art.dart';
import 'battle_screen.dart';
import 'dom.dart';
import 'land.dart';
import 'meet_screen.dart';
import 'menu_screen.dart' as pages;
import 'scene.dart';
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

  static const _pace = 5.2, _run = 8.4;

  final WorldContent content;
  final GameContent battles;
  final GameState state;
  final World world;
  final void Function() save, toTitle;
  final Future<void> Function() showEnding;

  final canvas = el('canvas', 'world-canvas') as HTMLCanvasElement;
  late final ctx = pen(canvas);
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

  /// Where a tap on the map is taking the player, and when it was made.
  (int, int)? _aim;
  double _aimed = 0;

  /// Steps taken without a pause. After a few, the player runs.
  int _streak = 0;
  final _puffs = <({double x, double y, double born})>[];

  (int, int)? _guide;
  double _guideClock = 0;

  // The painted ground, and what it was painted for.
  Land? _painted;

  /// Every place painted so far, so that going back is instant.
  final _lands = <String, Land>{};
  String _landKey = '';
  int _landX = 0, _landY = 0;
  int _zoom = 1, _cx = 0, _cy = 0;

  /// Finishes the line being written out, if one is.
  void Function()? _hurry;

  // Story scenes.
  (num, num)? _gaze;
  double _camX = 0, _camY = 0, _lift = 0;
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
    canvas.addEventListener('pointerdown', _tapMap.toJS);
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

  /// Walks to wherever the map is tapped, and speaks to whoever is there.
  void _tapMap(PointerEvent e) {
    sound.unlock();
    if (busy) return act();
    final touch = _Touch(e), size = window.devicePixelRatio / _zoom;
    final box = canvas.getBoundingClientRect();
    // On an upright phone the game lies on its side.
    final across = sideways
        ? touch.clientY - box.top
        : touch.clientX - box.left;
    final down = sideways ? box.right - touch.clientX : touch.clientY - box.top;
    final x = ((across * size + _cx) / 16).floor();
    var y = ((down * size + _cy) / 16).floor();
    bool someone(int y) => world.entities.any(
      (e) => e.x == x && e.y == y && (e.def.solid || e.def.kind == Kind.pickup),
    );
    // People are taller than their square, so a tap on a head counts.
    if (!someone(y) && someone(y + 1)) y++;
    _aim = (x, y);
    _aimed = _t;
  }

  /// The next step towards the tapped place.
  Dir? _towardsAim() {
    if (_aim case (final x, final y)) {
      final way = route(world, x, y);
      if (way == null || way.isEmpty) {
        _aim = null;
      } else if (way.length == 1 && world.blocked(x, y)) {
        // Arrived beside something solid: turn to it, and speak.
        _aim = null;
        world.step(way.first);
        _me.dir = world.facing;
        act();
      } else {
        return way.first;
      }
    }
    return null;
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
    _aim = null;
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
    _aim = null;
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
    _aim = null;
    _streak = 0;
    _puffs.clear();
    _guideClock = 0;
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
    _aim = null;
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
    'Joshua': 'joshua', 'Hur': 'hur', 'Jethro': 'jethro', //
    'Young mother': 'mother', 'Neighbour': 'man', 'Small boy': 'child',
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
    'sin' || 'rephidim' || 'mount' => 'desert',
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
      // Sitting down by the way while the others go slowly past.
      final canvas = el('canvas', 'scene-canvas') as HTMLCanvasElement;
      final scene = Scene(canvas, 'night', const [], [
        state.look,
        ...state.party.skip(1),
      ])..procession = true;
      for (final one in scene.party) {
        one.down = true;
      }
      show(
        el('main', 'over page rest', [
          canvas,
          el('div', 'sheet', [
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
              'A Trial shows its next move one round ahead. When a heavy blow '
                  'is coming, Stand still halves it.',
            ),
            button('primary', 'Try again', again.complete),
          ]),
        ]),
      );
      animate(canvas, (dt) => scene.draw(dt, still: calm));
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
    final running = settings.run && _streak > 2 && !busy;
    final pace = (running ? _run : _pace) * dt;
    final before = _me.moving;
    if (!busy) {
      if (held != null || _nudge != null) _aim = null;
      final wish = _me.moving ? null : held ?? _nudge ?? _towardsAim();
      if (!_me.moving && wish == null) _streak = 0;
      if (wish != null && !busy) {
        _nudge = null;
        final from = (state.x, state.y);
        if (world.step(wish)) {
          _streak++;
          if (running &&
              !calm &&
              '.,='.contains(world.tile(from.$1, from.$2))) {
            _puffs.add((x: from.$1 + 0.0, y: from.$2 + 0.0, born: _t));
          }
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
    _puffs.removeWhere((p) => _t - p.born > .5);
    _guideClock -= dt;
    if (_guideClock <= 0) {
      _guideClock = .4;
      _guide = settings.pointer && !busy ? guide(world) : null;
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
    final zoom = _zoom = max(1, (h * dpr / rows).round());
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
    _lift += (lift - _lift) * .14;
    _camY += (lookY - _camY) * ease;
    final jolt = _shake > 0 ? (sin(_t * 80) * 2).round() : 0;
    final cx = _camera(_camX * 16 + 8, vw, map.width * 16) + jolt;
    // Near the bottom of a map, that means looking a little past its edge.
    final low = _camera(_camY * 16 + 8, vh, map.height * 16);
    final want = ((_camY + _lift) * 16 + 8 - vh / 2).round();
    final cy = low + (want - low).clamp(0, (_lift * 24).round());
    _cx = cx;
    _cy = cy;
    final frame = calm ? 0 : (_t * 4).floor();
    final light = world.light;
    _box('#15122e', 0, 0, vw, vh);

    final standing = <(num, void Function())>[];
    void stand(num foot, HTMLCanvasElement img, num x, num y) =>
        standing.add((foot, () => ctx.drawImage(img, x.round(), y.round())));

    _paint(vw, vh);
    ctx.drawImage(_painted!.canvas, -_landX * 16 - cx, -_landY * 16 - cy);
    final x0 = max(-_landX, (cx / 16).floor() - 1);
    final x1 = min(map.width - 1 + _landX, (cx + vw) ~/ 16 + 1);
    final y0 = max(-_landY, (cy / 16).floor() - 1);
    final y1 = min(map.height - 1 + _landY, (cy + vh) ~/ 16 + 2);
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        final t = _land(x, y);
        final v = ((x * 3747 + y * 6682 + x * y * 97) >> 3) & 15;
        final sx = x * 16 - cx, sy = y * 16 - cy;
        if (t == '~' || t == 'z') _glint(t, x, y, sx, sy);
        if (t == '%') ctx.drawImage(ground(t, v, frame), sx, sy);
        _edges(t, x, y, sx, sy);
        if (tall(t, v, frame + x) case (final img, final rise)?) {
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
    if (_aim case (final x, final y)) {
      // Where the tap landed.
      final r = 7 - ((_t - _aimed) * 10 % 3).floor();
      for (final (dx, dy) in [(-1, -1), (1, -1), (-1, 1), (1, 1)]) {
        final px = x * 16 + 8 - cx + dx * r, py = y * 16 + 9 - cy + dy * r;
        _box('#fff4dc', dx < 0 ? px : px - 3, py, 4, 1, .9);
        _box('#fff4dc', px, dy < 0 ? py : py - 3, 1, 4, .9);
      }
    }
    for (final p in _puffs) {
      final age = (_t - p.born) / .5, sy = p.y * 16 - cy + 12 - age * 5;
      for (final dx in [2, 7, 11]) {
        final w = 3 + age * 3;
        _box(
          '#f3ddb4',
          p.x * 16 - cx + dx - age,
          sy + dx % 3,
          w,
          2,
          .6 - age * .6,
        );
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

    if (map.id == 'mount') {
      final peak = mountain();
      // Sky behind it, fading into the ridge.
      final c = light == 'storm' ? '28,18,52' : '150,196,206';
      final sky = ctx.createLinearGradient(0, -cy, 0, 142 - cy)
        ..addColorStop(0, 'rgba($c,1)')
        ..addColorStop(.55, 'rgba($c,.8)')
        ..addColorStop(1, 'rgba($c,0)');
      ctx
        ..fillStyle = sky
        ..fillRect(0, min(0, -cy), vw, 142 - cy - min(0, -cy));
      // Its foot rests on the ridge north of the camp.
      stand(10.4, peak, 25 * 16 + 8 - peak.width / 2 - cx, 40 - cy);
    }
    if (world.pillar case (final px, final py)) {
      standing.add((
        map.id == 'mount' ? 10.5 : py + .5,
        () => _pillar(
          px * 16 + 8 - cx,
          py * 16 + 14 - cy,
          light == 'night' || light == 'storm',
        ),
      ));
    }
    standing.sort((a, b) => a.$1.compareTo(b.$1));
    for (final (_, draw) in standing) {
      draw();
    }
    if (world.pursuerX case final edge?) _dust(edge * 16 - cx, vh);
    _night(light, cx, cy, vw, vh);
    _air(light, cx, cy, vw, vh);
    if (!busy) _point(cx, cy, vw, vh);
    if (_emote case final e? when e.until > _t) _bubble(e.id, e.sign, cx, cy);
  }

  /// Paints the ground if anything about it has changed.
  void _paint(int vw, int vh) {
    final map = world.map;
    final changes = [
      for (final c in map.changing.values) state.flags.contains(c.$1),
      if (_part < 99) (_part * 2).floor(),
    ];
    // Out of doors, the land carries on past the edge of a small map.
    final mx = max(1, ((vw / 16 - map.width) / 2).ceil() + 1);
    final my = max(5, ((vh / 16 - map.height) / 2).ceil() + 1);
    final place = '${map.id} $mx $my', key = '$place $changes';
    if (key == _landKey) return;
    _landKey = key;
    _landX = mx;
    _landY = my;
    final known = _lands[place];
    _painted = known ?? Land(map.width, map.height, mx, my, _land, _under);
    if (known == null) {
      _lands[place] = _painted!;
    } else {
      known.refresh();
    }
  }

  /// Light moving on the water.
  void _glint(String t, int x, int y, int sx, int sy) {
    for (var i = 0; i < 2; i++) {
      final seed = x * 53 + y * 91 + i * 37;
      final wave = sin((calm ? 0 : _t) * (1 + seed % 3 * .3) + seed);
      if (wave < .35) continue;
      final w = ((wave - .3) * 9).round();
      final px = sx + 8 + seed % 7 - 3 - w ~/ 2, py = sy + 2 + seed * 7 % 12;
      _box(t == '~' ? '#bfe6e4' : '#a9b07c', px, py, w, 1, .75);
    }
  }

  /// Shows where the goal is: over it, or at the edge of the view.
  void _point(int cx, int cy, int vw, int vh) {
    final to = _guide;
    if (to == null) return;
    // Beside it already: no need, and it would cover the player's face.
    final (x, y) = (state.x, state.y);
    if ((to.$1 - x).abs() + (to.$2 - y).abs() <= 1) return;
    final person = world.entities.any(
      (e) => (e.x, e.y) == to && looks.containsKey(e.def.look),
    );
    final bob = calm ? 0 : (sin(_t * 5) * 2).round();
    final gx = to.$1 * 16 + 8 - cx, gy = to.$2 * 16 - (person ? 14 : 5) - cy;
    if (gx > 6 && gx < vw - 6 && gy > 8 && gy < vh - 6) {
      for (final (grow, c) in [(1, '#2a1b2e'), (0, '#ffd98a')]) {
        for (var k = 0; k < 6 + grow; k++) {
          final half = 5 + grow - k;
          if (half < 0) continue;
          _box(c, gx - half, gy - 6 + k + bob - grow, half * 2, 1 + grow);
        }
      }
      return;
    }
    final dx = gx - vw / 2, dy = gy - vh / 2;
    final reach = min(
      (vw / 2 - 16) / max(1, dx.abs()),
      (vh / 2 - 26) / max(1, dy.abs()),
    );
    final far = sqrt(dx * dx + dy * dy), ux = dx / far, uy = dy / far;
    final ax = vw / 2 + dx * reach + ux * bob,
        ay = vh / 2 + dy * reach + uy * bob;
    for (final (grow, c) in [(1.2, '#2a1b2e'), (0.0, '#ffd98a')]) {
      for (var y = -9; y <= 9; y++) {
        for (var x = -9; x <= 9; x++) {
          // Along the way it points, and across it.
          final along = x * ux + y * uy, across = (x * uy - y * ux).abs();
          if (along < -4 - grow || across > (5 - along) * .75 + grow) continue;
          _box(c, ax + x, ay + y, 1, 1);
        }
      }
    }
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
    if (!map.inside && light == 'day' && !calm) {
      // A few birds, high up, now and then.
      final across = _t * 34 % (vw + 700) - 40;
      for (var i = 0; i < 5; i++) {
        final x = across - i * 11 - i % 2 * 5, y = 24 + (i - 2).abs() * 7;
        final up = sin(_t * 9 + i) > 0 ? 0 : 1;
        _box('#1a1020', x + 16, y + 60, 5, 1, .16);
        _box('#f7f0e0', x - 3, y + up, 3, 1);
        _box('#f7f0e0', x + 1, y + up, 3, 1);
        _box('#5b5068', x, y + 1, 1, 1);
      }
    }
    switch (map.id) {
      case 'mount' when light == 'storm':
        _smoke(cx, cy);
        motes(40, '#cfc3dc', -90, 60, 5, .35);
      case 'shur' || 'marah' || 'road' || 'sin' || 'rephidim' || 'hill':
        motes(34, '#fbe6bd', 46, 5, 7, .4);
      case 'shore' || 'seabed':
        motes(26, '#cfe6ea', -60, 26, 4, .4);
      case 'elim' || 'wilds' || 'goshen' || 'fold' when light == 'day':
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

  /// Exodus 19:18: the mountain altogether on a smoke.
  void _smoke(int cx, int cy) {
    final (px, py) = world.pillar!;
    final t = calm ? 0.0 : _t;
    for (var i = 0; i < 40; i++) {
      final life = (t * .09 + i / 40) % 1;
      final side = (i * 37 % 100) / 50 - 1;
      final x = (px + side * (1.5 + 13 * life)) * 16 - cx + sin(t + i) * 6;
      final y = (py + 4 - life * 6 + side.abs() * 4) * 16 - cy;
      final img = smokePuff(life > .5 ? 1 : 0);
      ctx.globalAlpha = .5 * sin(life * pi);
      ctx.drawImage(img, (x - img.width / 2).round(), y.round());
      if (i % 3 == 0) _box('#ffb45a', x, y + 8, 2, 2, sin(life * pi));
    }
    ctx.globalAlpha = 1;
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
    if (t == '%') {
      if (same(0, 1, 'so')) _box('#c5e6e2', sx, sy + 12 + (x % 2), 16, 4);
      if (same(0, -1, 'so')) _box('#c5e6e2', sx, sy, 16, 3 + (x % 2));
    } else if (t == 'D' &&
        world.map.id == 'goshen' &&
        state.flags.contains('zadok_marked') &&
        y == 13) {
      _box('#8c1f24', sx + 2, sy + 2, 12, 2);
      _box('#8c1f24', sx + 2, sy + 4, 2, 8);
      _box('#8c1f24', sx + 12, sy + 4, 2, 8);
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
      'dusk' => ('rgba(70,24,60,.34)', 70.0),
      'storm' => ('rgba(20,14,48,.5)', 70.0),
      _ => ('', 0.0),
    };
    if (shade.isEmpty) return;
    final d = pen(_dark);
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
    ctx
      ..drawImage(_dark, 0, 0)
      ..globalCompositeOperation = 'lighter';
    // Fire is warm as well as bright.
    void warm(num x, num y, double r, double strength) {
      final g = ctx.createRadialGradient(x, y, 0, x, y, r)
        ..addColorStop(0, 'rgba(255,140,50,$strength)')
        ..addColorStop(1, 'rgba(255,120,40,0)');
      ctx
        ..fillStyle = g
        ..fillRect(x - r, y - r, r * 2, r * 2);
    }

    for (final (x, y) in [
      for (final e in world.entities)
        if (e.def.look == 'fire') (e.x, e.y),
      ...world.map.find('h'),
    ]) {
      warm(x * 16 + 8 - cx, y * 16 + 8 - cy, 54 + flick * 2, .3);
    }
    if (world.pillar case (
      final x,
      final y,
    ) when light == 'night' || light == 'storm') {
      warm(x * 16 + 8 - cx, y * 16 - 20 - cy, 130 + flick * 2, .34);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}
