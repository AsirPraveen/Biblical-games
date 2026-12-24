/// The menu: bag, animals, party, verses, journey map and settings.
library;

import 'dart:js_interop';
import 'dart:math';

import 'package:the_long_way/battle/content.dart';
import 'package:the_long_way/world/content.dart';
import 'package:the_long_way/world/state.dart';
import 'package:the_long_way/world/world.dart';
import 'package:web/web.dart';

import 'art.dart';
import 'battle_screen.dart';
import 'dom.dart';
import 'settings.dart';
import 'sound.dart';

const _tabs = ['Bag', 'Animals', 'Party', 'Verses', 'Journey', 'Settings'];

/// Remembers the page last looked at.
String _tab = _tabs.first;

void openMenu(
  WorldContent content,
  GameContent battles,
  World world, {
  required void Function() close,
  required void Function() toTitle,
}) {
  final state = world.state;
  final page = el('section', 'leaf');
  final tabs = <String, HTMLButtonElement>{};

  late void Function() refresh;
  refresh = () {
    for (final MapEntry(:key, :value) in tabs.entries) {
      value.setAttribute('aria-pressed', '${key == _tab}');
    }
    page
      ..textContent = ''
      ..className = 'leaf leaf-${_tab.toLowerCase()}'
      ..scrollTop = 0;
    add(page, switch (_tab) {
      'Bag' => _bag(content, state),
      'Animals' => _animals(content, state, refresh),
      'Party' => _party(battles, state),
      'Verses' => _verses(battles, state),
      'Journey' => _journey(content, world),
      _ => settingsPage(refresh),
    });
  };

  for (final t in _tabs) {
    tabs[t] = button('tab', [picture(sign(t.toLowerCase()), 'sign'), t], () {
      _tab = t;
      sound.play(Sfx.open);
      refresh();
    });
  }
  show(
    el('main', 'menu', [
      el('nav', 'side', [
        ...tabs.values,
        button('tab quiet', 'Save and quit', toTitle),
        button('primary', 'Walk on', close)..setAttribute('data-back', ''),
      ]),
      page,
    ]),
  );
  refresh();
}

List<HTMLElement> _bag(WorldContent content, GameState state) {
  final held = [for (final id in state.items.keys) ?content.items[id]];
  return [
    el('h2', '', 'Bag'),
    if (held.isEmpty)
      el('p', 'note', 'Nothing in it yet. Look for beads along the way.'),
    for (final kind in ItemKind.values)
      if (held.any((i) => i.kind == kind)) ...[
        el('h3', '', kind.label),
        el('div', 'things', [
          for (final i in held.where((i) => i.kind == kind))
            el('div', 'thing', [
              picture(itemIcon(i.id), 'icon'),
              el(
                'b',
                '',
                '${i.name}${kind == ItemKind.gear ? '' : ' x${state.count(i.id)}'}',
              ),
              el('span', '', i.hint),
            ]),
        ]),
      ],
  ];
}

String? _chosen;

List<HTMLElement> _animals(
  WorldContent content,
  GameState state,
  void Function() refresh,
) {
  final all = content.creatures.values;
  final id = _chosen ?? state.friend ?? all.first.id;
  final c = content.creatures[id]!;
  final shared = state.flock[id];
  return [
    el('div', 'herd', [
      for (final a in all)
        button(
            'beast${state.flock.containsKey(a.id) ? '' : ' unknown'}',
            [
              picture(animal(a.id), 'icon'),
              if (state.friend == a.id) el('i', 'with-you'),
            ],
            () {
              _chosen = a.id;
              refresh();
            },
          )
          ..setAttribute('aria-pressed', '${a.id == id}')
          ..setAttribute(
            'aria-label',
            state.flock.containsKey(a.id) ? a.name : 'Not met yet',
          ),
    ]),
    if (shared == null)
      el('div', 'about', [
        picture(animal(id, size: 2), 'big unknown'),
        el('h2', '', 'Not met yet'),
        el('p', '', 'Seen around: ${c.home}.'),
        el(
          'p',
          'note',
          'Animals hide in the tall dry thicket. Walk through it slowly.',
        ),
      ])
    else
      el('div', 'about', [
        el('div', 'row', [
          picture(animal(id, size: 2), 'big'),
          el('div', 'words', [
            el('h2', '', c.name),
            state.friend == id
                ? el('p', 'note', 'Walking with you now.')
                : button('primary', 'Walk with me', () {
                    state.friend = id;
                    sound.play(Sfx.call);
                    refresh();
                  }),
          ]),
        ]),
        el('p', 'scripture', c.words),
        el('p', 'ref', '${c.ref}, KJV'),
        el('p', '', c.about),
        el('p', '', [
          el('b', '', 'Bond ${CreatureDef.level(shared)} of 4. '),
          BattleScreen.helpText(c.helper(shared)),
          '. Likes ${content.items[c.likes]!.name.toLowerCase()}.',
        ]),
        if (CreatureDef.level(shared) < 4)
          el(
            'p',
            'note',
            '${CreatureDef.bondAt[CreatureDef.level(shared)] - shared} more '
                'battles together until the next bond.',
          ),
      ]),
  ];
}

