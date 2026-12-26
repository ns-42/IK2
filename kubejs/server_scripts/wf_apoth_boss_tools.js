// WarFactions (WF6): Apotheosis boss weapons as real Tinkers' Construct tools.
// The boss gear sets (kubejs/data/apotheosis/gear_sets/warfactions, restored from Industrial Knights with Tinkers weapons
// in place of the old mod swords) give bosses a bare Tinkers tool tagged custom_data {wf_tc:{tier}}. When the boss joins
// the world this builds the tool from materials for that tier and keeps whatever Apotheosis put on the stack
// (affixes, rarity, name, enchantments, sockets). Melee: head + handle; bows: head-less, limbs + grip by tier.
// Rhino: var only.
var $AbIMod = Java.loadClass('slimeknights.tconstruct.library.tools.item.IModifiable');
var $AbTBH = Java.loadClass('slimeknights.tconstruct.library.tools.helper.ToolBuildHandler');
var $AbMatNBT = Java.loadClass('slimeknights.tconstruct.library.tools.nbt.MaterialNBT');
var $AbMatVar = Java.loadClass('slimeknights.tconstruct.library.materials.definition.MaterialVariant');
var $AbMatId = Java.loadClass('slimeknights.tconstruct.library.materials.definition.MaterialId');
var $AbMatReg = Java.loadClass('slimeknights.tconstruct.library.materials.MaterialRegistry');
var $AbIMat = Java.loadClass('slimeknights.tconstruct.library.materials.definition.IMaterial');
var $AbTMH = Java.loadClass('slimeknights.tconstruct.library.tools.definition.module.material.ToolMaterialHook');
var $AbList = Java.loadClass('java.util.ArrayList');
var $AbDC = Java.loadClass('net.minecraft.core.component.DataComponents');
var $AbReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $AbMob = Java.loadClass('net.minecraft.world.entity.Mob');
var $AbCustom = Java.loadClass('net.minecraft.world.item.component.CustomData');

// [material, weight] per Apotheosis world tier. 2026-12-23 (user: bosses are the only mobs that carry high-tier gear; redone
// along the pack's progression): haven = starter, frontier = iron / bronze class, ascent = steel class, summit = above steel,
// pinnacle = the top (the only place manyullyn turns up; nothing above it).
var AB_HEADS = {
  haven:    [['tconstruct:flint', 2], ['tconstruct:copper', 3], ['tconstruct:bone', 1], ['tconstruct:rock', 1], ['tconstruct:iron', 1]],
  frontier: [['tconstruct:iron', 3], ['tconstruct:bronze', 3], ['tconstruct:copper', 1], ['tconstruct:pig_iron', 1], ['tconstruct:rose_gold', 1],
             ['tcompat:brass', 1], ['tconstruct:silver', 1]],
  ascent:   [['tconstruct:steel', 4], ['warfactions:darkened_steel', 1], ['warfactions:gilded_steel', 1], ['tconstruct:amethyst_bronze', 1],
             ['tconstruct:pig_iron', 1], ['tconstruct:electrum', 1], ['tconstruct:nahuatl', 1]],
  summit:   [['tconstruct:cobalt', 3], ['tconstruct:slimesteel', 2], ['tconstruct:steel', 1], ['tconstruct:necronium', 1],
             ['tcompat:dragon_bone', 1], ['tconstruct:hepatizon', 1]],
  pinnacle: [['tconstruct:hepatizon', 3], ['tconstruct:queens_slime', 2], ['tconstruct:manyullyn', 2], ['tconstruct:cinderslime', 1],
             ['tconstruct:blazing_bone', 1], ['tconstruct:cobalt', 1]]   // 22:32 (user): manyullyn is the max on bosses - no dragonsteel
};
var AB_HANDLES = {
  haven: [['tconstruct:wood', 3], ['tconstruct:bone', 1]],
  frontier: [['tconstruct:wood', 2], ['tconstruct:bone', 1], ['tconstruct:iron', 1]],
  ascent: [['tconstruct:iron', 1], ['tconstruct:wood', 1], ['tconstruct:slimewood', 1], ['tconstruct:steel', 1]],
  summit: [['tconstruct:cobalt', 1], ['tconstruct:iron', 1], ['tconstruct:steel', 2]],
  pinnacle: [['tconstruct:cobalt', 1], ['tconstruct:hepatizon', 1], ['tconstruct:steel', 1]]
};
var AB_LIMBS = {
  haven: [['tconstruct:wood', 1]], frontier: [['tconstruct:wood', 2], ['tconstruct:bone', 1]],
  ascent: [['tconstruct:slimewood', 1], ['tconstruct:wood', 1]], summit: [['tconstruct:slimewood', 2], ['tconstruct:bone', 1]],
  pinnacle: [['tconstruct:slimewood', 1], ['tconstruct:blazewood', 1]]
};
// components on the bare stack that are ours / Tinkers' own and must not be copied onto the built tool
var AB_SKIP = /^(minecraft:(custom_data|damage|max_damage|attribute_modifiers|tool|unbreakable)|tconstruct:.*)$/;

