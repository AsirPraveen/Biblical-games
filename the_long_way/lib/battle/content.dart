/// Battle content, parsed from `assets/content/battle.json`.
library;

enum Virtue {
  trust('Trust'),
  thanks('Thanks'),
  contentment('Contentment'),
  hope('Hope');

  const Virtue(this.label);
  final String label;
}

class Blank {
  const Blank(this.word, this.decoys);
  final String word;
  final List<String> decoys;
}

class Verse {
  Verse.fromJson(Map<String, dynamic> j)
    : id = j['id'],
      ref = j['ref'],
      excerpt = j['excerpt'] ?? false,
      text = j['text'],
      virtue = Virtue.values.byName(j['virtue']),
      power = j['power'],
      cost = j['cost'],
      blanks = [
        for (final b in j['blanks'])
          Blank(b['word'], List<String>.from(b['decoys'])),
      ];

  final String id, ref, text;

  /// True when [text] is only part of the verse named by [ref].
  final bool excerpt;
  final Virtue virtue;
  final int power, cost;
  final List<Blank> blanks;
}

enum SkillKind { guard, rally, song }

class Skill {
  Skill.fromJson(Map<String, dynamic> j)
    : kind = SkillKind.values.byName(j['kind']),
      name = j['name'],
      cost = j['cost'],
      hint = j['hint'];
  final SkillKind kind;
  final String name, hint;
  final int cost;
}

class MemberDef {
  MemberDef.fromJson(Map<String, dynamic> j)
    : id = j['id'],
      name = j['name'],
      role = j['role'],
      heart = j['heart'],
      steadfast = j['steadfast'] ?? false,
      skill = Skill.fromJson(j['skill']);
  final String id, name, role;
  final int heart;

  /// Cannot be shaken.
  final bool steadfast;
  final Skill skill;
}

enum MoveKind { strike, all, drain, shake }

class TrialMove {
  TrialMove.fromJson(Map<String, dynamic> j)
    : name = j['name'],
      kind = MoveKind.values.byName(j['kind']),
      amount = j['amount'],
      heavy = j['heavy'] ?? false;
  final String name;
  final MoveKind kind;
  final int amount;
  final bool heavy;
}

class Phase {
  Phase.fromJson(Map<String, dynamic> j)
    : above = (j['above'] as num).toDouble(),
      weak = Virtue.values.byName(j['weak']),
      resist = Virtue.values.byName(j['resist']),
      mask = j['mask'],
      line = j['line'];

  /// The phase holds while the remaining share of grip is above this.
  final double above;
  final Virtue weak, resist;
  final String? mask, line;
}

class TrialDef {
  TrialDef.fromJson(Map<String, dynamic> j)
    : id = j['id'],
      name = j['name'],
      grip = j['grip'],
      growth = j['growth'] ?? 0,
      boss = j['boss'] ?? false,
      phases = [for (final p in j['phases']) Phase.fromJson(p)],
      pattern = [
        for (final m in j['pattern']) TrialMove.fromJson(j['moves'][m]),
      ];
  final String id, name;
  final int grip;

  /// Extra harm gained after each of its turns.
  final int growth;
  final bool boss;
  final List<Phase> phases;
  final List<TrialMove> pattern;
}

/// What something from the bag does in battle.
class Remedy {
  Remedy.fromJson(Map<String, dynamic> j)
    : heart = j['heart'] ?? 0,
      everyone = j['everyone'] ?? false,
      spirit = j['spirit'] ?? 0,
      calm = j['calm'] ?? false;
  final int heart, spirit;

  /// Shared by the whole party rather than eaten by one.
  final bool everyone, calm;
}

enum HelpKind {
  /// Loosens a Trial's grip.
  grip,
  heal,
  spirit,

  /// Halves harm this round.
  ward,

  /// Lets whoever acted last act again.
  again,

  /// Lifts shaking, and restores a little heart.
  calm,
}

/// An animal friend's help in battle.
class Helper {
  const Helper(this.name, this.kind, this.amount);
  final String name;
  final HelpKind kind;
  final int amount;
}

/// A battle the story can start: which Trials, and how hard.
class Encounter {
  Encounter.fromJson(Map<String, dynamic> j)
    : id = j['id'],
      scene = j['scene'],
      line = j['line'],
      beads = j['beads'] ?? 0,
      trials = List<String>.from(j['trials']),
      grip = (j['grip'] as num).toDouble(),
      harm = (j['harm'] as num).toDouble();
  final String id, scene;
  final String? line;
  final List<String> trials;

  /// Found afterwards.
  final int beads;

  /// Multipliers on the Trials' grip and on the harm they do.
  final double grip, harm;
}

class GameContent {
  GameContent.fromJson(Map<String, dynamic> j)
    : verses = {
        for (final v in j['verses']) v['id'] as String: Verse.fromJson(v),
      },
      members = {
        for (final m in j['members']) m['id'] as String: MemberDef.fromJson(m),
      },
      trials = {
        for (final t in j['trials']) t['id'] as String: TrialDef.fromJson(t),
      },
      encounters = {
        for (final e in j['encounters'])
          e['id'] as String: Encounter.fromJson(e),
      };
  final Map<String, Verse> verses;
  final Map<String, MemberDef> members;
  final Map<String, TrialDef> trials;
  final Map<String, Encounter> encounters;
}