List<HTMLElement> _party(GameContent battles, GameState state) => [
  el('h2', '', 'Walking with you'),
  for (final (i, id) in state.party.indexed)
    el('div', 'person', [
      picture(portrait(i == 0 ? state.look : id), 'face'),
      el('div', '', [
        el('h3', '', [
          i == 0 ? state.name : battles.members[id]!.name,
          el('small', 'note', '  ${battles.members[id]!.role}'),
        ]),
        el('p', '', [
          el('b', '', 'Heart ${battles.members[id]!.heart + state.heartBonus}'),
          '. ${battles.members[id]!.skill.name}: '
              '${battles.members[id]!.skill.hint}.',
        ]),
      ]),
    ]),
];

List<HTMLElement> _verses(GameContent battles, GameState state) => [
  el(
    'h2',
    '',
    'Verses, ${state.progress.recalls.length} of ${battles.verses.length}',
  ),
  if (state.progress.recalls.isEmpty)
    el('p', 'note', 'People will teach you verses along the way.'),
  for (final id in state.progress.recalls.keys)
    el('article', 'codex-verse', [
      verseBlock(battles.verses[id]!),
      el('p', 'level', [
        pips(state.progress.mastery(id)),
        state.progress.mastery(id).label,
      ]),
    ]),
];

List<HTMLElement> _journey(WorldContent content, World world) {
  final canvas = el('canvas', 'journey-map') as HTMLCanvasElement
    ..width = 900
    ..height = 510;
  _drawJourney(canvas, content, world);
  return [
    canvas,
    el('p', 'goal-now', [el('b', '', 'Next: '), world.goal]),
  ];
}

