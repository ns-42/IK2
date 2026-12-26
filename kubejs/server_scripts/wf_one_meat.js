// WarFactions: one item per meat (user, 2026-12-26: "duplicates there, like kangaroo cuts and moose ... we already have
// them from butchery", "replace them with just like the standard meat item from butchery", "check them all").
//  - Alex's Delight, Alex's Mobs Continued Delight, Naturalist, Hybrid Aquatic and Kaleidoscope copies of a meat become the
//    Butchery / Alex's Butchery item (Alex's Mobs' own item where the carcass gives that one). Loot, drops on the ground,
//    inventories, chests and crafting swap through WF_DUP_TO (wf_dup_convert.js); this file does the cooking pots.
//  - Meat an animal drops when it is not killed with the butcher knife: kubejs/data/warfactions/loot_table/meat
//    (config/amcdelight.json: extraMeatDrops is off, it gave the cuts that are gone).
//  - Dishes of the food mods take the butchery meats: tags warfactions:dish/... and the common c:foods/... tags.
// Rhino: var only.
var WFOM_SWAP = {
  // Alex's Mobs Continued Delight
  'amcdelight:kangaroo_cuts': 'alexsmobs:kangaroo_meat', 'amcdelight:cooked_kangaroo_cuts': 'alexsmobs:cooked_kangaroo_meat',
  'amcdelight:moose_cuts': 'alexsmobs:moose_ribs', 'amcdelight:cooked_moose_cuts': 'alexsmobs:cooked_moose_ribs',
  'amcdelight:catfish_slice': 'alexsmobs:raw_catfish', 'amcdelight:cooked_catfish_slice': 'alexsmobs:cooked_catfish',
  'amcdelight:lobster_meat': 'alexsmobs:lobster_tail', 'amcdelight:cooked_lobster_meat': 'alexsmobs:cooked_lobster_tail',
  'amcdelight:game_cut': 'alexsbutchery:raw_bushmeat', 'amcdelight:cooked_game_cut': 'alexsbutchery:cooked_bushmeat',
  'amcdelight:small_game_cut': 'alexsbutchery:raw_bushmeat', 'amcdelight:cooked_small_game_cut': 'alexsbutchery:cooked_bushmeat',
  'amcdelight:predator_cut': 'alexsbutchery:raw_big_cat_meat', 'amcdelight:cooked_predator_cut': 'alexsbutchery:cooked_big_cat_meat',
  'amcdelight:fowl_cut': 'alexsbutchery:raw_game_bird', 'amcdelight:cooked_fowl_cut': 'alexsbutchery:cooked_game_bird',
  'amcdelight:reptile_cut': 'alexsbutchery:raw_reptile_meat', 'amcdelight:cooked_reptile_cut': 'alexsbutchery:cooked_reptile_meat',
  'amcdelight:shark_steak': 'alexsbutchery:raw_shark_meat', 'amcdelight:cooked_shark_steak': 'alexsbutchery:cooked_shark_meat',
  'amcdelight:calamari': 'butchery:tentacles', 'amcdelight:fried_calamari': 'butchery:calamari',
  'amcdelight:fish_fillet': 'hybrid_aquatic:raw_fish_meat', 'amcdelight:cooked_fish_fillet': 'hybrid_aquatic:cooked_fish_meat',
  'amcdelight:animal_fat': 'butchery:animal_fat',
  // Alex's Delight
  'alexsdelight:raw_bison': 'butchery:raw_chuck_steak', 'alexsdelight:cooked_bison': 'butchery:cooked_chuck_steak',
  'alexsdelight:bison_mince': 'farmersdelight:minced_beef', 'alexsdelight:bison_patty': 'farmersdelight:beef_patty',
  'alexsdelight:raw_bunfungus': 'alexsbutchery:raw_bunfungus_meat', 'alexsdelight:cooked_bunfungus': 'alexsbutchery:cooked_bunfungus_meat',
  'alexsdelight:raw_bunfungus_drumstick': 'alexsbutchery:raw_bunfungus_meat',
  'alexsdelight:cooked_bunfungus_drumstick': 'alexsbutchery:cooked_bunfungus_meat',
  'alexsdelight:kangaroo_shank': 'alexsmobs:kangaroo_meat', 'alexsdelight:cooked_kangaroo_shank': 'alexsmobs:cooked_kangaroo_meat',
  'alexsdelight:loose_moose_rib': 'alexsmobs:moose_ribs', 'alexsdelight:cooked_loose_moose_rib': 'alexsmobs:cooked_moose_ribs',
  'alexsdelight:raw_catfish_slice': 'alexsmobs:raw_catfish', 'alexsdelight:cooked_catfish_slice': 'alexsmobs:cooked_catfish',
  'alexsdelight:kangaroo_stew': 'amcdelight:kangaroo_stew',   // the same dish in both mods
  // Naturalist
  'naturalist:venison': 'alexsbutchery:raw_venison', 'naturalist:cooked_venison': 'alexsbutchery:cooked_venison',
  'naturalist:bushmeat': 'alexsbutchery:raw_bushmeat', 'naturalist:cooked_bushmeat': 'alexsbutchery:cooked_bushmeat',
  'naturalist:catfish': 'alexsmobs:raw_catfish', 'naturalist:cooked_catfish': 'alexsmobs:cooked_catfish',
  'naturalist:fat': 'butchery:animal_fat',
  // the rest
  'hybrid_aquatic:raw_lobster_tail': 'alexsmobs:lobster_tail', 'hybrid_aquatic:cooked_lobster_tail': 'alexsmobs:cooked_lobster_tail',
  'kaleidoscope_end:shulker_shell_meat': 'butchery:raw_shulker_meat',
  // one blood: Iron's Spells' (the fluid itself: wf_butchery mod)
  'butchery:bottle_of_blood': 'irons_spellbooks:blood_vial', 'butchery:blood_bucket': 'biomesoplenty:blood_bucket'
};
Object.keys(WFOM_SWAP).forEach(function (from) {
  WF_DUP_TO[from] = WFOM_SWAP[from];
  if (WF_DUP_HIDDEN.indexOf(from) < 0) WF_DUP_HIDDEN.push(from);
});

