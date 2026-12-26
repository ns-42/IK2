// WarFactions (WF6): the pack's steels alloyed in the Tinkers smeltery / foundry. The Create mixer recipes stay.
//  - only carbon dust (milled coal / charcoal, creategunpowder) melts into Molten Carbon (startup_scripts/wf_molten_carbon.js);
//    coal and charcoal themselves don't (user 12-21)
//  - 12-21 (user): with wf_steel_route.js installed, plain steel is made only in Creative Engineering's blast furnace, so the two
//    plain steel recipes below (smeltery alloy, mixer) are left out; carbon dust is as Create Gunpowder ships it
//  - steel:          molten iron 270 + molten carbon 100 -> molten steel 270 @950 (3 ingots per carbon dust, same as the
//                    Create mixer; user 12-21), so a lava-fuelled smeltery can make it
//  - darkened steel: molten steel 90 + molten carbon 100 -> molten darkened steel 90 (Create: steel + carbon dust)
//  - gilded steel:   molten steel 90 + molten gold 90    -> molten gilded steel 180  (already in wf_kh_casting.js)
//  - Create: 3 iron ingots + 100 mB molten carbon in a heated mixer -> 3 steel ingots (same as the carbon dust recipe)
// Bronze, brass and electrum already alloy in the smeltery through Tinkers itself.
// Rhino: var only.
ServerEvents.recipes(function (event) {
  var P = 'warfactions:smeltery_alloys/';
  // 12-21 (user): no melting when nothing uses Molten Carbon (wf_steel_finishes.js WFSF_NO_CARBON)
  var meltCarbon = !(typeof WFSF_NO_CARBON !== 'undefined' && WFSF_NO_CARBON);
  if (meltCarbon && Platform.isLoaded('creategunpowder')) {
    event.custom({ type: 'tconstruct:melting', ingredient: { item: 'creategunpowder:carbon_dust' },
      result: { amount: 100, fluid: 'kubejs:molten_carbon' }, temperature: 500, time: 30 }).id(P + 'melting_carbon_dust');
  }
  var plainSteel = !(typeof WFSR_ON !== 'undefined' && WFSR_ON);
  if (plainSteel) event.custom({ type: 'tconstruct:alloy', inputs: [{ amount: 270, tag: 'c:molten_iron' }, { amount: 100, tag: 'c:molten_carbon' }],
    result: { amount: 270, fluid: 'tconstruct:molten_steel' }, temperature: 950 }).id(P + 'steel');
  // 12-21 (user): with wf_steel_finishes.js's creosote quench on, darkened steel is no longer alloyed here
  var darkAlloy = !(typeof WFSF_NO_ALLOY !== 'undefined' && WFSF_NO_ALLOY && typeof WFSF_QUENCH !== 'undefined' && WFSF_QUENCH);
  if (darkAlloy) event.custom({ type: 'tconstruct:alloy', inputs: [{ amount: 90, tag: 'c:molten_steel' }, { amount: 100, tag: 'c:molten_carbon' }],
    result: { amount: 90, fluid: 'kubejs:molten_darkened_steel' }, temperature: 1200 }).id(P + 'darkened_steel');
  if (plainSteel) event.custom({ type: 'create:mixing', heat_requirement: 'heated',
    ingredients: [{ tag: 'c:ingots/iron' }, { tag: 'c:ingots/iron' }, { tag: 'c:ingots/iron' },
      { type: 'neoforge:tag', amount: 100, tag: 'c:molten_carbon' }],
    results: [{ count: 3, id: 'alloyed:steel_ingot' }] }).id(P + 'create_mixing_steel_molten_carbon');
});
