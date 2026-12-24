import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:test/test.dart';
import 'package:the_long_way/battle/content.dart';
import 'package:the_long_way/world/content.dart';
import 'package:the_long_way/world/befriend.dart';
import 'package:the_long_way/world/guide.dart';
import 'package:the_long_way/world/shop.dart';
import 'package:the_long_way/world/state.dart';
import 'package:the_long_way/world/story.dart';
import 'package:the_long_way/world/walkthrough.dart';
import 'package:the_long_way/world/world.dart';

Map<String, dynamic> read(String path) =>
    jsonDecode(File(path).readAsStringSync());

final content = WorldContent.fromJson(read('assets/content/world.json'));
final battles = GameContent.fromJson(read('assets/content/battle.json'));

/// Every step in every script, however deeply nested.
Iterable<Object> allSteps() sync* {
  Iterable<Object> walk(Iterable<Object> steps) sync* {
    for (final s in steps) {
      yield s;
      if (s is Map) {
        for (final k in ['do', 'else']) {
          yield* walk(List<Object>.from(s[k] ?? const []));
        }
        for (final o in s['options'] ?? const []) {
          yield* walk(List<Object>.from(o['do'] ?? const []));
        }
      }
    }
  }

  for (final m in content.maps.values) {
    yield* walk([for (final v in m.onEnter) ...v.steps]);
    yield* walk(m.pursuer?.caught ?? const []);
    for (final e in m.entities) {
      yield* walk([for (final v in e.script) ...v.steps]);
    }
  }
}

