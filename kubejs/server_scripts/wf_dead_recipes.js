// WarFactions: recipes the recipe audit (zz_wf_recipe_audit.js) found that could never be used.
// 1. Ones that only needed or made a retired duplicate are pointed at the item that replaced it.
// 2. The rest (they need an item from a mod that isn't installed, or make something that's gone for good) are removed.
(function () {
  var SWAP = {
    'kaleidoscope_cookery:raw_pork_belly': 'butchery:raw_pork_belly',
    'kaleidoscope_cookery:cooked_pork_belly': 'butchery:cooked_pork_belly',
    'kaleidoscope_cookery:tomato': 'farmersdelight:tomato',
    'kaleidoscope_cookery:rice': 'farmersdelight:rice',
    'kaleidoscope_cookery:rice_panicle': 'farmersdelight:rice_panicle',
    'zw_equipment:iron_rod': 'createaddition:iron_rod'
  };
  var DEAD = [
    // Let's Forge Pirates: cheap gunpowder (quartz+lapis+charcoal+flint -> 2) and its weapons
    'lfpirates:gunpowder_recipe_1', 'lfpirates:hook_recipe_1', 'lfpirates:iron_cutlass_recipe_1', 'lfpirates:bone_cutlass_recipe_1', 'lfpirates:poison_bone_cutlass_recipe_1',
    'vinery:apples', 'vinery:cherries', 'vinery:dark_cherry_wine_rack_small', 'vinery:dark_cherry_wine_rack_big',
    'quark:building/stonecutting/vertslabs/polished_tuff_vertical_slab_stonecutter',
    'quark:building/stonecutting/stonevariants/tuff_brick_vertical_slab_polished_stonecutting',
    'mapperbase:pressing/steel_plate', 'mapperbase:pressing/iron_plate', 'mapperbase:sequenced_assembly/raw_steel',
    'mapperbase:compacting/pig_iron_chunk', 'mapperbase:cutting/iron_rod',
    'delightfulcreators:cooking_fallback/kaledelights_compat/kdcompat_gen/trailandtales_delight/stockpot/modify/torchflower_tea',
    'delightfulcreators:cooking_fallback/kaledelights_compat/kdcompat_gen/trailandtales_delight/stockpot/modify/pitcher_plant_tea',
    'delightfulcreators:cooking_fallback/naturalist_fd_compat/cooking/cooking_oil_from_fat',
    'create_things_and_misc:chorus_sail_craft', 'create_things_and_misc:jaboticaba_sail_craft', 'create_things_and_misc:raboutan_sail_c_raft',
    'create_things_and_misc:mangrove_sail_craft_backport',
    'rsgauges:ender_pearl_recipe', 'productivebees:wanna_bee_spawn_egg', 'cmpackagecouriers:deploying/jar_plane',
    'createfisheryindustry:sequenced_assembly/pneumatic_mechanism', 'createdieselgenerators:compat/createaddition/zinc_sheet',
    'butchery:dragonsmithingtemplaterecipe', 'butchery:dragonchestplaterecipe', 'butchery:dragon_boots_recipe',
    'butchery:dragonleggingsrecipe', 'butchery:dragonhelmetrecipe',
    // custom recipe types KubeJS can't rewrite: they only ever used / made retired Kaleidoscope duplicates
    'kaleidoscopecookery_automation:cutting/wf_farmersdelight_cooked_bacon',
    'farmersdelight:cutting/add/rice_panicle',
    'farmersdelight:cutting/wf_kaleidoscope_nether_ham',
    'farmersdelight:integration/create/milling/add/rice_panicle',
    'starcatcher_delight:kaleidoscope/sludge_stew',
    'kaleidoscope_world_liquor:barrel/dassai',
    'kaleidoscope_world_liquor:barrel/maotai',
    'kaleidoscope_cookery:tomato_platter',
    // 12-28 (user): Create Compact Engines' own brass tank is hidden (Item Obliterator); Create Encased's brass fluid tank is the
    // one kept, and the V4 engine is crafted with it (kubejs/data/createcompactengines/recipe/v4_engine.json)
    'createcompactengines:brass_fluid_tank'
  ];
  ['sign', 'fence', 'slab', 'pressure_plate', 'stairs', 'trapdoor', 'door', 'button', 'fence_gate'].forEach(function (s) {
    DEAD.push('create:cutting/runtime_generated/compat/vinery/dark_cherry_planks_to_dark_cherry_' + s);
  });
  function exists(id) { try { return Item.exists(id); } catch (e) { return false; } }

  ServerEvents.recipes(function (event) {
    Object.keys(SWAP).forEach(function (from) {
      if (!exists(SWAP[from]) || !exists(from)) return;   // both ends must be registered (WF6: mods removed)
      try { event.replaceInput({}, { match: from, exact: true }, SWAP[from]); } catch (e) {}
      try { event.replaceOutput({}, from, SWAP[from]); } catch (e) {}
    });
    DEAD.forEach(function (id) { try { event.remove({ id: id }); } catch (e) {} });
  });
})();
