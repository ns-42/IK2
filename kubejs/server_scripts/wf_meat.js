// WarFactions: Butchery meat, the Create slicer and millstone, and one set of mince / patty / offal.
//  - Butchery's meat grinder is replaced by Create's Slicer (Slice & Dice); mortar & pestle jobs also work on a millstone
//  - every meat cut grinds (millstone) or chops (cutting board) into Minced Meat -> cook -> Meat Patty
//  - organs: 75 % for one Minced Meat (cutting board, slicer, millstone) or into a stew; Offal only with Kaleidoscope Cookery
//  - Minced Meat is FD's minced_beef; Butchery's own beef / lamb mince are retired (wf_core makes
//    the grinder output Minced Meat) and removed from the game (item_obliterator, user 12-25)
//  - more dishes: sausages from mince, cottage pie from patties, and (data tags) Butchery's cooked
//    cuts and exotic meats count as beef / pork / mutton / chicken in FD, Kaleidoscope and addons
(function () {
if (!Platform.isLoaded('butchery')) return;   // WF6: Butchery is not in the pack
var MINCE = 'farmersdelight:minced_beef';
var PATTY = 'farmersdelight:beef_patty';
var OFFAL = 'kaleidoscope_cookery:raw_cow_offal';
var COOKED_OFFAL = 'kaleidoscope_cookery:cooked_cow_offal';

var BUTCHERY_CUTS = [
  'raw_chuck_steak', 'raw_ribeye_steak', 'raw_rump_steak', 'raw_sirloin_steak', 'raw_tbone_steak',
  'raw_ham', 'raw_pork_belly', 'raw_pork_leg', 'raw_pork_loin', 'raw_pork_shoulder',
  'raw_lamb_loin', 'raw_lamb_rib', 'raw_lamb_shoulder', 'raw_lamb_sirloin', 'raw_leg_of_lamb',
  'raw_horse_meat', 'raw_donkey_steak', 'raw_mule_steak', 'raw_llama_steak', 'raw_camel_meat',
  'raw_panda_steak', 'raw_polar_bear_meat', 'raw_sniffer_steak', 'raw_hoglin_chunk', 'raw_ravager_meat',
  // villagers, bandits and witches (MCA Butchery bodies)
  'raw_villager_steak', 'raw_human_meat', 'raw_pillager_meat', 'raw_vindicator_meat', 'raw_evoker_meat', 'raw_witch_meat'
];
var ORGANS = ['heart', 'liver', 'kidney', 'lungs', 'stomach', 'intestines', 'brain', 'frog_heart'];
var COOKED_ORGANS = ['cooked_heart', 'cooked_liver', 'cooked_kidney', 'cooked_lungs', 'cooked_stomach', 'cooked_intestines'];
var KNIFE = [{ type: 'farmersdelight:item_ability', action: 'knife_dig' }, { tag: 'c:tools/knife' }];

ServerEvents.recipes(function (event) {
  var B = function (id) { return 'butchery:' + id; };
  var hasKC = Platform.isLoaded('kaleidoscope_cookery');

  // ---- retire Butchery's mince ----------------------------------------------------------
  ['beefmincerecipe_1', 'beefmincerecipe_2', 'beefmincerecipe_3',
   'lambmincerecipe_1', 'lambmincerecipe_2', 'lambmincerecipe_3'].forEach(function (r) {
    event.remove({ id: 'butchery:' + r });
  });

  // ---- Create millstone: meat grinder jobs ------------------------------------------------
  var mill = function (name, ingredient, results, time) {
    event.custom({ type: 'create:milling', ingredients: [ingredient], results: results, processing_time: time || 150 })
      .id('warfactions:meat/milling/' + name);
  };
  mill('beef', { tag: 'c:raw_beef' }, [{ id: MINCE, count: 2 }]);
  mill('pork', { tag: 'c:raw_pork' }, [{ id: MINCE, count: 2 }]);
  mill('mutton', { tag: 'c:raw_mutton' }, [{ id: MINCE, count: 2 }]);
  mill('red_meat', { tag: 'warfactions:red_meats' }, [{ id: MINCE, count: 2 }]);
  if (hasKC) mill('offal', { tag: 'warfactions:organs' }, [{ id: OFFAL, count: 1 }], 100);
  // organs grind too, but not as well as meat: 3 in 4 give one Minced Meat (user, 12-26)
  else mill('organs', { tag: 'warfactions:organs' }, [{ id: MINCE, count: 1, chance: 0.75 }], 100);

  // ---- Create millstone: mortar & pestle jobs ---------------------------------------------
  mill('hoof', { item: B('hoof') }, [{ id: 'minecraft:slime_ball', count: 1 }, { id: 'minecraft:slime_ball', chance: 0.25 }], 100);
  ['bird_foot', 'wishbone', 'broken_wishbone', 'magic_wishbone'].forEach(function (b) {
    mill(b, { item: B(b) }, [{ id: 'minecraft:bone_meal', count: 3 }, { id: 'minecraft:bone_meal', count: 3, chance: 0.25 }], 100);
  });
  mill('wither_bone', { item: B('wither_bone') }, [{ id: B('wither_bone_meal'), count: 3 }, { id: B('wither_bone_meal'), count: 3, chance: 0.25 }], 100);
  mill('icey_bone', { item: B('icey_bone') }, [{ id: B('icey_bone_meal'), count: 3 }, { id: B('icey_bone_meal'), count: 3, chance: 0.25 }], 100);
  mill('sculk_bone', { item: B('sculk_bone') }, [{ id: B('sculkbonemeal'), count: 3 }, { id: B('sculkbonemeal'), count: 3, chance: 0.25 }], 100);

  // ---- Create Slicer instead of Butchery's meat grinder (user, 2026-12-25) ------------------
  // Slice & Dice turns every cutting board recipe into a slicer one, except ids ending in _manual_only.
  // By hand pork cuts become bacon and lamb cuts chops; the slicer minces them. Whole carcasses and heads -> scraps.
  // Sausages: mince + intestines in the mixer (below). The grinder and its sausage attachment are gone.
  var slicer = Platform.isLoaded('sliceanddice');
  if (slicer) {
    event.remove({ type: 'butchery:meatgrinderjei' });
    event.remove({ output: B('meat_grinder') });
    event.remove({ output: B('sausage_attachment') });
  }
  var slice = function (name, ingredient, result, count) {
    event.custom({ type: 'sliceanddice:cutting', ingredients: [ingredient], results: [{ id: result, count: count }],
      tool: { tag: 'c:tools/knife' } }).id('warfactions:meat/slicing/' + name);
  };
  event.remove({ id: 'farmersdelight:cutting/kk_bacon' });   // same as the pork belly one below
  var BY_HAND = { raw_ham: 'bacon', raw_pork_belly: 'bacon', raw_pork_leg: 'bacon', raw_pork_loin: 'bacon', raw_pork_shoulder: 'bacon',
    raw_lamb_loin: 'mutton_chops', raw_lamb_rib: 'mutton_chops', raw_lamb_shoulder: 'mutton_chops', raw_lamb_sirloin: 'mutton_chops',
    raw_leg_of_lamb: 'mutton_chops' };
  Object.keys(BY_HAND).forEach(function (c) {
    event.remove({ id: 'farmersdelight:cutting/wf_butchery_' + c });
    event.custom({ type: 'farmersdelight:cutting', ingredients: [{ item: B(c) }], tool: KNIFE,
      result: [{ item: { id: 'farmersdelight:' + BY_HAND[c], count: 2 } }] }).id('warfactions:meat/cutting/' + c + '_manual_only');
    if (slicer) slice(c, { item: B(c) }, MINCE, 2);
  });
  if (slicer) {
    var heads = [{ tag: 'butchery:scrappable_heads' }, { tag: 'alexsbutchery:heads' }, { tag: 'iceandfirebutchery:heads' }];
    slice('scraps_heads', heads, B('meat_scraps'), 1);
    slice('scraps', { tag: 'warfactions:scrap_bodies' }, B('meat_scraps'), 4); // butchery:scrappable without the heads
  }

  // ---- cutting board: cuts -> mince, organs -> offal ---------------------------------------
  var cut = function (name, input, result, count) {
    event.custom({ type: 'farmersdelight:cutting', ingredients: [{ item: input }], tool: KNIFE,
      result: [{ item: { id: result, count: count } }] }).id('warfactions:meat/cutting/' + name);
  };
  BUTCHERY_CUTS.forEach(function (c) {
    if (c === 'raw_hoglin_chunk' && Platform.isLoaded('mynethersdelight')) return;   // cut into its hoglin loin
    if (BY_HAND[c] || /^raw_(chuck|ribeye|rump|sirloin|tbone)_steak$/.test(c)) return;   // done above / in kubejs/data already
    cut(c, B(c), MINCE, 2);
  });
  if (hasKC) {
    ORGANS.forEach(function (o) {
      cut(o, B(o), OFFAL, 1);
      event.shapeless(OFFAL, [B(o)]).id('warfactions:meat/offal/' + o);
    });
    COOKED_ORGANS.forEach(function (o) {
      cut(o, B(o), COOKED_OFFAL, 1);
      event.shapeless(COOKED_OFFAL, [B(o)]).id('warfactions:meat/offal/' + o);
    });
  }

  // ---- more uses for mince and patties ------------------------------------------------------
  // sausages without the grinder: mince stuffed into intestines
  event.shapeless(B('raw_sausage'), [MINCE, MINCE, B('intestines')]).id('warfactions:meat/sausage_from_mince');
  event.shapeless(B('raw_blood_sausage'), [MINCE, '#c:blood_bottle', B('intestines')]).id('warfactions:meat/blood_sausage_from_mince');
  event.custom({ type: 'create:mixing', ingredients: [{ item: MINCE }, { item: MINCE }, { item: B('intestines') }],
    results: [{ id: B('raw_sausage'), count: 2 }] }).id('warfactions:meat/mixing/sausage');
  event.custom({ type: 'create:mixing', ingredients: [{ item: MINCE }, { item: 'irons_spellbooks:blood_vial' }, { item: B('intestines') }],
    results: [{ id: B('raw_blood_sausage'), count: 2 }, { id: 'minecraft:glass_bottle' }] }).id('warfactions:meat/mixing/blood_sausage');
  // cottage pie: the shepherd's pie with minced-meat patties (or any cooked beef) instead of mutton
  event.shapeless('farmersdelight:shepherds_pie_block', ['minecraft:baked_potato', '#c:drinks/milk', 'minecraft:baked_potato',
    PATTY, PATTY, PATTY, '#c:crops/onion', 'minecraft:bowl', '#c:crops/onion']).id('warfactions:meat/cottage_pie');
  // patties straight from a heated Create press basin (smelting minced meat still works)
  if (Platform.isLoaded('create')) {
    event.custom({ type: 'create:compacting', ingredients: [{ item: MINCE }, { item: MINCE }, { item: MINCE }, { item: MINCE }],
      results: [{ id: PATTY, count: 2 }], heat_requirement: 'heated' }).id('warfactions:meat/compacting/patties');
  }
  // offal + mince + onion: a hearty pot dish that uses both (FD cooking pot -> FD beef stew)
  if (hasKC) event.custom({ type: 'farmersdelight:cooking', cookingtime: 200, experience: 0.35,
    ingredients: [{ item: MINCE }, { item: OFFAL }, { tag: 'c:crops/onion' }, { tag: 'c:crops/potato' }],
    recipe_book_tab: 'meals', result: { id: 'farmersdelight:beef_stew', count: 1 } })
    .id('warfactions:meat/cooking/offal_stew');
  // without Kaleidoscope Cookery there is no offal item: the organs go straight into the pot (12-26)
  if (!hasKC) event.custom({ type: 'farmersdelight:cooking', cookingtime: 200, experience: 0.35,
    ingredients: [{ item: MINCE }, { tag: 'warfactions:organs' }, { tag: 'c:crops/onion' }, { tag: 'c:crops/potato' }],
    recipe_book_tab: 'meals', result: { id: 'farmersdelight:beef_stew', count: 1 } })
    .id('warfactions:meat/cooking/organ_stew');
  if (!hasKC) event.custom({ type: 'farmersdelight:cutting', ingredients: [{ tag: 'warfactions:organs' }], tool: KNIFE,
    result: [{ item: { id: MINCE, count: 1 }, chance: 0.75 }] }).id('warfactions:meat/cutting/organs');   // the slicer takes it over
});
})();
