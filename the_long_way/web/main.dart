import 'dart:async';
import 'dart:convert';
import 'dart:js_interop';
import 'dart:js_interop_unsafe';

import 'package:the_long_way/battle/content.dart';
import 'package:the_long_way/world/content.dart';
import 'package:the_long_way/world/state.dart';
import 'package:the_long_way/world/world.dart';
import 'package:web/web.dart';

import 'art.dart';
import 'autoplay.dart';
import 'dom.dart';
import 'land.dart';
import 'menu_screen.dart' show settingsPage;
import 'scene.dart';
import 'world_screen.dart';

const _saveKey = 'long_way_v1';

/// `dart run tool/build.dart auto` makes a copy that plays itself, for testing.
const _auto = bool.fromEnvironment('AUTO');

late final GameContent battles;
late final WorldContent content;
GameState? saved;
WorldScreen? world;

Map<String, dynamic> _data(String id) =>
    jsonDecode(document.getElementById(id)!.textContent!);

void main() {
  battles = GameContent.fromJson(_data('battle'));
  content = WorldContent.fromJson(_data('world'));
  saved = _load();
  drawFrames();
  _checkGaps();
  fitApp();
  ResizeObserver(((JSAny _, JSAny _) => fitApp()).toJS).observe(document.body!);
  document.addEventListener(
    'visibilitychange',
    ((Event _) => document.hidden ? sound.sleep() : sound.unlock()).toJS,
  );
  document
    ..addEventListener('keydown', _keyDown.toJS)
    ..addEventListener('keyup', _keyUp.toJS);
  // Leaving the window must not leave the player walking.
  window.addEventListener(
    'blur',
    ((Event _) {
      _keys.clear();
      world?.key(null);
    }).toJS,
  );
  // The Android app calls this for the phone's Back button.
  globalContext['longWayBack'] = _back.toJS;
  showTitle();
  Timer(const Duration(milliseconds: 600), warmLand);
}

/// Old browsers ignore gaps in flex boxes, and need margins instead.
void _checkGaps() {
  final box = el('div', '', [el('i', ''), el('i', '')]);
  box.style.cssText =
      'display:flex;flex-direction:column;row-gap:1px;position:absolute';
  document.body!.append(box);
  if (box.scrollHeight == 0) document.documentElement!.classList.add('no-gap');
  box.remove();
}

GameState? _load() {
  try {
    final raw = window.localStorage.getItem(_saveKey);
    if (raw == null) return null;
    final state = GameState.fromJson(jsonDecode(raw));
    final known =
        content.maps.containsKey(state.map) &&
        state.progress.recalls.keys.every(battles.verses.containsKey);
    return known ? state : null;
  } catch (_) {
    return null;
  }
}

void _save(GameState state) {
  saved = state;
  try {
    window.localStorage.setItem(_saveKey, jsonEncode(state.toJson()));
  } catch (_) {
    // Private browsing: play on without saving.
  }
}

// ---------------------------------------------------------------- keyboard

const _dirs = {
  'ArrowUp': Dir.up, 'ArrowDown': Dir.down, //
  'ArrowLeft': Dir.left, 'ArrowRight': Dir.right,
  'w': Dir.up, 's': Dir.down, 'a': Dir.left, 'd': Dir.right,
};
final _keys = <String>[];

/// One step back: out of a page, or from the map to the menu. False only on
/// the title, where the Android app then closes.
bool _back() {
  final back = document.querySelector('[data-back]:not(:disabled)');
  if (back != null) {
    (back as HTMLElement).click();
  } else if (document.querySelector('.world') != null) {
    world?.openMenu();
  } else {
    return document.querySelector('.title') == null;
  }
  return true;
}

