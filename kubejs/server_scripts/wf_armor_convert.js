// WarFactions 3: vanilla-style metal armor is gone. Every metal now has a Knights & Heraldry mail set
// (wf_knights) that takes K&H attachments (helmets, cuirasses, spaulders, gauntlets, cuisses, sabatons ...).
// Old armor that still turns up (mob spawns, loot, old inventories) is swapped for the matching mail piece,
// keeping enchantments, trims, names and relative durability. Steel = the Knights & Heraldry mail set.
// NOTE: KubeJS runs on Rhino, which hoists const/let to the whole script rather than to the
// block, so two `const r` in different functions of one file is a redeclaration error at
// runtime - thrown once per mob spawn, with the stack written to the log. Everything here
// uses var, which may legally be redeclared; keep it that way.
var WF_ARMOR_MAP = {
 "minecraft:chainmail_helmet": "wf_knights:iron_mail_coif",
 "minecraft:chainmail_chestplate": "wf_knights:iron_hauberk",
 "minecraft:chainmail_leggings": "wf_knights:iron_mail_breeches",
 "minecraft:chainmail_boots": "wf_knights:iron_mail_boots",
 "minecraft:iron_helmet": "wf_knights:iron_mail_coif",
 "minecraft:iron_chestplate": "wf_knights:iron_hauberk",
 "minecraft:iron_leggings": "wf_knights:iron_mail_breeches",
 "minecraft:iron_boots": "wf_knights:iron_mail_boots",
 "minecraft:golden_helmet": "wf_knights:gold_mail_coif",
 "minecraft:golden_chestplate": "wf_knights:gold_hauberk",
 "minecraft:golden_leggings": "wf_knights:gold_mail_breeches",
 "minecraft:golden_boots": "wf_knights:gold_mail_boots",
 "minecraft:diamond_helmet": "wf_knights:diamond_mail_coif",
 "minecraft:diamond_chestplate": "wf_knights:diamond_hauberk",
 "minecraft:diamond_leggings": "wf_knights:diamond_mail_breeches",
 "minecraft:diamond_boots": "wf_knights:diamond_mail_boots",
 "minecraft:netherite_helmet": "wf_knights:netherite_mail_coif",
 "minecraft:netherite_chestplate": "wf_knights:netherite_hauberk",
 "minecraft:netherite_leggings": "wf_knights:netherite_mail_breeches",
 "minecraft:netherite_boots": "wf_knights:netherite_mail_boots",
 "create_sa:copper_helmet": "wf_knights:copper_mail_coif",
 "create_sa:copper_chestplate": "wf_knights:copper_hauberk",
 "create_sa:copper_leggings": "wf_knights:copper_mail_breeches",
 "create_sa:copper_boots": "wf_knights:copper_mail_boots",
 "create_sa:zinc_helmet": "wf_knights:zinc_mail_coif",
 "create_sa:zinc_chestplate": "wf_knights:zinc_hauberk",
 "create_sa:zinc_leggings": "wf_knights:zinc_mail_breeches",
 "create_sa:zinc_boots": "wf_knights:zinc_mail_boots",
 "create_sa:brass_helmet": "wf_knights:brass_mail_coif",
 "create_sa:brass_chestplate": "wf_knights:brass_hauberk",
 "create_sa:brass_leggings": "wf_knights:brass_mail_breeches",
 "create_sa:brass_boots": "wf_knights:brass_mail_boots",
 "alloyed:steel_helmet": "knightsheraldry:mail_coif",
 "alloyed:steel_chestplate": "knightsheraldry:hauberk",
 "alloyed:steel_leggings": "knightsheraldry:mail_breeches",
 "alloyed:steel_boots": "knightsheraldry:mail_boots",
 "wf_metalweapons:bronze_helmet": "wf_knights:bronze_mail_coif",
 "wf_metalweapons:bronze_chestplate": "wf_knights:bronze_hauberk",
 "wf_metalweapons:bronze_leggings": "wf_knights:bronze_mail_breeches",
 "wf_metalweapons:bronze_boots": "wf_knights:bronze_mail_boots",
 "wf_metalweapons:darkened_steel_helmet": "wf_knights:darkened_steel_mail_coif",
 "wf_metalweapons:darkened_steel_chestplate": "wf_knights:darkened_steel_hauberk",
 "wf_metalweapons:darkened_steel_leggings": "wf_knights:darkened_steel_mail_breeches",
 "wf_metalweapons:darkened_steel_boots": "wf_knights:darkened_steel_mail_boots",
 "wf_metalweapons:gilded_steel_helmet": "wf_knights:gilded_steel_mail_coif",
 "wf_metalweapons:gilded_steel_chestplate": "wf_knights:gilded_steel_hauberk",
 "wf_metalweapons:gilded_steel_leggings": "wf_knights:gilded_steel_mail_breeches",
 "wf_metalweapons:gilded_steel_boots": "wf_knights:gilded_steel_mail_boots"
};

