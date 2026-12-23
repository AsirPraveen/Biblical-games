/// Turn-based battle rules. No UI and no clock, so it can be tested,
/// simulated, and reused unchanged in the full game.
library;

import 'dart:math';

import 'content.dart';
import 'recall.dart';

class Member {
  Member(this.def, {int heartBonus = 0})
    : maxHeart = def.heart + heartBonus,
      heart = def.heart + heartBonus;
  final MemberDef def;
  final int maxHeart;
  int heart;
  bool acted = false;

  /// The next verse this member speaks has half its force.
  bool shaken = false;
  bool get weary => heart <= 0;
}

class Intent {
  Intent(this.move, this.target, this.amount);
  final TrialMove move;

  /// Party index, or null when the move does not single anyone out.
  int? target;
  final int amount;
}

class Trial {
  Trial(this.def, this._step, {double scale = 1})
    : maxGrip = (def.grip * scale).round(),
      grip = (def.grip * scale).round();
  final TrialDef def;
  final int maxGrip;
  int grip;
  int anger = 0;
  int _step;
  late Intent intent;
  bool get fled => grip <= 0;

  int get phaseIndex {
    final share = grip / maxGrip;
    final i = def.phases.indexWhere((p) => share > p.above);
    return i < 0 ? def.phases.length - 1 : i;
  }

  Phase get phase => def.phases[phaseIndex];
}

enum EventType {
  verse,
  phase,
  fled,
  pray,
  guard,
  rally,
  song,
  helper,
  item,
  strike,
  drain,
  shaken,
  weary,
  round,
  victory,
  defeat,
}

/// One visible thing that happened, in order, for the UI to play back.
class BattleEvent {
  const BattleEvent(
    this.type, {
    this.member,
    this.trial,
    this.amount = 0,
    this.recalled = false,
    this.effect = 1,
    this.move,
    this.masteryUp,
  });
  final EventType type;
  final int? member, trial;
  final int amount;
  final bool recalled;

  /// Type match-up: 2 strong, 1 even, 0.5 resisted.
  final double effect;
  final TrialMove? move;
  final Mastery? masteryUp;
}

class Battle {
  Battle({
    required this.content,
    required this.encounter,
    required List<String> partyIds,
    required this.progress,
    int heartBonus = 0,
    this.spiritBonus = 0,
    this.force = 1,
    this.helper,
    Random? random,
  }) : random = random ?? Random(),
       party = [
         for (final id in partyIds)
           Member(content.members[id]!, heartBonus: heartBonus),
       ],
       spirit = startSpirit + spiritBonus,
       trials = [
         for (final (i, id) in encounter.trials.indexed)
           Trial(content.trials[id]!, i, scale: encounter.grip),
       ] {
    _planIntents();
  }

  static const baseSpirit = 12, startSpirit = 8, spiritPerRound = 1;
  static const prayerSpirit = 4, prayerHeart = 4, songHeart = 10;
  static const strong = 2.0, weak = 0.5;
  static const recalledForce = 1.5, missedForce = 0.75;
  static const rallyForce = 1.4, shakenForce = 0.5;

  final GameContent content;
  final Encounter encounter;
  final int spiritBonus;

  /// Multiplies every verse, from gear.
  final double force;
  final Helper? helper;
  final Progress progress;
  final Random random;
  final List<Member> party;
  final List<Trial> trials;

  int round = 1;
  int spirit;
  bool guarding = false;
  int _rallyUntil = 0;
  final Map<String, int> _spokenIn = {};

  int get maxSpirit => baseSpirit + spiritBonus;
  bool get rallied => round <= _rallyUntil;
  bool get won => trials.every((t) => t.fled);
  bool get lost => party.every((m) => m.weary);
  bool get over => won || lost;

  Iterable<int> get ready sync* {
    for (final (i, m) in party.indexed) {
      if (!m.acted && !m.weary) yield i;
    }
  }

  /// A spoken verse rests through the following round.
  bool isResting(String verseId) {
    final spoken = _spokenIn[verseId];
    return spoken != null && round - spoken < 2;
  }

  bool canSpeak(String verseId) =>
      progress.recalls.containsKey(verseId) &&
      !isResting(verseId) &&
      content.verses[verseId]!.cost <= spirit;

  bool canUseSkill(int member) => party[member].def.skill.cost <= spirit;

