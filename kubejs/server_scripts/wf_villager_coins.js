// WarFactions (WF6): villagers and wandering traders deal in Create Numismatics coins instead of emeralds.
// Every trade that costs or pays emeralds is rewritten the moment a player right-clicks the trader, and again as any
// trade screen opens (MCA villagers such as adventurers trade through their own menu and roll offers late), so it
// covers new villagers, old ones, freshly unlocked levels and modded trades alike.
//   1 emerald       -> 1 bevel (8 spurs)
//   1 emerald block -> 1 cog   (64 spurs)
// Uses, max uses, xp, price multiplier and demand are kept, so discounts and restocks work as before.
// Rhino: var only (no top-level const/let), see the KubeJS notes.
var WF_COIN_MAP = { 'minecraft:emerald': 'numismatics:bevel', 'minecraft:emerald_block': 'numismatics:cog' };
var $WfAbstractVillager = Java.loadClass('net.minecraft.world.entity.npc.AbstractVillager');
var $WfItemCost = Java.loadClass('net.minecraft.world.item.trading.ItemCost');
var $WfMerchantOffer = Java.loadClass('net.minecraft.world.item.trading.MerchantOffer');
var $WfOptional = Java.loadClass('java.util.Optional');
var $WfRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WfRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var WF_COIN_WARN = 0;
var WF_COIN_TRACE = 0;   // TEMP 12-12: logs the first 40 conversions so we can see why some trades stay in emeralds
function wfCoinTrace(src, who, offers, changed) {
  if (WF_COIN_TRACE++ >= 40) return;
  var em = 0;
  try { for (var i = 0; i < offers.size(); i++) { var o = offers.get(i); var t = wfCostId(o.getItemCostA()) + ' ' + (o.getItemCostB().isPresent() ? wfCostId(o.getItemCostB().get()) : '-') + ' ' + String($WfRegistries.ITEM.getKey(o.getResult().getItem())); if (t.indexOf('emerald') >= 0) em++; } } catch (e) { em = 'err ' + e; }
  console.info('[wf_villager_coins] ' + src + ' ' + who + ': ' + offers.size() + ' offers, converted ' + changed + ', emerald trades left ' + em);
}

function wfCoinItem(id) { return $WfRegistries.ITEM.get($WfRL.parse(id)); }

function wfCostId(cost) { return String($WfRegistries.ITEM.getKey(cost.item().value())); }

// an ItemCost with emeralds swapped for coins, or null if it holds no emeralds
function wfCoinCost(cost) {
  if (!cost) return null;
  var to = WF_COIN_MAP[wfCostId(cost)];
  return to ? new $WfItemCost(wfCoinItem(to), cost.count()) : null;
}

function wfCoinTrades(trader) {
  return wfCoinOffers(trader.getOffers());   // server side this also rolls the first trades of a brand-new villager
}

function wfCoinOffers(offers) {
  var changed = 0;
  for (var i = 0; i < offers.size(); i++) {
    var o = offers.get(i);
    var a = wfCoinCost(o.getItemCostA());
    var bOpt = o.getItemCostB();
    var b = bOpt.isPresent() ? wfCoinCost(bOpt.get()) : null;
    var res = o.getResult();
    var resTo = res.isEmpty() ? null : WF_COIN_MAP[String($WfRegistries.ITEM.getKey(res.getItem()))];
    if (!a && !b && !resTo) continue;
    var newRes = resTo ? Item.of(resTo, res.getCount()) : res.copy();
    var no = new $WfMerchantOffer(a || o.getItemCostA(), b ? $WfOptional.of(b) : bOpt, newRes,
      o.getUses(), o.getMaxUses(), o.getXp(), o.getPriceMultiplier(), o.getDemand());
    offers.set(i, no);
    changed++;
  }
  return changed;
}

function wfCoinTrader(entity) {
  if (!entity || !(entity instanceof $WfAbstractVillager)) return;
  if (wfLevel(entity).isClientSide()) return;
  try { var offs = entity.getOffers(); wfCoinTrace('click', String(entity.type), offs, wfCoinOffers(offs)); }
  catch (err) { if (WF_COIN_WARN++ < 5) console.warn('[wf_villager_coins] ' + err); }
}