void main() {
  test('Scripture lines match the King James text word for word', () {
    final kjv = Map<String, String>.from(read('test/kjv.json'));
    String plain(String s) => s.toLowerCase();
    var checked = 0;
    void check(String ref, String words) {
      expect(kjv, contains(ref));
      expect(plain(kjv[ref]!), contains(plain(words)), reason: ref);
      checked++;
    }

    for (final s in allSteps().whereType<String>()) {
      if (!s.startsWith('@')) continue;
      final [ref, _, words] = s.substring(1).split('|');
      check(ref, words);
    }
    for (final v in battles.verses.values) {
      check(v.ref, v.text);
    }
    for (final c in content.creatures.values) {
      check(c.ref, c.words);
    }
    expect(checked, greaterThan(35));
  });

  test('Moses speaks only Scripture', () {
    for (final s in allSteps().whereType<String>()) {
      expect(s, isNot(startsWith('Moses:')));
    }
  });

  test('Elim has twelve wells and seventy palms', () {
    final all = content.maps['elim']!.rows.join();
    expect('S'.allMatches(all), hasLength(12));
    expect('P'.allMatches(all), hasLength(70));
  });

  test('maps are rectangular and every reference exists', () {
    const known = '.,"=~zRWwDPAo^Tur:b_ithjfSs%vednl ';
    for (final m in content.maps.values) {
      final markers = {for (final e in m.entities) e.at};
      for (final r in m.rows) {
        expect(r.length, m.width, reason: m.id);
        for (final c in r.split('')) {
          expect(
            known.contains(c) ||
                markers.contains(c) ||
                m.changing.containsKey(c),
            isTrue,
            reason: '${m.id}: "$c"',
          );
        }
      }
      for (final e in m.entities) {
        expect(m.find(e.at), isNotEmpty, reason: '${m.id} ${e.at}');
        if (e.battle != null) expect(battles.encounters, contains(e.battle));
      }
    }
    for (final s in allSteps().whereType<String>()) {
      if (!s.startsWith('!')) continue;
      final [name, ...args] = s.substring(1).split(' ');
      switch (name) {
        case 'warp':
          expect(content.maps[args[0]]!.find(args[1]), isNotEmpty, reason: s);
        case 'learn':
          expect(battles.verses, contains(args[0]));
        case 'join':
          expect(battles.members, contains(args[0]));
        case 'shop':
          expect(content.shops, contains(args[0]));
        case 'meet':
          expect(content.creatures, contains(args[0]));
        case 'move' || 'emote' || 'face':
          break; // Played, with walls checked, in the walkthrough below.
        case 'battle':
          expect(battles.encounters, contains(args[0]));
        case 'give' || 'take':
          expect(content.items.keys.followedBy(['cups']), contains(args[0]));
      }
    }
  });

  test('a player who only follows the goal pointer reaches the end', () {
    final state = GameState();
    final world = World(content, state, random: Random(5));
    var ended = false;

    void play(Meeting? meeting) {
      if (meeting == null) return;
      final run = ScriptRun(world, meeting);
      for (var beat = run.next(); beat != null; beat = run.next()) {
        if (beat case Ask(:final options)) {
          final i = options.indexWhere(walkthroughAnswers.contains);
          run.choose(i < 0 ? 0 : i);
        }
        if (beat is Ending) ended = true;
      }
    }

    play((steps: ['!warp home s'], entity: null));
    for (var visits = 0; !ended; visits++) {
      final where = 'on ${state.map}, goal: ${world.goal}';
      expect(visits, lessThan(320), reason: where);
      final to = guide(world);
      expect(to, isNotNull, reason: where);
      final map = state.map;
      for (var steps = 0; steps < 300; steps++) {
        final way = route(world, to!.$1, to.$2);
        expect(way, isNotNull, reason: '$where, no way to $to');
        if (way!.isEmpty) break;
        if (!world.step(way.first)) {
          play(world.interact());
          break;
        }
        play(world.arrive());
        if (ended || state.map != map || guide(world) != to) break;
      }
    }
    expect(state.flags, contains('covenant'));
  });

  test('the whole chapter can be finished, and every fight is winnable', () {
    final state = GameState();
    final world = World(content, state, random: Random(3));
    final fights = <String>[];
    final shops = <String>{};
    var ended = false;
    var lines = 0;

    void play(Meeting? meeting) {
      if (meeting == null) return;
      final run = ScriptRun(world, meeting);
      for (var beat = run.next(); beat != null; beat = run.next()) {
        switch (beat) {
          case Line() || Card() || Learned() || Joined():
            lines++;
          case Ask(:final options):
            final i = options.indexWhere(walkthroughAnswers.contains);
            run.choose(i < 0 ? options.length - 1 : i);
          case Fight(:final encounter):
            fights.add(encounter);
            final virtues = {
              for (final v in state.progress.recalls.keys)
                battles.verses[v]!.virtue,
            };
            for (final t in battles.encounters[encounter]!.trials) {
              for (final p in battles.trials[t]!.phases) {
                expect(virtues, contains(p.weak), reason: encounter);
              }
            }
          case Walk(:final who, :final path):
            var (x, y) = who == null ? (state.x, state.y) : (who.x, who.y);
            for (final d in path.reversed) {
              expect(
                World.solidTiles.contains(world.tile(x, y)),
                isFalse,
                reason: '${who?.def.name} walks into a wall on ${state.map}',
              );
              x -= d.dx;
              y -= d.dy;
            }
          case Trade(:final shop):
            final figs = content.items['figcake']!;
            if (whyNot(state, figs) == null) buy(state, figs);
            shops.add(shop);
          case Encountered(:final creature):
            state.befriend(creature);
          case Travel() || Emote() || Pause() || Gaze() || Effect():
            break;
          case Ending():
            ended = true;
        }
      }
    }

    play((steps: ['!warp home s'], entity: null));
    for (final stop in walkthrough) {
      final [map, marker, ...rest] = stop.split(' ');
      expect(state.map, map, reason: 'heading for $stop. Goal: ${world.goal}');
      final nth = rest.isEmpty ? 0 : int.parse(rest.first);
      for (var guard = 0; ; guard++) {
        expect(guard, lessThan(300), reason: stop);
        final dir = wayTo(world, marker, nth);
        if (dir == null) {
          play(world.interact());
          break;
        }
        final before = world.map.id;
        if (world.step(dir)) {
          final met = world.arrive();
          play(met);
          if (met?.entity?.def.at == marker || world.map.id != before) break;
        }
        play(world.tick(0.2));
      }
      expect(world.goal, isNotEmpty);
      // Saving anywhere must bring back the same place.
      final again = GameState.fromJson(jsonDecode(jsonEncode(state.toJson())));
      expect(World(content, again).goal, world.goal);
    }
    expect(ended, isTrue);
    expect(shops, content.shops.keys.toSet());
    expect(state.count('stone'), 5);
    expect(state.flags, containsAll(['promise_whole', 'holy']));
    expect(state.flock, contains('dove'));
    expect({
      for (final m in content.maps.keys) 'seen:$m',
    }, everyElement(isIn(state.flags)));
    expect(state.party, ['you', 'caleb', 'miriam']);
    expect(
      fights,
      containsAllInOrder([
        'bricks', 'midnight', 'sea', 'marah', 'longing', 'sin_hunger', //
        'sin_hoard', 'massah', 'amalek', 'hiding',
      ]),
    );
    printOnFailure('$lines lines, fights: $fights');
  });

  test('all verses and enough beads can be found', () {
    final learned = {
      for (final s in allSteps().whereType<String>())
        if (s.startsWith('!learn ')) s.split(' ')[1],
    };
    expect(learned, battles.verses.keys.toSet());
    final beads = content.maps.values.expand((m) => m.find(r'$')).length;
    expect(beads, greaterThanOrEqualTo(10));
  });

  test(
    'every animal can be met, its food bought, and it can be befriended',
    () {
      final met = {
        for (final m in content.maps.values)
          for (final (id, _) in m.wild) id,
      };
      expect(met, content.creatures.keys.toSet());
      for (final m in content.maps.values.where((m) => m.wild.isNotEmpty)) {
        expect(m.rows.join(), contains('v'), reason: '${m.id} has no thicket');
      }
      final sold = content.shops.values.expand((s) => s.goods).toSet();
      int wins(CreatureDef c, bool Function(Random) careful) {
        var won = 0;
        for (var i = 0; i < 300; i++) {
          final r = Random(i);
          final b = Befriending(c, random: r);
          while (!b.over) {
            final a = careful(r)
                ? Approach.values.firstWhere((a) => a.suits == b.mood)
                : Approach.values[r.nextInt(4)];
            b.answer(a);
          }
          if (b.won) won++;
        }
        return won;
      }

      for (final c in content.creatures.values) {
        expect(sold, contains(c.likes));
        expect(wins(c, (_) => true), 300, reason: c.id);
        expect(wins(c, (_) => false), lessThan(120), reason: c.id);
      }
    },
  );

  test('shops take beads, and gear is worn at once', () {
    final state = GameState()..change(money, 20);
    final staff = content.items['staff']!, figs = content.items['figcake']!;
    buy(state, staff);
    expect(state.count(money), 0);
    expect(state.force, closeTo(1.1, .001));
    expect(whyNot(state, staff), isNotNull);
    expect(whyNot(state, figs), 'Not enough beads');
    state.change('figcake', 1);
    sell(state, figs);
    expect(state.count(money), 1);
    expect(canSell(state, content.items['stone']!), isFalse);
  });

  test('a save from the first version still opens', () {
    final old = GameState().toJson()
      ..removeWhere(
        (k, _) => {'flock', 'friend', 'name', 'look', 'force'}.contains(k),
      )
      ..['map'] = 'goshen'
      ..['x'] = 0
      ..['y'] = 0;
    final state = GameState.fromJson(jsonDecode(jsonEncode(old)));
    final world = World(content, state);
    expect(world.blocked(state.x, state.y), isFalse);
  });
}
