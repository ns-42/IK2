// WarFactions (WF6): mob weapons and scavenged gear (after the Industrial Knights mob gear).
//  - Every mob that spawns holding a vanilla sword, axe, shovel, pickaxe or hoe gets the Tinkers' Construct tool of the
//    same kind instead: head in the matching material (wood, stone, rose gold for gold, iron, cobalt for diamond,
//    manyullyn for netherite), wooden handle. Skeletons, strays, bogged and illusioners get a wooden Tinkers shortbow
//    for their vanilla bow (the wf_tweaks mod teaches their AI to draw it; without that mod they keep the vanilla bow).
//    Crossbows and tridents stay vanilla - pillager, piglin and drowned AI only works with those.
//  - Zombies and skeletons wear scavenged cloth: each slot rolled on its own and dyed its own drab colour (Knights &
//    Heraldry quilted coif, gambeson or arming doublet, gambeson breeches or arming hose, gambeson boots), so a zombie
//    turns up in one boot and a filthy gambeson rather than a matching set. A third of empty-handed zombies carry a
//    scrap Tinkers weapon (wood, stone, flint, bone or copper), and three in four skeletons trade their bow for one.
//    Their gear drops 4% of the time.
//  - Quest and bounty mobs (named) get the weapon swap but keep their own clothes; Apotheosis bosses are left alone
//    (their weapons carry affixes). Each mob is geared once (wf_geared).
//  - Ice and Fire's own vanilla-style swords in a mob's hand (the Dread thralls and knights spawn with them) become
//    Tinkers weapons too: dread sword -> iron sword, dread knight sword -> steel cleaver, dragonsteel/dragonbone sword ->
//    steel sword, all on bone handles. 2026-12-29 user: 'a lot of the Dread guys have like vanilla style weapons, which
//    is not good'. The lich staff and the queen's sword and staff stay (their attacks need them). Checked every time a
//    Dread mob is loaded, so the ones already standing in a world are changed as well.
// wfTcTool() is also used by wf_bandits.js. Rhino: var only.
var $WfgIMod = Java.loadClass('slimeknights.tconstruct.library.tools.item.IModifiable');
var $WfgTBH = Java.loadClass('slimeknights.tconstruct.library.tools.helper.ToolBuildHandler');
var $WfgMatNBT = Java.loadClass('slimeknights.tconstruct.library.tools.nbt.MaterialNBT');
var $WfgMatVar = Java.loadClass('slimeknights.tconstruct.library.materials.definition.MaterialVariant');
var $WfgMatId = Java.loadClass('slimeknights.tconstruct.library.materials.definition.MaterialId');
var $WfgTMH = Java.loadClass('slimeknights.tconstruct.library.tools.definition.module.material.ToolMaterialHook');
var $WfgList = Java.loadClass('java.util.ArrayList');
var $WfgMob = Java.loadClass('net.minecraft.world.entity.Mob');

// a Tinkers tool with the given head material; every other part (handle, binding) in the handle material
function wfTcTool(id, head, handle) {
  try {
    var item = Item.of(id).item;
    if (!(item instanceof $WfgIMod)) return null;
    var stats = $WfgTMH.stats(item.getToolDefinition());
    var mats = new $WfgList();
    for (var i = 0; i < stats.size(); i++) {
      var st = String(stats.get(i)), m;
      if (st.indexOf('head') >= 0) m = head;
      else if (st.indexOf('bowstring') >= 0) m = 'tconstruct:string';
      else if (st.indexOf('limb') >= 0 || st.indexOf('grip') >= 0) m = 'tconstruct:wood';
      else m = handle || 'tconstruct:wood';
      // explicit overload: Rhino otherwise picks the inherited LazyMaterial.of(MaterialId), which returns a LazyMaterial
      mats.add($WfgMatVar['of(slimeknights.tconstruct.library.materials.definition.MaterialVariantId)'](new $WfgMatId(m)));
    }
    var stack = $WfgTBH.buildItemFromMaterials(item, new $WfgMatNBT(mats));
    return stack && !stack.isEmpty() ? stack : null;
  } catch (err) { console.warn('[wf_mob_gear] tinkers ' + id + '/' + head + ': ' + err); return null; }
}
function wfgPick(list) { return list[Math.floor(Math.random() * list.length)]; }
function wfgWeighted(list) {
  var t = 0, i; for (i = 0; i < list.length; i++) t += list[i][1];
  var r = Math.random() * t; for (i = 0; i < list.length; i++) { r -= list[i][1]; if (r < 0) return list[i][0]; }
  return list[list.length - 1][0];
}

