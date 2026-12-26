// WarFactions (WF6): Creative Engineering is in the pack for its steelworks only (user 2026-12-21).
// Kept: Coke Oven Bricks, Blast Furnace Bricks, coal coke and its block, creosote (the oven's by-product), slag (the furnace's
// by-product), Steel Pipe, Steel Storage Tank, and blister steel as a crafting material (both bricks need its sheet).
// Gone: guns, ammo, blueprints, gun parts, every armour set and undersuit, blister steel tools and armour, brewing, the oil and
// diesel chain (Create: Diesel Generators has it), treated wood, asphalt, campfire stands, cast iron, press dies.
// Hidden items lose their recipes and all their tags and are hidden in JEI; config/item_obliterator.json5 lists the same ids.
// The mod's own steel is handled in wf_steel_unify.js. Loot, oil pools, advancements: global_packs/required_data/wf_ce_trim.
// Works with the original jar and with a cut-down build of it: ids that do not exist are skipped.
// Rhino: var only.
var WFCE_HIDDEN = [
  // guns (52)
  'pipe_pistol', 'flintlock_pistol', 'musket', 'blunderbuss', 'scrap_shotgun', 'six_shot_revolver', 'lever_rifle',
  'coach_gun', 'brass_air_rifle', 'rivet_pistol', 'flare_pistol', 'bolt_action_rifle', 'pump_shotgun',
  'autoloading_pistol', 'trench_smg', 'kerosene_flamethrower', 'grenade_launcher', 'marksman_rifle',
  'light_machine_gun', 'drum_shotgun', 'magnum_revolver', 'harpoon_gun', 'rocket_tube', 'diesel_gatling',
  'anti_materiel_rifle', 'napalm_projector', 'the_penitent', 'choir_rifle', 'the_censer', 'ossuary_repeater',
  'revolving_carbine', 'buntline', 'rivet_drill', 'punt_gun', 'grandle_volley_gun', 'trench_pike', 'hammer_launcher',
  'fan_pistol', 'rivet_driver', 'kiln_mortar', 'drum_mortar', 'truss_line_thrower', 'spark_caster', 'gilded_glory',
  'cogloader', 'coil_repeater', 'thunderhead_volley_gun', 'field_gun', 'the_flayed_god', 'shard_culler',
  'lightning_fork', 'blasphemy',
  // blueprints (12)
  'frontier_blueprint', 'workshop_blueprint', 'foundry_blueprint', 'refinery_blueprint', 'the_penitent_blueprint',
  'choir_rifle_blueprint', 'the_censer_blueprint', 'ossuary_repeater_blueprint', 'the_flayed_god_blueprint',
  'shard_culler_blueprint', 'lightning_fork_blueprint', 'blasphemy_blueprint',
  // ammo (16)
  'powder_and_ball', 'grapeshot', 'pistol_round', 'rifle_round', 'shotgun_shell', 'rivet', 'flare', 'grenade_round',
  'kerosene_canister', 'magnum_round', 'heavy_round', 'harpoon_bolt', 'rocket', 'napalm_canister', 'diesel_canister',
  'incense',
  // gun parts and powder chemistry (17)
  'iron_barrel', 'blister_steel_barrel', 'steel_barrel', 'gun_stock', 'brass_mechanism', 'steel_mechanism', 'casing',
  'heavy_casing', 'casing_die', 'rivet_die', 'empty_canister', 'incomplete_firearm', 'incomplete_cartridge',
  'incomplete_blueprint', 'sulfur', 'niter', 'nitro_charge',
  // armour sets (41)
  'fogwalker_boots', 'fogwalker_chestplate', 'fogwalker_helmet', 'fogwalker_leggings', 'foundry_plate_boots',
  'foundry_plate_chestplate', 'foundry_plate_helmet', 'foundry_plate_leggings', 'millwright_harness_boots',
  'millwright_harness_chestplate', 'millwright_harness_helmet', 'millwright_harness_leggings', 'night_choir_boots',
  'night_choir_chestplate', 'night_choir_helmet', 'night_choir_leggings', 'penitents_cage_boots',
  'penitents_cage_chestplate', 'penitents_cage_helmet', 'penitents_cage_leggings', 'prospectors_kit_boots',
  'prospectors_kit_chestplate', 'prospectors_kit_helmet', 'prospectors_kit_leggings', 'refinery_hazard_suit_boots',
  'refinery_hazard_suit_chestplate', 'refinery_hazard_suit_helmet', 'refinery_hazard_suit_leggings',
  'salvage_diver_boots', 'salvage_diver_chestplate', 'salvage_diver_helmet', 'salvage_diver_leggings',
  'scrapwright_rig_boots', 'scrapwright_rig_chestplate', 'scrapwright_rig_helmet', 'scrapwright_rig_leggings',
  'trench_kit_boots', 'trench_kit_chestplate', 'trench_kit_helmet', 'trench_kit_leggings', 'incomplete_armour',
  // undersuits and cloth (12)
  'canvas_undersuit', 'dark_undersuit', 'leather_undersuit', 'oilskin_undersuit', 'olive_undersuit',
  'quilted_undersuit', 'rubber_undersuit', 'sackcloth_undersuit', 'shroud_undersuit', 'canvas', 'oilskin',
  'rubber_sheet',
  // blister steel tools and armour (9)
  'blister_steel_sword', 'blister_steel_pickaxe', 'blister_steel_axe', 'blister_steel_shovel', 'blister_steel_hoe',
  'blister_steel_helmet', 'blister_steel_chestplate', 'blister_steel_leggings', 'blister_steel_boots',
  // brewing and distilling (21)
  'fermenting_vat', 'distilling_tank', 'tap', 'hooch_bucket', 'hooch_bottle', 'wine_bucket', 'wine_bottle',
  'cider_bucket', 'cider_bottle', 'mead_bucket', 'mead_bottle', 'ale_bucket', 'ale_bottle', 'vodka_bucket',
  'vodka_bottle', 'brandy_bucket', 'brandy_bottle', 'whiskey_bucket', 'whiskey_bottle', 'applejack_bucket',
  'applejack_bottle',
  // oil, fuels and lubrication (14)
  'seismic_probe', 'pumpjack', 'walking_beam_bearing', 'wellhead', 'crude_oil_bucket', 'diesel_bucket',
  'kerosene_bucket', 'gasoline_bucket', 'heavy_oil_bucket', 'lubricant_bucket', 'plant_oil_bucket', 'ethanol_bucket',
  'paraffin_wax', 'oil_can',
  // diesel engine and drive chain (5)
  'diesel_crankcase', 'diesel_cylinder', 'diesel_flywheel', 'drive_pulley', 'drive_belt',
  // treated wood (6)
  'treated_planks', 'treated_stairs', 'treated_slab', 'treated_log', 'treated_wood', 'treated_beam',
  // asphalt (3)
  'asphalt', 'asphalt_slab', 'asphalt_stairs',
  // campfire stands (3)
  'andesite_campfire_stand', 'brass_campfire_stand', 'copper_campfire_stand',
  // cast iron (3)
  'cast_iron_ingot', 'cast_iron_nugget', 'cast_iron_block',
  // steel dies, rod and gear (4)
  'rod_die', 'gear_die', 'steel_rod', 'steel_gear'
];
// fluids that belong to the removed chains (creosote stays)
var WFCE_FLUIDS = [
  'crude_oil', 'diesel', 'kerosene', 'gasoline', 'heavy_oil', 'lubricant', 'plant_oil', 'ethanol', 'hooch', 'wine',
  'cider', 'mead', 'ale', 'vodka', 'brandy', 'whiskey', 'applejack'
];
// every other creativeengineering: recipe is removed; the furnace's own recipes are rewritten in wf_steel_unify.js
var WFCE_KEEP_RECIPES = [
  'coking/coal_coke', 'coking/coke_block', 'coking/charcoal', 'compacting/carbon_packed_iron',
  'compacting/carbon_packed_iron_from_coke', 'blasting/blister_steel_ingot', 'pressing/blister_steel_sheet',
  'crushing/slag', 'crafting/coke_oven_bricks', 'crafting/blast_furnace_bricks', 'crafting/steel_pipe',
  'crafting/steel_tank', 'crafting/coke_block', 'crafting/coal_coke_from_block', 'crafting/blister_steel_block',
  'crafting/blister_steel_nugget', 'crafting/blister_steel_ingot_from_block',
  'crafting/blister_steel_ingot_from_nuggets'
];