void _keyDown(KeyboardEvent e) {
  if (e.target case final t? when (t as Node).nodeName == 'INPUT') return;
  sound.unlock();
  // With a keyboard in use the on-screen pad steps back.
  document.body!.classList.add('keys');
  final onMap = document.querySelector('.world') != null;
  // Number keys pick from whatever list is on screen.
  final n = int.tryParse(e.key);
  if (n != null && n > 0 && !e.repeat) {
    final picks = document.querySelectorAll('[data-pick]:not(:disabled)');
    if (n <= picks.length) (picks.item(n - 1)! as HTMLElement).click();
  }
  if (e.key == 'Escape' && !e.repeat) {
    _back();
    return;
  }
  if (!onMap) return;
  if (e.key == 'm' && !e.repeat) return world?.openMenu();
  if (_dirs[e.key] case final dir?) {
    e.preventDefault();
    if (!_keys.contains(e.key)) _keys.add(e.key);
    world?.key(dir);
  }
  if ((e.key == ' ' || e.key == 'Enter') && !e.repeat) {
    // A focused choice or menu button should still work with the keyboard.
    final on = document.activeElement;
    if (on != null && on.matches('.choice, .menu-button')) return;
    e.preventDefault();
    world?.act();
  }
}

void _keyUp(KeyboardEvent e) {
  _keys.remove(e.key);
  if (_dirs.containsKey(e.key)) {
    world?.key(_keys.isEmpty ? null : _dirs[_keys.last]);
  }
}

// ---------------------------------------------------------------- pages

void _play(GameState state) {
  final screen = world = WorldScreen(
    content,
    battles,
    state,
    save: () => _save(state),
    toTitle: () {
      _save(state);
      showTitle();
    },
    showEnding: () => _ending(state),
  );
  if (_auto) {
    autoVerses = [
      for (final v in battles.verses.values)
        (v.ref, [for (final b in v.blanks) b.word]),
    ];
    autoplay(screen);
  }
  screen.begin();
}

/// A page laid over a living scene.
void _over(
  String backdrop,
  String cls,
  List<Object> parts, {
  List<String> people = const [],
}) {
  final canvas = el('canvas', 'scene-canvas') as HTMLCanvasElement;
  final scene = Scene(canvas, backdrop, const [], people)
    ..procession = people.isNotEmpty;
  show(el('main', 'over $cls', [canvas, el('div', 'sheet', parts)]));
  animate(canvas, (dt) => scene.draw(dt, still: calm));
}

void showTitle() {
  world = null;
  sound.tune('title');
  _over(
    'night',
    'title',
    [
      el('h1', '', 'The Long Way'),
      el('i', 'rule'),
      el(
        'p',
        'scripture',
        'God led the people about, through the way of the wilderness',
      ),
      el('p', 'ref', 'Exodus 13:18 (part)'),
      el('div', 'row', [
        if (saved case final state?) ...[
          button('primary', 'Continue', () {
            goFull();
            _play(state);
          }),
          button('secondary', 'New journey', _confirmNew),
        ] else
          button('primary', 'Set out', () {
            goFull();
            _whoAreYou();
          }),
        button('secondary', 'Settings', _settings),
        button('secondary', 'About', showAbout),
      ]),
    ],
    people: [saved?.look ?? 'you', 'caleb', 'miriam'],
  );
}

void _confirmNew() => _over('night', 'page', [
  el('h2', '', 'Start a new journey?'),
  el('p', 'story', 'Your saved journey, animals and verses will be cleared.'),
  el('div', 'row', [
    button('primary', 'Clear it and start again', _whoAreYou),
    button('secondary', 'Keep my journey', showTitle)
      ..setAttribute('data-back', ''),
  ]),
]);

void _settings() => _over('night', 'page', [
  ...settingsPage(_settings),
  button('primary', 'Back', showTitle)..setAttribute('data-back', ''),
]);

/// Choosing a name and a face.
void _whoAreYou() {
  final state = GameState();
  final name = el('input', 'name-box') as HTMLInputElement
    ..value = state.name
    ..maxLength = 12
    ..autocomplete = 'off'
    ..setAttribute('aria-label', 'Your name');
  final faces = <String, HTMLButtonElement>{};
  void choose(String look, String usual) {
    final untouched = name.value == 'Asher' || name.value == 'Dinah';
    if (untouched) name.value = usual;
    state.look = look;
    for (final MapEntry(:key, :value) in faces.entries) {
      value.setAttribute('aria-pressed', '${key == look}');
    }
  }

  for (final (look, usual) in [('you', 'Asher'), ('you_girl', 'Dinah')]) {
    faces[look] = button(
      'face-pick',
      picture(portrait(look), 'big'),
      () => choose(look, usual),
    )..setAttribute('aria-label', usual == 'Asher' ? 'A boy' : 'A girl');
  }
  _over('goshen', 'page', [
    el('h2', '', 'Who walks the long way?'),
    el('div', 'row', [...faces.values, name]),
    button('primary', 'That is me', () {
      // The story reads names, so keep to letters.
      final typed = name.value
          .replaceAll(RegExp(r'[^\p{L}\p{M} -]', unicode: true), '')
          .trim();
      if (typed.isNotEmpty) state.name = typed;
      _prologue(state);
    }),
  ]);
  choose('you', 'Asher');
}