  double effectOn(int trial, Virtue virtue) {
    final phase = trials[trial].phase;
    if (phase.weak == virtue) return strong;
    if (phase.resist == virtue) return weak;
    return 1;
  }

  List<BattleEvent> speak(
    int member,
    String verseId,
    int target, {
    required bool recalled,
  }) {
    _check(member);
    if (!canSpeak(verseId)) throw StateError('$verseId cannot be spoken');
    if (trials[target].fled) throw StateError('That Trial has fled');
    final who = party[member];
    final verse = content.verses[verseId]!;
    final trial = trials[target];
    final before = progress.mastery(verseId);
    final effect = effectOn(target, verse.virtue);

    spirit -= verse.cost;
    _spokenIn[verseId] = round;
    var force = verse.power * effect * before.multiplier;
    force *= recalled ? recalledForce : missedForce;
    if (rallied) force *= rallyForce;
    force *= this.force;
    if (who.shaken) force *= shakenForce;
    who.shaken = false;
    final amount = max(1, force.round());

    Mastery? up;
    if (recalled) {
      progress.recalls[verseId] = progress.recalls[verseId]! + 1;
      final after = progress.mastery(verseId);
      if (after != before) up = after;
    }

    final phase = trial.phaseIndex;
    trial.grip = max(0, trial.grip - amount);
    return _finish(member, [
      BattleEvent(
        EventType.verse,
        member: member,
        trial: target,
        amount: amount,
        recalled: recalled,
        effect: effect,
        masteryUp: up,
      ),
      if (trial.fled)
        BattleEvent(EventType.fled, trial: target)
      else if (trial.phaseIndex != phase)
        BattleEvent(EventType.phase, trial: target),
    ]);
  }

  static const helperRest = 3;
  int _helperReady = 1;
  int? _lastActed;

  /// Rounds until the animal can help again. 0 means now.
  int get helperWait => max(0, _helperReady - round);

  bool get canCallHelper =>
      helper != null &&
      helperWait == 0 &&
      (helper!.kind != HelpKind.again || _lastActed != null);

  /// The animal helps without using up anybody's turn.
  List<BattleEvent> callHelper(int target) {
    if (over || !canCallHelper) throw StateError('No help just now');
    final help = helper!;
    _helperReady = round + helperRest;
    final events = <BattleEvent>[
      BattleEvent(
        EventType.helper,
        trial: help.kind == HelpKind.grip ? target : null,
        amount: help.amount,
      ),
    ];
    switch (help.kind) {
      case HelpKind.grip:
        final trial = trials[target];
        final phase = trial.phaseIndex;
        trial.grip = max(0, trial.grip - help.amount);
        if (trial.fled) {
          events.add(BattleEvent(EventType.fled, trial: target));
        } else if (trial.phaseIndex != phase) {
          events.add(BattleEvent(EventType.phase, trial: target));
        }
        if (won) events.add(const BattleEvent(EventType.victory));
      case HelpKind.heal:
        _restore(help.amount);
      case HelpKind.spirit:
        spirit = min(maxSpirit, spirit + help.amount);
      case HelpKind.ward:
        guarding = true;
        _restore(help.amount);
      case HelpKind.again:
        party[_lastActed!].acted = false;
        _restore(help.amount);
      case HelpKind.calm:
        _restore(help.amount);
        for (final m in party) {
          m.shaken = false;
        }
    }
    return events;
  }

  void _restore(int heart) {
    for (final m in party) {
      if (!m.weary) m.heart = min(m.maxHeart, m.heart + heart);
    }
  }

  /// Something from the bag. It takes [member]'s turn.
  List<BattleEvent> useRemedy(int member, Remedy remedy) {
    _check(member);
    final who = party[member];
    if (remedy.everyone) {
      _restore(remedy.heart);
    } else {
      who.heart = min(who.maxHeart, who.heart + remedy.heart);
    }
    spirit = min(maxSpirit, spirit + remedy.spirit);
    if (remedy.calm) {
      for (final m in party) {
        m.shaken = false;
      }
    }
    return _finish(member, [
      BattleEvent(
        EventType.item,
        member: member,
        amount: max(remedy.heart, remedy.spirit),
      ),
    ]);
  }

