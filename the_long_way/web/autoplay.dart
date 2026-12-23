/// Plays the walkthrough through the real screens. AUTO builds only.
library;

import 'dart:async';

import 'package:the_long_way/world/walkthrough.dart';
import 'package:web/web.dart';

import 'battle_screen.dart';
import 'world_screen.dart';

void autoplay(WorldScreen screen) {
  screen.haste = 5;
  BattleScreen.haste = 6;
  var at = 0;
  void report(String s) => document.body!.setAttribute('data-auto', s);
  screen.onMeeting = (met) {
    if (at >= walkthrough.length) return;
    final [map, marker, ...] = walkthrough[at].split(' ');
    // The script has not run yet, so this is still the map it started on.
    if (met.entity?.def.at == marker && screen.world.map.id == map) at++;
  };
  Timer.periodic(const Duration(milliseconds: 25), (timer) {
    if (document.body!.getAttribute('data-hold') == 'yes') {
      screen.held = null;
      return;
    }
    List<HTMLElement> all(String s) {
      final list = document.querySelectorAll(s);
      return [
        for (var i = 0; i < list.length; i++) list.item(i)! as HTMLElement,
      ];
    }

    try {
      final onMap = all('.world').isNotEmpty;
      report('$at ${at < walkthrough.length ? walkthrough[at] : 'finished'}');
      if (!onMap) return _otherScreens(all);
      if (all('.choice') case final choices when choices.isNotEmpty) {
        choices
            .firstWhere(
              (c) => walkthroughAnswers.contains(c.textContent),
              orElse: () => choices.last,
            )
            .click();
        return;
      }
      if (screen.busy) return screen.act();
      if (at >= walkthrough.length) {
        timer.cancel();
        return;
      }
      final [map, marker, ...rest] = walkthrough[at].split(' ');
      if (screen.world.map.id != map) return;
      final dir = wayTo(
        screen.world,
        marker,
        rest.isEmpty ? 0 : int.parse(rest.first),
      );
      screen.held = dir;
      if (dir == null && screen.world.facingEntity != null) screen.act();
    } catch (e) {
      report('FAILED at $at: $e');
      timer.cancel();
    }
  });
}

void _otherScreens(List<HTMLElement> Function(String) all) {
  final options = all('.option');
  if (options.isNotEmpty) {
    if (all('.result').first.textContent!.isNotEmpty) return;
    final right = _answers();
    options
        .firstWhere(
          (o) => right.contains(o.textContent),
          orElse: () => options.first,
        )
        .click();
    return;
  }
  final meeting = all('.meet');
  if (meeting.isNotEmpty) {
    if (all('.meet .primary') case [final done, ...]) return done.click();
    if (all('.food') case [final food, ...]) return food.click();
    final mood = meeting.first.getAttribute('data-mood');
    if (all('[data-suits="$mood"]') case [final a, ...]) a.click();
    return;
  }
  // One of everything on the first visit, then leave.
  if (all('.shop .primary') case [final leave, ...]) {
    if (all('.goods-row:not(:disabled)') case [
      final buy,
      ...,
    ] when !_bought.contains(all('.shop h2').first.textContent)) {
      _bought.add(all('.shop h2').first.textContent!);
      return buy.click();
    }
    return leave.click();
  }
  // Inside the list of verses.
  if (all('.verse .meta .cost').isNotEmpty) {
    final open = all('.verse:not(:disabled)');
    final strong = open.where((v) => v.querySelector('.strong') != null);
    _nothingStrong = strong.isEmpty;
    (strong.isEmpty ? all('[data-back]').first : strong.first).click();
    return;
  }
  final actions = all('.action');
  if (actions.isNotEmpty) {
    final who = all('.who b').first.textContent;
    bool can(String s) => all('.action$s:not(:disabled)').isNotEmpty;
    void tap(String s) => all('.action$s').first.click();
    final low = all(
      '.member .bar i',
    ).any((i) => double.parse(i.style.width.replaceAll('%', '')) < 45);
    final canSkill = can('.skill');
    final heavy = all('.plan.heavy').isNotEmpty;
    if (canSkill && (who == 'Miriam' && low || who == 'You' && heavy)) {
      tap('.skill');
    } else if (can('.friend')) {
      tap('.friend');
    } else if (low && can('.bag')) {
      tap('.bag');
    } else if (_nothingStrong) {
      _nothingStrong = false;
      tap('.pray');
    } else {
      tap('.speak');
    }
    return;
  }
  if (all('.item-row') case [final item, ...]) return item.click();
  final next = all('.page .primary');
  if (next.isNotEmpty) next.first.click();
}

bool _nothingStrong = false;
final _bought = <String>{};

/// Words that are the answer to the verse on screen.
Set<String> _answers() {
  final ref = document.querySelector('.prompt .ref')!.textContent!;
  return {
    for (final v in autoVerses)
      if (ref.startsWith(v.$1)) ...v.$2,
  };
}

/// Filled by main when AUTO is on: reference and its possible answers.
List<(String, List<String>)> autoVerses = [];
