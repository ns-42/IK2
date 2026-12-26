// WarFactions (WF6, 2026-12-25, user): the Rubberworks sapper also taps the trees of Oh The Biomes We've Gone and Quark, and
// the Biomes O' Plenty trees Rubberworks itself leaves out. Its own recipes (vanilla, 9 BoP woods) stay as they are.
// [log, leaves, resin per tap in mB]; amounts follow its own: oak 25, birch/pine 40, spruce 50, cherry 60, jungle 100.
//  - BWG's fir, jacaranda, mahogany, maple, palm, pine, redwood and willow trees grow as their BoP twins in this pack
//    (datapack wf_bwg_woods_to_bop), so those need no line of their own; araucaria is BoP pine with BWG leaves.
//  - The sapper settles on the first known leaf it meets and wants five of it, so for trees with mixed leaves (flowering,
//    ripe, berries) only the common kind is listed.
// Rhino: var only, unique names (wfst*).
var WFST_TREES = {
  biomeswevegone: [
    ['biomesoplenty:pine_log', 'biomeswevegone:araucaria_leaves', 40], ['biomeswevegone:aspen_log', 'biomeswevegone:aspen_leaves', 40],
    ['biomeswevegone:baobab_log', 'biomeswevegone:baobab_leaves', 60],
    ['biomeswevegone:blue_enchanted_log', 'biomeswevegone:blue_enchanted_leaves', 60],
    ['minecraft:spruce_log', 'biomeswevegone:blue_spruce_leaves', 50], ['minecraft:birch_log', 'biomeswevegone:brown_birch_leaves', 40],
    ['minecraft:oak_log', 'biomeswevegone:brown_oak_leaves', 25], ['biomeswevegone:zelkova_log', 'biomeswevegone:brown_zelkova_leaves', 40],
    ['biomeswevegone:cika_log', 'biomeswevegone:cika_leaves', 40], ['biomeswevegone:cypress_log', 'biomeswevegone:cypress_leaves', 40],
    ['biomeswevegone:ebony_log', 'biomeswevegone:ebony_leaves', 50], ['minecraft:oak_log', 'biomeswevegone:firecracker_leaves', 25],
    ['biomeswevegone:green_enchanted_log', 'biomeswevegone:green_enchanted_leaves', 60],
    ['biomeswevegone:holly_log', 'biomeswevegone:holly_leaves', 25], ['biomeswevegone:ironwood_log', 'biomeswevegone:ironwood_leaves', 40],
    ['minecraft:birch_log', 'biomeswevegone:orange_birch_leaves', 40], ['minecraft:oak_log', 'biomeswevegone:orange_oak_leaves', 25],
    ['minecraft:spruce_log', 'biomeswevegone:orange_spruce_leaves', 50], ['minecraft:oak_log', 'biomeswevegone:orchard_leaves', 25],
    ['biomeswevegone:palo_verde_log', 'biomeswevegone:palo_verde_leaves', 25],
    ['biomeswevegone:rainbow_eucalyptus_log', 'biomeswevegone:rainbow_eucalyptus_leaves', 100],
    ['minecraft:birch_log', 'biomeswevegone:red_birch_leaves', 40], ['minecraft:oak_log', 'biomeswevegone:red_oak_leaves', 25],
    ['minecraft:spruce_log', 'biomeswevegone:red_spruce_leaves', 50], ['biomeswevegone:skyris_log', 'biomeswevegone:skyris_leaves', 40],
    ['biomeswevegone:spirit_log', 'biomeswevegone:spirit_leaves', 40],
    ['biomeswevegone:white_mangrove_log', 'biomeswevegone:white_mangrove_leaves', 40],
    ['biomeswevegone:sakura_log', 'biomeswevegone:white_sakura_leaves', 60],
    ['biomeswevegone:witch_hazel_log', 'biomeswevegone:witch_hazel_leaves', 25], ['minecraft:birch_log', 'biomeswevegone:yellow_birch_leaves', 40],
    ['biomeswevegone:sakura_log', 'biomeswevegone:yellow_sakura_leaves', 60], ['minecraft:spruce_log', 'biomeswevegone:yellow_spruce_leaves', 50],
    ['minecraft:oak_log', 'biomeswevegone:yucca_leaves', 25], ['biomeswevegone:zelkova_log', 'biomeswevegone:zelkova_leaves', 40]
  ],
  biomesoplenty: [
    ['minecraft:spruce_log', 'biomesoplenty:cypress_leaves', 50], ['biomesoplenty:empyreal_log', 'biomesoplenty:empyreal_leaves', 40],
    ['minecraft:oak_log', 'biomesoplenty:flowering_oak_leaves', 25], ['biomesoplenty:jacaranda_log', 'biomesoplenty:jacaranda_leaves', 60],
    ['minecraft:oak_log', 'biomesoplenty:origin_leaves', 25], ['minecraft:birch_log', 'biomesoplenty:rainbow_birch_leaves', 40],
    ['biomesoplenty:redwood_log', 'biomesoplenty:redwood_leaves', 50], ['minecraft:cherry_log', 'biomesoplenty:snowblossom_leaves', 60],
    ['biomesoplenty:umbran_log', 'biomesoplenty:umbran_leaves', 40], ['minecraft:birch_log', 'biomesoplenty:yellow_maple_leaves', 40]
  ],
  quark: [
    ['quark:ancient_log', 'quark:ancient_leaves', 50], ['quark:azalea_log', 'minecraft:azalea_leaves', 25],
    ['quark:blossom_log', 'quark:blue_blossom_leaves', 60], ['quark:azalea_log', 'minecraft:flowering_azalea_leaves', 25],
    ['quark:blossom_log', 'quark:lavender_blossom_leaves', 60], ['quark:blossom_log', 'quark:orange_blossom_leaves', 60],
    ['quark:blossom_log', 'quark:red_blossom_leaves', 60], ['quark:blossom_log', 'quark:yellow_blossom_leaves', 60]
  ]
};
ServerEvents.recipes(function (event) {
  if (!Platform.isLoaded('rubberworks')) return;
  var done = 0, failed = [];
  for (var mod in WFST_TREES) {
    if (!Platform.isLoaded(mod)) continue;
    for (var i = 0; i < WFST_TREES[mod].length; i++) {
      var t = WFST_TREES[mod][i];
      if (!Item.exists(t[0]) || !Item.exists(t[1])) { failed.push(t[0] + ' + ' + t[1]); continue; }
      try {
        event.custom({
          type: 'rubberworks:sapping',
          ingredients: [{ item: t[0] }, { item: t[1] }],
          results: [{ id: 'rubberworks:resin', amount: t[2] }]
        }).id('warfactions:sapping/' + t[1].split(':')[1] + '_on_' + t[0].split(':')[1]);
        done++;
      } catch (e) { failed.push(t[1] + ': ' + e); }
    }
  }
  console.info('[wf_sapping_trees] ' + done + ' more trees for the sapper' + (failed.length ? '; left out: ' + failed.join(', ') : ''));
});
