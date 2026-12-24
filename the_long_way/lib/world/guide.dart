/// Finding the way: for tapping a place to walk there, and for pointing the
/// player to the next goal.
library;

import 'content.dart';
import 'world.dart';

/// Steps to ([x], [y]), or null if there is no way. For something solid, the
/// last step turns to face it. Goes round exits and Trials on the way.
List<Dir>? route(World world, int x, int y) {
  final goal = (x, y);
  final start = (world.state.x, world.state.y);
  if (goal == start) return const [];
  final avoid = {
    for (final e in world.entities)
      if (e.def.kind == Kind.trigger || e.def.kind == Kind.wisp) (e.x, e.y),
  };
  final from = <(int, int), ((int, int), Dir)?>{start: null};
  final queue = [start];
  for (var i = 0; i < queue.length; i++) {
    final here = queue[i];
    for (final d in Dir.values) {
      final next = (here.$1 + d.dx, here.$2 + d.dy);
      if (from.containsKey(next)) continue;
      if (next != goal &&
          (world.blocked(next.$1, next.$2) || avoid.contains(next))) {
        continue;
      }
      from[next] = (here, d);
      if (next == goal) {
        final steps = <Dir>[];
        for (var at = from[next]; at != null; at = from[at.$1]) {
          steps.insert(0, at.$2);
        }
        return steps;
      }
      queue.add(next);
    }
  }
  return null;
}

/// Where the goal is from here: the thing itself, or the way out that leads
/// towards it. Null when there is nothing to point at.
(int, int)? guide(World world) {
  final places = world.goalPlaces;
  (int, int)? best;
  var distance = 1 << 30;
  void consider(Entity e) {
    final far = (e.x - world.state.x).abs() + (e.y - world.state.y).abs();
    if (far < distance) (best, distance) = ((e.x, e.y), far);
  }

  for (final (map, marker) in places) {
    if (map != world.map.id) continue;
    world.entities.where((e) => e.def.at == marker).forEach(consider);
  }
  if (best != null || places.isEmpty) return best;
  final exit = _exitTowards(world, {for (final (map, _) in places) map});
  if (exit == null) return null;
  world.entities.where((e) => e.def == exit).forEach(consider);
  return best;
}

/// The first way out on the shortest chain of maps to any of [wanted].
EntityDef? _exitTowards(World world, Set<String> wanted) {
  final first = <String, EntityDef?>{world.map.id: null};
  final queue = [world.map.id];
  for (var i = 0; i < queue.length; i++) {
    for (final (to, exit) in _exits(world.content.maps[queue[i]]!)) {
      if (first.containsKey(to)) continue;
      first[to] = first[queue[i]] ?? exit;
      if (wanted.contains(to)) return first[to];
      queue.add(to);
    }
  }
  return null;
}

Iterable<(String, EntityDef)> _exits(MapDef map) sync* {
  for (final e in map.entities) {
    if (e.kind != Kind.trigger) continue;
    for (final v in e.script) {
      for (final map in _warps(v.steps)) {
        yield (map, e);
      }
    }
  }
}

Iterable<String> _warps(Iterable<Object?> steps) sync* {
  for (final s in steps) {
    if (s is String && s.startsWith('!warp ')) yield s.split(' ')[1];
    if (s is! Map) continue;
    yield* _warps(s['do'] ?? const []);
    yield* _warps(s['else'] ?? const []);
    for (final o in s['options'] ?? const []) {
      yield* _warps(o['do'] ?? const []);
    }
  }
}