// 2027-01-01: applyComponents() is hidden from scripts by KubeJS, so the line that kept enchantments, trims, names and
// Apotheosis affixes failed silently and converted armour lost them. patch() is KubeJS's own name for it. Wear is scaled
// below; the armour values stay the mail's own; an old structure's leftover {Damage:0} is dropped.
var $WfacReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var WFAC_SKIP = /^minecraft:(damage|max_damage|attribute_modifiers|custom_data)$/;
var WFAC_WARNED = false;
function wfacCopy(from, to) {
  try {
    to.patch(from.getComponentsPatch().forget(function (type) { return WFAC_SKIP.test(String($WfacReg.DATA_COMPONENT_TYPE.getKey(type))); }));
  } catch (err) { if (!WFAC_WARNED) { WFAC_WARNED = true; console.warn('[wf_armor_convert] components: ' + err); } }
}

function wfConvertArmor(stack) {
  if (!stack || stack.empty) return null;
  var to = WF_ARMOR_MAP[String(stack.id)];
  if (!to) return null;
  var out = Item.of(to);
  wfacCopy(stack, out);
  try {
    if (stack.maxDamage > 0 && out.maxDamage > 0)
      out.setDamageValue(Math.min(out.maxDamage - 1, Math.floor(stack.damageValue / stack.maxDamage * out.maxDamage)))
  } catch (err) {}
  return out
}

// only the old items that are actually registered (some wf_metalweapons armour no longer exists)
function wfArmorIds() {
  return Object.keys(WF_ARMOR_MAP).filter(id => { try { return Item.exists(id) } catch (err) { return false } })
}

ServerEvents.recipes(event => {
  wfArmorIds().forEach(id => {
    // 12-24: not Quark's glint-colour rune recipes (their sample result is an enchanted iron chestplate)
    event.remove({ output: id, not: { type: 'quark:smithing_rune' } })
    event.remove({ input: id, not: { type: 'quark:smithing_rune' } })
  })
})

// mobs that spawn wearing old armor; item frames (structure decorations) holding it
EntityEvents.spawned(event => {
  var e = event.entity;
  if (!e || e.level.clientSide) return;
  if (!e.living) {
    var type = String(e.type);
    if (type == 'minecraft:item_frame' || type == 'minecraft:glow_item_frame') {
      try {
        var framed = wfConvertArmor(e.getItem());
        if (framed) e.setItem(framed)
      } catch (err) {}
    }
    return;
  }
  ['head', 'chest', 'legs', 'feet'].forEach(slot => {
    try {
      var conv = wfConvertArmor(e.getItemBySlot(slot));
      if (conv) e.setItemSlot(slot, conv)
    } catch (err) {}
  })
})

// loot tables (chests, mobs, fishing, archaeology ...)
LootJS.modifiers(event => {
  var mod = event.addTableModifier(/.*/);
  wfArmorIds().forEach(id => {
    try { mod.modifyLoot(id, stack => wfConvertArmor(stack) || stack) } catch (err) {}
  })
})

// player inventories (old worlds, trades, other mods handing out armor)
function wfConvertInventory(player) {
  var inv = player.inventory;
  for (var i = 0; i < inv.containerSize; i++) {
    var conv = wfConvertArmor(inv.getItem(i));
    if (conv) inv.setItem(i, conv)
  }
}
PlayerEvents.loggedIn(event => wfConvertInventory(event.player))
// event.slot is the inventory *menu* slot (hotbar = 36-44, armour = 5-8), not the Inventory index (hotbar = 0-8,
// armour = 36-39): writing to it landed the converted piece in the wrong slot and duplicated it. Scan instead.
PlayerEvents.inventoryChanged(event => {
  if (!wfConvertArmor(event.item)) return;
  try { wfConvertInventory(event.player) } catch (err) {}
})

// a plain Traveler's Shield: wood shield core, leather cuirass (the materials Tinkers itself shows it with)
function wfacTravelersShield() {
  try {
    var item = Item.of('tconstruct:travelers_shield').item;
    var mats = new $WfgList();
    ['tconstruct:wood', 'tconstruct:leather'].forEach(m => mats.add($WfgMatVar['of(slimeknights.tconstruct.library.materials.definition.MaterialVariantId)'](new $WfgMatId(m))));
    var stack = $WfgTBH.buildItemFromMaterials(item, new $WfgMatNBT(mats));
    return stack && !stack.isEmpty() ? stack : null;
  } catch (err) { return null }
}

// pre-filled structure containers (chests, barrels, trapped chests ...) that hold old armor or the
// vanilla shield: converted the moment someone opens them
PlayerEvents.chestOpened(event => {
  var inv;
  try { inv = event.inventory } catch (err) { return }
  if (!inv) return;
  try {
    for (var i = 0; i < inv.containerSize; i++) {
      var st = inv.getItem(i);
      if (!st || st.empty) continue;
      var conv = wfConvertArmor(st);
      // 2026-12-13: Shield Expansion is gone; a vanilla shield becomes Tinkers' Traveler's Shield (wood core, leather)
      if (!conv && String(st.id) == 'minecraft:shield') conv = wfacTravelersShield()
      if (conv) inv.setItem(i, conv)
    }
  } catch (err) {}
})