ItemEvents.entityInteracted(function (event) {
  if (WF_COIN_TRACE < 40 && event.target && !(event.target instanceof $WfAbstractVillager) && String(event.target.type).toLowerCase().indexOf('villager') >= 0) console.info('[wf_villager_coins] skipped non-AbstractVillager ' + event.target.type);
  wfCoinTrader(event.target);
});


// TEMP 12-12: a trade screen that opens with no offers (the Fletcher) logs why: the trader's profession and level, and
// for every level of that profession the trade listings the game holds (after every mod's changes) and what each one
// produces for this villager right now.
var $WfVillagerTrades = Java.loadClass('net.minecraft.world.entity.npc.VillagerTrades');
var $WfVillagerCls = Java.loadClass('net.minecraft.world.entity.npc.Villager');
var WF_EMPTY_DIAG = 0;
function wfEmptyDiag(player) {
  if (WF_EMPTY_DIAG++ >= 6) return;
  var lvl = player.level, box = player.getBoundingBox().inflate(12);
  var list = lvl.getEntitiesOfClass($WfVillagerCls, box);
  for (var i = 0; i < list.size(); i++) {
    var v = list.get(i);
    var tp = v.getTradingPlayer();
    if (!tp || String(tp.uuid) !== String(player.uuid)) continue;
    var data = v.getVillagerData(), prof = data.getProfession();
    var profId = String($WfRegistries.VILLAGER_PROFESSION.getKey(prof));
    console.info('[wf_villager_coins] EMPTY trader ' + v.type + ' profession ' + profId + ' level ' + data.getLevel() + ' offers ' + v.getOffers().size());
    return;   // the per-level listing read (TRADES.get) threw a ClassCastException through Rhino's map wrapper
    var byLevel = $WfVillagerTrades.TRADES.get(prof);
    if (!byLevel) { console.info('[wf_villager_coins]   no VillagerTrades entry for ' + profId); return; }
    for (var L = 1; L <= 5; L++) {
      var arr = byLevel.get(L);
      if (!arr) { console.info('[wf_villager_coins]   level ' + L + ': none'); continue; }
      var parts = [];
      for (var k = 0; k < arr.length; k++) {
        var out = '?';
        try { var o = arr[k].getOffer(v, lvl.getRandom()); out = o ? (wfCostId(o.getItemCostA()) + ' -> ' + String($WfRegistries.ITEM.getKey(o.getResult().getItem())) + ' x' + o.getResult().getCount()) : 'null'; }
        catch (e) { out = 'ERR ' + e; }
        parts.push(String(arr[k]).split('@')[0].replace(/^.*\./, '') + '{' + out + '}');
      }
      console.info('[wf_villager_coins]   level ' + L + ' (' + arr.length + '): ' + parts.join(' | '));
    }
    return;
  }
  console.info('[wf_villager_coins] EMPTY trade screen, no villager trading with ' + player.username + ' nearby');
}

// any trade screen (MCA's trade button, other mods' merchants): offers are sent to the client right after this
var $WfMerchantMenu = Java.loadClass('net.minecraft.world.inventory.MerchantMenu');
PlayerEvents.inventoryOpened(function (event) {
  var menu;
  try { menu = event.inventoryContainer; } catch (err) { if (WF_COIN_TRACE++ < 40) console.info('[wf_villager_coins] no inventoryContainer: ' + err); return; }
  if (menu && WF_COIN_TRACE < 40 && !(menu instanceof $WfMerchantMenu) && String(menu).toLowerCase().indexOf('trad') >= 0) console.info('[wf_villager_coins] non-MerchantMenu trade screen ' + menu);
  if (!menu || !(menu instanceof $WfMerchantMenu) || event.player.level.isClientSide()) return;
  try { var mo = menu.getOffers(); wfCoinTrace('menu', String(menu), mo, wfCoinOffers(mo)); if (mo.size() === 0) wfEmptyDiag(event.player); }
  catch (err) { if (WF_COIN_WARN++ < 5) console.warn('[wf_villager_coins] menu: ' + err); }
});
