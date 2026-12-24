/// The battle: a full-screen scene with the choices laid over its foreground.
library;

import 'dart:async';

import 'package:the_long_way/battle/battle.dart';
import 'package:the_long_way/battle/content.dart';
import 'package:the_long_way/battle/recall.dart';
import 'package:the_long_way/world/content.dart';
import 'package:the_long_way/world/state.dart';
import 'package:web/web.dart';

import 'art.dart';
import 'dom.dart';
import 'scene.dart';
import 'sound.dart';

class BattleScreen {
  BattleScreen(
    this.content,
    this.world,
    this.state,
    this.encounter, {
    required this.onEnd,
  }) : battle = Battle(
         content: content,
         encounter: encounter,
         partyIds: state.party,
         progress: state.progress,
         heartBonus: state.heartBonus,
         spiritBonus: state.spiritBonus,
         force: state.force,
         helper: state.friend == null
             ? null
             : world.creatures[state.friend]!.helper(
                 state.flock[state.friend]!,
               ),
       );

  final GameContent content;
  final WorldContent world;
  final GameState state;
  final Encounter encounter;
  final void Function(bool won) onEnd;
  final Battle battle;
  Progress get progress => state.progress;
  final canvas = el('canvas', 'scene-canvas') as HTMLCanvasElement;
  late final scene = Scene(canvas, encounter.scene, encounter.trials, [
    state.look,
    ...state.party.skip(1),
  ], helper: state.friend);
  final overlay = el('div', 'overlay');
  final spiritRow = el('div', 'spirit');
  final partyRow = el('div', 'party');
  final panel = el('section', 'panel')..setAttribute('aria-live', 'polite');
  String line = '';

  int active = 0, target = 0;
  bool busy = false;

  /// The colour of the verse being spoken.
  String light = '#ffd98a';

  void open() {
    sound.tune(
      encounter.trials.any((t) => content.trials[t]!.boss) ? 'boss' : 'battle',
    );
    show(
      el('main', 'battle', [
        canvas,
        overlay,
        el('div', 'deck', [
          panel,
          el('div', 'status', [partyRow, spiritRow]),
        ]),
        if (!calm) el('div', 'curtain'),
      ]),
    );
    // About 24 frames a second: suits pixel art and saves battery.
    animate(canvas, (dt) => scene.draw(dt, still: calm));
    line = encounter.line ?? 'What will you do?';
    _next();
  }

  /// Chooses who acts, or leaves the battle when it is over.
  void _next() {
    if (battle.over) return onEnd(battle.won);
    if (!battle.ready.contains(active)) active = battle.ready.first;
    if (battle.trials[target].fled) {
      target = battle.trials.indexWhere((t) => !t.fled);
    }
    busy = false;
    _status();
    _commands();
  }

  void _status() {
    scene
      ..active = busy ? null : active
      ..selected = target
      ..guard = battle.guarding
      ..rally = battle.rallied
      ..mask = battle.trials[0].phaseIndex;
    _trialLabels();
    partyRow.textContent = '';
    for (final (i, m) in battle.party.indexed) {
      scene.party[i].down = m.weary;
      final mood = m.weary
          ? 'Weary'
          : m.shaken
          ? 'Shaken'
          : m.acted
          ? 'Done'
          : '';
      final card = button(
        'member${i == active && !busy ? ' active' : ''}',
        [
          picture(portrait(i == 0 ? state.look : m.def.id), 'face'),
          el('span', 'name', m.def.name),
          el('span', 'state${m.shaken ? ' warn' : ''}', mood),
          bar('heart', m.heart, m.maxHeart),
          el('span', 'num', '${m.heart}/${m.maxHeart}'),
        ],
        () {
          active = i;
          _status();
          _commands();
        },
      );
      card.disabled = busy || m.acted || m.weary;
      partyRow.append(card);
    }
    spiritRow
      ..textContent = ''
      ..append(el('span', 'name', 'Spirit'));
    for (var i = 0; i < battle.maxSpirit; i++) {
      spiritRow.append(el('i', i < battle.spirit ? 'on' : ''));
    }
    spiritRow.append(el('span', 'num', '${battle.spirit}'));
  }