var WFG_TIER = { wooden: 'tconstruct:wood', stone: 'tconstruct:rock', golden: 'tconstruct:rose_gold', iron: 'tconstruct:iron',
  diamond: 'tconstruct:iron', netherite: 'tconstruct:steel' };   // 12-23 (user): 'I don't think mobs should have anything crazy' - only Apotheosis bosses carry above-steel gear
var WFG_KIND = { sword: 'tconstruct:sword', axe: 'tconstruct:hand_axe', pickaxe: 'tconstruct:pickaxe',
  shovel: Platform.isLoaded('tinkers_tools') ? 'tinkers_tools:shovel' : 'tconstruct:mattock',
  hoe: Platform.isLoaded('tinkers_tools') ? 'tinkers_tools:hoe' : 'tconstruct:kama' };
var WFG_VANILLA = /^minecraft:(wooden|stone|golden|iron|diamond|netherite)_(sword|axe|shovel|pickaxe|hoe)$/;
// Ice and Fire swords a mob may hold -> [Tinkers tool, head material, handle material]
var WFG_IAF = {
  'iceandfire:dread_sword': ['tconstruct:sword', 'tconstruct:iron', 'tconstruct:bone'],
  'iceandfire:dread_knight_sword': ['tconstruct:cleaver', 'tconstruct:steel', 'tconstruct:bone'],
  'iceandfire:dragonsteel_ice_sword': ['tconstruct:sword', 'tconstruct:steel', 'tconstruct:bone'],
  'iceandfire:dragonsteel_fire_sword': ['tconstruct:sword', 'tconstruct:steel', 'tconstruct:bone'],
  'iceandfire:dragonsteel_lightning_sword': ['tconstruct:sword', 'tconstruct:steel', 'tconstruct:bone'],
  'iceandfire:dragonbone_sword': ['tconstruct:sword', 'tconstruct:bone', 'tconstruct:bone'],
  'iceandfire:dragonbone_sword_ice': ['tconstruct:sword', 'tconstruct:bone', 'tconstruct:bone'],
  'iceandfire:dragonbone_sword_fire': ['tconstruct:sword', 'tconstruct:bone', 'tconstruct:bone'],
  'iceandfire:dragonbone_sword_lightning': ['tconstruct:sword', 'tconstruct:bone', 'tconstruct:bone']
};
function wfgConvertIaf(e, slot) {
  var held = e.getItemBySlot(slot);
  if (!held || held.isEmpty()) return;
  var swap = WFG_IAF[String(held.id)];
  if (!swap) return;
  var tool = wfTcTool(swap[0], swap[1], swap[2]);
  if (tool) e.setItemSlot(slot, tool);
}

var $WfgSkel = Java.loadClass('net.minecraft.world.entity.monster.AbstractSkeleton');
var $WfgIllu = Java.loadClass('net.minecraft.world.entity.monster.Illusioner');
var WFG_MOB_BOW = Platform.isLoaded('tinkers_tools') ? 'tinkers_tools:shortbow' : 'tconstruct:longbow';
function wfgConvertHand(e, slot) {
  var held = e.getItemBySlot(slot);
  if (!held || held.isEmpty()) return;
  if (String(held.id) === 'minecraft:bow') {
    if (Platform.isLoaded('wf_tweaks') && (e instanceof $WfgSkel || e instanceof $WfgIllu)) {
      var bow = wfTcTool(WFG_MOB_BOW, 'tconstruct:wood', 'tconstruct:wood');
      if (bow) e.setItemSlot(slot, bow);
    }
    return;
  }
  var m = WFG_VANILLA.exec(String(held.id));
  if (!m) return;
  var tool = wfTcTool(WFG_KIND[m[2]], WFG_TIER[m[1]], 'tconstruct:wood');
  if (tool) e.setItemSlot(slot, tool);
}