function wfomIds(ns, prefix, names) { return names.map(function (n) { return ns + ':' + prefix + n; }); }
// Alex's Butchery's own classes (its cutting board recipes): red meat minces, birds and reptiles are chicken, tusklin is pork
var WFOM_RED = ['venison', 'bushmeat', 'bear_meat', 'big_cat_meat', 'primate_meat', 'seal_meat', 'cosmaw_meat', 'endergrade_meat',
  'froststalker_meat', 'straddler_meat'];
var WFOM_BIG = ['elephant_meat', 'rhino_meat', 'whale_meat', 'laviathan_meat'];
var WFOM_BIRD = ['game_bird', 'emu_meat', 'reptile_meat'];
var WFOM_AB = 'alexsbutchery';
var WFOM_RAW_RED = wfomIds(WFOM_AB, 'raw_', WFOM_RED).concat(['alexsmobs:kangaroo_meat', 'alexsmobs:moose_ribs']);
var WFOM_RAW_BIG = wfomIds(WFOM_AB, 'raw_', WFOM_BIG);
var WFOM_COOKED_RED = wfomIds(WFOM_AB, 'cooked_', WFOM_RED.concat(WFOM_BIG)).concat(['alexsmobs:cooked_kangaroo_meat', 'alexsmobs:cooked_moose_ribs']);
var WFOM_RAW_BIRD = wfomIds(WFOM_AB, 'raw_', WFOM_BIRD), WFOM_COOKED_BIRD = wfomIds(WFOM_AB, 'cooked_', WFOM_BIRD);
var WFOM_GAME = [WFOM_AB + ':raw_venison', WFOM_AB + ':raw_bushmeat', WFOM_AB + ':cooked_venison', WFOM_AB + ':cooked_bushmeat'];

