// WarFactions: one steel. Create: Nuclear, Creative Engineering and Alloyed all add steel ingots, nuggets and blocks; Alloyed's is
// the pack's steel (forging, plates, the metal weapons). Create: Nuclear's copies stop being made: its mixer recipe is removed
// (12-21), its own compacting / decompacting recipes go (Alloyed has the same ones), its reactor parts already
// take any c:ingots/steel. The copies are hidden in JEI, become Alloyed steel in loot, and still count as steel in
// recipes (they keep their tags), so old ones aren't wasted.
// Creative Engineering (12-21): its blast furnace gives Alloyed steel, and plain iron (not cast iron) without an air blast.
// Its own steel items were never in the world, so they lose their tags too: c:ingots/steel and the rest stay as they were
// before the mod. Everything of the mod that is kept takes steel by tag. How steel is made: wf_steel_route.js.
(function () {
  var TO = {
    'createnuclear:steel_ingot': 'alloyed:steel_ingot',
    'createnuclear:steel_nugget': 'alloyed:steel_nugget',
    'createnuclear:steel_block': 'alloyed:steel_block',
    'creativeengineering:steel_ingot': 'alloyed:steel_ingot',
    'creativeengineering:steel_nugget': 'alloyed:steel_nugget',
    'creativeengineering:steel_block': 'alloyed:steel_block',
    'creativeengineering:steel_sheet': 'alloyed:steel_sheet'
  };
  var CE = 'creativeengineering:';
  // Creative Engineering's blast furnace: [recipe, ingredient, without air blast, with air blast, iron units, slag chance, ticks]
  // (numbers are the mod's own, except slag: 12-22 the user wants slag from the steel route, so iron ingot and blister steel
  // give it 25% of the time and an iron block always; the mod had 0 for those three). Blister steel turns into steel with or without the air blast, as in the mod.
  var BLAST = [
    ['iron_ingot', { tag: 'c:ingots/iron' }, 'minecraft:iron_ingot', 'alloyed:steel_ingot', 1, 0.25, 200],
    ['iron_block', { tag: 'c:storage_blocks/iron' }, 'minecraft:iron_block', 'alloyed:steel_block', 9, 1, 1800],
    ['raw_iron', { tag: 'c:raw_materials/iron' }, 'minecraft:iron_ingot', 'alloyed:steel_ingot', 1, 0.25, 200],
    ['crushed_raw_iron', { item: 'create:crushed_raw_iron' }, 'minecraft:iron_ingot', 'alloyed:steel_ingot', 1, 0.25, 200],
    ['blister_steel', { tag: 'c:ingots/blister_steel' }, 'alloyed:steel_ingot', 'alloyed:steel_ingot', 0.5, 0.25, 100]
  ];
  function exists(id) { try { return Item.exists(id); } catch (e) { return false; } }
  function isCe(id) { return id.indexOf(CE) === 0; }

  ServerEvents.recipes(function (event) {
    ['createnuclear:crafting/steel_nugget_from_decompacting', 'createnuclear:crafting/steel_ingot_from_decompacting',
      'createnuclear:crafting/crafting/steel_nugget_from_decompacting', 'createnuclear:crafting/crafting/steel_block_from_compacting',
      'createnuclear:crafting/crafting/steel_ingot_from_compacting', 'createnuclear:crafting/crafting/steel_ingot_from_decompacting',
      // 12-21 (user): Create: Nuclear's mixer steel (1 iron + coal dust -> 1 steel) goes; Alloyed's 3 iron + carbon stays
      // (unless wf_steel_route.js is installed: then only the blast furnace makes steel)
      'createnuclear:mixing/steel'
    ].forEach(function (id) { try { event.remove({ id: id }); } catch (e) {} });
    Object.keys(TO).forEach(function (from) {
      if (!exists(from) || !exists(TO[from])) return;
      try { event.replaceOutput({}, from, TO[from]); } catch (e) {}
      try { event.replaceInput({}, { match: from, exact: true }, TO[from]); } catch (e) {}
    });
    // an old Create: Nuclear ingot / block can still be turned into the kept one
    Object.keys(TO).forEach(function (from) {
      if (isCe(from)) return; // hidden from the start, nobody has one
      if (exists(from) && exists(TO[from])) event.shapeless(TO[from], [from]).id('warfactions:steel_unify/' + from.split(':')[1]);
    });
    if (!Platform.isLoaded('creativeengineering')) return;
    BLAST.forEach(function (r) {
      try { event.remove({ id: CE + 'blast_smelting/' + r[0] }); } catch (e) {}
      event.custom({ type: CE + 'blast_smelting', ingredient: r[1], result_cast: { id: r[2] }, result_blast: { id: r[3] },
        iron_units: r[4], slag_chance: r[5], time: r[6] }).id('warfactions:blast_furnace/' + r[0]);
    });
  });

  ServerEvents.tags('item', function (event) {
    Object.keys(TO).forEach(function (from) {
      if (!exists(from)) return;
      if (isCe(from)) {
        try { event.removeAllTagsFrom(from); } catch (e) { console.warn('[wf_steel_unify] ' + from + ': ' + e); }
        event.add('c:hidden_from_recipe_viewers', from);
      }
      event.add('wf_core:jei_hidden', from);
    });
  });

  LootJS.modifiers(function (event) {
    var mod = event.addTableModifier(/.*/);
    Object.keys(TO).forEach(function (from) {
      if (!exists(from)) return;
      try { mod.modifyLoot(from, function (stack) { return Item.of(TO[from], stack.count); }); } catch (e) {}
    });
  });
})();
