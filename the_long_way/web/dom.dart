/// Small helpers for building the page.
library;

import 'dart:async';
import 'dart:js_interop';
import 'dart:js_interop_unsafe';
import 'dart:math';

import 'package:the_long_way/battle/content.dart';
import 'package:the_long_way/battle/recall.dart';
import 'package:web/web.dart';

import 'art.dart';
import 'settings.dart';
import 'sound.dart';

final app = document.getElementById('app')! as HTMLElement;
final sound = Sound();
final settings = Settings();
bool get calm => settings.still;

/// The game is always landscape. On a phone held upright the whole game lies
/// on its side; in a tall window on a computer it is a wide strip.
bool sideways = false;

void fitApp() {
  // Not window.innerWidth: just after a phone is turned, that can still be
  // stretched around the old, larger picture.
  final frame = document.body!;
  final w = frame.clientWidth, h = frame.clientHeight;
  if (w == 0 || h == 0) return;
  final touch = window.matchMedia('(pointer: coarse)').matches;
  sideways = h > w && touch;
  num wide = sideways ? h : w, high = sideways ? w : h;
  if (wide / high < 1.5) high = wide / 1.6;
  final top = sideways ? 0 : (h - high) / 2;
  app.style
    ..width = '${wide}px'
    ..height = '${high}px'
    ..transform = sideways
        ? 'translateX(${w}px) rotate(90deg)'
        : 'translateY(${top}px)';
  app.classList.toggle('sideways', sideways);
  // Everything is measured in rem, so the whole game scales as one picture.
  final size = min(high / 22, wide / 40);
  (document.documentElement! as HTMLElement).style.fontSize = '${size}px';
}

/// On a phone, hides the browser and holds the screen in landscape. Quietly
/// does nothing where that is not allowed.
void goFull() {
  if (!window.matchMedia('(pointer: coarse)').matches) return;
  toggleFull(only: true);
}

void toggleFull({bool only = false}) {
  if (document.fullscreenElement != null) {
    if (!only) document.exitFullscreen();
    return;
  }
  () async {
    try {
      await document.documentElement!.requestFullscreen().toDart;
      final turn = window.screen.orientation as JSObject;
      await turn
          .callMethod<JSPromise<JSAny?>>('lock'.toJS, 'landscape'.toJS)
          .toDart;
    } catch (_) {}
  }();
}

HTMLElement el(String tag, String cls, [Object? child]) {
  final e = document.createElement(tag) as HTMLElement;
  e.className = cls;
  add(e, child);
  return e;
}

void add(HTMLElement e, Object? child) {
  switch (child) {
    case null:
      break;
    case final String s:
      e.append(s.toJS);
    case final List<Object?> many:
      for (final c in many) {
        add(e, c);
      }
    default:
      e.append(child as JSAny);
  }
}

HTMLButtonElement button(String cls, Object child, void Function() onTap) {
  final b = el('button', cls, child) as HTMLButtonElement;
  b.type = 'button';
  b.addEventListener(
    'click',
    ((Event _) {
      sound.unlock();
      onTap();
    }).toJS,
  );
  return b;
}

void show(HTMLElement screen) {
  app
    ..textContent = ''
    ..append(screen);
  app.scrollTop = 0;
}

/// Each virtue's own colour, as in the page's styles.
const virtueLight = {
  Virtue.trust: '#8fc3ee',
  Virtue.thanks: '#f4cb62',
  Virtue.contentment: '#9fce86',
  Virtue.hope: '#f3a3ae',
};

/// Draws the frames around panels, and hands them to the page's styles.
void drawFrames() {
  final root = (document.documentElement! as HTMLElement).style;
  void frame(String name, String edge, String shine, String dark, String fill) {
    final p = Pix(14, 14)
      ..box(1, 0, 12, 14, '#0b0918')
      ..box(0, 1, 14, 12, '#0b0918')
      ..box(1, 1, 12, 12, edge)
      ..box(1, 1, 12, 1, shine)
      ..box(1, 1, 1, 12, shine)
      ..box(2, 12, 11, 1, dark)
      ..box(12, 2, 1, 11, dark)
      ..box(2, 2, 10, 10, '#0b0918')
      ..box(3, 3, 8, 8, fill);
    // A bright stud in each corner.
    for (final (x, y) in [(2, 2), (11, 2), (2, 11), (11, 11)]) {
      p.dot(x, y, shine);
    }
    root.setProperty('--$name', 'url(${p.image().toDataURL()})');
  }

  frame('frame', '#a8733f', '#f0c272', '#6b4028', '#1b1638');
  frame('frame-paper', '#a8733f', '#f0c272', '#6b4028', '#f3e7cd');
}

HTMLElement virtueTag(Virtue v) => el('span', 'virtue ${v.name}', v.label);

HTMLElement pips(Mastery m) {
  final e = el('span', 'pips', [
    for (final step in Mastery.values)
      el('i', step.index <= m.index ? 'on' : ''),
  ]);
  e.title = m.label;
  return e;
}

HTMLElement verseBlock(Verse v) => el('div', 'verse-block', [
  el('p', 'scripture', v.text),
  el('p', 'ref', [
    '${v.ref}${v.excerpt ? ' (part)' : ''}',
    virtueTag(v.virtue),
  ]),
]);

final _loops = Expando<int>();

/// Calls [draw] with seconds passed until [canvas] leaves the page.
///
/// A phone that cannot keep up is given a rest after each picture, as long as
/// that picture took to reach the screen. Without it the work piles up until
/// the phone stops answering.
void animate(
  HTMLCanvasElement canvas,
  void Function(double dt) draw, {
  int every = 40,
}) {
  // Showing the same canvas again must not leave two loops running.
  final mine = _loops[canvas] = (_loops[canvas] ?? 0) + 1;
  double? last;
  var drew = false;
  var lag = 0.0;
  late final JSFunction loop;
  void next() => window.requestAnimationFrame(loop);
  loop = ((double now) {
    if (!canvas.isConnected || _loops[canvas] != mine) return;
    if (drew) {
      drew = false;
      // Capped, since the time spent away from the game also lands here.
      lag += (min(400, now - last!) - lag) * .3;
      if (lag > 50) {
        Timer(Duration(milliseconds: lag.round()), next);
        return;
      }
    }
    if (last == null || now - last! >= every) {
      final dt = last == null ? 0.0 : min(0.25, (now - last!) / 1000);
      last = now;
      draw(dt);
      drew = true;
    }
    next();
  }).toJS;
  next();
}

/// A small picture, drawn large and crisp.
HTMLElement picture(HTMLCanvasElement art, String cls) {
  final copy = document.createElement('canvas') as HTMLCanvasElement
    ..width = art.width
    ..height = art.height;
  (copy.getContext('2d')! as CanvasRenderingContext2D).drawImage(art, 0, 0);
  copy.className = 'picture $cls';
  return copy;
}

HTMLElement bar(String cls, num value, num most) {
  final fill = el('i', '');
  fill.style.width = '${100 * value / most}%';
  // Runs from full to faint, so that trouble shows before the number is read.
  final low = value / most <= .3 ? ' low' : (value / most <= .6 ? ' mid' : '');
  return el('span', 'bar $cls$low', fill);
}
