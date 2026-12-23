/// Meeting a wild animal, and earning its trust.
library;

import 'dart:async';

import 'package:the_long_way/world/befriend.dart';
import 'package:the_long_way/world/content.dart';
import 'package:the_long_way/world/state.dart';
import 'package:web/web.dart';

import 'art.dart';
import 'battle_screen.dart';
import 'dom.dart';
import 'scene.dart';
import 'sound.dart';

/// Returns true if the animal became a friend.
Future<bool> meetAnimal(
  WorldContent content,
  GameState state,
  CreatureDef creature,
  String backdrop,
) {
  final done = Completer<bool>();
  final meeting = Befriending(creature);
  final canvas = el('canvas', 'scene-canvas') as HTMLCanvasElement;
  final scene = Scene(canvas, backdrop, const [], [
    state.look,
    ...state.party.skip(1),
  ], wild: creature.id);
  final panel = el('section', 'panel')..setAttribute('aria-live', 'polite');
  final status = el('div', 'status');
  final root = el('main', 'battle meet', [
    canvas,
    el('div', 'deck', [panel, status]),
  ]);

  void showStatus() {
    status.textContent = '';
    add(status, [
      el('p', 'name', creature.name),
      el('p', 'label', 'Trust'),
      bar('trust-bar', meeting.trust, Befriending.enough),
      el('p', 'label', 'Wary'),
      el('div', 'wary', [
        for (var i = 0; i < Befriending.patience; i++)
          el('i', i < meeting.wary ? 'on' : ''),
      ]),
    ]);
  }

  late void Function(String note) ask;

  Future<void> answer(Approach approach, {String? food}) async {
    if (food != null) state.change(food, -1);
    final was = meeting.trust;
    final right = meeting.answer(approach, food: food);
    scene.near = meeting.trust / Befriending.enough;
    if (right || meeting.trust > was) {
      scene.wildActor.glow = .6;
      sound.play(Sfx.right);
    } else {
      scene.wildActor.hurt = .6;
      sound.play(Sfx.wrong);
    }
    showStatus();
    final note = right
        ? food == creature.likes
              ? 'It loves that!'
              : 'It comes a little nearer.'
        : meeting.trust > was
        ? 'It was not sure of you, but it could not resist the food.'
        : 'That was too much. It backs away.';
    if (!meeting.over) return ask(note);
    panel.textContent = '';
    add(panel, el('p', 'watching', note));
    await Future<void>.delayed(const Duration(milliseconds: 900));
    if (meeting.won) {
      state.befriend(creature.id);
      sound.play(Sfx.win);
      panel.textContent = '';
      root.classList.add('won');
      add(panel, [
        el('div', 'prompt', [
          el('p', 'scripture', creature.words),
          el('p', 'ref', '${creature.ref}, KJV'),
        ]),
        el('p', 'who', [
          el('b', '', '${creature.name} trusts you'),
          el(
            'span',
            '',
            state.friend == creature.id
                ? 'It walks with you now. In battle: '
                      '${BattleScreen.helpText(creature.helper(0))}.'
                : 'Choose who walks with you from the menu, under Animals.',
          ),
        ]),
        button('primary', 'Walk on', () => done.complete(true)),
      ]);
    } else {
      scene.wildActor.leaving = true;
      sound.play(Sfx.flee);
      panel.textContent = '';
      add(panel, [
        el('p', 'watching', 'It turns and is gone. There will be another day.'),
        button('primary', 'Walk on', () => done.complete(false)),
      ]);
    }
  }

  void offer() {
    final foods = [
      for (final i in content.items.values)
        if (i.kind == ItemKind.food && state.count(i.id) > 0) i,
    ];
    if (foods.isEmpty) {
      answer(Approach.food);
      return;
    }
    panel.textContent = '';
    add(panel, [
      el('p', 'who', [
        button('back', 'Back', () => ask(''))..setAttribute('data-back', ''),
        el('span', '', 'What will you hold out?'),
      ]),
      el('div', 'verses', [
        for (final f in foods)
          button('verse item-row food', [
              picture(itemIcon(f.id), 'icon'),
              el('span', 'first', '${f.name} x${state.count(f.id)}'),
              el('span', 'meta', f.hint),
            ], () => answer(Approach.food, food: f.id))
            ..setAttribute('data-pick', ''),
      ]),
    ]);
  }

  ask = (note) {
    panel.textContent = '';
    root.setAttribute('data-mood', meeting.mood.name);
    final hungry = content.items.values.any(
      (i) => i.kind == ItemKind.food && state.count(i.id) > 0,
    );
    add(panel, [
      el('p', 'who', [
        if (note.isNotEmpty) el('b', '', note),
        el('span', '', meeting.mood.sign),
        button('back leave', 'Leave it', () => done.complete(false))
          ..setAttribute('data-back', ''),
      ]),
      el('div', 'actions', [
        for (final a in Approach.values)
          button('action approach', [
              el(
                'b',
                '',
                a == Approach.food && !hungry ? 'Hold out your hand' : a.label,
              ),
            ], () => a == Approach.food ? offer() : answer(a))
            ..setAttribute('data-pick', '')
            ..setAttribute('data-suits', a.suits.name),
      ]),
    ]);
  };

  show(root);
  animate(canvas, (dt) => scene.draw(dt, still: calm));
  showStatus();
  ask(
    creature.shy >= .9
        ? 'You hardly dare to breathe. An ${creature.name.toLowerCase()}!'
        : 'A ${creature.name.toLowerCase()}!',
  );
  return done.future;
}
