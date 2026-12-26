// WarFactions (WF6): items for casting Knights & Heraldry armour in the Tinkers smeltery.
//  - a gold cast for every plate piece (made Tinkers-style: pour molten gold over the piece on a casting table)
//  - a leather backing for each brigandine piece (the metal is cast onto it)
//  - a chain cast and chain links in every armour metal (mail is crafted from links)
//  - gilded and darkened steel (ingot, nugget, sheet, block) and their molten fluids with buckets
// Recipes: server_scripts/wf_kh_casting.js. Rhino: var only.
var WF_CAST_SHAPES = [["aragonese_sallet", "helmet_plating"], ["armet", "helmet_plating"], ["armet_2", "helmet_plating"], ["barbute", "helmet_plating"], ["bascinet", "helmet_plating"], ["black_sallet", "helmet_plating"], ["black_sallet_bevor", "helmet_plating"], ["brigandine", "chestplate_plating"], ["brigandine_cuisses", "leggings_plating"], ["brigandine_harness", "chestplate_plating"], ["brigandine_spaulders", "large_plate"], ["brigandine_spaulders_besagews", "large_plate"], ["burgonet", "helmet_plating"], ["burgonet_falling_buffe", "helmet_plating"], ["cage", "helmet_plating"], ["close_helm", "helmet_plating"], ["frogmouth", "helmet_plating"], ["gauntlet", "plate"], ["great_armet", "helmet_plating"], ["great_armet_2", "helmet_plating"], ["great_bascinet", "helmet_plating"], ["great_helm", "helmet_plating"], ["great_helm_2", "helmet_plating"], ["great_houndskul_bascinet", "helmet_plating"], ["greaves", "boots_plating"], ["houndskull", "helmet_plating"], ["kettle_helm", "helmet_plating"], ["maximillian_cuirass", "chestplate_plating"], ["maximillian_helmet", "helmet_plating"], ["morion", "helmet_plating"], ["nasal_helm", "helmet_plating"], ["plackart", "chestplate_plating"], ["plate_cuirass", "chestplate_plating"], ["plate_cuisses", "leggings_plating"], ["plate_harness", "chestplate_plating"], ["plate_spaulders", "large_plate"], ["plate_spaulders_besagews", "large_plate"], ["plate_spaulders_besagews_rimmed", "large_plate"], ["plate_spaulders_rimmed", "large_plate"], ["sabatons", "boots_plating"], ["sallet", "helmet_plating"], ["sallet_bevor", "helmet_plating"], ["savoyard", "helmet_plating"], ["tassets", "leggings_plating"], ["viking_helm", "helmet_plating"], ["visored_barbute", "helmet_plating"], ["visored_bascinet", "helmet_plating"], ["visored_morion", "helmet_plating"], ["visorless_sallet", "helmet_plating"], ["xiiii_plate_breastplate", "chestplate_plating"], ["xiiii_plate_cuirass", "chestplate_plating"]];
var WF_LINK_METALS = {"iron": ["tconstruct:item/tool/parts/maille_tconstruct_iron", null], "copper": ["tconstruct:item/tool/parts/maille_tconstruct_copper", null], "gold": ["tconstruct:item/tool/parts/maille_tconstruct_gold", null], "zinc": ["tconstruct:item/tool/parts/maille", 11122606], "brass": ["tconstruct:item/tool/parts/maille", 14922571], "bronze": ["tconstruct:item/tool/parts/maille_tconstruct_bronze", null], "silver": ["tconstruct:item/tool/parts/maille_tconstruct_silver", null], "electrum": ["tconstruct:item/tool/parts/maille_tconstruct_electrum", null], "steel": ["tconstruct:item/tool/parts/maille_tconstruct_steel", null], "diamond": ["tconstruct:item/tool/parts/maille", 8382175], "gilded_steel": ["tconstruct:item/tool/parts/maille", 15120711], "darkened_steel": ["tconstruct:item/tool/parts/maille", 4078148]};

StartupEvents.registry('item', function (event) {
  WF_CAST_SHAPES.forEach(function (c) {
    // each cast shows the outline of the piece it makes (kubejs/assets/kubejs/textures/item/cast)
    event.create(c[0] + '_cast').texture('kubejs:item/cast/' + c[0] + '_cast').tag('wf_core:armor_casts');
  });
  // leather backings for brigandines: K&H's own leather layer of the piece, in its brown
  ['brigandine', 'brigandine_cuisses', 'brigandine_harness', 'brigandine_spaulders', 'brigandine_spaulders_besagews'].forEach(function (s) {
    event.create(s + '_backing').texture('knightsheraldry:item/' + s).color(0, 0xA06440).tag('wf_core:brigandine_backings');
  });
  event.create('chain_cast').texture('tconstruct:item/cast/maille').tag('wf_core:armor_casts');
  Object.keys(WF_LINK_METALS).forEach(function (m) {
    var b = event.create(m + '_chain_links').texture(WF_LINK_METALS[m][0]).tag('wf_core:chain_links');
    if (WF_LINK_METALS[m][1] !== null) b.color(0, WF_LINK_METALS[m][1]);
  });
  ['gilded_steel', 'darkened_steel'].forEach(function (m) {
    event.create(m + '_ingot').tag('c:ingots').tag('c:ingots/' + m);
    event.create(m + '_nugget').tag('c:nuggets').tag('c:nuggets/' + m);
    event.create(m + '_sheet').tag('c:plates').tag('c:plates/' + m);
  });
});

StartupEvents.registry('block', function (event) {
  ['gilded_steel', 'darkened_steel'].forEach(function (m) {
    event.create(m + '_block').hardness(5.0).requiresTool(true)
      .tagBlock('minecraft:mineable/pickaxe').tagBlock('minecraft:needs_iron_tool')
      .tagBoth('c:storage_blocks').tagBoth('c:storage_blocks/' + m);
  });
});

StartupEvents.registry('fluid', function (event) {
  [['gilded_steel', 0xE6B947], ['darkened_steel', 0x3E3A44]].forEach(function (f) {
    event.create('molten_' + f[0])
      .stillTexture('tconstruct:fluid/molten/still').flowingTexture('tconstruct:fluid/molten/flowing')
      .tint(f[1])
      .type(function (t) { t.temperature(1250).lightLevel(12).density(2000).viscosity(6000); })
      .tag('c:molten_' + f[0]);
  });
});
