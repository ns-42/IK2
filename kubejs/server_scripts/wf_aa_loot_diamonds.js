// WarFactions (WF6), 2027-01-01 (user: 'there's just a lot of diamond stuff in the loot. I don't really want to give that away so
// easily ... it can spawn sometimes, but probably not in like the ruined cities or only in like the real high level structures
// that are difficult to get into' / 'it gives you a couple of diamonds in the blacksmith chest, that's fine').
//  - village smiths (WFLD_SMITH): untouched
//  - hard structures (WFLD_HARD): a diamond find stays half of the time, and then it is 1 or 2; a diamond block counts as such a find
//  - every other chest, urn, dig and crate: diamonds become coins (the same bevel an emerald becomes), diamond / netherite gear
//    its iron version. Runs before wf_armor_convert / wf_loot_cleanup ("aa"), so that iron gear then becomes iron mail / Tinkers.
// What stands on pedestals, shelves, statues, in safes and presents has no loot table: wf_tweaks (wf.tweaks.placed) does those.
// LootJS patterns must match the WHOLE table id. Rhino: var only, prefix WFLD.
var WFLD_HARD = 'minecraft:chests\\/(?:end_city_treasure|bastion_.*|stronghold_.*|ancient_city.*|nether_bridge|woodland_mansion|trial_chambers\\/.*)'
  + '|idas:chests\\/(?:labyrinth|dread_citadel|desert_pyramid|castle|pillager_fortress|archmages_tower|necromancers_spire|frozen_crypt|haunted_manor|ruins_of_the_deep)\\/.*'
  + '|dungeons_arise_seven_seas:chests\\/.*_treasure|betterdeserttemples:chests\\/tomb_pharaoh|betterstrongholds:chests\\/.*|betterfortresses:chests\\/.*'
  + '|irons_spellbooks:(?:chests\\/(?:citadel|catacombs|ice_spider_den)\\/.*|chests\\/evoker_fort|spawners\\/.*)'
  + '|dungeons_arise:chests\\/(?!merchant_campsite|aviary|greenwood)[^\\/]+\\/.*(?:treasure|vault).*|integrated_aether:.*|incendium:.*'
  + '|iceandfire:chest\\/.*(?:cave|roost|mausoleum_chest)|warfactions:chests\\/epic_bandit_stash';
var WFLD_SMITH = 'minecraft:chests\\/village\\/village_(?:weaponsmith|toolsmith|armorer)|integrated_villages:chests\\/.*_(?:blacksmith|armorer)|knightsheraldry:chests\\/.*craftmans_forge';
var WFLD_LOOT = '[^:]+:(?:.*\\/)?(?:chests?|pots|archa?eology|urn_loot|galleon)\\/.*|create_ltab:.*|create_easy_structures:.*|wf_ruins:.*|hybrid_aquatic:gameplay\\/.*_crate.*|quark:misc\\/monster_box';
var WFLD_RX_HARD = new RegExp('^(?:' + WFLD_HARD + ')$');
var WFLD_RX_EASY = new RegExp('^(?!(?:' + WFLD_HARD + '|' + WFLD_SMITH + ')$)(?:' + WFLD_LOOT + ')$');
var WFLD_GEAR = ['sword', 'axe', 'pickaxe', 'shovel', 'hoe', 'helmet', 'chestplate', 'leggings', 'boots', 'horse_armor'];
var WFLD_WARNED = false;
function wfldWarn(err) { if (!WFLD_WARNED) { WFLD_WARNED = true; console.warn('[wf_aa_loot_diamonds] ' + err); } }

// the iron version of a diamond / netherite piece, with its enchantments, affixes and share of wear
function wfldIron(stack) {
  try {
    var id = String(stack.id), to = id.replace(/:(diamond|netherite)_/, ':iron_');
    if (to === id || !Item.exists(to)) return stack;
    var out = Item.of(to);
    out.patch(stack.getComponentsPatch());
    if (stack.maxDamage > 0 && out.maxDamage > 0) out.setDamageValue(Math.min(out.maxDamage - 1, Math.floor(stack.damageValue / stack.maxDamage * out.maxDamage)));
    return out;
  } catch (err) { wfldWarn(err); return Item.of('minecraft:iron_ingot', 2); }
}
function wfldCoin(stack) { return Item.of('numismatics:bevel', stack.count); }
function wfldFind(stack) { return Math.random() < 0.5 ? Item.of('minecraft:diamond', Math.random() < 0.6 ? 1 : 2) : Item.of('numismatics:bevel', 2); }

LootJS.modifiers(function (event) {
  try {
    var easy = event.addTableModifier(WFLD_RX_EASY), hard = event.addTableModifier(WFLD_RX_HARD);
    easy.modifyLoot('minecraft:diamond', wfldCoin);
    easy.modifyLoot('minecraft:diamond_block', function (stack) { return Item.of('numismatics:bevel', 4); });
    ['minecraft:netherite_scrap', 'minecraft:netherite_ingot', 'minecraft:ancient_debris'].forEach(function (id) {
      easy.modifyLoot(id, function (stack) { return Item.of('minecraft:iron_ingot', 2); });
    });
    WFLD_GEAR.forEach(function (g) {
      if (Item.exists('minecraft:diamond_' + g)) easy.modifyLoot('minecraft:diamond_' + g, wfldIron);
      if (Item.exists('minecraft:netherite_' + g)) easy.modifyLoot('minecraft:netherite_' + g, wfldIron);
    });
    hard.modifyLoot('minecraft:diamond', wfldFind);
    hard.modifyLoot('minecraft:diamond_block', wfldFind);
    console.info('[wf_aa_loot_diamonds] diamonds only in hard structures and at village smiths');
  } catch (err) { console.warn('[wf_aa_loot_diamonds] ' + err); }
});
