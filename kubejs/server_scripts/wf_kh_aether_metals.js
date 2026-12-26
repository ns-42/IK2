// WarFactions (WF6), 2026-12-14: the Aether metals for the Knights & Heraldry armour (startup_scripts/wf_kh_aether_armor.js).
//  - zanite, enchanted gravitite and skyjade melt in the smeltery and cast back (gem / block); pieces are cast into the
//    armour casts by wf_kh_casting.js like every other metal (100 mB per zanite / skyjade gem, 90 per enchanted gravitite).
//  - the Aether's upgrade armour is made the Aether's way, on the smithing table: its template + the base metal's piece
//    + its material. The piece keeps its enchantments, damage, name and attachments (vanilla smithing).
// Rhino: var only, prefix WFAM.
var WFAM_BASE = [["zanite", "aether:zanite_gemstone", "aether:zanite_block", 100, 900], ["gravitite", "aether:enchanted_gravitite", null, 90, 1150], ["skyjade", "deep_aether:skyjade", "deep_aether:skyjade_block", 100, 1000]];   // id, gem, block, mB per gem, temperature
var WFAM_UP = [["neptune", "zanite", "aether_treasure_reforging:neptune_upgrade_smithing_template", "aether_treasure_reforging:neptune_mesh"], ["valkyrie", "gravitite", "aether_treasure_reforging:valkyrie_upgrade_smithing_template", "aether_treasure_reforging:valkyrum_ingot"], ["phoenix", "gravitite", "aether_treasure_reforging:phoenix_upgrade_smithing_template", "aether_treasure_reforging:pyral_ingot"], ["stratus", "gravitite", "deep_aether:stratus_smithing_template", "deep_aether:stratus_ingot"], ["stormforged", "skyjade", "deep_aether:stormforged_smithing_template", "deep_aether:squall_plate"]];     // id, base metal, template, addition
var WFAM_SHAPES = ["aragonese_sallet", "armet", "armet_2", "aventail", "barbute", "bascinet", "black_sallet", "black_sallet_bevor", "brigandine", "brigandine_cuisses", "brigandine_harness", "brigandine_spaulders", "brigandine_spaulders_besagews", "burgonet", "burgonet_falling_buffe", "cage", "close_helm", "frogmouth", "gauntlet", "great_armet", "great_armet_2", "great_bascinet", "great_helm", "great_helm_2", "great_houndskul_bascinet", "greaves", "houndskull", "kettle_helm", "mail_gloves", "mail_spaulders", "mail_spaulders_besagews", "maximillian_cuirass", "maximillian_helmet", "morion", "nasal_helm", "plackart", "plate_cuirass", "plate_cuisses", "plate_harness", "plate_spaulders", "plate_spaulders_besagews", "plate_spaulders_besagews_rimmed", "plate_spaulders_rimmed", "sabatons", "sallet", "sallet_bevor", "savoyard", "tassets", "viking_helm", "visored_barbute", "visored_bascinet", "visored_morion", "visorless_sallet", "xiiii_plate_breastplate", "xiiii_plate_cuirass", "mail_coif", "hauberk", "mail_breeches", "mail_boots"];

ServerEvents.recipes(function (event) {
  WFAM_BASE.forEach(function (b) {
    var m = b[0], fl = 'kubejs:molten_' + m, unit = b[3], temp = b[4], P = 'warfactions:aether_metal/' + m + '/';
    event.custom({ type: 'tconstruct:melting', ingredient: { item: b[1] }, result: { amount: unit, fluid: fl },
      temperature: temp, time: 60 }).id(P + 'melting_gem');
    if (b[2]) {
      event.custom({ type: 'tconstruct:melting', ingredient: { item: b[2] }, result: { amount: unit * 9, fluid: fl },
        temperature: temp, time: 180 }).id(P + 'melting_block');
      event.custom({ type: 'tconstruct:casting_basin', fluid: { amount: unit * 9, fluid: fl }, cooling_time: 200,
        result: b[2] }).id(P + 'casting_block');
      event.custom({ type: 'tconstruct:casting_table', cast: { tag: 'tconstruct:casts/multi_use/gem' },
        fluid: { amount: unit, fluid: fl }, cooling_time: 60, result: b[1] }).id(P + 'casting_gem_gold_cast');
      event.custom({ type: 'tconstruct:casting_table', cast: { tag: 'tconstruct:casts/single_use/gem' }, cast_consumed: true,
        fluid: { amount: unit, fluid: fl }, cooling_time: 60, result: b[1] }).id(P + 'casting_gem_sand_cast');
    } else {
      // enchanted gravitite is itself a block
      event.custom({ type: 'tconstruct:casting_basin', fluid: { amount: unit, fluid: fl }, cooling_time: 60,
        result: b[1] }).id(P + 'casting_block');
    }
  });
  WFAM_UP.forEach(function (u) {
    WFAM_SHAPES.forEach(function (s) {
      event.custom({ type: 'minecraft:smithing_transform', template: { item: u[2] },
        base: { item: 'wf_knights:' + u[1] + '_' + s }, addition: { item: u[3] },
        result: { id: 'wf_knights:' + u[0] + '_' + s, count: 1 } }).id('warfactions:aether_upgrade/' + u[0] + '_' + s);
    });
  });
});