  void _trialLabels() {
    overlay.textContent = '';
    for (final (i, t) in battle.trials.indexed) {
      if (t.fled) continue;
      final move = t.intent.move;
      final aim = t.intent.target;
      final plan = switch (move.kind) {
        MoveKind.strike || MoveKind.shake =>
          '${move.name}: ${battle.party[aim!].def.name} ${t.intent.amount}'
              '${move.kind == MoveKind.shake ? ' + shaken' : ''}',
        MoveKind.all => '${move.name}: everyone ${t.intent.amount}',
        MoveKind.drain => '${move.name}: ${t.intent.amount} Spirit',
      };
      final label = button(
        'trial${i == target ? ' selected' : ''}',
        [
          el('span', 'name', t.def.name),
          if (t.phase.mask != null) el('span', 'mask', t.phase.mask!),
          bar('grip', t.grip, t.maxGrip),
          el('span', 'plan${move.heavy ? ' heavy' : ''}', plan),
        ],
        () {
          target = i;
          _status();
          _commands();
        },
      );
      label.disabled = busy;
      if (battle.trials.length > 1) {
        label.setAttribute('aria-pressed', '${i == target}');
      }
      label.style.left = battle.trials.length > 1 ? '${54 + i * 31}%' : '50%';
      overlay.append(label);
    }
  }

  /// What this person can do.
  void _commands() {
    final who = battle.party[active];
    final skill = who.def.skill;
    final help = battle.helper;
    final bag = _remedies();
    HTMLButtonElement command(
      String cls,
      Object title,
      String hint,
      void Function() go, {
      bool can = true,
    }) =>
        button('action $cls', [
            picture(sign(cls), 'sign'),
            el('b', '', title),
            el('small', '', hint),
          ], go)
          ..disabled = !can
          ..setAttribute('data-pick', '');
    panel.textContent = '';
    add(panel, [
      el('p', 'who', [el('b', '', who.def.name), el('span', '', line)]),
      el('div', 'actions', [
        command('speak', 'Speak a verse', 'Loosen its grip', _verses),
        command(
          'pray',
          'Pray',
          '+${Battle.prayerSpirit} Spirit, +${Battle.prayerHeart} heart',
          () => _play(battle.pray(active)),
        ),
        command(
          'skill',
          ['${skill.name} ', el('span', 'cost', '${skill.cost}')],
          skill.hint,
          () => _play(battle.useSkill(active)),
          can: battle.canUseSkill(active),
        ),
        command(
          'bag',
          'Bag',
          bag.isEmpty ? 'No food or water' : bag.map((i) => i.name).join(', '),
          _bag,
          can: bag.isNotEmpty,
        ),
        command(
          'friend',
          help == null ? 'No animal' : world.creatures[state.friend]!.name,
          help == null
              ? 'Befriend one in the thicket'
              : battle.helperWait > 0
              ? 'Resting for ${battle.helperWait} more'
              : helpText(help),
          () => _play(battle.callHelper(target)),
          can: battle.canCallHelper,
        ),
      ]),
    ]);
  }

  List<ItemDef> _remedies() => [
    for (final id in state.items.keys)
      if (world.items[id]?.remedy != null) world.items[id]!,
  ];

  void _bag() {
    panel.textContent = '';
    add(panel, [
      _heading('What will ${battle.party[active].def.name} take out?'),
      el('div', 'verses', [
        for (final item in _remedies())
          button(
            'verse item-row',
            [
              picture(itemIcon(item.id), 'icon'),
              el('span', 'first', '${item.name} x${state.count(item.id)}'),
              el('span', 'meta', item.hint),
            ],
            () {
              state.change(item.id, -1);
              _play(battle.useRemedy(active, item.remedy!));
            },
          )..setAttribute('data-pick', ''),
      ]),
    ]);
  }

  HTMLElement _heading(String text) => el('p', 'who', [
    button('back', 'Back', _commands)..setAttribute('data-back', ''),
    el('span', '', text),
  ]);

  void _verses() {
    // Most useful first, so the right verse is never below the fold.
    double worth(String id) => battle.isResting(id)
        ? 0
        : battle.effectOn(target, content.verses[id]!.virtue);
    final order = progress.recalls.keys.toList();
    final found = {for (final (i, id) in order.indexed) id: i};
    order.sort((a, b) {
      final byWorth = worth(b).compareTo(worth(a));
      return byWorth != 0 ? byWorth : found[a]! - found[b]!;
    });
    panel.textContent = '';
    final list = el('div', 'verses');
    for (final id in order) {
      final v = content.verses[id]!;
      final effect = battle.effectOn(target, v.virtue);
      final resting = battle.isResting(id);
      final b = button('verse', [
        el('span', 'first', v.text),
        el('span', 'meta', [
          virtueTag(v.virtue),
          if (resting)
            el('span', 'even', 'Resting')
          else if (effect > 1)
            el('span', 'strong', 'Strong')
          else if (effect < 1)
            el('span', 'weak', 'Weak'),
          el('span', 'ref', v.ref),
          pips(progress.mastery(id)),
          el('span', 'cost', '${v.cost}'),
        ]),
      ], () => _ask(v));
      b
        ..disabled = !battle.canSpeak(id)
        ..setAttribute('data-pick', '');
      list.append(b);
    }
    add(panel, [
      _heading('Which verse? You have ${battle.spirit} Spirit.'),
      list,
    ]);
  }

