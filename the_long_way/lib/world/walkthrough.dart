/// One complete route through the chapter. Tests walk it with no screen, and
/// the AUTO build walks it on screen.
library;

import 'content.dart';
import 'world.dart';

/// Where to go, as `map marker`, or `map marker n` for the nth of several.
const walkthrough = [
  'home B', 'home x', //
  'goshen O', 'goshen H', 'goshen }', 'goshen q', 'store N', 'store x',
  'goshen Z', 'goshen * 0', 'goshen * 1', 'goshen * 2',
  'goshen * 3', 'goshen * 4', 'goshen c', //
  'goshen Q', 'oldhouse H', 'vault 1', 'vault x', 'oldhouse x', 'goshen Z',
  'goshen M', 'goshen E', 'goshen 3', 'goshen y', 'goshen d', 'goshen a',
  'home B', 'home x', 'goshen a', 'home B', //
  'road 5', 'road G', 'road L', 'road x', //
  'shore M', 'shore x', 'seabed 1', 'seabed 2', 'seabed 3', 'seabed x', //
  'farshore M', 'farshore W', 'farshore 4', 'farshore 6', 'farshore 7',
  'farshore x', //
  'shur 2', 'shur j', 'hollow 3', 'hollow 1', 'hollow 2', 'hollow 4',
  'hollow x', 'shur x', //
  'marah G', 'marah N', 'marah 3', 'marah M', 'marah x', //
  'elim M', 'elim Q', 'elim Z', 'elim w', 'wilds 5', 'wilds x', 'elim I', //
  'elim S', 'elim 1', 'elim S', 'elim 2', 'elim S', 'elim 3', 'elim S',
  'elim 4', 'elim f', 'elim >', //
  'sin M', 'sin I', 'sin 5', 'sin B', 'sin * 0', 'sin * 1', 'sin * 2',
  'sin * 3', 'sin B', 'sin G', 'sin x', //
  'rephidim M', 'rephidim 1', 'rephidim 2', 'rephidim 3', 'rephidim 8',
  'rephidim &', 'rephidim J', 'rephidim <', //
  'hill M', 'hill 3', 'hill M', 'hill x', 'rephidim +', 'rephidim x', //
  'mount J', 'mount H', 'mount Q', 'mount L', 'mount J', 'mount M',
  'mount U', 'mount 1', 'mount 2', 'mount 3', 'mount 4', 'mount 5',
  'mount <', 'fold 1', 'fold x', 'mount I', 'mount 7', 'mount B', 'mount &',
];

const walkthroughAnswers = {
  'Take it home',
  'Bake it now, flat',
  'Press it into the mould',
  'Come and sit with us tonight',
  'Give it to them',
  'Rest here',
  'Eat them, and trust tomorrow',
  'Let the goat decide',
  'Mend it together',
  'Ask who will help clear it up',
};

/// The next direction to walk to reach or face [marker], or null when there.
/// Throws if there is no way.
Dir? wayTo(World world, String marker, int nth) {
  final targets = [
    for (final e in world.entities)
      if (e.def.at == marker) e,
  ];
  if (targets.isEmpty) throw StateError('No $marker on ${world.map.id}');
  final all = world.map.find(marker).toList();
  final target = targets.firstWhere(
    (e) => (e.homeX, e.homeY) == all[nth],
    orElse: () => targets.first,
  );
  final solid = target.def.solid;
  final avoid = {
    for (final e in world.entities)
      if (e.def.kind == Kind.trigger && e.def.at != marker) (e.x, e.y),
  };
  final start = (world.state.x, world.state.y);
  if (start == (target.x, target.y)) return null;
  final from = <(int, int), ((int, int), Dir)?>{start: null};
  final queue = [start];
  while (queue.isNotEmpty) {
    final here = queue.removeAt(0);
    for (final d in Dir.values) {
      final next = (here.$1 + d.dx, here.$2 + d.dy);
      final reached = next == (target.x, target.y);
      if (reached ||
          (!world.blocked(next.$1, next.$2) && !avoid.contains(next))) {
        if (from.containsKey(next)) continue;
        from[next] = (here, d);
        if (reached) {
          // Walk back along the route to its first step.
          var step = from[next]!;
          while (step.$1 != start) {
            step = from[step.$1]!;
          }
          final adjacent = here == start;
          return solid && adjacent && world.facing == step.$2 ? null : step.$2;
        }
        queue.add(next);
      }
    }
  }
  throw StateError('No way to $marker on ${world.map.id} from $start');
}
