/// Buying and selling for beads.
library;

import 'content.dart';
import 'state.dart';

const money = 'bead';

/// Null when it can be bought, or the reason it cannot.
String? whyNot(GameState state, ItemDef item) {
  if (item.kind == ItemKind.gear && state.count(item.id) > 0) {
    return 'You have this';
  }
  if (state.count(money) < item.price) return 'Not enough beads';
  return null;
}

void buy(GameState state, ItemDef item) {
  if (whyNot(state, item) case final reason?) throw StateError(reason);
  state
    ..change(money, -item.price)
    ..change(item.id, 1)
    ..heartBonus += item.heart
    ..spiritBonus += item.spirit
    ..force *= item.force;
}

int sellPrice(ItemDef item) => item.price ~/ 2;

bool canSell(GameState state, ItemDef item) =>
    state.count(item.id) > 0 &&
    sellPrice(item) > 0 &&
    (item.kind == ItemKind.remedy || item.kind == ItemKind.food);

void sell(GameState state, ItemDef item) {
  if (!canSell(state, item)) throw StateError('Cannot sell ${item.name}');
  state
    ..change(item.id, -1)
    ..change(money, sellPrice(item));
}