  void _ask(Verse verse) {
    sound.play(Sfx.open);
    final prompt = Prompt.build(
      verse,
      progress.recalls[verse.id]!,
      battle.random,
    );
    final gap = el('span', 'gap', ' ');
    final text = el('p', 'scripture');
    for (final w in prompt.words) {
      add(text, w.missing ? [gap, '${w.text} '] : '${w.text} ');
    }
    final options = el('div', 'options of-${prompt.options.length}');
    final note = el('p', 'result');
    var answered = false;
    late final HTMLButtonElement back;
    for (final o in prompt.options) {
      late final HTMLButtonElement b;
      b = button('option', o, () async {
        if (answered) return;
        answered = true;
        final right = o == prompt.answer;
        sound.play(right ? Sfx.right : Sfx.wrong);
        // Always leave the player looking at the whole, true verse.
        text.textContent = '';
        final at = verse.text.indexOf(RegExp('\\b${prompt.answer}\\b'));
        add(text, [
          verse.text.substring(0, at),
          el('span', 'gap filled', prompt.answer),
          verse.text.substring(at + prompt.answer.length),
        ]);
        b.classList.add(right ? 'right' : 'wrong');
        note.textContent = right
            ? 'Spoken from the heart'
            : 'The word is "${prompt.answer}"';
        back.disabled = true;
        await _wait(right ? 800 : 1900);
        light = virtueLight[verse.virtue]!;
        await _play(battle.speak(active, verse.id, target, recalled: right));
      });
      b.setAttribute('data-pick', '');
      options.append(b);
    }
    back = button('back', 'Another verse', _verses)
      ..setAttribute('data-back', '');
    panel.textContent = '';
    add(panel, [
      el('div', 'prompt', [
        text,
        el('p', 'ref', [
          verse.ref,
          virtueTag(verse.virtue),
          pips(progress.mastery(verse.id)),
        ]),
      ]),
      options,
      el('div', 'under', [back, note]),
    ]);
  }

  static Future<void> _wait(int ms) =>
      Future<void>.delayed(Duration(milliseconds: ms ~/ haste));

  /// Speeds battles up. Only the AUTO build changes it.
  static double haste = 1;

  void _float((double, double) at, String text, String cls) {
    final e = el('span', 'float $cls', text);
    e.style
      ..left = '${at.$1 * 100}%'
      ..top = '${at.$2 * 100}%';
    canvas.parentElement!.append(e);
    Timer(const Duration(milliseconds: 1100), () => e.remove());
  }