var WFOM_TAGS = {
  // c:foods/raw_beef holds warfactions:red_meats already; the millstone minces them (wf_meat.js)
  'warfactions:red_meats': WFOM_RAW_RED,
  'warfactions:big_red_meats': WFOM_RAW_BIG,
  'c:foods/raw_beef': WFOM_RAW_BIG,
  'c:foods/cooked_beef': WFOM_COOKED_RED,
  'warfactions:foods/raw_beef': WFOM_RAW_RED.concat(WFOM_RAW_BIG),
  'warfactions:foods/cooked_beef': WFOM_COOKED_RED,
  'c:foods/raw_mutton': [WFOM_AB + ':raw_venison', WFOM_AB + ':raw_bushmeat'],
  'c:foods/cooked_mutton': [WFOM_AB + ':cooked_venison', WFOM_AB + ':cooked_bushmeat'],
  'c:foods/raw_pork': [WFOM_AB + ':raw_tusklin_meat'], 'c:raw_pork': [WFOM_AB + ':raw_tusklin_meat'],
  'c:foods/cooked_pork': [WFOM_AB + ':cooked_tusklin_meat'],
  'warfactions:foods/raw_pork': [WFOM_AB + ':raw_tusklin_meat'], 'warfactions:foods/cooked_pork': [WFOM_AB + ':cooked_tusklin_meat'],
  'c:foods/raw_chicken': WFOM_RAW_BIRD, 'c:foods/cooked_chicken': WFOM_COOKED_BIRD,
  'warfactions:foods/raw_chicken': WFOM_RAW_BIRD, 'warfactions:foods/cooked_chicken': WFOM_COOKED_BIRD,
  'c:raw_meats': WFOM_RAW_RED.concat(WFOM_RAW_BIG, WFOM_RAW_BIRD, [WFOM_AB + ':raw_tusklin_meat', 'butchery:raw_chicken_wing']),
  'c:foods/raw_meat': ['alexsmobs:kangaroo_meat', 'alexsmobs:moose_ribs'],
  'c:foods/cooked_meat': ['alexsmobs:cooked_kangaroo_meat', 'alexsmobs:cooked_moose_ribs'],
  'minecraft:meat': ['alexsmobs:kangaroo_meat', 'alexsmobs:moose_ribs', 'alexsmobs:cooked_kangaroo_meat', 'alexsmobs:cooked_moose_ribs'],
  'minecraft:piglin_food': [WFOM_AB + ':raw_bushmeat', WFOM_AB + ':cooked_bushmeat'],
  // fish and shark
  'c:foods/safe_raw_fish': [WFOM_AB + ':raw_shark_meat', 'alexsmobs:raw_catfish'],
  'c:foods/raw_fish': [WFOM_AB + ':raw_shark_meat', 'alexsmobs:raw_catfish', 'alexsmobs:lobster_tail'],
  'c:raw_fishes': [WFOM_AB + ':raw_shark_meat', 'alexsmobs:raw_catfish'],
  'c:foods/cooked_fish': [WFOM_AB + ':cooked_shark_meat', 'alexsmobs:cooked_catfish', 'alexsmobs:cooked_lobster_tail'],
  'c:foods/cooked_salmon': ['alexsmobs:cooked_catfish'],
  'minecraft:fishes': ['alexsmobs:raw_catfish', 'alexsmobs:cooked_catfish'],
  'minecraft:cat_food': ['alexsmobs:raw_catfish', 'hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak'],
  'minecraft:ocelot_food': ['alexsmobs:raw_catfish', 'hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak'],
  'naturalistfeast:chowder_fish': ['alexsmobs:raw_catfish', WFOM_AB + ':raw_shark_meat', 'hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak'],
  'naturalistfeast:fish_tacos_fish': ['alexsmobs:raw_catfish', WFOM_AB + ':raw_shark_meat', 'hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak'],
  'hybrid_aquatic:lobster_meat': ['alexsmobs:lobster_tail', 'alexsmobs:cooked_lobster_tail'],
  'hybrid_aquatic:crustacean_meat': ['alexsmobs:lobster_tail', 'alexsmobs:cooked_lobster_tail'],
  'c:shulker_meat': ['butchery:raw_shulker_meat'],
  'c:blood_bottle': ['irons_spellbooks:blood_vial'],
  // what the wild animals eat
  'naturalist:bear_tempt_items': [WFOM_AB + ':raw_venison', 'hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak'],
  'alexsmobs:grizzly_foodstuffs': ['hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak'], 'cnb:little_grebe_food': ['hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak'],
  'butchery:meats': ['hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak',
    'hybrid_aquatic:cooked_fish_meat', 'hybrid_aquatic:cooked_fish_steak'],   // butcher's paper
  'naturalist:lion_food_items': WFOM_GAME.concat(WFOM_RAW_RED), 'naturalist:tiger_food_items': WFOM_GAME.concat(WFOM_RAW_RED),
  'naturalist:komodo_dragon_food_items': WFOM_GAME.concat(WFOM_RAW_RED),
  'naturalist:alligator_food_items': [WFOM_AB + ':raw_venison', WFOM_AB + ':raw_bushmeat', WFOM_AB + ':raw_game_bird'],
  'naturalist:giant_isopod_food': ['alexsmobs:raw_catfish', 'alexsmobs:cooked_catfish',
    'hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak', 'hybrid_aquatic:cooked_fish_meat', 'hybrid_aquatic:cooked_fish_steak'],
  'naturalist:great_white_shark_food_items': ['alexsmobs:raw_catfish', 'alexsmobs:cooked_catfish',
    'hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak', 'hybrid_aquatic:cooked_fish_meat', 'hybrid_aquatic:cooked_fish_steak'],
  // what a dish of the food mods takes
  'warfactions:dish/cooked_moose': ['alexsmobs:cooked_moose_ribs', WFOM_AB + ':cooked_venison'],
  'warfactions:dish/cooked_predator': [WFOM_AB + ':cooked_big_cat_meat', WFOM_AB + ':cooked_bear_meat', 'butchery:cooked_wolf_meat', 'butchery:cooked_polar_bear_meat'],
  'warfactions:dish/cooked_game': wfomIds(WFOM_AB, 'cooked_', ['bushmeat', 'venison', 'elephant_meat', 'rhino_meat', 'primate_meat', 'seal_meat', 'endergrade_meat'])
    .concat(['alexsmobs:cooked_kangaroo_meat']),
  'warfactions:dish/cooked_fowl': [WFOM_AB + ':cooked_game_bird', WFOM_AB + ':cooked_emu_meat', 'naturalist:cooked_duck', 'naturalist:cooked_drumstick'],
  'warfactions:dish/cooked_reptile': [WFOM_AB + ':cooked_reptile_meat', 'butchery:cooked_turtle_meat'],
  'warfactions:dish/cooked_shark': [WFOM_AB + ':cooked_shark_meat', 'hybrid_aquatic:cooked_fish_steak'],
  'warfactions:dish/cooked_fillet': ['farmersdelight:cooked_cod_slice', 'farmersdelight:cooked_salmon_slice', 'hybrid_aquatic:cooked_fish_meat'],
  'warfactions:dish/whale': ['amcdelight:rendered_blubber', WFOM_AB + ':cooked_whale_meat', WFOM_AB + ':cooked_seal_meat'],
  'warfactions:dish/void': [WFOM_AB + ':cooked_void_worm_flesh', WFOM_AB + ':cooked_endergrade_meat', WFOM_AB + ':cooked_big_cat_meat'],
  'warfactions:dish/raw_fish_meat': ['hybrid_aquatic:raw_fish_meat', 'hybrid_aquatic:raw_fish_steak', WFOM_AB + ':raw_shark_meat', 'alexsmobs:raw_catfish'],
  'warfactions:dish/raw_shrimp': ['hybrid_aquatic:raw_shrimp', WFOM_AB + ':raw_mantis_shrimp_tail'],
  'warfactions:dish/raw_tentacle': ['hybrid_aquatic:raw_tentacle', 'butchery:tentacles'],
  'warfactions:dish/flying_fish': ['alexsmobs:flying_fish', 'hybrid_aquatic:flying_fish'],
  'warfactions:dish/blobfish': ['hybrid_aquatic:blobfish', 'naturalist:blobfish', 'alexsmobs:blobfish'],
  'warfactions:dish/anglerfish': ['hybrid_aquatic:anglerfish', 'naturalist:anglerfish'],
  'warfactions:dish/piranha': ['hybrid_aquatic:piranha', 'naturalist:piranha']
};