function abW(list) {
  var t = 0, i; for (i = 0; i < list.length; i++) t += list[i][1];
  var r = Math.random() * t; for (i = 0; i < list.length; i++) { r -= list[i][1]; if (r < 0) return list[i][0]; }
  return list[list.length - 1][0];
}
function abValid(m) {
  try { return $AbMatReg.getMaterial(new $AbMatId(m)) !== $AbIMat.UNKNOWN; } catch (err) { return false; }
}
function abPick(table, tier, fallback) {
  var list = (table[tier] || []).filter(function (e) { return abValid(e[0]); });
  return list.length ? abW(list) : fallback;
}
function abVar(m) { return $AbMatVar['of(slimeknights.tconstruct.library.materials.definition.MaterialVariantId)'](new $AbMatId(m)); }

function abBuild(item, tier) {
  var stats = $AbTMH.stats(item.getToolDefinition());
  var head = abPick(AB_HEADS, tier, 'tconstruct:iron'), handle = abPick(AB_HANDLES, tier, 'tconstruct:wood');
  var limb = abPick(AB_LIMBS, tier, 'tconstruct:wood');
  var mats = new $AbList();
  for (var i = 0; i < stats.size(); i++) {
    var st = String(stats.get(i)), m;
    if (st.indexOf('bowstring') >= 0) m = 'tconstruct:string';
    else if (st.indexOf('limb') >= 0 || st.indexOf('grip') >= 0) m = limb;
    else if (st.indexOf('head') >= 0) m = head;
    else m = handle;
    mats.add(abVar(m));
  }
  return $AbTBH.buildItemFromMaterials(item, new $AbMatNBT(mats));
}

function abFix(e, slot) {
  var s = e.getItemBySlot(slot);
  if (!s || s.isEmpty() || !(s.item instanceof $AbIMod)) return;
  var cd = s.get($AbDC.CUSTOM_DATA);
  if (!cd) return;
  var tag = cd.copyTag();
  if (!tag.contains('wf_tc')) return;
  var tier = String(tag.getCompound('wf_tc').getString('tier'));
  var built = abBuild(s.item, tier);
  if (!built || built.isEmpty()) return;
  // carry over everything Apotheosis added (affixes, rarity, name, enchantments, sockets ...)
  s.getComponentsPatch().entrySet().forEach(function (en) {
    var key = String($AbReg.DATA_COMPONENT_TYPE.getKey(en.getKey()));
    if (AB_SKIP.test(key) || !en.getValue().isPresent()) return;
    try { wfSetComp(built, en.getKey(), en.getValue().get()); } catch (err) { }
  });
  tag.remove('wf_tc');
  if (!tag.isEmpty()) wfSetComp(built, $AbDC.CUSTOM_DATA, $AbCustom.of(tag));
  e.setItemSlot(slot, built);
}

// 2026-12-14: the vanilla-tool swap below used to run on every mob. Now: Apotheosis bosses get the full swap;
// pillagers get a Tinkers crossbow (they shoot it via wf_hostility's TinkerCrossbowGoal - without that mod they would
// fall back to melee); piglins keep a vanilla crossbow (their AI only works with that) and get one back if converted.
var $AbPillager = Java.loadClass('net.minecraft.world.entity.monster.Pillager');
var $AbPiglin = Java.loadClass('net.minecraft.world.entity.monster.piglin.AbstractPiglin');
var AB_TC_XBOW_AI = Platform.isLoaded('wf_hostility');

EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (!(e instanceof $AbMob) || e.level.isClientSide()) return;
  var pd = e.persistentData;
  var boss = pd.contains('apoth.boss') || pd.contains('apoth.miniboss');
  var piglin = e instanceof $AbPiglin;
  var pillager = e instanceof $AbPillager;
  // without wf_hostility a pillager can't fire a Tinkers crossbow: treat it like a piglin then
  var vanillaXbow = piglin || (pillager && !AB_TC_XBOW_AI);
  ['mainhand', 'offhand'].forEach(function (slot) {
    try { abFix(e, slot); } catch (err) { console.warn('[wf_apoth_boss_tools] ' + slot + ': ' + err); }
    // 2026-12-11: bosses from Apotheosis' own gear sets still spawn with vanilla tools - same swap as for the player
    // (wf_tool_convert.js), affixes kept. Bosses only (2026-12-14), plus pillager crossbows.
    try {
      var held = e.getItemBySlot(slot);
      var hid = String(held.id);
      if (pillager && !vanillaXbow && hid === 'minecraft:crossbow' && typeof wftcConvert === 'function') {
        var tc = wftcConvert(held);
        if (tc) e.setItemSlot(slot, tc);
        return;
      }
      if (vanillaXbow && hid === 'tconstruct:crossbow') {
        // give the vanilla crossbow back (enchantments kept)
        var back = Item.of('minecraft:crossbow');
        try {
          var ench = held.get($AbDC.ENCHANTMENTS);
          if (ench && !ench.isEmpty()) back.set($AbDC.ENCHANTMENTS, ench);
        } catch (errE) {}
        e.setItemSlot(slot, back);
        return;
      }
      if (!boss || typeof wftcConvert !== 'function') return;
      if (vanillaXbow && hid === 'minecraft:crossbow') return;
      var conv = wftcConvert(held, true);   // 12-23: a boss's diamond / netherite tool becomes its above-steel equal, not loot-grade iron
      if (conv) e.setItemSlot(slot, conv);
    } catch (err2) { console.warn('[wf_apoth_boss_tools] vanilla ' + slot + ': ' + err2); }
  });
});
