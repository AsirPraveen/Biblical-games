/// Making friends with a wild animal: watch its mood, then answer it.
library;

import 'dart:math';

import 'content.dart';

enum Mood {
  calm('It is feeding, and has not looked up.'),
  curious('It is sniffing the air in your direction.'),
  alert('It has frozen, ears up, staring at you.'),
  startled('It is trembling, ready to run.');

  const Mood(this.sign);
  final String sign;
}

enum Approach {
  closer('Step closer', Mood.calm),
  food('Hold out food', Mood.curious),
  still('Be still', Mood.alert),
  soft('Speak softly', Mood.startled);

  const Approach(this.label, this.suits);
  final String label;
  final Mood suits;
}

class Befriending {
  Befriending(this.creature, {Random? random}) : random = random ?? Random() {
    _next();
  }

  static const enough = 100, patience = 3;

  final CreatureDef creature;
  final Random random;
  late Mood mood;
  int trust = 0, wary = 0;

  bool get won => trust >= enough;
  bool get lost => wary >= patience;
  bool get over => won || lost;

  /// Returns true if that was what the animal needed. [food] is an item id,
  /// only for [Approach.food].
  bool answer(Approach approach, {String? food}) {
    if (over) throw StateError('The animal has already decided');
    final right = approach.suits == mood;
    final favourite = food == creature.likes;
    if (right) {
      var gain = 34 - (creature.shy * 8).round();
      if (approach == Approach.food) gain += favourite ? 16 : -6;
      trust = min(enough, trust + gain);
    } else if (favourite) {
      // Its favourite food is welcome at any time.
      trust = min(enough, trust + 12);
    } else {
      wary++;
    }
    if (!over) _next(upset: !right && !favourite);
    return right;
  }

  void _next({bool upset = false}) {
    final roll = random.nextDouble();
    if (upset) {
      mood = roll < .6 ? Mood.startled : Mood.alert;
      return;
    }
    final uneasy = .25 + creature.shy * .35;
    mood = roll < uneasy
        ? (random.nextBool() ? Mood.alert : Mood.startled)
        : (random.nextBool() ? Mood.calm : Mood.curious);
  }
}
