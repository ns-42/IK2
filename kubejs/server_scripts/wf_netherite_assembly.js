// WarFactions: netherite upgrades are made on Create instead of the smithing table.
// Each diamond piece (and the Create copper gear, and the Just Hammers hammers) goes through a sequenced assembly: deploy a netherite upgrade smithing
// template, deploy a netherite ingot, then press it. The smithing-table recipe is removed.
//
// The WarFactions Core mod keeps the piece's own data through the sequence, the same as the
// smithing table does: enchantments, damage, custom name, trims and Knights & Heraldry
// attachments carry over to the netherite piece. That only applies to recipes with ids under
// warfactions:netherite_upgrade/, which is what this script registers.

(function () {

var WF_NETHERITE = [
  // Butchery cleavers / skinning knives / hammers / hacksaws and Kaleidoscope kitchen knives are retired (wf_knife_unify.js)
  ['createoreexcavation:diamond_drill', 'createoreexcavation:netherite_drill'],
  ['crittersandcompanions:diamond_dragonfly_armor', 'crittersandcompanions:netherite_dragonfly_armor'],
  ['farm_and_charm:diamond_cleaver', 'farm_and_charm:netherite_cleaver'],
  ['farmersdelight:diamond_knife', 'farmersdelight:netherite_knife'],
  ['minecraft:diamond_axe', 'minecraft:netherite_axe'],
  ['shieldexp:diamond_shield', 'shieldexp:netherite_shield'],
  ['minecraft:diamond_boots', 'minecraft:netherite_boots'],
  ['minecraft:diamond_chestplate', 'minecraft:netherite_chestplate'],
  ['minecraft:diamond_helmet', 'minecraft:netherite_helmet'],
  ['minecraft:diamond_hoe', 'minecraft:netherite_hoe'],
  ['minecraft:diamond_leggings', 'minecraft:netherite_leggings'],
  ['minecraft:diamond_pickaxe', 'minecraft:netherite_pickaxe'],
  ['minecraft:diamond_shovel', 'minecraft:netherite_shovel'],
  ['minecraft:diamond_sword', 'minecraft:netherite_sword'],
  ['simpleexcavators:diamond_excavator', 'simpleexcavators:netherite_excavator'],
  ['simplyswords:diamond_chakram', 'simplyswords:netherite_chakram'],
  ['simplyswords:diamond_claymore', 'simplyswords:netherite_claymore'],
  ['simplyswords:diamond_cutlass', 'simplyswords:netherite_cutlass'],
  ['simplyswords:diamond_glaive', 'simplyswords:netherite_glaive'],
  ['simplyswords:diamond_greataxe', 'simplyswords:netherite_greataxe'],
  ['simplyswords:diamond_greathammer', 'simplyswords:netherite_greathammer'],
  ['simplyswords:diamond_halberd', 'simplyswords:netherite_halberd'],
  ['simplyswords:diamond_katana', 'simplyswords:netherite_katana'],
  ['simplyswords:diamond_longsword', 'simplyswords:netherite_longsword'],
  ['simplyswords:diamond_rapier', 'simplyswords:netherite_rapier'],
  ['simplyswords:diamond_sai', 'simplyswords:netherite_sai'],
  ['simplyswords:diamond_scythe', 'simplyswords:netherite_scythe'],
  ['simplyswords:diamond_spear', 'simplyswords:netherite_spear'],
  ['simplyswords:diamond_twinblade', 'simplyswords:netherite_twinblade'],
  ['simplyswords:diamond_warglaive', 'simplyswords:netherite_warglaive'],
  ['wf_knights:diamond_aragonese_sallet', 'wf_knights:netherite_aragonese_sallet'],
  ['wf_knights:diamond_armet', 'wf_knights:netherite_armet'],
  ['wf_knights:diamond_armet_2', 'wf_knights:netherite_armet_2'],
  ['wf_knights:diamond_aventail', 'wf_knights:netherite_aventail'],
  ['wf_knights:diamond_barbute', 'wf_knights:netherite_barbute'],
  ['wf_knights:diamond_bascinet', 'wf_knights:netherite_bascinet'],
  ['wf_knights:diamond_black_sallet', 'wf_knights:netherite_black_sallet'],
  ['wf_knights:diamond_black_sallet_bevor', 'wf_knights:netherite_black_sallet_bevor'],
  ['wf_knights:diamond_brigandine', 'wf_knights:netherite_brigandine'],
  ['wf_knights:diamond_brigandine_cuisses', 'wf_knights:netherite_brigandine_cuisses'],
  ['wf_knights:diamond_brigandine_harness', 'wf_knights:netherite_brigandine_harness'],
  ['wf_knights:diamond_brigandine_spaulders', 'wf_knights:netherite_brigandine_spaulders'],
  ['wf_knights:diamond_brigandine_spaulders_besagews', 'wf_knights:netherite_brigandine_spaulders_besagews'],
  ['wf_knights:diamond_burgonet', 'wf_knights:netherite_burgonet'],
  ['wf_knights:diamond_burgonet_falling_buffe', 'wf_knights:netherite_burgonet_falling_buffe'],
  ['wf_knights:diamond_cage', 'wf_knights:netherite_cage'],
  ['wf_knights:diamond_close_helm', 'wf_knights:netherite_close_helm'],
  ['wf_knights:diamond_frogmouth', 'wf_knights:netherite_frogmouth'],
  ['wf_knights:diamond_gauntlet', 'wf_knights:netherite_gauntlet'],
  ['wf_knights:diamond_great_armet', 'wf_knights:netherite_great_armet'],
  ['wf_knights:diamond_great_armet_2', 'wf_knights:netherite_great_armet_2'],
  ['wf_knights:diamond_great_bascinet', 'wf_knights:netherite_great_bascinet'],
  ['wf_knights:diamond_great_helm', 'wf_knights:netherite_great_helm'],
  ['wf_knights:diamond_great_helm_2', 'wf_knights:netherite_great_helm_2'],
  ['wf_knights:diamond_great_houndskul_bascinet', 'wf_knights:netherite_great_houndskul_bascinet'],
  ['wf_knights:diamond_greaves', 'wf_knights:netherite_greaves'],
  ['wf_knights:diamond_hauberk', 'wf_knights:netherite_hauberk'],
  ['wf_knights:diamond_houndskull', 'wf_knights:netherite_houndskull'],
  ['wf_knights:diamond_kettle_helm', 'wf_knights:netherite_kettle_helm'],
  ['wf_knights:diamond_mail_boots', 'wf_knights:netherite_mail_boots'],
  ['wf_knights:diamond_mail_breeches', 'wf_knights:netherite_mail_breeches'],
  ['wf_knights:diamond_mail_coif', 'wf_knights:netherite_mail_coif'],
  ['wf_knights:diamond_mail_gloves', 'wf_knights:netherite_mail_gloves'],
  ['wf_knights:diamond_mail_spaulders', 'wf_knights:netherite_mail_spaulders'],
  ['wf_knights:diamond_mail_spaulders_besagews', 'wf_knights:netherite_mail_spaulders_besagews'],
  ['wf_knights:diamond_maximillian_cuirass', 'wf_knights:netherite_maximillian_cuirass'],
  ['wf_knights:diamond_maximillian_helmet', 'wf_knights:netherite_maximillian_helmet'],
  ['wf_knights:diamond_morion', 'wf_knights:netherite_morion'],
  ['wf_knights:diamond_nasal_helm', 'wf_knights:netherite_nasal_helm'],
  ['wf_knights:diamond_plackart', 'wf_knights:netherite_plackart'],
  ['wf_knights:diamond_plate_cuirass', 'wf_knights:netherite_plate_cuirass'],
  ['wf_knights:diamond_plate_cuisses', 'wf_knights:netherite_plate_cuisses'],
  ['wf_knights:diamond_plate_harness', 'wf_knights:netherite_plate_harness'],
  ['wf_knights:diamond_plate_spaulders', 'wf_knights:netherite_plate_spaulders'],
  ['wf_knights:diamond_plate_spaulders_besagews', 'wf_knights:netherite_plate_spaulders_besagews'],
  ['wf_knights:diamond_plate_spaulders_besagews_rimmed', 'wf_knights:netherite_plate_spaulders_besagews_rimmed'],
  ['wf_knights:diamond_plate_spaulders_rimmed', 'wf_knights:netherite_plate_spaulders_rimmed'],
  ['wf_knights:diamond_sabatons', 'wf_knights:netherite_sabatons'],
  ['wf_knights:diamond_sallet', 'wf_knights:netherite_sallet'],
  ['wf_knights:diamond_sallet_bevor', 'wf_knights:netherite_sallet_bevor'],
  ['wf_knights:diamond_savoyard', 'wf_knights:netherite_savoyard'],
  ['wf_knights:diamond_tassets', 'wf_knights:netherite_tassets'],
  ['wf_knights:diamond_viking_helm', 'wf_knights:netherite_viking_helm'],
  ['wf_knights:diamond_visored_barbute', 'wf_knights:netherite_visored_barbute'],
  ['wf_knights:diamond_visored_bascinet', 'wf_knights:netherite_visored_bascinet'],
  ['wf_knights:diamond_visored_morion', 'wf_knights:netherite_visored_morion'],
  ['wf_knights:diamond_visorless_sallet', 'wf_knights:netherite_visorless_sallet'],
  ['wf_knights:diamond_xiiii_plate_breastplate', 'wf_knights:netherite_xiiii_plate_breastplate'],
  ['wf_knights:diamond_xiiii_plate_cuirass', 'wf_knights:netherite_xiiii_plate_cuirass']
];

// Create gear and Just Hammers go the same way. Their bases are not diamond (the Create pieces start
// from copper), and the hammers used to be crafted outright from netherite ingots / blocks, so that
// shaped recipe is what gets removed for them.
var WF_NETHERITE_CREATE = [
  ['create:copper_backtank', 'create:netherite_backtank'],
  ['create:copper_diving_helmet', 'create:netherite_diving_helmet'],
  ['create:copper_diving_boots', 'create:netherite_diving_boots'],
  ['createfisheryindustry:copper_diving_leggings', 'createfisheryindustry:netherite_diving_leggings'],
  ['create_jetpack:jetpack', 'create_jetpack:netherite_jetpack']
];
var WF_NETHERITE_HAMMERS = [
  ['justhammers:diamond_hammer', 'justhammers:netherite_hammer'],
  ['justhammers:diamond_impact_hammer', 'justhammers:netherite_impact_hammer'],
  ['justhammers:diamond_reinforced_hammer', 'justhammers:netherite_reinforced_hammer'],
  ['justhammers:diamond_reinforced_impact_hammer', 'justhammers:netherite_reinforced_impact_hammer'],
  ['justhammers:diamond_destructor_hammer', 'justhammers:netherite_destructor_hammer']
];

ServerEvents.recipes(event => {
  WF_NETHERITE_HAMMERS.forEach(pair => event.remove({ type: 'minecraft:crafting_shaped', output: pair[1] }));
  var all = WF_NETHERITE.concat(WF_NETHERITE_CREATE, WF_NETHERITE_HAMMERS)
    // skip entries whose mod is not installed (e.g. createoreexcavation was removed)
    .filter(function (pair) { return Platform.isLoaded(pair[0].split(':')[0]) && Platform.isLoaded(pair[1].split(':')[0]) });
  all.forEach(pair => {
    var base = pair[0], result = pair[1];
    event.remove({ type: 'minecraft:smithing_transform', output: result });
    var step = function (type, extra) {
      var ing = [{ item: base }];
      if (extra) ing.push({ item: extra });
      return { type: type, ingredients: ing, results: [{ id: base }] };
    };
    event.custom({
      type: 'create:sequenced_assembly',
      ingredient: { item: base },
      loops: 1,
      results: [{ id: result }],
      sequence: [
        step('create:deploying', 'minecraft:netherite_upgrade_smithing_template'),
        step('create:deploying', 'minecraft:netherite_ingot'),
        step('create:pressing', null)
      ],
      transitional_item: { id: base }
    }).id('warfactions:netherite_upgrade/' + base.replace(':', '/'));
  });
});

})();