  Future<void> _play(List<BattleEvent> events) async {
    if (busy) return;
    busy = true;
    final said = el('p', 'watching', '');
    panel.textContent = '';
    add(panel, said);
    _status();
    for (final e in events) {
      final who = e.member == null ? null : battle.party[e.member!].def;
      final actor = e.member == null ? null : scene.party[e.member!];
      final trial = e.trial == null ? null : battle.trials[e.trial!].def;
      final shade = e.trial == null ? null : scene.trials[e.trial!];
      final (line, ms) = switch (e.type) {
        EventType.verse => (
          '${trial!.name} loosens its grip by ${e.amount}.'
              '${e.effect > 1
                  ? ' It cannot stand against this!'
                  : e.effect < 1
                  ? ' It hardly notices.'
                  : ''}'
              '${e.masteryUp == null ? '' : ' Verse level: ${e.masteryUp!.label}.'}',
          e.masteryUp == null ? 1100 : 1800,
        ),
        EventType.fled => ('${trial!.name} flees!', 1300),
        EventType.phase => (battle.trials[e.trial!].phase.line ?? '', 2800),
        EventType.pray => (
          '${who!.name} pray${_s(e.member!)}. Spirit returns.',
          900,
        ),
        EventType.guard => (
          '${who!.name} stand${_s(e.member!)} still. Everyone takes heart.',
          1000,
        ),
        EventType.rally => ('${who!.name} steadies the people.', 1000),
        EventType.song => ('${who!.name} leads the song. Hearts lift.', 1100),
        EventType.strike => ('${trial!.name}: ${e.move!.name}.', 650),
        EventType.drain => (
          '${trial!.name}: ${e.move!.name}. ${e.amount} Spirit lost.',
          1000,
        ),
        EventType.shaken => (
          '${who!.name} ${e.member == 0 ? 'are' : 'is'} shaken. The next verse is weaker.',
          1100,
        ),
        EventType.weary => ('${who!.name} grow${_s(e.member!)} weary.', 1000),
        EventType.helper => (
          '${world.creatures[state.friend]!.name}: ${battle.helper!.name}!',
          1100,
        ),
        EventType.item => (
          '${who!.name} open${_s(e.member!)} the bag. That is better.',
          900,
        ),
        EventType.round => (null, 0),
        EventType.victory || EventType.defeat => (null, 700),
      };
      if (line != null) said.textContent = line;
      switch (e.type) {
        case EventType.verse:
          actor!.lunge = 0.4;
          scene.speak(e.member!, e.trial!, light);
          await _wait((Scene.flight * 1000).round());
          shade!.hurt = e.effect > 1 ? 0.45 : 0.3;
          scene.burst(e.trial!, light, strong: e.effect > 1);
          if (e.effect > 1 && !calm) scene.shake();
          sound.play(e.effect > 1 ? Sfx.strong : Sfx.hit);
          _float(
            scene.trialHead(e.trial!),
            '${e.amount}',
            e.effect > 1 ? 'big' : '',
          );
        case EventType.fled:
          shade!.leaving = true;
          scene.dissolve(e.trial!);
          sound.play(Sfx.flee);
        case EventType.phase:
          scene.mask = battle.trials[e.trial!].phaseIndex;
          shade!.hurt = 0.4;
          if (!calm) scene.shake();
          sound.play(Sfx.heavy);
        case EventType.pray || EventType.guard || EventType.rally:
          actor!.glow = 0.9;
          scene.lift(e.member!, '#ffd98a');
          if (e.type == EventType.guard) scene.guard = true;
          sound.play(Sfx.pray);
        case EventType.helper:
          scene.helperActor
            ..lunge = .6
            ..glow = .8;
          sound.play(Sfx.call);
          if (e.trial case final t?) {
            await _wait(320);
            scene.trials[t].hurt = .3;
            scene.burst(t, '#ffd98a', strong: true);
            sound.play(Sfx.strong);
            _float(scene.trialHead(t), '${e.amount}', 'big');
          }
        case EventType.item:
          actor!.glow = .9;
          scene.lift(e.member!, '#9fce86');
          sound.play(Sfx.pray);
          _float(scene.partyHead(e.member!), '+${e.amount}', 'heal');
        case EventType.song:
          for (final (i, a) in scene.party.indexed) {
            a
              ..glow = 1
              ..down = false;
            scene.lift(i, '#9fce86');
            _float(scene.partyHead(i), '+${e.amount}', 'heal');
          }
          sound.play(Sfx.song);
        case EventType.strike:
          shade!.lunge = 0.4;
          scene.threaten(e.trial!, e.member!);
          await _wait((Scene.flight * 1000).round());
          actor!.hurt = 0.3;
          if (e.move!.heavy && !calm) scene.shake();
          sound.play(e.move!.heavy ? Sfx.heavy : Sfx.hurt);
          _float(scene.partyHead(e.member!), '${e.amount}', 'harm');
        case EventType.drain:
          shade!.lunge = 0.4;
          sound.play(Sfx.hurt);
        case EventType.weary:
          actor!.down = true;
        case EventType.victory:
          sound.play(Sfx.win);
        case EventType.shaken || EventType.round || EventType.defeat:
          break;
      }
      _status();
      await _wait(ms);
    }
    line = 'Round ${battle.round}. What will you do?';
    _next();
  }

  static String helpText(Helper h) => switch (h.kind) {
    HelpKind.grip => '${h.name}: loosens by ${h.amount}',
    HelpKind.heal => '${h.name}: everyone +${h.amount} heart',
    HelpKind.spirit => '${h.name}: +${h.amount} Spirit',
    HelpKind.ward => '${h.name}: half harm, +${h.amount} heart',
    HelpKind.again => '${h.name}: the last one acts again',
    HelpKind.calm => '${h.name}: calms all, +${h.amount} heart',
  };

  /// "You pray", but "Caleb prays".
  static String _s(int member) => member == 0 ? '' : 's';
}
