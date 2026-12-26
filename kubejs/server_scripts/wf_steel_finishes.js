// WarFactions (WF6): how plain steel becomes darkened steel and gilded steel (user 2026-12-21).
//  - darkened steel: a HEATED mixer with creosote in the basin: 1 steel ingot + 250 mB creosote -> 1 darkened steel ingot
//    (oil quenching; 250 mB is what one coal gives in the coke oven). Needs Creative Engineering for the creosote.
//  - gilded steel: a deployer presses a golden sheet onto a steel ingot -> 1 gilded steel ingot (the sheet is used up).
// These replace the two older Create mixer recipes in wf_kh_casting.js (steel + carbon dust; steel + gold ingot -> 2), which
// reads the switches below when recipes load. 12-21 later (user): the smeltery alloys (molten steel + molten carbon / molten
// gold) are gone too, so the mixer and the deployer are the only ways; wf_kh_casting.js and wf_smeltery_alloys.js read
// WFSF_NO_ALLOY. Ingots still melt into molten darkened / gilded steel for casting armour and tools.
// Melting, casting, pressing sheets, nuggets and blocks are untouched. To go back: set both switches to false.
// Rhino: var only.
var WFSF_GILD = true;                                      // deployer gilding instead of the gold mixer recipe
var WFSF_QUENCH = Platform.isLoaded('creativeengineering'); // creosote quench instead of the carbon dust mixer recipe
var WFSF_NO_ALLOY = true;                                  // no smeltery alloy for a finish that has its new recipe above
// 12-21 (user): with both alloys gone and plain steel made in the blast furnace, nothing uses Molten Carbon and it cannot be
// turned back into dust, so carbon dust no longer melts (wf_smeltery_alloys.js reads this) and the fluid + bucket are hidden in
// JEI. To bring it back: set this to false.
var WFSF_NO_CARBON = WFSF_NO_ALLOY && WFSF_QUENCH;

ServerEvents.recipes(function (event) {
  var P = 'warfactions:steel_finishes/';
  if (WFSF_GILD) event.custom({ type: 'create:deploying', ingredients: [{ tag: 'c:ingots/steel' }, { item: 'create:golden_sheet' }],
    results: [{ id: 'kubejs:gilded_steel_ingot' }] }).id(P + 'gilding');
  if (WFSF_QUENCH) event.custom({ type: 'create:mixing', heat_requirement: 'heated',
    ingredients: [{ tag: 'c:ingots/steel' }, { type: 'neoforge:tag', amount: 250, tag: 'c:creosote' }],
    results: [{ id: 'kubejs:darkened_steel_ingot', count: 1 }] }).id(P + 'creosote_quench');
});

ServerEvents.tags('item', function (event) {
  if (!WFSF_NO_CARBON) return;
  event.add('c:hidden_from_recipe_viewers', 'kubejs:molten_carbon_bucket');
  event.add('wf_core:jei_hidden', 'kubejs:molten_carbon_bucket');
});

ServerEvents.tags('fluid', function (event) {
  if (!WFSF_NO_CARBON) return;
  event.add('c:hidden_from_recipe_viewers', ['kubejs:molten_carbon', 'kubejs:flowing_molten_carbon']);
});