  List<BattleEvent> pray(int member) {
    _check(member);
    final who = party[member];
    spirit = min(maxSpirit, spirit + prayerSpirit);
    who
      ..shaken = false
      ..heart = min(who.maxHeart, who.heart + prayerHeart);
    return _finish(member, [
      BattleEvent(EventType.pray, member: member, amount: prayerSpirit),
    ]);
  }

  List<BattleEvent> useSkill(int member) {
    _check(member);
    if (!canUseSkill(member)) throw StateError('Not enough Spirit');
    final skill = party[member].def.skill;
    spirit -= skill.cost;
    switch (skill.kind) {
      case SkillKind.guard:
        guarding = true;
        return _finish(member, [BattleEvent(EventType.guard, member: member)]);
      case SkillKind.rally:
        _rallyUntil = round + 1;
        for (final m in party) {
          m.shaken = false;
        }
        return _finish(member, [BattleEvent(EventType.rally, member: member)]);
      case SkillKind.song:
        for (final m in party) {
          // Someone lifted from weariness joins in again next round.
          if (m.weary) m.acted = true;
          m.heart = min(m.maxHeart, max(0, m.heart) + songHeart);
        }
        return _finish(member, [
          BattleEvent(EventType.song, member: member, amount: songHeart),
        ]);
    }
  }

  void _check(int member) {
    if (over) throw StateError('The battle is over');
    final m = party[member];
    if (m.acted || m.weary) throw StateError('${m.def.name} cannot act now');
  }

  List<BattleEvent> _finish(int member, List<BattleEvent> events) {
    party[member].acted = true;
    _lastActed = member;
    if (won) return events..add(const BattleEvent(EventType.victory));
    if (ready.isEmpty) _trialsAct(events);
    return events;
  }

  void _trialsAct(List<BattleEvent> events) {
    for (final (i, trial) in trials.indexed) {
      if (trial.fled) continue;
      final move = trial.intent.move;
      switch (move.kind) {
        case MoveKind.strike:
          _hurt(events, i, _aim(trial.intent), trial.intent);
        case MoveKind.shake:
          final target = _aim(trial.intent);
          _hurt(events, i, target, trial.intent);
          final m = party[target];
          if (!m.weary && !m.def.steadfast) {
            m.shaken = true;
            events.add(BattleEvent(EventType.shaken, trial: i, member: target));
          }
        case MoveKind.all:
          for (final (t, m) in party.indexed) {
            if (!m.weary) _hurt(events, i, t, trial.intent);
          }
        case MoveKind.drain:
          final lost = min(spirit, trial.intent.amount);
          spirit -= lost;
          events.add(
            BattleEvent(EventType.drain, trial: i, amount: lost, move: move),
          );
      }
      trial
        ..anger += trial.def.growth
        .._step += 1;
      if (lost) {
        events.add(const BattleEvent(EventType.defeat));
        return;
      }
    }
    round++;
    _lastActed = null;
    guarding = false;
    spirit = min(maxSpirit, spirit + spiritPerRound);
    for (final m in party) {
      m.acted = false;
    }
    _planIntents();
    events.add(const BattleEvent(EventType.round));
  }

  void _hurt(List<BattleEvent> events, int trial, int target, Intent intent) {
    final m = party[target];
    final amount = guarding ? (intent.amount / 2).ceil() : intent.amount;
    m.heart = max(0, m.heart - amount);
    events.add(
      BattleEvent(
        EventType.strike,
        trial: trial,
        member: target,
        amount: amount,
        move: intent.move,
      ),
    );
    if (m.weary) {
      m.shaken = false;
      events.add(BattleEvent(EventType.weary, member: target));
    }
  }

  /// The planned target, or someone else if they are already weary.
  int _aim(Intent intent) {
    final planned = intent.target!;
    return party[planned].weary ? _anyone() : planned;
  }

  int _anyone() {
    final awake = [
      for (final (i, m) in party.indexed)
        if (!m.weary) i,
    ];
    return awake[random.nextInt(awake.length)];
  }

  void _planIntents() {
    for (final t in trials) {
      if (t.fled) continue;
      final move = t.def.pattern[t._step % t.def.pattern.length];
      final single =
          move.kind == MoveKind.strike || move.kind == MoveKind.shake;
      t.intent = Intent(
        move,
        single ? _anyone() : null,
        move.kind == MoveKind.drain
            ? move.amount
            : (move.amount * encounter.harm).round() + t.anger,
      );
    }
  }
}