ServerEvents.tags('item', function (event) {
  var n = 0;
  Object.keys(WFOM_TAGS).forEach(function (tag) {
    WFOM_TAGS[tag].forEach(function (id) {
      if (!wfDupExists(id)) return;
      try { event.add(tag, id); n++; } catch (e) { console.warn('[wf_one_meat] tag ' + tag + ': ' + e); }
    });
  });
  console.info('[wf_one_meat] ' + n + ' meats put into dish tags');
});

// recipes that only made or cut a copy (the kept item has its own)
var WFOM_GONE = [
  /^amcdelight:cooked_/, /^amcdelight:fried_calamari_/,
  /^amcdelight:cutting\/(blobfish_fillet|catfish_slice|cooked_catfish_slice|cooked_kangaroo_cuts|kangaroo_cuts|cooked_lobster_meat|lobster_meat|cooked_moose_cuts|moose_cuts|game_cut|predator_cut|shark_steak_fillets|flying_fish_fillet)$/,
  /^alexsdelight:cutting\//, /^alexsdelight:cooking\/kangaroo_stew$/,
  /^alexsdelight:melting\/(bison|kangaroo|loose_moose|raw_)/,
  /^naturalist:cooked_(bushmeat|venison|catfish)/,
  /^naturalist_fd_compat:(cutting\/(venison|bushmeat)|fat_to_candle)$/, /^naturalistfeast:candle_from_fat$/,
  /^hybrid_aquatic:cooked_lobster_tail_from_/
];
// fish that are neither cod nor salmon, but cut into their slices (user, 12-26: "the cod is sort of strange", raw fish meat "is fine")
var WFOM_FISH_CUT = /^(naturalist_fd_compat:cutting\/(cooked_)?(anglerfish|bass|blobfish|piranha|catfish)|alexsbutchery:farmersdelight\/cutting\/raw_shark_meat)$/;
var WFOM_FISH_SLICES = { 'farmersdelight:cod_slice': 'hybrid_aquatic:raw_fish_meat', 'farmersdelight:salmon_slice': 'hybrid_aquatic:raw_fish_meat',
  'farmersdelight:cooked_cod_slice': 'hybrid_aquatic:cooked_fish_meat', 'farmersdelight:cooked_salmon_slice': 'hybrid_aquatic:cooked_fish_meat' };
