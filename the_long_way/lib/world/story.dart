/// Runs story scripts one beat at a time.
///
/// A step is a string, or a map for choices and branches:
/// - `Text` is narration; `Name: text` is speech.
/// - `@Exodus 14:14|Moses|text` is Scripture, word for word.
/// - `!command args` changes the game.
/// - `{"ask": "...", "options": [{"text": "...", "do": [...]}]}`
/// - `{"if": [...], "do": [...], "else": [...]}`
library;

import 'content.dart';
import 'world.dart';

sealed class Beat {}

class Line extends Beat {
  Line(this.text, {this.speaker, this.ref});
  final String text;
  final String? speaker, ref;
}

class Ask extends Beat {
  Ask(this.text, this.options);
  final String text;
  final List<String> options;
}

/// Must be won before asking for the next beat.
class Fight extends Beat {
  Fight(this.encounter);
  final String encounter;
}

class Learned extends Beat {
  Learned(this.verse);
  final String verse;
}

class Joined extends Beat {
  Joined(this.member);
  final String member;
}

/// A chapter title.
class Card extends Beat {
  Card(this.title, this.subtitle);
  final String title, subtitle;
}

/// The player is now somewhere else.
class Travel extends Beat {}

class Ending extends Beat {}

/// Somebody walks. [who] is null for the player.
class Walk extends Beat {
  Walk(this.who, this.path);
  final Entity? who;
  final List<Dir> path;
}

/// A sign over somebody's head: `!`, `?` or `...`.
class Emote extends Beat {
  Emote(this.who, this.sign);
  final Entity? who;
  final String sign;
}

class Pause extends Beat {
  Pause(this.milliseconds);
  final int milliseconds;
}

/// The view moves to a place, or back to the player.
class Gaze extends Beat {
  Gaze(this.at);
  final (int, int)? at;
}

/// `shake`, `flash`, `glow` or `part` (the sea opening).
class Effect extends Beat {
  Effect(this.name);
  final String name;
}

class Trade extends Beat {
  Trade(this.shop);
  final String shop;
}

/// An animal is close by.
class Encountered extends Beat {
  Encountered(this.creature);
  final String creature;
}

class ScriptRun {
  ScriptRun(this.world, Meeting meeting)
    : _entity = meeting.entity,
      _steps = [...meeting.steps];

  final World world;
  final Entity? _entity;
  final List<Object> _steps;
  List<Object>? _options;

  static final _speech = RegExp(
    r"^([A-Z][A-Za-z' ]{0,22}): (.+)$",
    dotAll: true,
  );

  /// The next thing to show, or null when the script is finished.
  Beat? next() {
    while (_steps.isNotEmpty) {
      final step = _steps.removeAt(0);
      if (step is Map) {
        if (step['ask'] != null) {
          _options = List<Object>.from(step['options']);
          return Ask(step['ask'], [
            for (final o in _options!) (o as Map)['text'],
          ]);
        }
        final met = world.state.holds(List<String>.from(step['if']));
        _steps.insertAll(
          0,
          List<Object>.from(step[met ? 'do' : 'else'] ?? const []),
        );
        continue;
      }
      final text = (step as String).replaceAll('{name}', world.state.name);
      if (text.startsWith('@')) {
        final [ref, speaker, words] = text.substring(1).split('|');
        return Line(words, ref: ref, speaker: speaker.isEmpty ? null : speaker);
      }
      if (text.startsWith('!')) {
        final beat = _command(text.substring(1));
        if (beat != null) return beat;
        continue;
      }
      final said = _speech.firstMatch(text);
      return said == null
          ? Line(text)
          : Line(said.group(2)!, speaker: said.group(1));
    }
    return null;
  }

  static const _steering = {
    'U': Dir.up, 'D': Dir.down, 'L': Dir.left, 'R': Dir.right, //
  };

  Entity? _find(String marker) => marker == 'me'
      ? null
      : world.entities.firstWhere((e) => e.def.at == marker);

  void choose(int option) {
    _steps.insertAll(
      0,
      List<Object>.from((_options![option] as Map)['do'] ?? const []),
    );
    _options = null;
  }

  Beat? _command(String line) {
    final [name, ...args] = line.split(' ');
    final state = world.state;
    switch (name) {
      case 'set':
        state.flags.addAll(args);
      case 'clear':
        state.flags.removeAll(args);
      case 'give':
        state.items.update(
          args[0],
          (n) => n + int.parse(args[1]),
          ifAbsent: () => int.parse(args[1]),
        );
      case 'take':
        state.change(args[0], -int.parse(args[1]));
      case 'gone':
        world.flee(_entity!);
      case 'learn':
        if (state.progress.recalls.containsKey(args[0])) return null;
        state.progress.recalls[args[0]] = 0;
        return Learned(args[0]);
      case 'join':
        if (state.party.contains(args[0])) return null;
        state.party.add(args[0]);
        return Joined(args[0]);
      case 'heart':
        state.heartBonus += int.parse(args[0]);
      case 'spirit':
        state.spiritBonus += int.parse(args[0]);
      case 'battle':
        return Fight(args[0]);
      case 'back':
        world.stepBack();
      case 'warp':
        world.enter(args[0], args[1]);
        for (final Variant v in world.map.onEnter) {
          if (state.holds(v.conditions)) {
            _steps.addAll(v.steps);
            break;
          }
        }
        return Travel();
      case 'card':
        final [title, subtitle] = args.join(' ').split('|');
        return Card(title, subtitle);
      case 'move':
        final who = _find(args[0]);
        final path = [for (final c in args[1].split('')) _steering[c]!];
        for (final d in path) {
          if (who == null) {
            state
              ..x += d.dx
              ..y += d.dy;
            world.facing = d;
          } else {
            who
              ..x += d.dx
              ..y += d.dy
              ..dir = d;
          }
        }
        return Walk(who, path);
      case 'face':
        final who = _find(args[0]);
        who == null
            ? world.facing = _steering[args[1]]!
            : who.dir = _steering[args[1]]!;
      case 'emote':
        return Emote(_find(args[0]), args[1]);
      case 'wait':
        return Pause(int.parse(args[0]));
      case 'gaze':
        if (args[0].contains(',')) {
          final [x, y] = args[0].split(',').map(int.parse).toList();
          return Gaze((x, y));
        }
        final who = _find(args[0]);
        return Gaze(who == null ? null : (who.x, who.y));
      case 'effect':
        return Effect(args[0]);
      case 'shop':
        return Trade(args[0]);
      case 'meet':
        return Encountered(args[0]);
      case 'end':
        return Ending();
      default:
        throw FormatException('Unknown command: $line');
    }
    return null;
  }
}
