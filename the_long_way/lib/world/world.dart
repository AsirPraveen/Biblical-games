/// Walking, meeting and roaming. No UI: the screen asks, this decides.
library;

import 'dart:math';

import 'content.dart';
import 'state.dart';

enum Dir {
  down(0, 1),
  up(0, -1),
  left(-1, 0),
  right(1, 0);

  const Dir(this.dx, this.dy);
  final int dx, dy;
}

class Entity {
  Entity(this.def, this.id, this.x, this.y) : homeX = x, homeY = y;
  final EntityDef def;
  final String id;
  final int homeX, homeY;
  int x, y;
  Dir dir = Dir.down;
}

/// A script to run, and who it came from.
typedef Meeting = ({List<Object> steps, Entity? entity});

class World {
  World(this.content, this.state, {Random? random})
    : random = random ?? Random() {
    if (state.map.isEmpty) {
      enter(content.start.$1, content.start.$2);
    } else {
      _load();
      // A save from an older version of the map may be inside a wall.
      if (blocked(state.x, state.y)) {
        final spot = map.entities.firstWhere((e) => e.kind == Kind.spot);
        enter(map.id, spot.at);
      }
    }
  }

  /// Tiles nobody can walk on.
  static const solidTiles = '~zRWwDPAo^TurbithjfSen% ';

  final WorldContent content;
  final GameState state;
  final Random random;
  late MapDef map;
  List<Entity> _all = const [];
  Dir facing = Dir.down;
  double _wispClock = 0;

  /// Returning wisps that have already fled on this visit.
  final _home = <String>{};

  /// The pursuer's leading edge, in tiles, if this map has one.
  double? pursuerX;

  Iterable<Entity> get entities => _all.where(
    (e) =>
        !state.flags.contains('gone:${e.id}') &&
        !_home.contains(e.id) &&
        state.holds(e.def.conditions),
  );

  String get light => map.light.firstWhere((l) => state.holds(l.$1)).$2;

  (int, int)? get pillar => switch (map.pillarMoved) {
    (final flag, final x, final y) when state.flags.contains(flag) => (x, y),
    _ => map.pillar,
  };

  (List<String>, String, List<String>) get _goal => content.goals.firstWhere(
    (g) => state.holds(g.$1),
    orElse: () => (const [], '', const []),
  );

  String get goal => _goal.$2;

  /// Places the goal is about, as (map, marker), nearest rule first.
  List<(String, String)> get goalPlaces => [
    for (final place in _goal.$3)
      if (place.split(' ') case [
        final map,
        final marker,
        ...final needs,
      ] when state.holds(needs))
        (map, marker),
  ];

  void enter(String mapId, String spot) {
    state.map = mapId;
    state.flags.add('seen:$mapId');
    final (x, y) = content.maps[mapId]!.find(spot).first;
    state
      ..x = x
      ..y = y;
    _load();
  }

  void _load() {
    map = content.maps[state.map]!;
    pursuerX = map.pursuer?.start;
    _home.clear();
    _all = [
      for (final def in map.entities)
        for (final (i, (x, y)) in map.find(def.at).indexed)
          Entity(def, '${map.id}:${def.at}${i == 0 ? '' : i}', x, y),
    ];
  }

  /// The ground at a place, seeing through entity markers.
  String tile(int x, int y) {
    if (x < 0 || y < 0 || x >= map.width || y >= map.height) return ' ';
    final c = map.rows[y][x];
    if (map.changing[c] case (final flag, final on, final off)) {
      return state.flags.contains(flag) ? on : off;
    }
    for (final e in map.entities) {
      if (e.at == c) return e.under ?? map.fill;
    }
    return c;
  }

  Entity? _at(int x, int y, bool Function(Entity) where) {
    for (final e in entities) {
      if (e.x == x && e.y == y && where(e)) return e;
    }
    return null;
  }

  bool blocked(int x, int y) {
    // A door tile can be walked into when a trigger sits on it.
    final trigger = _at(x, y, (e) => e.def.kind == Kind.trigger);
    if (trigger == null && solidTiles.contains(tile(x, y))) return true;
    return _at(x, y, (e) => e.def.solid) != null;
  }

  /// Turns, then moves if the way is open.
  bool step(Dir dir) {
    facing = dir;
    final x = state.x + dir.dx, y = state.y + dir.dy;
    if (blocked(x, y)) return false;
    state
      ..x = x
      ..y = y;
    return true;
  }

