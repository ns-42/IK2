// Industrial Knights II, 2026-12-23 (user: "we need sand casts for all the sand colors").
// Tinkers' Construct has sand casts and red sand casts. This adds the same 29 single-use casts for every other sand
// colour in the pack: white, gray (Oh The Biomes We've Gone's "black" sand, renamed Gray Sand), black (Biomes O'
// Plenty), orange, pink, purple, blue and windswept. Items: kubejs:<type>_<colour>_sand_cast.
// One neutral texture per cast type (kubejs/assets/kubejs/textures/item/cast/tint_sand/, made from Tinkers' own MIT
// sand cast textures) is tinted with the sand's average colour. Each cast joins tconstruct:casts/single_use/<type>,
// so every casting recipe that takes a sand cast takes these too. Recipes: server_scripts/wf_colored_sand_cast_recipes.js.
// Rhino: var only.
var WFSC_COLORS = [["white", "White", 15657950, ["biomesoplenty:white_sand", "biomeswevegone:white_sand", "hybrid_aquatic:white_sand"]], ["gray", "Gray", 5658198, ["biomeswevegone:black_sand"]], ["black", "Black", 3815486, ["biomesoplenty:black_sand"]], ["orange", "Orange", 13408865, ["biomesoplenty:orange_sand"]], ["pink", "Pink", 15319784, ["biomeswevegone:pink_sand"]], ["purple", "Purple", 12887003, ["biomeswevegone:purple_sand"]], ["blue", "Blue", 12771049, ["biomeswevegone:blue_sand"]], ["windswept", "Windswept", 14265758, ["biomeswevegone:windswept_sand"]]];   // id, name, tint, the sand blocks
var WFSC_TYPES = {"blank": "Blank", "ingot": "Ingot", "nugget": "Nugget", "gem": "Gem", "rod": "Rod", "repair_kit": "Repair Kit", "plate": "Small Plate", "gear": "Gear", "coin": "Coin", "wire": "Wire", "pick_head": "Pick Head", "small_axe_head": "Small Axe Head", "small_blade": "Small Blade", "adze_head": "Adze Head", "hammer_head": "Hammer Head", "broad_axe_head": "Broad Axe Head", "broad_blade": "Broad Blade", "large_plate": "Large Plate", "tool_binding": "Tool Binding", "tough_binding": "Tough Collar", "tool_handle": "Tool Handle", "tough_handle": "Tough Handle", "bow_limb": "Bow Limb", "bow_grip": "Bow Grip", "helmet_plating": "Helmet Plating", "chestplate_plating": "Chest Plating", "leggings_plating": "Leg Plating", "boots_plating": "Boot Plating", "maille": "Maille"};   // cast type -> the words in front of "Sand Cast"
StartupEvents.registry('item', function (event) {
  WFSC_COLORS.forEach(function (c) {
    Object.keys(WFSC_TYPES).forEach(function (ty) {
      event.create(ty + '_' + c[0] + '_sand_cast')
        .texture('kubejs:item/cast/tint_sand/' + ty).color(0, c[2])
        .displayName(WFSC_TYPES[ty] + ' ' + c[1] + ' Sand Cast')
        .tag('tconstruct:casts/single_use/' + ty)
        .tag('wf_core:casts/' + c[0] + '_sand')
        .tag('wf_core:casts/colored_sand');
    });
  });
});
