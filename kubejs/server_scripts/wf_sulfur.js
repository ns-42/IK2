// WarFactions (user, 2026-12-25): "another thing to just unify down to one. Like one item at least."
// The one sulfur is Hybrid Aquatic's. wf_dup_convert.js turns the other mods' sulfur into it (loot, recipes, inventories).
// Here: hidden copies leave the tags recipes read, and Create Plenty's sulfuric acid can be bottled as Butchery's acid
// (poured on a carcass it leaves the skeleton). Rhino: var only.
(function () {
  function has(id) { try { return Item.exists(id); } catch (e) { return false; } }
  ServerEvents.tags('item', function (event) {
    if (!has('hybrid_aquatic:sulfur')) return;
    ['createplenty:sulfur', 'butchery:sulfur', 'creativeengineering:sulfur'].forEach(function (id) {
      ['c:sulfur', 'c:dusts/sulfur', 'c:dusts', 'c:gunpowders'].forEach(function (t) { try { event.remove(t, id); } catch (e) { } });
    });
  });
  ServerEvents.recipes(function (event) {
    if (!has('butchery:bottle_of_sulfuric_acid') || !has('createplenty:sulfuric_acid_bucket')) return;
    event.custom({ type: 'create:filling',
      ingredients: [{ item: 'minecraft:glass_bottle' }, { type: 'neoforge:single', amount: 250, fluid: 'createplenty:sulfuric_acid' }],
      results: [{ id: 'butchery:bottle_of_sulfuric_acid' }] }).id('warfactions:butchery/acid_bottle');
  });
})();