  /// Undoes a step onto something that turned the player away.
  void stepBack() {
    final x = state.x - facing.dx, y = state.y - facing.dy;
    if (blocked(x, y)) return;
    state
      ..x = x
      ..y = y;
  }

  /// Whatever the player is now standing on or has bumped into.
  Meeting? arrive() {
    final e = _at(
      state.x,
      state.y,
      (e) =>
          e.def.kind == Kind.trigger ||
          e.def.kind == Kind.pickup ||
          e.def.kind == Kind.wisp,
    );
    return e == null ? _brush() : _meet(e);
  }

  /// How often a step in the brush finds an animal.
  static const brushChance = 0.12;

  Meeting? _brush() {
    if (_calm > 0) {
      _calm--;
      return null;
    }
    if (tile(state.x, state.y) != 'v') return null;
    if (random.nextDouble() > brushChance) return null;
    final here = [
      for (final (id, n) in map.wild)
        if (!state.flock.containsKey(id))
          for (var i = 0; i < n; i++) id,
    ];
    if (here.isEmpty) return null;
    _calm = 6;
    return (
      steps: ['!meet ${here[random.nextInt(here.length)]}'],
      entity: null,
    );
  }

  int _calm = 0;

  void flee(Entity e) =>
      e.def.returns ? _home.add(e.id) : state.flags.add('gone:${e.id}');

  /// Whatever the player could speak to or examine right now.
  Entity? get facingEntity =>
      _at(state.x + facing.dx, state.y + facing.dy, (e) => e.def.solid);

  /// Speaks to or examines whatever the player faces.
  Meeting? interact() {
    final e = facingEntity;
    if (e == null) return null;
    if (e.def.kind == Kind.npc) {
      e.dir = Dir.values.firstWhere(
        (d) => d.dx == -facing.dx && d.dy == -facing.dy,
      );
    }
    return _meet(e);
  }

  Meeting? _meet(Entity e) {
    if (e.def.kind == Kind.wisp) {
      return (steps: ['!battle ${e.def.battle}', '!gone'], entity: e);
    }
    for (final v in e.def.script) {
      if (state.holds(v.conditions)) return (steps: v.steps, entity: e);
    }
    return null;
  }

  /// Moves roaming things. Call only while the player is free to walk.
  Meeting? tick(double dt) {
    final pursuer = map.pursuer;
    if (pursuer != null) {
      pursuerX = pursuerX! + pursuer.speed * dt;
      if (pursuerX! >= state.x) return (steps: pursuer.caught, entity: null);
    }
    _wispClock += dt;
    if (_wispClock < 0.55) return null;
    _wispClock = 0;
    for (final e in entities.toList()) {
      if (e.def.kind == Kind.wisp) _roam(e);
      if (e.def.wander && random.nextInt(6) == 0) _stroll(e);
    }
    // A wisp may have walked into the player; brush needs a step.
    final wisp = _at(state.x, state.y, (e) => e.def.kind == Kind.wisp);
    return wisp == null ? null : _meet(wisp);
  }

  void _stroll(Entity e) {
    final dir = Dir.values[random.nextInt(4)];
    final x = e.x + dir.dx, y = e.y + dir.dy;
    e.dir = dir;
    if ((x - e.homeX).abs() > 2 || (y - e.homeY).abs() > 1) return;
    if (blocked(x, y) || (x, y) == (state.x, state.y)) return;
    if (_at(x, y, (_) => true) != null) return;
    e
      ..x = x
      ..y = y;
  }

  void _roam(Entity e) {
    final dx = state.x - e.x, dy = state.y - e.y;
    Dir dir;
    if (dx.abs() + dy.abs() <= 4) {
      dir = dx.abs() > dy.abs()
          ? (dx > 0 ? Dir.right : Dir.left)
          : (dy > 0 ? Dir.down : Dir.up);
    } else {
      dir = Dir.values[random.nextInt(4)];
    }
    final x = e.x + dir.dx, y = e.y + dir.dy;
    if ((x - e.homeX).abs() > 4 || (y - e.homeY).abs() > 4) return;
    if (blocked(x, y) || _at(x, y, (o) => o != e) != null) return;
    e
      ..x = x
      ..y = y;
  }
}
