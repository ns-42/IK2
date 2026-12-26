// WarFactions (WF6): Oh The Biomes We've Gone items that repeat something already in the pack.
//  - blueberries: BWG's count as Fruits Delight's in tag recipes, and BWG's pie takes either
//  - white sand and sandstone: BWG's turn into Biomes O' Plenty's, one for one, on the stonecutter.
//    2026-12-23 (user): BWG's black sand is its own colour now, renamed Gray Sand (kubejs/assets/biomeswevegone/lang),
//    so it no longer turns into BoP's black sand; and sand no longer converts by hand, because one sand block in the
//    crafting grid makes that colour's sand casts (wf_colored_sand_cast_recipes.js).
// Nothing is hidden here: BWG's sands still generate in its own biomes. Rhino: var only.
var WFBWGU_STONES = [];
['white'].forEach(function (c) {
  ['C_sandstone', 'C_sandstone_slab', 'C_sandstone_stairs', 'C_sandstone_wall', 'chiseled_C_sandstone', 'cut_C_sandstone',
    'cut_C_sandstone_slab', 'smooth_C_sandstone', 'smooth_C_sandstone_slab', 'smooth_C_sandstone_stairs'].forEach(function (s) {
    WFBWGU_STONES.push(s.replace('C', c));
  });
});

function wfbwguBoth(path) {
  try { return Item.exists('biomeswevegone:' + path) && Item.exists('biomesoplenty:' + path); } catch (e) { return false; }
}

ServerEvents.tags('item', function (event) {
  try {
    if (Item.exists('biomeswevegone:blueberries')) event.add('c:foods/fruits/blueberry', 'biomeswevegone:blueberries');
  } catch (e) { console.warn('[wf_bwg_unify] blueberry tag: ' + e); }
});

ServerEvents.recipes(function (event) {
  try { event.replaceInput({ id: 'biomeswevegone:blueberry_pie' }, 'biomeswevegone:blueberries', '#c:foods/fruits/blueberry'); } catch (e) { console.warn('[wf_bwg_unify] pie: ' + e); }
  WFBWGU_STONES.forEach(function (p) {
    if (!wfbwguBoth(p)) return;
    try { event.stonecutting('biomesoplenty:' + p, 'biomeswevegone:' + p).id('warfactions:bwg_unify/' + p); } catch (e) { console.warn('[wf_bwg_unify] ' + p + ': ' + e); }
  });
  ['white_sand'].forEach(function (p) {
    if (!wfbwguBoth(p)) return;
    try { event.stonecutting('biomesoplenty:' + p, 'biomeswevegone:' + p).id('warfactions:bwg_unify/' + p); } catch (e) { console.warn('[wf_bwg_unify] ' + p + ': ' + e); }
  });
});
