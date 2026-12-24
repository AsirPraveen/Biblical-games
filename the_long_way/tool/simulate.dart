// Plays every battle many times with three kinds of player, to check balance.
// Run: dart run tool/simulate.dart [runs]
// ignore_for_file: avoid_print
import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:the_long_way/battle/battle.dart';
import 'package:the_long_way/battle/content.dart';
import 'package:the_long_way/battle/recall.dart';

/// Each fight with the party and the fewest verses a player can bring to it.
const _fights = [
  ('bricks', 1, 2),
  ('midnight', 2, 3),
  ('road_fear', 2, 4),
  ('road_hopeless', 2, 4),
  ('sea', 2, 5),
  ('shur_grumble', 3, 7),
  ('shur_crave', 3, 7),
  ('marah', 3, 8),
  ('longing', 3, 9),
  ('sin_hunger', 3, 9),
  ('sin_clutch', 3, 11),
  ('sin_hoard', 3, 11),
  ('massah', 3, 11),
  ('reph_doubt', 3, 11),
  ('reph_weary', 3, 12),
  ('amalek', 3, 14),
  ('hiding', 3, 18),
];
const _found = [
  'ps130_5', 'ps56_3', 'ps118_6', 'ps107_1', 'ex14_13', 'ex15_2', //
  'ps23_1', 'ps103_2', 'ex6_6', //
  'ps34_10', 'ex16_18', 'ec4_9', 'ps105_41', 'is40_31', 'ex19_4', //
  'ps46_2', 'ex20_2', 'ex20_20',
];

void main(List<String> args) {
  final runs = args.isEmpty ? 1000 : int.parse(args.first);
  final content = GameContent.fromJson(
    jsonDecode(File('assets/content/battle.json').readAsStringSync()),
  );
  print('${'win % (rounds)'.padRight(16)}knows   half right   careless');
  for (final (id, party, verses) in _fights) {
    final cells = <String>[];
    for (final (careful, recall) in [(true, .9), (true, .5), (false, .5)]) {
      final random = Random(7);
      var wins = 0, rounds = 0;
      for (var r = 0; r < runs; r++) {
        final progress = Progress(verses: _found.take(verses));
        // Verses met early have been practised by the time of later fights.
        for (final (i, v) in _found.take(verses).indexed) {
          progress.recalls[v] = ((verses - i - 1) * recall * .7).round();
        }
        final b = Battle(
          content: content,
          encounter: content.encounters[id]!,
          partyIds: ['you', 'caleb', 'miriam'].take(party).toList(),
          progress: progress,
          random: random,
        );
        while (!b.over && b.round < 60) {
          careful ? _careful(b, recall) : _careless(b, recall);
        }
        if (b.won) wins++;
        rounds += b.round;
      }
      cells.add(
        '${(100 * wins / runs).round()}% (${(rounds / runs).toStringAsFixed(1)})'
            .padRight(12),
      );
    }
    print('${id.padRight(16)}${cells.join()}');
  }
}

List<int> _standing(Battle b) => [
  for (final (i, t) in b.trials.indexed)
    if (!t.fled) i,
];

void _careless(Battle b, double recall) {
  final who = b.ready.first;
  final verses = [...b.progress.recalls.keys.where(b.canSpeak)];
  if (verses.isEmpty || b.random.nextInt(6) == 0) {
    b.pray(who);
    return;
  }
  final targets = _standing(b);
  b.speak(
    who,
    verses[b.random.nextInt(verses.length)],
    targets[b.random.nextInt(targets.length)],
    recalled: b.random.nextDouble() < recall,
  );
}

void _careful(Battle b, double recall) {
  final ready = b.ready.toList();
  final hurt = b.party.where((m) => m.heart < m.maxHeart * 0.45).length;
  if (ready.contains(2) && hurt >= 1 && b.canUseSkill(2)) {
    b.useSkill(2);
    return;
  }
  final heavy = b.trials.any((t) => !t.fled && t.intent.move.heavy);
  if (ready.contains(0) && heavy && !b.guarding && b.canUseSkill(0)) {
    b.useSkill(0);
    return;
  }
  final who = ready.first;
  final target = _standing(b).first;
  String? best;
  var bestForce = 0.0;
  for (final v in b.progress.recalls.keys.where(b.canSpeak)) {
    final verse = b.content.verses[v]!;
    final force = verse.power * b.effectOn(target, verse.virtue);
    if (force > bestForce) (best, bestForce) = (v, force);
  }
  if (best == null || (bestForce < 9 && b.spirit < 7)) {
    b.pray(who);
  } else {
    b.speak(who, best, target, recalled: b.random.nextDouble() < recall);
  }
}
