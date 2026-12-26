// WarFactions (WF6, 12-17): single-use sand casts for the Knights & Heraldry plate pieces and for chain links,
// Tinkers style: put a blank sand cast on the casting table and right-click it with any piece of that shape
// (or any chain links) to mould it. Brigandines have no casts (they are cast onto leather backings).
// Textures: kubejs/assets/kubejs/textures/item/cast/<shape>_sand_cast.png. Recipes: server_scripts/wf_kh_sand_casts.js.
// Uses WF_CAST_SHAPES from wf_kh_cast_items.js. Rhino: var only.
StartupEvents.registry('item', function (event) {
  var skip = { brigandine: 1, brigandine_cuisses: 1, brigandine_harness: 1, brigandine_spaulders: 1, brigandine_spaulders_besagews: 1 };
  WF_CAST_SHAPES.forEach(function (c) {
    if (skip[c[0]]) return;
    event.create(c[0] + '_sand_cast').texture('kubejs:item/cast/' + c[0] + '_sand_cast').tag('wf_core:armor_sand_casts');
  });
  event.create('chain_sand_cast').texture('kubejs:item/cast/chain_sand_cast').tag('wf_core:armor_sand_casts');
});
