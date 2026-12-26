// WarFactions - strip ore processing from the Let's Do mincer and the
// Kaleidoscope millstone. Ore goes through proper ore processing, not a
// kitchen appliance. Block-uncrafting recipes (quartz blocks, amethyst,
// gem blocks) and the flint/dripstone/bamboo ones are deliberately kept.
// Removal is by recipe id so it does not depend on KubeJS being able to
// parse these custom recipe types.

var WF_ORE_RECIPES = [
  'farm_and_charm:mincer/emerald_from_deepslate_emerald_ore',
  'farm_and_charm:mincer/emerald_from_emerald_ore',
  'farm_and_charm:mincer/lapis_from_deepslate_lapis_ore',
  'farm_and_charm:mincer/lapis_from_lapis_ore',
  'farm_and_charm:mincer/raw_copper_from_copper_ore',
  'farm_and_charm:mincer/raw_copper_from_deepslate_copper_ore',
  'farm_and_charm:mincer/raw_gold_from_deepslate_gold_ore',
  'farm_and_charm:mincer/raw_gold_from_gold_ore',
  'farm_and_charm:mincer/raw_iron_from_deepslate_iron_ore',
  'farm_and_charm:mincer/raw_iron_from_iron_ore',
  'farm_and_charm:mincer/redstone_dust_from_deepslate_redstone_ore',
  'farm_and_charm:mincer/redstone_dust_from_redstone_ore',
  'kaleidoscope_cookery:millstone/coal_from_coal_ore',
  'kaleidoscope_cookery:millstone/coal_from_deepslate_coal_ore',
  'kaleidoscope_cookery:millstone/diamond_from_deepslate_diamond_ore',
  'kaleidoscope_cookery:millstone/diamond_from_diamond_ore',
  'kaleidoscope_cookery:millstone/emerald_from_deepslate_emerald_ore',
  'kaleidoscope_cookery:millstone/emerald_from_emerald_ore',
  'kaleidoscope_cookery:millstone/gold_nugget_from_gilded_blackstone',
  'kaleidoscope_cookery:millstone/gold_nugget_from_nether_gold_ore',
  'kaleidoscope_cookery:millstone/lapis_lazuli_from_deepslate_lapis_ore',
  'kaleidoscope_cookery:millstone/lapis_lazuli_from_lapis_ore',
  'kaleidoscope_cookery:millstone/quartz_from_nether_quartz_ore',
  'kaleidoscope_cookery:millstone/raw_copper_from_copper_ore',
  'kaleidoscope_cookery:millstone/raw_copper_from_deepslate_copper_ore',
  'kaleidoscope_cookery:millstone/raw_gold_from_deepslate_gold_ore',
  'kaleidoscope_cookery:millstone/raw_gold_from_gold_ore',
  'kaleidoscope_cookery:millstone/raw_iron_from_deepslate_iron_ore',
  'kaleidoscope_cookery:millstone/raw_iron_from_iron_ore',
  'kaleidoscope_cookery:millstone/redstone_from_deepslate_redstone_ore',
  'kaleidoscope_cookery:millstone/redstone_from_redstone_ore'
];

ServerEvents.recipes(function (event) {
  var removed = 0;
  var missed = [];
  for (var i = 0; i < WF_ORE_RECIPES.length; i++) {
    var id = WF_ORE_RECIPES[i];
    var n = 0;
    try {
      n = event.remove({ id: id });
      if (typeof n !== 'number') { n = 1; }
    } catch (err) {
      missed.push(id + ' (' + err + ')');
      continue;
    }
    if (n > 0) { removed += n; } else { missed.push(id); }
  }
  console.info('[wf] ore recipes removed from mincer/millstone: ' + removed
    + ' of ' + WF_ORE_RECIPES.length
    + (missed.length ? '; not found: ' + missed.join(', ') : ''));
});
