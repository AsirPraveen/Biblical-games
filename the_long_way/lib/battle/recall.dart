/// Verse mastery and the missing-word prompt.
library;

import 'dart:math';

import 'content.dart';

enum Mastery {
  heard('Heard', 1.0),
  learned('Learned', 1.25),
  hidden('Hidden in heart', 1.5);

  const Mastery(this.label, this.multiplier);
  final String label;
  final double multiplier;

  static const learnedAt = 2, hiddenAt = 5;

  static Mastery of(int recalls) => recalls >= hiddenAt
      ? hidden
      : recalls >= learnedAt
      ? learned
      : heard;
}

/// What the player has collected and learned. Kept between battles.
class Progress {
  Progress({required Iterable<String> verses})
    : recalls = {for (final v in verses) v: 0};

  Progress.fromJson(Map<String, dynamic> j)
    : recalls = Map<String, int>.from(j['recalls']);

  /// Correct recalls per collected verse, in the order they were found.
  final Map<String, int> recalls;

  Mastery mastery(String verseId) => Mastery.of(recalls[verseId] ?? 0);

  Map<String, dynamic> toJson() => {'recalls': recalls};
}

class PromptWord {
  const PromptWord(this.text, {this.missing = false});
  final String text;
  final bool missing;
}

/// A verse with one word missing. As mastery grows, more of the verse is
/// reduced to first letters, so the player leans on memory, not reading.
class Prompt {
  Prompt._(this.verse, this.words, this.options, this.answer);

  factory Prompt.build(Verse verse, int recalls, Random random) {
    final mastery = Mastery.of(recalls);
    // Rotate through the blanks so the answer is never always the same word.
    final blank = verse.blanks[recalls % verse.blanks.length];
    final tokens = verse.text.split(' ');
    final gap = tokens.indexWhere((t) => _bare(t) == blank.word);
    final words = <PromptWord>[
      for (final (i, t) in tokens.indexed)
        if (i == gap)
          PromptWord(t.substring(blank.word.length), missing: true)
        else
          PromptWord(switch (mastery) {
            Mastery.heard => t,
            Mastery.learned => i.isOdd ? _initial(t) : t,
            Mastery.hidden => _initial(t),
          }),
    ];
    final decoys = [...blank.decoys]..shuffle(random);
    final options = [
      blank.word,
      ...decoys.take(mastery == Mastery.heard ? 2 : 3),
    ]..shuffle(random);
    return Prompt._(verse, words, options, blank.word);
  }

  final Verse verse;

  /// For the missing word, [PromptWord.text] is the punctuation after it.
  final List<PromptWord> words;
  final List<String> options;
  final String answer;

  static String _bare(String t) => t.replaceAll(RegExp(r'[^A-Za-z]'), '');

  static String _initial(String t) {
    final bare = _bare(t);
    if (bare.length <= 1) return t;
    return t.replaceFirst(bare, '${bare[0]}${'·' * (bare.length - 1)}');
  }
}
