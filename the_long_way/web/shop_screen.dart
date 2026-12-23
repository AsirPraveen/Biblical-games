/// Buying and selling for red beads.
library;

import 'dart:async';

import 'package:the_long_way/world/content.dart';
import 'package:the_long_way/world/shop.dart';
import 'package:the_long_way/world/state.dart';
import 'package:web/web.dart';

import 'art.dart';
import 'dom.dart';
import 'sound.dart';

Future<void> openShop(WorldContent content, GameState state, String id) {
  final shop = content.shops[id]!;
  final done = Completer<void>();
  final list = el('div', 'goods');
  final purse = el('p', 'purse');
  final hello = el('p', 'hello', shop.hello)
    ..setAttribute('aria-live', 'polite');
  var selling = false;
  late final HTMLButtonElement buyTab, sellTab;

  void refresh() {
    purse.textContent = '';
    add(purse, [
      picture(itemIcon(money), 'icon'),
      '${state.count(money)} red beads',
    ]);
    buyTab.setAttribute('aria-pressed', '${!selling}');
    sellTab.setAttribute('aria-pressed', '$selling');
    final at = list.scrollTop;
    list.textContent = '';
    final goods = selling
        ? [
            for (final k in state.items.keys)
              if (content.items[k] case final item?)
                if (canSell(state, item)) item,
          ]
        : [for (final g in shop.goods) content.items[g]!];
    for (final item in goods) {
      final no = selling ? null : whyNot(state, item);
      list.append(
        button(
            'goods-row',
            [
              picture(itemIcon(item.id), 'icon'),
              el('span', 'first', [
                item.name,
                if (state.count(item.id) > 0)
                  el('small', '', ' you have ${state.count(item.id)}'),
              ]),
              el('span', 'hint', no == null ? item.hint : '$no. ${item.hint}'),
              el('span', 'price', '${selling ? sellPrice(item) : item.price}'),
            ],
            () {
              selling ? sell(state, item) : buy(state, item);
              sound.play(Sfx.coin);
              hello.textContent = selling
                  ? 'I will find a home for it.'
                  : item.kind == ItemKind.gear
                  ? '${item.name}. ${item.hint}'
                  : '${item.name}. A good choice.';
              refresh();
            },
          )
          ..disabled = no != null
          ..setAttribute('data-pick', ''),
      );
    }
    if (goods.isEmpty) {
      list.append(el('p', 'note', 'You have nothing a trader would buy.'));
    }
    list.scrollTop = at;
  }

  buyTab = button('tab', 'Buy', () {
    selling = false;
    refresh();
  });
  sellTab = button('tab', 'Sell', () {
    selling = true;
    refresh();
  });
  show(
    el('main', 'shop', [
      el('div', 'keeper', [
        picture(portrait('trader'), 'face'),
        el('h2', '', shop.name),
        hello,
        purse,
        button('primary', 'Leave', done.complete)
          ..setAttribute('data-back', ''),
      ]),
      el('div', 'counter', [
        el('div', 'tabs', [buyTab, sellTab]),
        list,
      ]),
    ]),
  );
  refresh();
  return done.future;
}