function wfceIds() {
  if (!Platform.isLoaded('creativeengineering')) return [];
  return WFCE_HIDDEN.map(function (p) { return 'creativeengineering:' + p; })
    .filter(function (id) { try { return Item.exists(id); } catch (e) { return false; } });
}

ServerEvents.tags('item', function (event) {
  var ids = wfceIds();
  ids.forEach(function (id) {
    // out of planks, swords, armour, curios and c: tags first, so no other recipe offers them
    try { event.removeAllTagsFrom(id); } catch (e) { console.warn('[wf_creative_engineering] tags ' + id + ': ' + e); }
    event.add('wf_core:jei_hidden', id);
    event.add('c:hidden_from_recipe_viewers', id);
  });
  console.info('[wf_creative_engineering] ' + ids.length + ' items hidden (original jar: ' + WFCE_HIDDEN.length + ', cut-down build: 0)');
});

ServerEvents.tags('fluid', function (event) {
  if (!Platform.isLoaded('creativeengineering')) return;
  WFCE_FLUIDS.forEach(function (p) {
    if (!wfceFluid('creativeengineering:' + p)) return;
    ['creativeengineering:' + p, 'creativeengineering:flowing_' + p].forEach(function (id) {
      // out of c:diesel, c:crude_oil ...: Create: Diesel Generators' recipes would list them otherwise
      try { event.removeAllTagsFrom(id); event.add('c:hidden_from_recipe_viewers', id); } catch (e) { console.warn('[wf_creative_engineering] fluid ' + id + ': ' + e); }
    });
  });
});
function wfceFluid(id) {
  // a fluid of the removed chains is there exactly when its bucket is
  try { return Item.exists(id + '_bucket'); } catch (e) { return false; }
}

ServerEvents.recipes(function (event) {
  if (!Platform.isLoaded('creativeengineering')) return;
  event.remove({ id: new RegExp('^creativeengineering:(?!(' + WFCE_KEEP_RECIPES.join('|') + ')$).+$') });
});
