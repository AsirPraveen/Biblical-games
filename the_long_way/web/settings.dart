/// The player's choices, kept apart from the journey so that starting again
/// does not lose them.
library;

import 'dart:convert';

import 'package:web/web.dart';

import 'dom.dart';

const _key = 'long_way_settings';

class Settings {
  Settings() {
    try {
      final j = jsonDecode(window.localStorage.getItem(_key) ?? '{}');
      music = j['music'] ?? 2;
      effects = j['effects'] ?? 2;
      text = j['text'] ?? 1;
      still =
          j['still'] ??
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      leftHanded = j['leftHanded'] ?? false;
      run = j['run'] ?? true;
      pointer = j['pointer'] ?? true;
    } catch (_) {
      // Damaged or blocked storage: the defaults are fine.
    }
    _apply();
  }

  static const levels = ['Off', 'Soft', 'Full'];
  static const speeds = ['Slow', 'Normal', 'At once'];

  int music = 2, effects = 2, text = 1;

  /// Holds back shaking, drifting and typing effects.
  bool still = false;
  bool leftHanded = false;

  /// Breaks into a run after a few steps.
  bool run = true;

  /// Points to the next goal on the map.
  bool pointer = true;

  /// Letters shown each second. 0 shows everything at once.
  int get letters => still ? 0 : const [28, 60, 0][text];

  void change(void Function(Settings) f) {
    f(this);
    _apply();
    try {
      window.localStorage.setItem(
        _key,
        jsonEncode({
          'music': music,
          'effects': effects,
          'text': text,
          'still': still,
          'leftHanded': leftHanded,
          'run': run,
          'pointer': pointer,
        }),
      );
    } catch (_) {}
  }

  void _apply() {
    sound
      ..music = const [0.0, .4, .8][music]
      ..effects = const [0.0, .4, .9][effects];
    document.body!.classList.toggle('left-handed', leftHanded);
  }
}
