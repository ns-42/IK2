// WarFactions (WF6): Tinkers' Construct makes every tool and weapon.
// Every other mod's pickaxes, axes, shovels, hoes, swords, spears, bows and crossbows lose their
// recipes (crafting, smithing upgrades, Create, anything) and are hidden in JEI. Just Hammers and
// Simple Excavators go entirely (Tinkers has the sledge hammer, vein hammer and excavator).
// Kept: Tinkers items, knives (c:tools/knife), Create's tools, Iron's Spells / Iron's Artifice gear, and utility tools that are in none of
// these tags (shears, wrenches, fishing rods...). Existing items still work; loot can still drop them.
// Rhino: var only.
var WFT_SOURCE_TAGS = ['minecraft:pickaxes', 'minecraft:axes', 'minecraft:shovels', 'minecraft:hoes', 'minecraft:swords',
  'c:tools/mining_tool', 'c:tools/melee_weapon', 'c:tools/bow', 'c:tools/crossbow', 'c:tools/spear',
  'c:tools/pickaxe', 'c:tools/axe', 'c:tools/shovel', 'c:tools/hoe', 'c:tools/sword', 'c:tools/paxel'];
var WFT_GONE_MODS = ['justhammers', 'simpleexcavators'];
// spell weapons stay; tinker_rapier / tinkers_tools / tinkers_katanas are the pack's ports of Tinkers add-ons (rapier,
// estoc, shovel, hoe, shortbow, katanas) - Tinkers tools, so they must keep their recipes
// utility weapons that are progression, not gear: Mystical Agriculture's soul-collecting daggers, the fishing harpoon
// 12-16 (user): the Aether's one-of-a-kind dungeon rewards come through as themselves
var WFT_KEEP_IDS = /soulium_dagger$|^createfisheryindustry:harpoon$|^supplementaries:wrench$|^aether:(flaming_sword|lightning_sword|holy_sword|vampire_blade|pig_slayer|phoenix_bow|valkyrie_lance|hammer_of_kingbdogz)$|^deep_aether:storm_sword$/;   // 12-16: storm bow + blade of luck removed (user)
// construct_arsenal / additionalweaponry / tinkers_things: longsword, quarterstaff, cutlass, halberd from wf_tinker_arms (Tinkers tools too)
var WFT_KEEP_MODS = ['tconstruct', 'create', 'irons_spellbooks', 'irons_artifice', 'tinker_rapier', 'tinkers_tools', 'tinkers_katanas',
  'construct_arsenal', 'additionalweaponry', 'tinkers_things'];

function wftIds(event, tag) {
  var out = [];
  try { event.get(tag).getObjectIds().forEach(function (rl) { out.push(String(rl)); }); } catch (e) {}
  return out;
}

ServerEvents.tags('item', function (event) {
  var keep = {}, pick = {}, n = 0;
  wftIds(event, 'c:tools/knife').concat(wftIds(event, 'c:tools/knives')).forEach(function (id) { keep[id] = true; });
  WFT_SOURCE_TAGS.forEach(function (tag) { wftIds(event, tag).forEach(function (id) { pick[id] = true; }); });
  WFT_GONE_MODS.forEach(function (mod) {
    if (!Platform.isLoaded(mod)) return;
    try { Ingredient.of('@' + mod).itemIds.forEach(function (id) { pick[String(id)] = true; }); } catch (e) {}
  });
  Object.keys(pick).forEach(function (id) {
    var ns = id.split(':')[0];
    if (keep[id] || WFT_KEEP_MODS.indexOf(ns) >= 0 || id.indexOf('knife') >= 0) return;
    if (WFT_KEEP_IDS.test(id)) return;
    event.add('warfactions:non_tinkers_tools', id);
    event.add('wf_core:jei_hidden', id);
    event.add('c:hidden_from_recipe_viewers', id);
    n++;
  });
  console.info('[wf_tinkers_only_tools] ' + n + ' non-Tinkers tools and weapons tagged');
});

ServerEvents.recipes(function (event) {
  try { event.remove({ output: '#warfactions:non_tinkers_tools' }); } catch (e) { console.warn('[wf_tinkers_only_tools] ' + e); }
  // Just Hammers / Simple Excavators: nothing of theirs should be craftable at all
  WFT_GONE_MODS.forEach(function (mod) { if (Platform.isLoaded(mod)) event.remove({ mod: mod }); });
});
