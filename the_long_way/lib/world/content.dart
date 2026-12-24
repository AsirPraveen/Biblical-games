/// Maps and story, parsed from `assets/content/world.json`.
library;

import '../battle/content.dart';

typedef Json = Map<String, dynamic>;

/// Something carried in the bag.
class ItemDef {
  ItemDef.fromJson(this.id, Json j)
    : name = j['name'],
      hint = j['hint'] ?? '',
      kind = ItemKind.values.byName(j['kind'] ?? 'key'),
      price = j['price'] ?? 0,
      remedy = j['remedy'] == null ? null : Remedy.fromJson(j['remedy']),
      heart = j['heart'] ?? 0,
      spirit = j['spirit'] ?? 0,
      force = (j['force'] ?? 1).toDouble();
  final String id, name, hint;
  final ItemKind kind;
  final int price;

  /// What it does in battle, if anything.
  final Remedy? remedy;

  /// For gear: what the party gains for good.
  final int heart, spirit;
  final double force;
}

enum ItemKind {
  /// Belongs to the story. Never sold.
  key('Kept things'),
  remedy('Food and water'),
  food('For animals'),
  gear('Worn');

  const ItemKind(this.label);
  final String label;
}

class ShopDef {
  ShopDef.fromJson(Json j)
    : name = j['name'],
      hello = j['hello'],
      goods = List<String>.from(j['goods']);
  final String name, hello;
  final List<String> goods;
}

/// A real animal of the Bible lands that can become a friend.
class CreatureDef {
  CreatureDef.fromJson(Json j)
    : id = j['id'],
      name = j['name'],
      home = j['home'],
      about = j['about'],
      ref = j['ref'],
      words = j['words'],
      likes = j['likes'],
      shy = (j['shy'] as num).toDouble(),
      helpName = j['help'][0],
      help = HelpKind.values.byName(j['help'][1]),
      base = j['help'][2],
      perBond = j['help'][3];
  final String id, name, home, about, ref, words, likes, helpName;

  /// 0 is bold, 1 is very shy.
  final double shy;
  final HelpKind help;
  final int base, perBond;

  /// Battles shared before each new bond level.
  static const bondAt = [0, 2, 5, 9];
  static int level(int shared) => bondAt.lastIndexWhere((n) => shared >= n) + 1;

  Helper helper(int shared) =>
      Helper(helpName, help, base + perBond * (level(shared) - 1));
}

/// Steps to run when all of [conditions] hold.
class Variant {
  Variant.fromJson(Json j)
    : conditions = List<String>.from(j['if'] ?? const []),
      steps = List<Object>.from(j['do'] ?? const []);
  final List<String> conditions;
  final List<Object> steps;
}

enum Kind {
  /// Stands in the way and can be spoken to or examined.
  npc,
  prop,

  /// Runs its script when stepped on.
  trigger,
  pickup,

  /// Roams, and starts a battle on contact.
  wisp,

  /// Only a named place to arrive at.
  spot,
}

class EntityDef {
  EntityDef.fromJson(Json j)
    : at = j['at'],
      kind = Kind.values.byName(j['kind']),
      look = j['look'],
      name = j['name'],
      under = j['under'],
      battle = j['battle'],
      wander = j['wander'] ?? false,
      returns = j['returns'] ?? false,
      conditions = List<String>.from(j['if'] ?? const []),
      script = [for (final v in j['script'] ?? const []) Variant.fromJson(v)];

  /// The character in the map rows that marks this entity's place.
  final String at;
  final Kind kind;
  final String? look, name, under, battle;

  /// Strolls about near its place.
  final bool wander;

  /// A wisp that comes back when the map is entered again.
  final bool returns;

  /// It exists only while these hold.
  final List<String> conditions;
  final List<Variant> script;

  bool get solid => kind == Kind.npc || kind == Kind.prop;
}