// food mods whose cooking recipes KubeJS cannot rewrite by itself (it knows only the vanilla and Create kinds)
var WFOM_FOOD_MODS = /^(farmersdelight|amcdelight|alexsdelight|naturalist[a-z_]*|hybrid_delights|endersdelight|corn_delight|kaleidoscope[a-z_]*|kaledelights[a-z_]*|createfisheryindustry|delightfulcreators|create_central_kitchen|starcatcher_delight|farmersbp|chefsdelight):|^alexsbutchery:farmersdelight\/cutting\/raw_shark_meat$/;
// single dishes that ask for one mod's meat where any of the kind will do: recipe id -> [item, tag]
var WFOM_WIDEN = {
  'naturalistfeast:cooking/pirates_stew': [['naturalist:anglerfish', 'warfactions:dish/anglerfish'], ['naturalist:piranha', 'warfactions:dish/piranha'],
    ['naturalist:blobfish', 'warfactions:dish/blobfish']],
  'endersdelight:cooking/steak_fries': [['minecraft:beef', 'c:foods/raw_beef']],
  'endersdelight:cooking/chicken_curry': [['minecraft:chicken', 'c:foods/raw_chicken']],
  'hybrid_delights:cooking/fried_chicken': [['minecraft:chicken', 'c:foods/raw_chicken']],
  'hybrid_delights:cooking/fish_kebab': [['hybrid_aquatic:raw_fish_meat', 'warfactions:dish/raw_fish_meat']],
  'hybrid_delights:cooking/fish_n_chips': [['hybrid_aquatic:raw_fish_meat', 'warfactions:dish/raw_fish_meat']],
  'hybrid_delights:cooking/fishermans_soup': [['hybrid_aquatic:raw_fish_meat', 'warfactions:dish/raw_fish_meat']],
  'hybrid_delights:cooking/bisque': [['hybrid_aquatic:raw_tentacle', 'warfactions:dish/raw_tentacle'], ['hybrid_aquatic:raw_shrimp', 'warfactions:dish/raw_shrimp']],
  'hybrid_delights:cooking/shrimp_fried_rice': [['hybrid_aquatic:raw_shrimp', 'warfactions:dish/raw_shrimp']],
  'amcdelight:cooking/catfish_gumbo': [['amcdelight:cooked_catfish_slice', 'c:foods/cooked_fish']],
  'amcdelight:cooking/farseer_confit': [['amcdelight:cooked_small_game_cut', 'warfactions:dish/cooked_game']],
  'amcdelight:cooking/moose_roast': [['amcdelight:cooked_moose_cuts', 'warfactions:dish/cooked_moose']],
  'amcdelight:cooking/orca_platter': [['amcdelight:rendered_blubber', 'warfactions:dish/whale'],
    ['amcdelight:cooked_fish_fillet', 'warfactions:dish/cooked_fillet'], ['amcdelight:cooked_shark_steak', 'warfactions:dish/cooked_shark']],
  'amcdelight:cooking/serpent_soup': [['amcdelight:cooked_reptile_cut', 'warfactions:dish/cooked_reptile']],
  'amcdelight:cooking/soul_broth': [['amcdelight:cooked_game_cut', 'warfactions:dish/cooked_game']],
  'amcdelight:cooking/straddlite_stew': [['amcdelight:cooked_reptile_cut', 'warfactions:dish/cooked_reptile']],
  'amcdelight:cooking/sunbird_roast': [['amcdelight:cooked_fowl_cut', 'warfactions:dish/cooked_fowl']],
  'amcdelight:cooking/tiger_curry': [['amcdelight:cooked_predator_cut', 'warfactions:dish/cooked_predator']],
  'amcdelight:cooking/void_worm_terrine': [['amcdelight:cooked_predator_cut', 'warfactions:dish/void']]
};