/// How the story starts.
void _prologue(GameState state, [int at = 0]) {
  const pages = [
    (
      'stars',
      'Long ago, one old man looked up at the stars and was made a promise.',
      'It was about people who had not been born yet.',
    ),
    (
      'cliffs',
      'Part of that promise was cut into stone, and the stones were scattered.',
      'Four hundred years went by. Sand covered the words. People forgot how '
          'the sentence ended.',
    ),
    (
      'goshen',
      'They only knew the brick fields, and the river, and the heat.',
      'This is where you were born, {name}. This is where the long way starts.',
    ),
  ];
  if (at == 0) sound.tune('cave');
  if (at == pages.length) return _play(state);
  final (backdrop, first, second) = pages[at];
  _over(backdrop, 'prologue', [
    el('p', 'story', first),
    el('p', 'story late', second.replaceAll('{name}', state.name)),
    el('div', 'row', [
      button('primary', 'Next', () => _prologue(state, at + 1)),
      if (at < pages.length - 1)
        button('plain', 'Skip', () => _play(state))
          ..setAttribute('data-back', ''),
    ]),
  ]);
}

void showAbout() => _over('night', 'page', [
  el('h2', '', 'About this story'),
  el(
    'p',
    'story',
    'This is a story set inside the book of Exodus, chapters 5 to 24. '
        'What God does, and what Moses says, is quoted from the King James '
        'Bible.',
  ),
  el(
    'p',
    '',
    'Your family, old Zadok, Meri, the traders and the people you meet are '
        'invented. So are the five stones, though the words on them are real: '
        'they come from Genesis 15 and 50. Caleb, Miriam, Joshua, Hur, Jethro '
        'and Zipporah are in the Bible, but most of what they say here is '
        'not, except where a verse is shown. The Bible does not tell us where '
        'Caleb was that night, or what the bush looked like afterwards.',
  ),
  el(
    'p',
    '',
    'The animals are real ones from that part of the world, each with a verse '
        'that names it. You never catch them. You earn their trust.',
  ),
  el(
    'p',
    '',
    'Some of the verses you learn, such as the Psalms, were written long after '
        'the Exodus. The Trials you face are feelings, not people and not '
        'spirits. They flee; nobody is harmed.',
  ),
  button('primary', 'Back', showTitle)..setAttribute('data-back', ''),
]);

Future<void> _ending(GameState state) {
  final closed = Completer<void>();
  final hidden = state.progress.recalls.values.where((r) => r >= 5).length;
  sound.tune('song');
  _over(
    'night',
    'page',
    [
      el('p', 'step', 'End of the second part'),
      el('h2', '', 'Before the mountain'),
      el(
        'p',
        'scripture',
        'Ye have seen what I did unto the Egyptians, and how I bare you on '
            'eagles\' wings, and brought you unto myself.',
      ),
      el('p', 'ref', 'Exodus 19:4'),
      el(
        'p',
        'story',
        '${state.name}, you came out of Egypt, through the sea and all '
            'the way to the mountain. You carry ${state.progress.recalls.length} of '
            '${battles.verses.length} verses, $hidden of them hidden in your '
            'heart. ${state.flock.length} of ${content.creatures.length} animals '
            'trust you, and you found ${state.count('stone')} of the 5 stones.',
      ),
      el('p', 'note', 'Read the real story: Exodus 5 to 24.'),
      button('primary', 'Stay a while by the mountain', closed.complete),
    ],
    people: [state.look, 'caleb', 'miriam'],
  );
  return closed.future;
}