var WFG_ZOMBIES = ['minecraft:zombie', 'minecraft:husk', 'minecraft:zombie_villager', 'minecraft:drowned'];
var WFG_SKELETONS = ['minecraft:skeleton', 'minecraft:stray', 'minecraft:bogged'];
var WFG_RAG_COLOURS = [5917237, 7035710, 4866100, 4080694, 5592895, 4671303, 6181443, 3748907, 6972755, 4996912];
var WFG_RAGS = {
  head: ['knightsheraldry:quilted_coif'],
  chest: ['knightsheraldry:gambeson', 'knightsheraldry:arming_doublet'],
  legs: ['knightsheraldry:gambeson_breeches', 'knightsheraldry:arming_hose'],
  feet: ['knightsheraldry:gambeson_boots']
};
function wfgRags(e, chance) {
  ['head', 'chest', 'legs', 'feet'].forEach(function (slot) {
    if (Math.random() >= chance) return;
    try { e.setItemSlot(slot, Item.of(wfgPick(WFG_RAGS[slot]) + '[minecraft:dyed_color={rgb:' + wfgPick(WFG_RAG_COLOURS) + '}]')); }
    catch (err) { console.warn('[wf_mob_gear] rags ' + slot + ': ' + err); }
  });
}
function wfgDrops(e, chance) {
  ['head', 'chest', 'legs', 'feet', 'mainhand', 'offhand'].forEach(function (s) { try { e.setDropChance(s, chance); } catch (err) {} });
}
function wfgScrapWeapon() {
  return wfTcTool(wfgWeighted([['tconstruct:sword', 3], ['tconstruct:hand_axe', 3], ['tconstruct:dagger', 2], ['tconstruct:mattock', 1]]),
    wfgWeighted([['tconstruct:wood', 3], ['tconstruct:rock', 3], ['tconstruct:flint', 2], ['tconstruct:copper', 2], ['tconstruct:bone', 1]]),
    wfgWeighted([['tconstruct:wood', 4], ['tconstruct:bone', 1]]));
}

// Quark's Forgotten carry a second weapon on their back (their own synced slot, not a hand). 2026-12-25 user: 'they should
// have Tinker's weapons anyway'. Runs every time one is loaded, so the ones already in a world are changed too.
var WFG_SHEATHED = null;
try { if (Platform.isLoaded('quark')) WFG_SHEATHED = Java.loadClass('org.violetmoon.quark.content.mobs.entity.Forgotten').SHEATHED_ITEM; }
catch (err) { console.warn('[wf_mob_gear] forgotten: ' + err); }
function wfgForgotten(e) {
  if (!WFG_SHEATHED) return;
  try {
    wfgConvertHand(e, 'mainhand');
    var data = e.getEntityData(), id = String(data.get(WFG_SHEATHED).id), tool = null, m = WFG_VANILLA.exec(id);
    if (m) tool = wfTcTool(WFG_KIND[m[2]], WFG_TIER[m[1]], 'tconstruct:wood');
    else if (id === 'minecraft:bow' && Platform.isLoaded('wf_tweaks')) tool = wfTcTool(WFG_MOB_BOW, 'tconstruct:wood', 'tconstruct:wood');
    if (tool) data.set(WFG_SHEATHED, tool);
  } catch (err) { console.warn('[wf_mob_gear] forgotten: ' + err); }
}

EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (!(e instanceof $WfgMob) || e.level.isClientSide()) return;
  if (String(e.type) === 'quark:forgotten') wfgForgotten(e);
  if (String(e.type).indexOf('iceandfire:dread_') === 0) {
    try { wfgConvertIaf(e, 'mainhand'); wfgConvertIaf(e, 'offhand'); } catch (err) { console.warn('[wf_mob_gear] dread ' + e.type + ': ' + err); }
  }
  var pd = e.persistentData;
  if (pd.getBoolean('wf_geared')) return;
  pd.putBoolean('wf_geared', true);
  if (pd.contains('apoth.boss') || pd.contains('apoth.miniboss')) return;
  try {
    // weapons: every mob, quest and bounty mobs included
    wfgConvertHand(e, 'mainhand');
    wfgConvertHand(e, 'offhand');
    wfgConvertIaf(e, 'mainhand');
    wfgConvertIaf(e, 'offhand');
    // clothes: only the ordinary ones (named quest/bounty mobs come with their own outfit)
    if (e.hasCustomName()) return;
    var type = String(e.type);
    if (WFG_ZOMBIES.indexOf(type) >= 0) {
      if (type !== 'minecraft:drowned' && e.mainHandItem.isEmpty() && Math.random() < 0.33) {
        var w = wfgScrapWeapon(); if (w) e.setItemSlot('mainhand', w);
      }
      wfgRags(e, 0.22);
      wfgDrops(e, 0.04);
    } else if (WFG_SKELETONS.indexOf(type) >= 0) {
      // 2026-12-11 user: three in four skeletons fight in melee - the bow swapped for a scrap weapon (the skeleton AI
      // switches to its melee goal on its own when the main hand isn't a bow)
      if (Math.random() < 0.75) { var sw = wfgScrapWeapon(); if (sw) e.setItemSlot('mainhand', sw); }
      wfgRags(e, 0.18);
      wfgDrops(e, 0.04);
    }
  } catch (err) { console.warn('[wf_mob_gear] ' + e.type + ': ' + err); }
});