/// Something that sweeps across the map from the left behind the player.
class PursuerDef {
  PursuerDef.fromJson(Json j)
    : start = (j['start'] as num).toDouble(),
      speed = (j['speed'] as num).toDouble(),
      caught = List<Object>.from(j['caught']);
  final double start, speed;
  final List<Object> caught;
}

class MapDef {
  MapDef.fromJson(Json j)
    : id = j['id'],
      name = j['name'],
      music = j['music'],
      at = (j['at'][0], j['at'][1]),
      wild = [
        for (final w in j['wild'] ?? const []) (w[0] as String, w[1] as int),
      ],
      fill = j['fill'],
      rows = List<String>.from(j['rows']),
      light = [
        for (final l in j['light'])
          (List<String>.from(l['if'] ?? const []), l['is'] as String),
      ],
      changing = {
        for (final e in ((j['changing'] ?? const {}) as Map).entries)
          e.key as String: (
            e.value['flag'] as String,
            e.value['on'] as String,
            e.value['off'] as String,
          ),
      },
      entities = [for (final e in j['entities']) EntityDef.fromJson(e)],
      onEnter = [for (final v in j['onEnter'] ?? const []) Variant.fromJson(v)],
      pillar = j['pillar'] == null
          ? null
          : (j['pillar'][0] as int, j['pillar'][1] as int),
      pillarMoved = j['pillarMoved'] == null
          ? null
          : (
              j['pillarMoved'][0] as String,
              j['pillarMoved'][1] as int,
              j['pillarMoved'][2] as int,
            ),
      pursuer = j['pursuer'] == null ? null : PursuerDef.fromJson(j['pursuer']);

  final String id, name, music;

  /// Where it lies on the journey map, in hundredths.
  final (int, int) at;

  /// Animals that live in the brush here, and how common each is.
  final List<(String, int)> wild;

  /// Ground under anything that does not say otherwise.
  final String fill;
  final List<String> rows;

  /// First match wins: day, dusk, night, lamp, cave or inside.
  final List<(List<String>, String)> light;

  /// Tiles that look different once a flag is set: (flag, on, off).
  final Map<String, (String, String, String)> changing;
  final List<EntityDef> entities;
  final List<Variant> onEnter;
  final (int, int)? pillar;

  /// Where the pillar stands once a flag is set: (flag, x, y).
  final (String, int, int)? pillarMoved;
  final PursuerDef? pursuer;

  /// Under a roof or in a cave: nothing lies beyond the walls.
  bool get inside => fill == '_' || fill == 'd';

  int get height => rows.length;
  int get width => rows.first.length;

  /// Every place marked [marker].
  Iterable<(int, int)> find(String marker) sync* {
    for (final (y, row) in rows.indexed) {
      for (var x = 0; x < row.length; x++) {
        if (row[x] == marker) yield (x, y);
      }
    }
  }
}

class WorldContent {
  WorldContent.fromJson(Json j)
    : maps = {for (final m in j['maps']) m['id'] as String: MapDef.fromJson(m)},
      goals = [
        for (final g in j['goals'])
          (
            List<String>.from(g['if'] ?? const []),
            g['text'] as String,
            List<String>.from(g['to'] ?? const []),
          ),
      ],
      items = {
        for (final MapEntry(:key, :value) in (j['items'] as Json).entries)
          key: ItemDef.fromJson(key, value),
      },
      shops = {
        for (final MapEntry(:key, :value) in (j['shops'] as Json).entries)
          key: ShopDef.fromJson(value),
      },
      creatures = {
        for (final c in j['creatures'])
          c['id'] as String: CreatureDef.fromJson(c),
      },
      start = (j['start'][0], j['start'][1]);
  final Map<String, MapDef> maps;

  /// What to do next, and where: `map marker`, then any flags that place
  /// depends on. First match wins.
  final List<(List<String>, String, List<String>)> goals;

  final Map<String, ItemDef> items;
  final Map<String, ShopDef> shops;
  final Map<String, CreatureDef> creatures;
  final (String, String) start;
}
