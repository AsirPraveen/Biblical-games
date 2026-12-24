/// Everything that is saved.
library;

import '../battle/recall.dart';

class GameState {
  GameState()
    : progress = Progress(verses: const []),
      flags = {},
      items = {},
      party = ['you'],
      flock = {};

  GameState.fromJson(Map<String, dynamic> j)
    : progress = Progress.fromJson(j['progress']),
      flags = Set<String>.from(j['flags']),
      items = Map<String, int>.from(j['items']),
      party = List<String>.from(j['party']),
      flock = Map<String, int>.from(j['flock'] ?? const {}),
      friend = j['friend'],
      name = j['name'] ?? 'Asher',
      look = j['look'] ?? 'you',
      force = (j['force'] ?? 1).toDouble(),
      heartBonus = j['heartBonus'],
      spiritBonus = j['spiritBonus'],
      map = j['map'],
      x = j['x'],
      y = j['y'];

  final Progress progress;
  final Set<String> flags;
  final Map<String, int> items;
  final List<String> party;

  /// Animal friends, and how many battles each has shared.
  final Map<String, int> flock;

  /// The animal walking with the player.
  String? friend;
  String name = 'Asher', look = 'you';
  int heartBonus = 0, spiritBonus = 0;

  /// Multiplies every verse in battle, from gear.
  double force = 1;
  String map = '';
  int x = 0, y = 0;

  Map<String, dynamic> toJson() => {
    'progress': progress.toJson(),
    'flags': flags.toList(),
    'items': items,
    'party': party,
    'flock': flock,
    'friend': friend,
    'name': name,
    'look': look,
    'force': force,
    'heartBonus': heartBonus,
    'spiritBonus': spiritBonus,
    'map': map,
    'x': x,
    'y': y,
  };

  int count(String item) => items[item] ?? 0;

  void change(String item, int by) {
    final n = count(item) + by;
    n > 0 ? items[item] = n : items.remove(item);
  }

  void befriend(String creature) {
    flock.putIfAbsent(creature, () => 0);
    friend ??= creature;
  }

  /// Understands `flag`, `!flag`, `item>=2` and `!flock:dove`.
  bool holds(List<String> conditions) => conditions.every((c) {
    final no = c.startsWith('!');
    final what = no ? c.substring(1) : c;
    final bool has;
    if (what.split('>=') case [final item, final n]) {
      has = (items[item] ?? 0) >= int.parse(n);
    } else if (what.startsWith('flock:')) {
      has = flock.containsKey(what.substring(6));
    } else {
      has = flags.contains(what);
    }
    return has != no;
  });
}
