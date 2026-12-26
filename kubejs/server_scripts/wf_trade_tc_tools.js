// WarFactions (WF6) 12-21, reworked 12-25: villager trades never show vanilla tools or weapons (user: "I'd prefer them to just
// be tinker's tools"). As a trade screen opens, each offer whose result is a plain vanilla sword / axe / pickaxe / shovel /
// hoe / bow / crossbow is swapped for the Tinkers tool of the same kind and tier, enchantments and price kept - the same swap
// wf_tool_convert.js does once an item reaches the player (wftcConvert). Runs before the offers are sent to the client, and
// is saved on the villager, so it happens once per offer and covers villagers met before.
// 12-25: the first version changed menu.getOffers(), but Item Obliterator hands out a filtered COPY of the list there, so
// nothing changed. The villager's own list is changed now. The trader mod's people (job mca:adventurer, "Traveler") and
// wandering traders are left alone. Rhino: var only.
var $WfttOffer = Java.loadClass('net.minecraft.world.item.trading.MerchantOffer');
var $WfttMenu = Java.loadClass('net.minecraft.world.inventory.MerchantMenu');
var $WfttVillager = Java.loadClass('net.minecraft.world.entity.npc.Villager');
var $WfttReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var WFTT_LOGGED = 0;

// the villager this player is trading with
function wfttTrader(player) {
  var list = player.level.getEntitiesOfClass($WfttVillager, player.getBoundingBox().inflate(16));
  for (var i = 0; i < list.size(); i++) {
    var v = list.get(i), tp = v.getTradingPlayer();
    if (tp && String(tp.uuid) === String(player.uuid)) return v;
  }
  return null;
}

function wfttSwap(offers) {
  var n = 0;
  for (var i = 0; i < offers.size(); i++) {
    var o = offers.get(i), conv = wftcConvert(o.getResult());
    if (!conv) continue;
    var no = new $WfttOffer(o.getItemCostA(), o.getItemCostB(), conv, o.getUses(), o.getMaxUses(), o.getXp(),
      o.getPriceMultiplier(), o.getDemand());
    try { no.setSpecialPriceDiff(o.getSpecialPriceDiff()); } catch (err) {}
    offers.set(i, no);
    n++;
  }
  return n;
}

PlayerEvents.inventoryOpened(function (event) {
  try {
    if (!(event.inventoryContainer instanceof $WfttMenu) || typeof wftcConvert !== 'function') return;
    var v = wfttTrader(event.player);
    if (!v) return;
    var job = String($WfttReg.VILLAGER_PROFESSION.getKey(v.getVillagerData().getProfession()));
    if (job === 'mca:adventurer') return;
    var n = wfttSwap(v.getOffers());
    if (n > 0 && WFTT_LOGGED++ < 20) console.info('[wf_trade_tc_tools] ' + job + ': ' + n + ' trade(s) now sell Tinkers tools');
  } catch (err) { console.warn('[wf_trade_tc_tools] ' + err); }
});