/// An old map on linen. Places appear only once they have been reached.
void _drawJourney(HTMLCanvasElement canvas, WorldContent content, World world) {
  final ctx = canvas.getContext('2d')! as CanvasRenderingContext2D
    ..imageSmoothingEnabled = false
    ..scale(3, 3);
  void box(String c, num x, num y, num w, num h) {
    ctx
      ..fillStyle = c.toJS
      ..fillRect(x.round(), y.round(), w, h);
  }

  final r = Random(9);
  box('#e6d3a8', 0, 0, 300, 170);
  for (var i = 0; i < 260; i++) {
    box('#dcc696', r.nextInt(300), r.nextInt(170), 3, 1);
  }
  // The Nile and its green banks.
  for (var y = 0; y < 170; y++) {
    final x = 16 + sin(y / 20) * 5;
    box('#a9b878', x - 6, y, 19, 1);
    box('#5f9fae', x, y, 6, 1);
  }
  // The sea, running down the middle.
  for (var y = 40; y < 170; y++) {
    final half = 5 + (y - 40) * .1 + sin(y / 9) * 2;
    final x = 146 + (y - 40) * .06;
    box('#5f9fae', x - half, y, half * 2, 1);
    if (y % 6 == 0) box('#8fc3c8', x - half + 3, y, 6, 1);
  }
  for (var i = 0; i < 46; i++) {
    final x = 170 + r.nextInt(120), y = 14 + r.nextInt(150);
    final near = content.maps.values.any(
      (m) => (m.at.$1 * 3 - x).abs() < 20 && (m.at.$2 * 1.7 - y).abs() < 16,
    );
    if (near) continue;
    for (var k = 0; k < 6; k++) {
      box(k < 3 ? '#b98f62' : '#a87c52', x - k, y + k, k * 2 + 1, 1);
    }
  }
  final places = [
    for (final m in content.maps.values)
      if (!m.inside &&
          !const {'seabed', 'wilds', 'hill', 'fold'}.contains(m.id))
        m,
  ];
  (int, int)? last;
  for (final m in places) {
    if (!world.state.flags.contains('seen:${m.id}')) {
      // The road ahead, as rumour only.
      if (last != null) {
        ctx
          ..font = 'bold 12px Georgia, serif'
          ..fillStyle = '#a8402f'.toJS
          ..fillText('?', last.$1 * 3 + 16, last.$2 * 1.7 + 4);
      }
      break;
    }
    if (last case (final lx, final ly)?) {
      const n = 12;
      for (var i = 1; i < n; i++) {
        final x = lx + (m.at.$1 - lx) * i / n;
        final y = ly + (m.at.$2 - ly) * i / n + sin(i / n * pi) * -3;
        box('#a8402f', x * 3, y * 1.7, 3, 2);
      }
    }
    last = m.at;
  }
  ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
  for (final m in places) {
    if (!world.state.flags.contains('seen:${m.id}')) break;
    final x = m.at.$1 * 3, y = m.at.$2 * 1.7;
    final here =
        m.id == world.map.id || (world.map.at == m.at && world.map.id != m.id);
    box('#33202c', x - 4, y - 4, 8, 8);
    box(here ? '#f0913f' : '#f3e7cd', x - 2, y - 2, 4, 4);
    final bare = m.name.replaceFirst('The ', '');
    final name = bare[0].toUpperCase() + bare.substring(1);
    final above = const {'shore', 'farshore', 'marah'}.contains(m.id);
    final wide = ctx.measureText(name).width;
    ctx
      ..fillStyle = '#33202c'.toJS
      ..fillText(
        name,
        (x - wide / 2).clamp(3, 297 - wide),
        y + (above ? -9 : 15),
      );
    if (here) ctx.drawImage(person(world.state.look, 'down', 0), x - 9, y - 27);
  }
}

/// Also reached from the title.
List<HTMLElement> settingsPage(void Function() refresh) {
  HTMLElement pick(
    String label,
    List<String> names,
    int now,
    void Function(Settings s, int i) set,
  ) => el('div', 'setting', [
    el('b', '', label),
    el('div', 'picks', [
      for (final (i, n) in names.indexed)
        button('pick', n, () {
          settings.change((s) => set(s, i));
          sound.play(Sfx.open);
          refresh();
        })..setAttribute('aria-pressed', '${i == now}'),
    ]),
  ]);
  return [
    el('h2', '', 'Settings'),
    pick('Music', Settings.levels, settings.music, (s, i) => s.music = i),
    pick('Sounds', Settings.levels, settings.effects, (s, i) => s.effects = i),
    pick('Words appear', Settings.speeds, settings.text, (s, i) => s.text = i),
    pick(
      'Movement',
      ['Full', 'Calm'],
      settings.still ? 1 : 0,
      (s, i) => s.still = i == 1,
    ),
    pick(
      'Pace',
      ['Walk', 'Run'],
      settings.run ? 1 : 0,
      (s, i) => s.run = i == 1,
    ),
    pick(
      'Goal pointer',
      ['Off', 'On'],
      settings.pointer ? 1 : 0,
      (s, i) => s.pointer = i == 1,
    ),
    pick(
      'Walking pad',
      ['Left side', 'Right side'],
      settings.leftHanded ? 1 : 0,
      (s, i) => s.leftHanded = i == 1,
    ),
    // Not offered in the Android app, which is always full screen.
    if (document.fullscreenEnabled)
      el('div', 'setting', [
        el('b', '', 'Screen'),
        el('div', 'picks', [
          button('pick', 'Full screen on or off', toggleFull),
        ]),
      ]),
    if (!window.matchMedia('(pointer: coarse)').matches)
      el(
        'p',
        'note',
        'Keys: arrows or WASD walk, Space speaks, M opens the menu, Esc goes back.',
      ),
  ];
}