// the recipe text with the swaps made, or null when nothing in it changes
function wfomRewrite(id, text) {
  var out = text, all = WFOM_SWAP, wide = WFOM_WIDEN[id];
  if (wide) wide.forEach(function (w) {
    out = out.split('"item":"' + w[0] + '"').join('"tag":"' + w[1] + '"');
  });
  Object.keys(all).forEach(function (from) {
    if (out.indexOf('"' + from + '"') >= 0) out = out.split('"' + from + '"').join('"' + all[from] + '"');
  });
  // the older swaps of wf_dup_convert.js never reached the cooking pot (lobster stew, bass and chips ... could not be made)
  if (out.indexOf('"type":"farmersdelight:cooking"') >= 0) Object.keys(WF_DUP_TO).forEach(function (from) {
    if (out.indexOf('"' + from + '"') >= 0 && wfDupExists(WF_DUP_TO[from])) out = out.split('"' + from + '"').join('"' + WF_DUP_TO[from] + '"');
  });
  if (WFOM_FISH_CUT.test(id)) Object.keys(WFOM_FISH_SLICES).forEach(function (from) {
    out = out.split('"' + from + '"').join('"' + WFOM_FISH_SLICES[from] + '"');
  });
  return out === text ? null : out;
}

ServerEvents.recipes(function (event) {
  WFOM_GONE.forEach(function (re) { event.remove({ id: re }); });

  // cooking pots, cutting boards, chopping boards, slicers ... of the food mods
  var found = [];
  event.forEachRecipe({ id: WFOM_FOOD_MODS }, function (r) {
    var id = String(r.getId());
    var text;
    try { text = String(r.json); } catch (e) { return; }
    if (/"type":"minecraft:/.test(text) && !WFOM_WIDEN[id]) return;   // done by wf_dup_convert.js
    var neu = wfomRewrite(id, text);
    if (neu) found.push([id, neu]);
  });
  var done = 0;
  found.forEach(function (f) {
    try {
      var j = JSON.parse(f[1]);
      delete j['neoforge:conditions'];
      event.remove({ id: f[0] });
      event.custom(j).id('warfactions:one_meat/' + f[0].replace(':', '/'));
      done++;
    } catch (e) { console.warn('[wf_one_meat] ' + f[0] + ': ' + e); }
  });
  console.info('[wf_one_meat] ' + done + ' food mod recipes take the butchery meats');

  // ---- crafted dishes that take more than one meat ------------------------------------------
  event.remove({ id: 'amcdelight:tendon_jerky' });
  event.shapeless('2x amcdelight:tendon_jerky', ['alexsmobs:elastic_tendon', '#warfactions:dish/cooked_predator', 'butchery:animal_fat'])
    .id('warfactions:one_meat/tendon_jerky');
  event.remove({ id: 'amcdelight:flying_fish_roll' });
  event.shapeless('2x amcdelight:flying_fish_roll', ['#warfactions:dish/flying_fish', 'farmersdelight:cooked_rice', 'minecraft:dried_kelp'])
    .id('warfactions:one_meat/flying_fish_roll');
  event.replaceInput({ id: 'alexsmobs:fish_oil' }, 'alexsmobs:blobfish', '#warfactions:dish/blobfish');
  event.replaceInput({ id: 'hybrid_delights:fishermans_pie' }, 'hybrid_aquatic:raw_fish_steak', '#warfactions:dish/raw_fish_meat');
  // Alex's Delight had narrowed Farmer's Delight's barbecue to moose and chicken: any cooked meat again
  event.remove({ id: 'farmersdelight:barbecue_stick' });
  event.shapeless('2x farmersdelight:barbecue_stick', ['#c:crops/tomato', '#c:crops/onion', '#c:foods/cooked_meat', '#c:foods/cooked_meat',
    'minecraft:stick', 'minecraft:stick']).id('warfactions:one_meat/barbecue_stick');
  event.remove({ id: 'naturalistfeast:bushmeat_burger' });
  event.shapeless('naturalistfeast:bushmeat_burger', ['#naturalistfeast:recipe_bread', '#warfactions:dish/cooked_game', '#naturalistfeast:recipe_leafy_greens',
    '#naturalistfeast:recipe_tomatoes', '#naturalistfeast:recipe_onions', '#naturalistfeast:recipe_cooked_eggs']).id('warfactions:one_meat/bushmeat_burger');

  // ---- the kept meats that had no knife or fire recipe ------------------------------------------
  var KNIFE_TOOL = [{ type: 'farmersdelight:item_ability', action: 'knife_dig' }, { tag: 'c:tools/knife' }];
  [['alexsmobs:kangaroo_meat', 'farmersdelight:minced_beef', 2], ['alexsmobs:moose_ribs', 'farmersdelight:minced_beef', 2],
   ['alexsmobs:flying_fish', 'hybrid_aquatic:raw_fish_meat', 2], ['alexsmobs:blobfish', 'hybrid_aquatic:raw_fish_meat', 1]].forEach(function (c) {
    event.custom({ type: 'farmersdelight:cutting', ingredients: [{ item: c[0] }], tool: KNIFE_TOOL,
      result: [{ item: { id: c[1], count: c[2] } }] }).id('warfactions:one_meat/cutting/' + c[0].split(':')[1]);
  });
  // the lobster trap takes any raw fish meat as bait, as it does cod
  event.custom({ type: 'createfisheryindustry:bait_trap', ingredients: [{ item: 'hybrid_aquatic:raw_fish_meat' }],
    results: [{ id: 'createfisheryindustry:raw_lobster', count: 1 }], baitLevel: 3, requires_water: true }).id('warfactions:fish_meat_lobster_trap');
  // Hybrid Aquatic's fish had a knife recipe only for a handful: as many pieces as its own crafting recipe gives (small 1, medium 2)
  [[1, [
    'trout', 'sunfish', 'pleco', 'piranha', 'surgeonfish', 'clownfish', 'damselfish', 'boxfish', 'tiger_barb', 'flying_fish', 'snailfish',
    'pearlfish', 'seahorse', 'cichlid', 'squirrelfish', 'stonefish', 'discus', 'gourami', 'betta', 'danio', 'tetra',
    'african_butterflyfish', 'mackerel', 'herring', 'john_dory', 'goldfish']],
   [2, [
    'moray_eel', 'triggerfish', 'trevally', 'parrotfish', 'sheepshead_wrasse', 'ratfish', 'lionfish', 'rockfish', 'sea_bass', 'needlefish']]].forEach(function (g) {
    g[1].forEach(function (name) {
      if (!wfDupExists('hybrid_aquatic:' + name)) return;
      event.custom({ type: 'farmersdelight:cutting', ingredients: [{ item: 'hybrid_aquatic:' + name }], tool: KNIFE_TOOL,
        result: [{ item: { id: 'hybrid_aquatic:raw_fish_meat', count: g[0] } }, { item: { id: 'minecraft:bone_meal', count: 1 } }] }).id('warfactions:fish_cutting/' + name);
    });
  });
  event.custom({ type: 'create:milling', ingredients: [{ tag: 'warfactions:big_red_meats' }], processing_time: 200,
    results: [{ id: 'farmersdelight:minced_beef', count: 3 }] }).id('warfactions:one_meat/milling/big_red_meat');
  event.smelting('butchery:calamari', 'butchery:tentacles').xp(0.35).id('warfactions:one_meat/calamari_smelting');
  event.smoking('butchery:calamari', 'butchery:tentacles').xp(0.35).id('warfactions:one_meat/calamari_smoking');
  event.campfireCooking('butchery:calamari', 'butchery:tentacles').xp(0.35).id('warfactions:one_meat/calamari_campfire');
});
