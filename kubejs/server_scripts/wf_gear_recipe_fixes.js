// WarFactions (WF6): recipes that ask for gear this pack removed (vanilla swords, tools, bows, armour, other mods'
// tools - wf_tinkers_only_tools.js / wf_no_vanilla_gear.js) take the pack's equivalent instead: sword -> Tinkers sword,
// pickaxe -> Tinkers pickaxe, axe -> hand axe, shovel / hoe -> Tinkers' Tools shovel / hoe, bow -> longbow, crossbow ->
// Tinkers crossbow, leather armour -> the Knights & Heraldry padded cloth piece, metal armour -> the matching mail piece.
// Any material of the Tinkers tool works.
//  1. WFGF: the recipes found by checking every recipe on 2026-12-08 (cooking pot, Apotheosis salvaging table, Mystical
//     Agriculture harvester / seed reprocessor / soulium dagger, dispenser, bee nests, backpack tool swapper ...).
//  2. A sweep over every recipe at load: any recipe whose JSON names a removed item (and doesn't make one) gets the same
//     swap, so recipe types the first check couldn't read (cutting boards, Create deployers, modded machines) are
//     covered too. What it touched is written to kubejs/exported/wf_gear_fix_report.json.
//  3. The common tool tags (c:tools/...) get the Tinkers tools, so recipes that ask for "any pickaxe / axe / mining
//     tool / melee weapon" by tag accept them.
// Rhino: var only.
var WFGF_MAP = {
  'alloyed:steel_axe': 'tconstruct:hand_axe',
  'alloyed:steel_boots': 'wf_knights:iron_mail_boots',
  'alloyed:steel_chestplate': 'wf_knights:iron_hauberk',
  'alloyed:steel_helmet': 'wf_knights:iron_mail_coif',
  'alloyed:steel_hoe': 'tinkers_tools:hoe',
  'alloyed:steel_leggings': 'wf_knights:iron_mail_breeches',
  'alloyed:steel_pickaxe': 'tconstruct:pickaxe',
  'alloyed:steel_shovel': 'tinkers_tools:shovel',
  'alloyed:steel_sword': 'tconstruct:sword',
  'create:cardboard_sword': 'tconstruct:sword',
  'create_more_additions:electrum_armor_boots': 'wf_knights:iron_mail_boots',
  'create_more_additions:electrum_armor_chestplate': 'wf_knights:iron_hauberk',
  'create_more_additions:electrum_armor_helmet': 'wf_knights:iron_mail_coif',
  'create_more_additions:electrum_armor_leggings': 'wf_knights:iron_mail_breeches',
  'create_more_additions:electrum_axe': 'tconstruct:hand_axe',
  'create_more_additions:electrum_hoe': 'tinkers_tools:hoe',
  'create_more_additions:electrum_pickaxe': 'tconstruct:pickaxe',
  'create_more_additions:electrum_shovel': 'tinkers_tools:shovel',
  'create_more_additions:electrum_sword': 'tconstruct:sword',
  'create_sa:blazing_axe': 'tconstruct:hand_axe',
  'create_sa:blazing_cleaver': 'tconstruct:sword',
  'create_sa:blazing_pickaxe': 'tconstruct:pickaxe',
  'create_sa:blazing_shovel': 'tinkers_tools:shovel',
  'create_sa:brass_axe': 'tconstruct:hand_axe',
  'create_sa:brass_boots': 'wf_knights:brass_mail_boots',
  'create_sa:brass_chestplate': 'wf_knights:brass_hauberk',
  'create_sa:brass_helmet': 'wf_knights:brass_mail_coif',
  'create_sa:brass_hoe': 'tinkers_tools:hoe',
  'create_sa:brass_leggings': 'wf_knights:brass_mail_breeches',
  'create_sa:brass_pickaxe': 'tconstruct:pickaxe',
  'create_sa:brass_shovel': 'tinkers_tools:shovel',
  'create_sa:brass_sword': 'tconstruct:sword',
  'create_sa:copper_axe': 'tconstruct:hand_axe',
  'create_sa:copper_boots': 'wf_knights:copper_mail_boots',
  'create_sa:copper_chestplate': 'wf_knights:copper_hauberk',
  'create_sa:copper_helmet': 'wf_knights:copper_mail_coif',
  'create_sa:copper_hoe': 'tinkers_tools:hoe',
  'create_sa:copper_leggings': 'wf_knights:copper_mail_breeches',
  'create_sa:copper_pickaxe': 'tconstruct:pickaxe',
  'create_sa:copper_shovel': 'tinkers_tools:shovel',
  'create_sa:copper_sword': 'tconstruct:sword',
  'create_sa:experience_axe': 'tconstruct:hand_axe',
  'create_sa:experience_pickaxe': 'tconstruct:pickaxe',
  'create_sa:experience_shovel': 'tinkers_tools:shovel',
  'create_sa:experience_sword': 'tconstruct:sword',
  'create_sa:rose_quartz_axe': 'tconstruct:hand_axe',
  'create_sa:rose_quartz_pickaxe': 'tconstruct:pickaxe',
  'create_sa:rose_quartz_shovel': 'tinkers_tools:shovel',
  'create_sa:rose_quartz_sword': 'tconstruct:sword',
  'create_sa:zinc_axe': 'tconstruct:hand_axe',
  'create_sa:zinc_boots': 'wf_knights:zinc_mail_boots',
  'create_sa:zinc_chestplate': 'wf_knights:zinc_hauberk',
  'create_sa:zinc_helmet': 'wf_knights:zinc_mail_coif',
  'create_sa:zinc_hoe': 'tinkers_tools:hoe',
  'create_sa:zinc_leggings': 'wf_knights:zinc_mail_breeches',
  'create_sa:zinc_pickaxe': 'tconstruct:pickaxe',
  'create_sa:zinc_shovel': 'tinkers_tools:shovel',
  'create_sa:zinc_sword': 'tconstruct:sword',
  'goblins_tyranny:goblin_sword': 'tconstruct:sword',
  'hybrid_aquatic:coral_axe': 'tconstruct:hand_axe',
  'hybrid_aquatic:coral_blade': 'tconstruct:sword',
  'hybrid_aquatic:coral_hoe': 'tinkers_tools:hoe',
  'hybrid_aquatic:coral_pickaxe': 'tconstruct:pickaxe',
  'hybrid_aquatic:coral_shovel': 'tinkers_tools:shovel',
  'hybrid_aquatic:seashell_axe': 'tconstruct:hand_axe',
  'hybrid_aquatic:seashell_hoe': 'tinkers_tools:hoe',
  'hybrid_aquatic:seashell_pickaxe': 'tconstruct:pickaxe',
  'hybrid_aquatic:seashell_shovel': 'tinkers_tools:shovel',
  'hybrid_aquatic:seashell_spear': 'tconstruct:sword',
  'hybrid_aquatic:turtle_chestplate': 'wf_knights:iron_hauberk',
  'kaleidoscope_cookery:kitchen_shovel': 'tinkers_tools:shovel',
  'kaleidoscope_cookery:sickle': 'tconstruct:sword',
  'kaleidoscope_nether:primitive_machete': 'tconstruct:sword',
  'kingsandmonsters:bog_iron_axe': 'tconstruct:hand_axe',
  'kingsandmonsters:bog_iron_hoe': 'tinkers_tools:hoe',
  'kingsandmonsters:bog_iron_pickaxe': 'tconstruct:pickaxe',
  'kingsandmonsters:bog_iron_shovel': 'tinkers_tools:shovel',
  'kingsandmonsters:bog_iron_sword': 'tconstruct:sword',
  'kingsandmonsters:bogfang_blade': 'tconstruct:sword',
  'kingsandmonsters:bone_club': 'tconstruct:sword',
  'kingsandmonsters:kings_cleaver': 'tconstruct:sword',
  'kingsandmonsters:ogre_hookblade': 'tconstruct:sword',
  'kingsandmonsters:ogre_kings_club': 'tconstruct:sword',
  'knightsheraldry:arming_sword': 'tconstruct:sword',
  'knightsheraldry:manuscript_sword': 'tconstruct:sword',
  'knightsheraldry:v_sword': 'tconstruct:sword',
  'minecraft:bow': 'tconstruct:longbow',
  'minecraft:chainmail_boots': 'wf_knights:iron_mail_boots',
  'minecraft:chainmail_chestplate': 'wf_knights:iron_hauberk',
  'minecraft:chainmail_helmet': 'wf_knights:iron_mail_coif',
  'minecraft:chainmail_leggings': 'wf_knights:iron_mail_breeches',
  'minecraft:crossbow': 'tconstruct:crossbow',
  'minecraft:diamond_axe': 'tconstruct:hand_axe',
  'minecraft:diamond_boots': 'wf_knights:diamond_mail_boots',
  'minecraft:diamond_chestplate': 'wf_knights:diamond_hauberk',
  'minecraft:diamond_helmet': 'wf_knights:diamond_mail_coif',
  'minecraft:diamond_hoe': 'tinkers_tools:hoe',
  'minecraft:diamond_leggings': 'wf_knights:diamond_mail_breeches',
  'minecraft:diamond_pickaxe': 'tconstruct:pickaxe',
  'minecraft:diamond_shovel': 'tinkers_tools:shovel',
  'minecraft:diamond_sword': 'tconstruct:sword',
  'minecraft:golden_axe': 'tconstruct:hand_axe',
  'minecraft:golden_boots': 'wf_knights:gold_mail_boots',
  'minecraft:golden_chestplate': 'wf_knights:gold_hauberk',
  'minecraft:golden_helmet': 'wf_knights:gold_mail_coif',
  'minecraft:golden_hoe': 'tinkers_tools:hoe',
  'minecraft:golden_leggings': 'wf_knights:gold_mail_breeches',
  'minecraft:golden_pickaxe': 'tconstruct:pickaxe',
  'minecraft:golden_shovel': 'tinkers_tools:shovel',
  'minecraft:golden_sword': 'tconstruct:sword',
  'minecraft:iron_axe': 'tconstruct:hand_axe',
  'minecraft:iron_boots': 'wf_knights:iron_mail_boots',
  'minecraft:iron_chestplate': 'wf_knights:iron_hauberk',
  'minecraft:iron_helmet': 'wf_knights:iron_mail_coif',
  'minecraft:iron_hoe': 'tinkers_tools:hoe',
  'minecraft:iron_leggings': 'wf_knights:iron_mail_breeches',
  'minecraft:iron_pickaxe': 'tconstruct:pickaxe',
  'minecraft:iron_shovel': 'tinkers_tools:shovel',
  'minecraft:iron_sword': 'tconstruct:sword',
  'minecraft:leather_boots': 'knightsheraldry:gambeson_boots',
  'minecraft:leather_chestplate': 'knightsheraldry:gambeson',
  'minecraft:leather_helmet': 'knightsheraldry:quilted_coif',
  'minecraft:leather_leggings': 'knightsheraldry:gambeson_breeches',
  'minecraft:netherite_axe': 'tconstruct:hand_axe',
  'minecraft:netherite_boots': 'wf_knights:netherite_mail_boots',
  'minecraft:netherite_chestplate': 'wf_knights:netherite_hauberk',
  'minecraft:netherite_helmet': 'wf_knights:netherite_mail_coif',
  'minecraft:netherite_hoe': 'tinkers_tools:hoe',
  'minecraft:netherite_leggings': 'wf_knights:netherite_mail_breeches',
  'minecraft:netherite_pickaxe': 'tconstruct:pickaxe',
  'minecraft:netherite_shovel': 'tinkers_tools:shovel',
  'minecraft:netherite_sword': 'tconstruct:sword',
  'minecraft:stone_axe': 'tconstruct:hand_axe',
  'minecraft:stone_hoe': 'tinkers_tools:hoe',
  'minecraft:stone_pickaxe': 'tconstruct:pickaxe',
  'minecraft:stone_shovel': 'tinkers_tools:shovel',
  'minecraft:stone_sword': 'tconstruct:sword',
  'minecraft:turtle_helmet': 'wf_knights:iron_mail_coif',
  'minecraft:wooden_axe': 'tconstruct:hand_axe',
  'minecraft:wooden_hoe': 'tinkers_tools:hoe',
  'minecraft:wooden_pickaxe': 'tconstruct:pickaxe',
  'minecraft:wooden_shovel': 'tinkers_tools:shovel',
  'minecraft:wooden_sword': 'tconstruct:sword',
  'mysticalagradditions:awakened_supremium_paxel': 'tconstruct:pickaxe',
  'mysticalagradditions:imperium_paxel': 'tconstruct:pickaxe',
  'mysticalagradditions:inferium_paxel': 'tconstruct:pickaxe',
  'mysticalagradditions:prudentium_paxel': 'tconstruct:pickaxe',
  'mysticalagradditions:supremium_paxel': 'tconstruct:pickaxe',
  'mysticalagradditions:tertium_paxel': 'tconstruct:pickaxe',
  'mysticalagriculture:awakened_supremium_axe': 'tconstruct:hand_axe',
  'mysticalagriculture:awakened_supremium_bow': 'tconstruct:longbow',
  'mysticalagriculture:awakened_supremium_crossbow': 'tconstruct:crossbow',
  'mysticalagriculture:awakened_supremium_hoe': 'tinkers_tools:hoe',
  'mysticalagriculture:awakened_supremium_pickaxe': 'tconstruct:pickaxe',
  'mysticalagriculture:awakened_supremium_scythe': 'tconstruct:scythe',
  'mysticalagriculture:awakened_supremium_shovel': 'tinkers_tools:shovel',
  'mysticalagriculture:awakened_supremium_sickle': 'tconstruct:kama',
  'mysticalagriculture:awakened_supremium_sword': 'tconstruct:sword',
  'mysticalagriculture:diamond_scythe': 'tconstruct:scythe',
  'mysticalagriculture:diamond_sickle': 'tconstruct:kama',
  'mysticalagriculture:imperium_axe': 'tconstruct:hand_axe',
  'mysticalagriculture:imperium_bow': 'tconstruct:longbow',
  'mysticalagriculture:imperium_crossbow': 'tconstruct:crossbow',
  'mysticalagriculture:imperium_hoe': 'tinkers_tools:hoe',
  'mysticalagriculture:imperium_pickaxe': 'tconstruct:pickaxe',
  'mysticalagriculture:imperium_scythe': 'tconstruct:scythe',
  'mysticalagriculture:imperium_shovel': 'tinkers_tools:shovel',
  'mysticalagriculture:imperium_sickle': 'tconstruct:kama',
  'mysticalagriculture:imperium_sword': 'tconstruct:sword',
  'mysticalagriculture:inferium_axe': 'tconstruct:hand_axe',
  'mysticalagriculture:inferium_bow': 'tconstruct:longbow',
  'mysticalagriculture:inferium_crossbow': 'tconstruct:crossbow',
  'mysticalagriculture:inferium_hoe': 'tinkers_tools:hoe',
  'mysticalagriculture:inferium_pickaxe': 'tconstruct:pickaxe',
  'mysticalagriculture:inferium_scythe': 'tconstruct:scythe',
  'mysticalagriculture:inferium_shovel': 'tinkers_tools:shovel',
  'mysticalagriculture:inferium_sickle': 'tconstruct:kama',
  'mysticalagriculture:inferium_sword': 'tconstruct:sword',
  'mysticalagriculture:prudentium_axe': 'tconstruct:hand_axe',
  'mysticalagriculture:prudentium_bow': 'tconstruct:longbow',
  'mysticalagriculture:prudentium_crossbow': 'tconstruct:crossbow',
  'mysticalagriculture:prudentium_hoe': 'tinkers_tools:hoe',
  'mysticalagriculture:prudentium_pickaxe': 'tconstruct:pickaxe',
  'mysticalagriculture:prudentium_scythe': 'tconstruct:scythe',
  'mysticalagriculture:prudentium_shovel': 'tinkers_tools:shovel',
  'mysticalagriculture:prudentium_sickle': 'tconstruct:kama',
  'mysticalagriculture:prudentium_sword': 'tconstruct:sword',
  'mysticalagriculture:supremium_axe': 'tconstruct:hand_axe',
  'mysticalagriculture:supremium_bow': 'tconstruct:longbow',
  'mysticalagriculture:supremium_crossbow': 'tconstruct:crossbow',
  'mysticalagriculture:supremium_hoe': 'tinkers_tools:hoe',
  'mysticalagriculture:supremium_pickaxe': 'tconstruct:pickaxe',
  'mysticalagriculture:supremium_scythe': 'tconstruct:scythe',
  'mysticalagriculture:supremium_shovel': 'tinkers_tools:shovel',
  'mysticalagriculture:supremium_sickle': 'tconstruct:kama',
  'mysticalagriculture:supremium_sword': 'tconstruct:sword',
  'mysticalagriculture:tertium_axe': 'tconstruct:hand_axe',
  'mysticalagriculture:tertium_bow': 'tconstruct:longbow',
  'mysticalagriculture:tertium_crossbow': 'tconstruct:crossbow',
  'mysticalagriculture:tertium_hoe': 'tinkers_tools:hoe',
  'mysticalagriculture:tertium_pickaxe': 'tconstruct:pickaxe',
  'mysticalagriculture:tertium_scythe': 'tconstruct:scythe',
  'mysticalagriculture:tertium_shovel': 'tinkers_tools:shovel',
  'mysticalagriculture:tertium_sickle': 'tconstruct:kama',
  'mysticalagriculture:tertium_sword': 'tconstruct:sword'
};
var WFGF = [
  ['apotheosis:salvaging_table', 'minecraft:iron_axe', 'tconstruct:hand_axe'],
  ['apotheosis:salvaging_table', 'minecraft:iron_pickaxe', 'tconstruct:pickaxe'],
  ['create_sa:brass_drill_head_recipe', 'create_sa:brass_pickaxe', 'tconstruct:pickaxe'],
  ['createmobfarming:mechanical_blade', 'minecraft:iron_sword', 'tconstruct:sword'],
  ['createthrusters:pilot_cap', 'minecraft:leather_helmet', 'knightsheraldry:quilted_coif'],
  ['farmersdelight:cooking_pot', 'minecraft:wooden_shovel', 'tinkers_tools:shovel'],
  ['irons_artifice:bayonet_attachment_modifier', 'minecraft:iron_sword', 'tconstruct:sword'],
  ['irons_artifice:tricorne', 'minecraft:leather_helmet', 'knightsheraldry:quilted_coif'],
  ['irons_spellbooks:graybeard_staff', 'minecraft:wooden_shovel', 'tinkers_tools:shovel'],
  ['irons_spellbooks:pumpkin_helmet', 'minecraft:leather_helmet', 'knightsheraldry:quilted_coif'],
  ['irons_spellbooks:wandering_magician_boots', 'minecraft:leather_boots', 'knightsheraldry:gambeson_boots'],
  ['irons_spellbooks:wandering_magician_chestplate', 'minecraft:leather_chestplate', 'knightsheraldry:gambeson'],
  ['irons_spellbooks:wandering_magician_helmet', 'minecraft:leather_helmet', 'knightsheraldry:quilted_coif'],
  ['irons_spellbooks:wandering_magician_leggings', 'minecraft:leather_leggings', 'knightsheraldry:gambeson_breeches'],
  ['kaleidoscope_tavern:father_painting', 'minecraft:iron_hoe', 'tinkers_tools:hoe'],
  ['minecraft:dispenser', 'minecraft:bow', 'tconstruct:longbow'],
  ['minecraft:workbench/carpenters_table', 'minecraft:iron_axe', 'tconstruct:hand_axe'],
  ['mysticalagriculture:harvester', 'mysticalagriculture:diamond_scythe', 'tconstruct:scythe'],
  ['mysticalagriculture:seed_reprocessor', 'minecraft:iron_hoe', 'tinkers_tools:hoe'],
  ['mysticalagriculture:soulium_dagger', 'minecraft:golden_sword', 'minecraft:gold_ingot'],
  ['productivebees:nests/acacia_wood_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/birch_wood_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/bumble_bee_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/cherry_wood_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/coarse_dirt_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/dark_oak_wood_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/end_stone_nest', 'minecraft:iron_sword', 'tconstruct:sword'],
  ['productivebees:nests/glowstone_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/gravel_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/jungle_wood_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/mangrove_wood_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/nether_brick_nest', 'minecraft:iron_sword', 'tconstruct:sword'],
  ['productivebees:nests/nether_gold_nest', 'minecraft:diamond_sword', 'tconstruct:sword'],
  ['productivebees:nests/nether_quartz_nest', 'minecraft:iron_sword', 'tconstruct:sword'],
  ['productivebees:nests/nether_quartz_nest_quartz_netherrack', 'minecraft:iron_sword', 'tconstruct:sword'],
  ['productivebees:nests/oak_wood_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/obsidian_nest', 'minecraft:diamond_sword', 'tconstruct:sword'],
  ['productivebees:nests/sand_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/slimy_nest', 'minecraft:iron_sword', 'tconstruct:sword'],
  ['productivebees:nests/snow_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/soul_sand_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/spruce_wood_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivebees:nests/stone_nest', 'minecraft:iron_sword', 'tconstruct:sword'],
  ['productivebees:nests/sugar_cane_nest', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['productivelib:upgrades/gene_sampler', 'minecraft:diamond_sword', 'tconstruct:sword'],
  ['quark:tweaks/crafting/utility/misc/dispenser_bow', 'minecraft:bow', 'tconstruct:longbow'],
  ['sophisticatedbackpacks:tool_swapper_upgrade', 'minecraft:wooden_axe', 'tconstruct:hand_axe'],
  ['sophisticatedbackpacks:tool_swapper_upgrade', 'minecraft:wooden_pickaxe', 'tconstruct:pickaxe'],
  ['sophisticatedbackpacks:tool_swapper_upgrade', 'minecraft:wooden_shovel', 'tinkers_tools:shovel'],
  ['sophisticatedbackpacks:tool_swapper_upgrade', 'minecraft:wooden_sword', 'tconstruct:sword'],
  ['tconstruct:gadgets/cake/blood', 'tconstruct:honey_bucket', 'create:honey_bucket'],
  ['vistacassettes:cassette_addon_vistafighter', 'minecraft:iron_sword', 'tconstruct:sword']
];

ServerEvents.tags('item', function (event) {
  var add = {
    'c:tools/pickaxe': ['tconstruct:pickaxe', 'tconstruct:sledge_hammer', 'tconstruct:vein_hammer', 'tconstruct:pickadze'],
    'c:tools/axe': ['tconstruct:hand_axe', 'tconstruct:broad_axe', 'tconstruct:mattock'],
    'c:tools/shovel': ['tinkers_tools:shovel', 'tconstruct:excavator', 'tconstruct:mattock', 'tconstruct:pickadze'],
    'c:tools/hoe': ['tinkers_tools:hoe', 'tconstruct:kama', 'tconstruct:scythe'],
    'c:tools/sword': ['tconstruct:sword', 'tconstruct:cleaver', 'tconstruct:dagger'],
    'c:tools/mining_tool': ['tconstruct:pickaxe', 'tconstruct:sledge_hammer', 'tconstruct:vein_hammer', 'tconstruct:pickadze', 'tconstruct:mattock', 'tconstruct:excavator', 'tinkers_tools:shovel'],
    'c:tools/melee_weapon': ['tconstruct:sword', 'tconstruct:cleaver', 'tconstruct:dagger', 'tconstruct:hand_axe', 'tconstruct:broad_axe', 'tconstruct:scythe', 'tconstruct:swasher'],
    'c:tools/ranged_weapon': ['tconstruct:longbow', 'tconstruct:crossbow', 'tinkers_tools:shortbow'],
    'c:tools/bow': ['tconstruct:longbow', 'tinkers_tools:shortbow'],
    'c:tools/crossbow': ['tconstruct:crossbow']
  };
  Object.keys(add).forEach(function (t) {
    add[t].forEach(function (id) { if (Item.exists(id)) { try { event.add(t, id); } catch (e) { } } });
  });
});

// KubeJS's replaceInput only works on recipe types it knows (vanilla crafting etc.); on other types (Cucumber's
// shaped_transfer_damage, Mystical Agriculture infusion, Apotheosis salvaging, Productive Bees, Create Fishery ...) it
// did nothing, silently (12-12: the soulium dagger still wanted a golden sword). Those recipes are rewritten instead:
// the item ids are swapped in the recipe JSON, the original is removed and the copy added under the same id.
var WFGF_KNOWN = /^(minecraft:)?(crafting_shaped|crafting_shapeless|smithing_transform|smelting|blasting|smoking|campfire_cooking|stonecutting)$/;
function wfgfRewrite(event, id, txt, pairs) {
  var out = txt;
  pairs.forEach(function (p) { out = out.split('"' + p[0] + '"').join('"' + p[1] + '"'); });
  if (out === txt) return false;
  event.remove({ id: id });
  event.custom(JSON.parse(out)).id(id);
  return true;
}

ServerEvents.recipes(function (event) {
  var n = 0, rewritten = 0, done = {}, listed = {};
  WFGF.forEach(function (f) { (listed[f[0]] = listed[f[0]] || []).push([f[1], f[2]]); });
  // walk once: JSON of listed recipes, and every recipe that names a removed item
  var ids = Object.keys(WFGF_MAP), report = [], todo = [], swept = 0, listedJson = {};
  var re = new RegExp('"(' + ids.map(function (x) { return x.replace(/[.]/g, '\\.'); }).join('|') + ')"', 'g');
  event.forEachRecipe({}, function (r) {
    var txt, rid;
    try { txt = String(r.json); rid = String(r.getId()); } catch (e) { return; }
    if (listed[rid]) listedJson[rid] = txt;
    var m = txt.match(re);
    if (!m) return;
    var found = [];
    m.forEach(function (q) { var id = q.substring(1, q.length - 1); if (found.indexOf(id) < 0) found.push(id); });
    var j = null;
    try { j = JSON.parse(txt); } catch (e) { }
    var outTxt = j ? JSON.stringify([j.result, j.results, j.output, j.outputs]) || '' : '';
    if (outTxt.match(re)) return;   // makes a removed item: that recipe is removed elsewhere
    todo.push({ id: rid, type: j ? String(j.type) : '?', removed: found, txt: txt });
  });
  // listed swaps
  Object.keys(listed).forEach(function (rid) {
    var txt = listedJson[rid];
    var type = '?';
    try { type = String(JSON.parse(txt).type); } catch (e) { }
    if (txt && !WFGF_KNOWN.test(type)) {
      try { if (wfgfRewrite(event, rid, txt, listed[rid])) { rewritten++; n += listed[rid].length; } } catch (err) { console.warn('[wf_gear_recipe_fixes] ' + rid + ': ' + err); }
    } else {
      listed[rid].forEach(function (pr) {
        try { event.replaceInput({ id: rid }, pr[0], pr[1]); n++; } catch (err) { console.warn('[wf_gear_recipe_fixes] ' + rid + ': ' + err); }
      });
    }
    listed[rid].forEach(function (pr) { done[rid + '|' + pr[0]] = true; });
  });
  // sweep
  todo.forEach(function (entry) {
    entry.swapped = [];
    var pairs = [];
    entry.removed.forEach(function (from) { if (!done[entry.id + '|' + from]) pairs.push([from, WFGF_MAP[from]]); });
    if (pairs.length === 0) { delete entry.txt; report.push(entry); return; }
    if (!WFGF_KNOWN.test(entry.type)) {
      try { if (wfgfRewrite(event, entry.id, entry.txt, pairs)) { rewritten++; entry.rewritten = true; pairs.forEach(function (p) { entry.swapped.push(p[0] + ' -> ' + p[1]); swept++; }); } }
      catch (err) { entry.error = String(err); }
    } else {
      pairs.forEach(function (p) {
        try { event.replaceInput({ id: entry.id }, p[0], p[1]); entry.swapped.push(p[0] + ' -> ' + p[1]); swept++; }
        catch (err) { entry.error = String(err); }
      });
    }
    delete entry.txt;
    report.push(entry);
  });
  try { JsonIO.write('kubejs/exported/wf_gear_fix_report.json', { recipes: report }); } catch (e) { }
  console.info('[wf_gear_recipe_fixes] ' + n + ' listed swaps, ' + swept + ' more from the sweep (' + report.length + ' recipes named removed gear), ' + rewritten + ' non-vanilla recipes rewritten');
});
