import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:test/test.dart';
import 'package:the_long_way/battle/battle.dart';
import 'package:the_long_way/battle/content.dart';
import 'package:the_long_way/battle/recall.dart';

final content = GameContent.fromJson(
  jsonDecode(File('assets/content/battle.json').readAsStringSync()),
);

Battle start(
  List<String> trials, {
  Progress? progress,
  List<String> party = const ['you', 'caleb', 'miriam'],
}) => Battle(
  content: content,
  encounter: Encounter.fromJson({
    'id': 'test', 'scene': 'sea', 'trials': trials, 'grip': 1, 'harm': 1, //
  }),
  partyIds: party,
  progress: progress ?? Progress(verses: content.verses.keys),
  random: Random(1),
);

void main() {
  group('content', () {
    test('every blank appears exactly once in its verse, with 3 decoys', () {
      for (final v in content.verses.values) {
        final words = v.text.split(RegExp(r'[^A-Za-z]+'));
        for (final b in v.blanks) {
          expect(
            words.where((w) => w == b.word),
            hasLength(1),
            reason: '${v.ref}: ${b.word}',
          );
          expect(b.decoys.toSet(), hasLength(3));
          expect(b.decoys, isNot(contains(b.word)));
        }
      }
    });
  });

  group('verses', () {
    test('match-up, recall and mastery change the force', () {
      int hit(String verse, {bool recalled = true, int recalls = 0}) {
        final b = start(['fear']);
        b.progress.recalls[verse] = recalls;
        return b.speak(0, verse, 0, recalled: recalled).first.amount;
      }

      expect(hit('ps56_3'), 21); // 7 x2 strong x1.5 recalled
      expect(hit('ps107_1'), 11); // 7 x1 x1.5
      expect(hit('ps23_1'), 5); // 7 x0.5 x1.5
      expect(hit('ps56_3', recalled: false), 11); // 7 x2 x0.75
      expect(hit('ps56_3', recalls: 5), 32); // hidden in heart x1.5
    });

    test('only a correct recall builds mastery', () {
      final b = start(['longing']);
      b.speak(0, 'ps56_3', 0, recalled: false);
      expect(b.progress.recalls['ps56_3'], 0);
      b.progress.recalls['ps23_1'] = 1;
      final e = b.speak(1, 'ps23_1', 0, recalled: true).first;
      expect(e.masteryUp, Mastery.learned);
    });

    test('a spoken verse rests through the next round', () {
      final b = start(['longing']);
      b.speak(0, 'ps56_3', 0, recalled: true);
      expect(b.canSpeak('ps56_3'), isFalse);
      b.pray(1);
      b.pray(2);
      expect(b.round, 2);
      expect(b.isResting('ps56_3'), isTrue);
      for (var i = 0; i < 3; i++) {
        b.pray(i);
      }
      expect(b.isResting('ps56_3'), isFalse);
    });
  });

  group('skills', () {
    test('Stand still halves harm for one round', () {
      final b = start(['fear']);
      final target = b.trials[0].intent.target!;
      b.useSkill(0);
      b.pray(1);
      b.pray(2);
      final m = b.party[target];
      expect(m.maxHeart - m.heart, 5); // Dread 9, halved, rounded up
      expect(b.guarding, isFalse);
    });

    test('the song lifts the weary, who act again next round', () {
      final b = start(['fear']);
      b.party[0].heart = 0;
      b.useSkill(2);
      expect(b.party[0].heart, Battle.songHeart);
      expect(b.ready, [1]);
    });

    test('Caleb cannot be shaken', () {
      final b = start(['fear']);
      for (var round = 0; round < 2; round++) {
        if (round == 1) b.trials[0].intent.target = 1;
        for (var i = 0; i < 3; i++) {
          b.pray(i);
        }
      }
      expect(b.party[1].shaken, isFalse);
    });
  });

  group('trials', () {
    test('a Trial flees at no grip and the battle is won', () {
      final b = start(['fear']);
      b.trials[0].grip = 1;
      final types = [
        for (final e in b.speak(0, 'ps56_3', 0, recalled: true)) e.type,
      ];
      expect(types, [EventType.verse, EventType.fled, EventType.victory]);
      expect(() => b.pray(1), throwsStateError);
    });

    test('Longing for Egypt changes its weakness as it weakens', () {
      final t = start(['longing']).trials[0];
      final seen = <Virtue>[];
      for (final share in [1.0, 0.5, 0.2]) {
        t.grip = (t.maxGrip * share).round();
        seen.add(t.phase.weak);
      }
      expect(seen, [Virtue.contentment, Virtue.trust, Virtue.hope]);
    });

    test('Grumbling grows louder each round', () {
      final b = start(['grumbling']);
      for (var i = 0; i < 9; i++) {
        b.pray(i % 3);
      }
      expect(b.trials[0].intent.amount, 4 + 3);
    });
  });

  group('prompt', () {
    test('answer is always offered and the blank rotates', () {
      final v = content.verses['ps107_1']!;
      final answers = <String>{};
      for (var r = 0; r < 4; r++) {
        final p = Prompt.build(v, r, Random(r));
        expect(p.options, contains(p.answer));
        expect(p.options, hasLength(r < Mastery.learnedAt ? 3 : 4));
        expect(p.words.where((w) => w.missing), hasLength(1));
        answers.add(p.answer);
      }
      expect(answers, hasLength(4));
    });

    test('hidden verses show only first letters', () {
      final p = Prompt.build(content.verses['ps23_1']!, 6, Random(1));
      final shown = [
        for (final w in p.words) w.missing ? '__${w.text}' : w.text,
      ];
      expect(shown.join(' '), 'T·· L··· i· m· s·······; I s···· n·· __.');
    });

    test('progress survives saving', () {
      final p = Progress(verses: ['ps23_1'])..recalls['ps23_1'] = 4;
      final back = Progress.fromJson(jsonDecode(jsonEncode(p.toJson())));
      expect(back.recalls, {'ps23_1': 4});
    });
  });

  group('help', () {
    Battle withHelper(HelpKind kind, int amount) => Battle(
      content: content,
      encounter: Encounter.fromJson({
        'id': 't', 'scene': 'sea', 'trials': ['fear'], 'grip': 1, 'harm': 1, //
      }),
      partyIds: const ['you', 'caleb'],
      progress: Progress(verses: content.verses.keys),
      helper: Helper('Test', kind, amount),
      random: Random(1),
    );

    test('an animal helps without using a turn, then rests', () {
      final b = withHelper(HelpKind.grip, 12);
      final grip = b.trials[0].grip;
      b.callHelper(0);
      expect(b.trials[0].grip, grip - 12);
      expect(b.ready, hasLength(2));
      expect(b.canCallHelper, isFalse);
      expect(b.helperWait, Battle.helperRest);
    });

    test('"again" needs somebody to have acted', () {
      final b = withHelper(HelpKind.again, 3);
      expect(b.canCallHelper, isFalse);
      b.pray(0);
      expect(b.ready, [1]);
      b.callHelper(0);
      expect(b.ready, [0, 1]);
    });

    test('an animal can win the battle', () {
      final b = withHelper(HelpKind.grip, 999);
      expect(b.callHelper(0).last.type, EventType.victory);
      expect(b.won, isTrue);
    });

    test('food restores heart, takes the turn, and never overfills', () {
      final b = withHelper(HelpKind.heal, 5);
      b.party[0].heart = 5;
      b.useRemedy(0, Remedy.fromJson({'heart': 16}));
      expect(b.party[0].heart, 21);
      expect(b.ready, [1]);
      b.useRemedy(1, Remedy.fromJson({'heart': 16}));
      expect(b.party[1].heart, lessThanOrEqualTo(b.party[1].maxHeart));
    });
  });
}
