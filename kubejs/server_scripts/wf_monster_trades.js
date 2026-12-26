// WarFactions (WF6): the goblin and ogre weapons, armour, bombs and the ogre merchant's backpack are removed by Item
// Obliterator (config/item_obliterator.json5). The mobs keep using them (ogres still swing their clubs and spears, goblin
// engineers still throw bombs), but none of it should ever reach a player:
//  - trades: any offer that buys or sells one is taken out when a trade screen opens (Ogre Merchant's random backpack,
//    the Ogre Lord's shop, any villager). Done as the menu opens, before the offers are sent to the player.
//  - drops: mobs never drop the ones they carry (drop chance 0), and loot tables lose them.
// Note: the Ogre Lord remembers one-off purchases by position in his list; with his gear gone the positions shift, so his
// remaining one-off items (stomach) can be bought again. Rhino: var only.
var WFMT_GONE = ["goblins_tyranny:bomb", "goblins_tyranny:fire_bomb", "goblins_tyranny:gaz_bomb", "goblins_tyranny:bomb_bag", "kingsandmonsters:ogre_merchant_backpack", "goblins_tyranny:goblin_sword", "goblins_tyranny:goblin_axe", "goblins_tyranny:goblin_mace", "goblins_tyranny:goblin_upgraded_mace", "goblins_tyranny:goblin_spear", "goblins_tyranny:goblin_shield", "goblins_tyranny:blue_loincloth_chestplate", "goblins_tyranny:purple_loincloth_chestplate", "goblins_tyranny:red_loincloth_chestplate", "goblins_tyranny:mushroom_hat_helmet", "goblins_tyranny:goblins_prototype_chestplate", "goblins_tyranny:upgraded_prototype_chestplate", "goblins_tyranny:reinforced_prototype_helmet", "goblins_tyranny:reinforced_prototype_chestplate", "goblins_tyranny:reinforced_prototype_leggings", "goblins_tyranny:reinforced_prototype_boots", "kingsandmonsters:bog_iron_sword", "kingsandmonsters:bog_iron_axe", "kingsandmonsters:bog_iron_pickaxe", "kingsandmonsters:bog_iron_shovel", "kingsandmonsters:bog_iron_hoe", "kingsandmonsters:bogfang_blade", "kingsandmonsters:bone_club", "kingsandmonsters:hunters_spear", "kingsandmonsters:kings_cleaver", "kingsandmonsters:ogre_hookblade", "kingsandmonsters:ogre_kings_club", "kingsandmonsters:brute_gauntlets", "kingsandmonsters:buckler", "kingsandmonsters:creative_destroyer", "kingsandmonsters:bog_iron_helmet", "kingsandmonsters:bog_iron_chestplate", "kingsandmonsters:bog_iron_leggings", "kingsandmonsters:bog_iron_boots", "kingsandmonsters:blackhide_helmet", "kingsandmonsters:blackhide_chestplate", "kingsandmonsters:blackhide_leggings", "kingsandmonsters:blackhide_boots", "kingsandmonsters:boghide_helmet", "kingsandmonsters:boghide_chestplate", "kingsandmonsters:boghide_leggings", "kingsandmonsters:boghide_boots", "kingsandmonsters:bogsteel_chestplate", "kingsandmonsters:brutes_helm", "kingsandmonsters:candle_helmet", "kingsandmonsters:ogre_kings_crown", "kingsandmonsters:ogre_loincloth", "kingsandmonsters:padded_earmuffs"];
var WFMT_SET = {};
WFMT_GONE.forEach(function (id) { WFMT_SET[id] = true; });
var $WfmtMenu = Java.loadClass('net.minecraft.world.inventory.MerchantMenu');
var $WfmtMob = Java.loadClass('net.minecraft.world.entity.Mob');
var $WfmtSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
var $WfmtReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');

function wfmtGone(stack) {
  try { return !!stack && !stack.isEmpty() && WFMT_SET[String($WfmtReg.ITEM.getKey(stack.getItem()))] === true; } catch (e) { return false; }
}

PlayerEvents.inventoryOpened(function (event) {
  var menu = event.inventoryContainer;
  if (!(menu instanceof $WfmtMenu)) return;
  try {
    var offers = menu.getOffers();
    if (!offers) return;
    for (var i = offers.size() - 1; i >= 0; i--) {
      var o = offers.get(i);
      if (wfmtGone(o.getResult()) || wfmtGone(o.getBaseCostA()) || wfmtGone(o.getCostB())) offers.remove(i);
    }
  } catch (err) { console.warn('[wf_monster_trades] ' + err); }
});

// mobs spawned holding or wearing removed gear never drop it
EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (!(e instanceof $WfmtMob) || e.level.isClientSide()) return;
  try {
    $WfmtSlot.values().forEach(function (slot) {
      if (wfmtGone(e.getItemBySlot(slot))) e.setDropChance(slot, 0.0);
    });
  } catch (err) {}
});

// loot tables (mob drops, chests)
LootJS.modifiers(function (event) {
  var mod = event.addTableModifier(/.*/);
  // only ids that still exist: one unknown id makes LootJS drop this whole modifier
  WFMT_GONE.forEach(function (id) { if (!Item.exists(id)) return; try { mod.removeLoot(id); } catch (err) {} });
});
