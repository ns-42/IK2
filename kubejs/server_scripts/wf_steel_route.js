// WarFactions (WF6): steel comes out of the blast furnace (user 2026-12-21: bronze to steel was too quick).
// Bronze -> blister steel plates -> Coke Oven Bricks and Blast Furnace Bricks -> coal coke -> steel.
// No Nether needed (12-21): the furnace bricks use seared bricks and any lit burner heats the furnace.
//  - Creative Engineering's blast furnace, fed with coal coke and blown by Encased Fans, is the only thing that makes plain steel
//    from iron (its recipes: wf_steel_unify.js; coke as its only fuel: global_packs/required_data/wf_ce_coke_only)
//  - gone: the mixer recipes, the smeltery's iron + carbon alloy (wf_smeltery_alloys.js reads WFSR_ON below), the steel bee's
//    comb and the steel essence
//  - Tinkers' steel shards (geode clusters, sky slimes) smelt and melt into iron
//  - Create Gunpowder is left alone (user 12-21 evening): carbon dust is milled from coal / charcoal as the mod ships it
// Untouched: melting steel (ingots, plates, gear) into molten steel and casting it, so Tinkers parts and Knights & Heraldry
// armour are still poured. To go back to the old steel, take this file and the wf_ce_coke_only pack out.
// Rhino: var only.
var WFSR_ON = Platform.isLoaded('creativeengineering'); // read by wf_smeltery_alloys.js when recipes load
var WFSR_NO_STEEL_BEES = false;     // the steel bee is bred from iron and coal bees, no steel needed
var WFSR_NO_STEEL_ESSENCE = false;  // the seeds need steel to craft; false lets a steelmaker farm it afterwards

// 12-22 (user): "steel seeds and bee are allowed" -> both switches are false; the steel comb and the steel essence make steel again.
ServerEvents.recipes(function (event) {
  if (!WFSR_ON) return;
  var P = 'warfactions:steel_route/';
  var gone = [
    'alloyed:mixing/steel_ingot',      // kubejs/data/alloyed/recipe/mixing: 3 iron + carbon dust, superheated
    'alloyed:forging/steel_ingot',     // already switched off in kubejs/data/alloyed; here in case that file goes
    'createnuclear:mixing/steel',
    'tconstruct:common/materials/steel_nugget_smelting', 'tconstruct:common/materials/steel_nugget_blasting',
    'tconstruct:smeltery/melting/metal/steel/raw_nugget', 'tconstruct:smeltery/melting/metal/steel/cluster'
  ];
  if (WFSR_NO_STEEL_BEES) gone.push('productivebees:centrifuge/alloys/honeycomb_steel');
  if (WFSR_NO_STEEL_ESSENCE) gone.push('mysticalagriculture:essence/common/steel_ingot');
  gone.forEach(function (id) { event.remove({ id: id }); });

  // 12-21 (user): steel must not need the Nether. Blast Furnace Bricks take Tinkers seared bricks where the mod asks for nether
  // bricks. The furnace's heat is any lit Create boiler heater (heat 1 or more), not only a Blaze Burner: Create Propulsion's solid
  // burner (andesite alloy, sheets, a vanilla blast furnace) and Petrol's Parts' friction heater are both made without blazes.
  if (Platform.isLoaded('tconstruct')) event.replaceInput({ id: 'creativeengineering:crafting/blast_furnace_bricks' },
    'minecraft:nether_brick', 'tconstruct:seared_brick');

  if (Platform.isLoaded('tconstruct')) {
    event.smelting('minecraft:iron_nugget', 'tconstruct:steel_shard').xp(0.2).cookingTime(50).id(P + 'shard_smelting');
    event.blasting('minecraft:iron_nugget', 'tconstruct:steel_shard').xp(0.2).cookingTime(25).id(P + 'shard_blasting');
    event.custom({ type: 'tconstruct:melting', ingredient: { item: 'tconstruct:steel_shard' },
      result: { amount: 10, tag: 'c:molten_iron' }, temperature: 800, time: 32 }).id(P + 'shard_melting');
    event.custom({ type: 'tconstruct:melting', ingredient: { item: 'tconstruct:steel_cluster' },
      result: { amount: 40, tag: 'c:molten_iron' }, temperature: 800, time: 162 }).id(P + 'cluster_melting');
  }

  // anything left that gives a steel ingot (nuggets <-> ingot <-> block are fine): goes to the log for a look
  var ok = /steel_ingot_from_(compacting|decompacting|nuggets|block)$/;
  var left = [];
  ['alloyed:steel_ingot', 'createnuclear:steel_ingot', 'tconstruct:steel_ingot'].forEach(function (out) {
    try {
      event.forEachRecipe({ output: out }, function (r) {
        var id = String(r.getId());
        if (!ok.test(id) && left.indexOf(id) < 0) left.push(id);
      });
    } catch (e) {}
  });
  console.info('[wf_steel_route] other recipes that give steel ingots: ' + (left.length ? left.join(', ') : 'none'));
});
