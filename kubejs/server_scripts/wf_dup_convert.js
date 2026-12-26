// WarFactions: one item per food. Several food mods ship their own copy of the same thing; the copy
// is hidden (Item Obliterator) and merged onto the kept version everywhere it can turn up:
//  - every recipe that used or made the copy uses or makes the kept item (static overrides in
//    kubejs/data for the mods' own recipe files, plus replaceInput/replaceOutput below for the rest)
//  - every item tag that held the copy also holds the kept item, so tag-based recipes and mod code
//    (Kaleidoscope's rice bowls, stoves, straw hats ...) treat it the same
//  - loot tables, drops on the ground (crops, grass, mobs) and player inventories convert on sight
// The Kaleidoscope stove is not merged: it is a villager job site and lights differently, so it keeps
// its own block and is only renamed "Kitchen Stove" to tell it from Farmer's Delight's.
var WF_DUP_TO = {
  'kaleidoscope_cookery:tomato': 'farmersdelight:tomato',
  'kaleidoscope_cookery:tomato_seed': 'farmersdelight:tomato_seeds',
  'kaleidoscope_cookery:rice': 'farmersdelight:rice',
  'kaleidoscope_cookery:rice_panicle': 'farmersdelight:rice_panicle',
  'kaleidoscope_cookery:cooked_rice': 'farmersdelight:cooked_rice',
  'kaleidoscope_cookery:straw_block': 'farmersdelight:rice_bale',
  'kaleidoscope_cookery:fried_egg': 'farmersdelight:fried_egg',
  'kaleidoscope_cookery:raw_pork_belly': 'butchery:raw_pork_belly',
  'kaleidoscope_cookery:cooked_pork_belly': 'butchery:cooked_pork_belly',
  'kaleidoscope_nether:raw_strider_meat': 'butchery:raw_strider_meat',
  'kaleidoscope_nether:cooked_strider_meat': 'butchery:cooked_strider_meat',
  'kaleidoscope_nether:ham': 'farmersdelight:ham',
  'kaleidoscope_end:stuffed_shulker': 'endersdelight:stuffed_shulker',
  'overweight_farming:melon_juice': 'farmersdelight:melon_juice',
  'hybrid_delights:salt': 'createfood:salt',
  // 12-25 (user): one sulfur item; blocks of any mod may drop it. Hybrid Aquatic's is the kept one (mined in sulfuric caves)
  'createplenty:sulfur': 'hybrid_aquatic:sulfur',
  'butchery:sulfur': 'hybrid_aquatic:sulfur',
  'creativeengineering:sulfur': 'hybrid_aquatic:sulfur',
  // second pass (pack audit): same item from two mods, both obtainable
  // 12-15 (user): one asphalt. Dreams & Desires' plain asphalt goes; Diesel Generators' asphalt block dyes into the
  // D&D coloured asphalts (it joins dndesires:asphalts, the tag their dye recipes use). D&D's own mixing recipe is removed.
  'dndesires:asphalt': 'createdieselgenerators:asphalt_block',
  'createbigcannons:bronze_ingot': 'alloyed:bronze_ingot',
  'createbigcannons:bronze_block': 'alloyed:bronze_block',
  'hybrid_aquatic:raw_lobster': 'createfisheryindustry:raw_lobster',
  'hybrid_aquatic:cooked_lobster': 'createfisheryindustry:cooked_lobster',
  // 12-26 (user): Hybrid Aquatic's anglerfish, blobfish, piranha, sea bass and stonefish stay their own fish (own animals, own names,
  // and the fishing quests ask for them); they were merged into Naturalist's and Starcatcher's before
  'refurbished_furniture:dough': 'create:dough',
  'farmersdelight:wheat_dough': 'create:dough',
  'kaleidoscope_cookery:raw_dough': 'create:dough',
  'refurbished_furniture:wheat_flour': 'create:wheat_flour',
  'kaleidoscope_cookery:flour': 'create:wheat_flour',
  // Create Food (user, 2026-12-26: "we don't want to cut out anything from this mod. We can just cut out whatever duplicates are
  // interfering with it"): its bread, toast, buns, slices, waffles, jams, juices and milkshakes are the kept ones.
  'someassemblyrequired:bread_slice': 'createfood:bread_slice',
  'refurbished_furniture:bread_slice': 'createfood:bread_slice',
  'someassemblyrequired:toasted_bread_slice': 'createfood:toast_slice',
  'refurbished_furniture:toast': 'createfood:toast_slice',
  'someassemblyrequired:burger_bun': 'createfood:bun',
  'someassemblyrequired:tomato_slices': 'createfood:sliced_tomato',
  'someassemblyrequired:sliced_onion': 'createfood:sliced_onion',
  'someassemblyrequired:chopped_beetroot': 'createfood:sliced_beetroot',
  'someassemblyrequired:chopped_carrot': 'createfood:sliced_carrot',
  'someassemblyrequired:apple_slices': 'createfood:apple_slice',
  'create_factory:waffle': 'createfood:waffle',
  'create_factory:chocolate_apple': 'createfood:chocolate_apple',
  'create_factory:caramel_apple': 'createfood:caramel_apple',
  'create_factory:dark_chocolate_apple': 'createfood:dark_chocolate_apple',
  'create_factory:white_chocolate_apple': 'createfood:white_chocolate_apple',
  'create_factory:honey_glazed_berries': 'createfood:honeyed_berries',
  'create_factory:sweet_berries_jam_bucket': 'createfood:berry_jam_bucket',
  'create_factory:glow_berries_jam_bucket': 'createfood:glow_berry_jam_bucket',
  'dndesires:chocolate_milkshake': 'createfood:chocolate_milkshake_bottle',
  'dndesires:glowberry_milkshake': 'createfood:glow_berry_milkshake_bottle',
  'dndesires:chocolate_milkshake_bucket': 'createfood:chocolate_milkshake_bucket',
  'dndesires:glowberry_milkshake_bucket': 'createfood:glow_berry_milkshake_bucket',
  'create_things_and_misc:slime_bucket': 'createfood:slime_bucket',
  'kaleidoscope_tavern:sweet_berries_bucket': 'createfood:berry_juice_bucket',
  'kaleidoscope_tavern:glow_berries_bucket': 'createfood:glow_berry_juice_bucket',
  'kaleidoscope_fruit_brew:apple_bucket': 'createfood:apple_juice_bucket',
  'vkbc:apple_juice_bucket': 'createfood:apple_juice_bucket',
  'farmersdelight:pumpkin_pie_slice': 'createfood:pumpkin_pie_slice',
  'butchery:salt': 'createfood:salt',
  // Farmer's Respite's kettle brews its milk and sugar versions from its own liquid, so its buckets stay (12-26)
  'delightfulcreators:apple_cider_bucket': 'farmersrespite:apple_cider_bucket',
  'delightfulcreators:melon_juice_bucket': 'farmersrespite:melon_juice_bucket',
  'delightfulcreators:hot_cocoa_bucket': 'farmersrespite:hot_cocoa_bucket',
  // pineapples: Pineapple Delight is the kept mod; Fruits Delight's pineapple, its cut and planted forms and the
  // dishes both mods make turn into Pineapple Delight's. Fruits Delight's jam, jello and marinated pork stay.
  'fruitsdelight:pineapple': 'pineapple_delight:pineapple',
  'fruitsdelight:pineapple_slice': 'pineapple_delight:pineapple_side',
  'fruitsdelight:pineapple_sapling': 'pineapple_delight:pineapple_crop',
  'fruitsdelight:pineapple_crate': 'pineapple_delight:pineapple_crate',
  'fruitsdelight:pineapple_fried_rice': 'pineapple_delight:pineapple_fried_rice',
  'fruitsdelight:bowl_of_pineapple_fried_rice': 'pineapple_delight:pineapple_fried_rice',
  'fruitsdelight:pineapple_pie': 'pineapple_delight:pineapple_pie_side',
  'butchery:raw_salmon': 'minecraft:salmon',
  'butchery:cooked_salmon': 'minecraft:cooked_salmon',
  // honey (WF6): Create's honey is the one kept; the other honey buckets turn into Create's (fluids: wf_honey.js)
  'productivebees:honey_bucket': 'create:honey_bucket',
  'tconstruct:honey_bucket': 'create:honey_bucket',
  // Ice and Fire's copper and silver nuggets (WF6, 12-09): Create's copper nugget and Create More Additions' silver nugget
  'iceandfire:copper_nugget': 'create:copper_nugget',
  'iceandfire:silver_nugget': 'create_more_additions:silver_nugget',
  'iceandfire:silver_ingot': 'create_more_additions:silver_ingot',
  'iceandfire:silver_block': 'create_more_additions:silver_block',
  'iceandfire:raw_silver': 'create_more_additions:raw_silver',
  'iceandfire:raw_silver_block': 'create_more_additions:raw_silver_block',
  'iceandfire:silver_ore': 'create_more_additions:silver_ore',
  'iceandfire:deepslate_silver_ore': 'create_more_additions:deepslate_silver_ore',
  'tconstruct:copper_nugget': 'create:copper_nugget',
  // pack-wide metal duplicates (12-09): Alloyed steel (as wf_steel_unify.js), Create Crafts & Additions electrum,
  // Tinkers' netherite nugget and rose gold
  'tconstruct:steel_ingot': 'alloyed:steel_ingot',
  'tconstruct:steel_nugget': 'alloyed:steel_nugget',
  'tconstruct:steel_block': 'alloyed:steel_block',
  'create_more_additions:electrum_block': 'createaddition:electrum_block',
  'createdeco:netherite_nugget': 'tconstruct:netherite_nugget',
  'mca:rose_gold_ingot': 'tconstruct:rose_gold_ingot',
  'mca:rose_gold_block': 'tconstruct:rose_gold_block',
  // the Ender Dragon's scale (12-26): Tinkers' is kept, its modifiers and material need that very item; see wf_dragon_scale.js
  'quark:dragon_scale': 'tconstruct:dragon_scale',
  'mysticalagradditions:dragon_scale': 'tconstruct:dragon_scale',
  'butchery:dragon_scale': 'tconstruct:dragon_scale'
};
// copies hidden in recipe viewers here (the food copies are hidden through Item Obliterator)
var WF_DUP_HIDDEN = ['iceandfire:copper_nugget', 'iceandfire:silver_nugget', 'iceandfire:silver_ingot',
  'iceandfire:silver_block', 'iceandfire:raw_silver', 'iceandfire:raw_silver_block', 'iceandfire:silver_ore',
  'iceandfire:deepslate_silver_ore', 'tconstruct:copper_nugget', 'tconstruct:steel_ingot', 'tconstruct:steel_nugget',
  'tconstruct:steel_block', 'create_more_additions:electrum_block', 'createdeco:netherite_nugget', 'mca:rose_gold_ingot',
  'mca:rose_gold_block', 'dndesires:asphalt',
  'createplenty:sulfur', 'butchery:sulfur', 'creativeengineering:sulfur',
  // Butchery is back (12-25), so its copies are the kept ones again
  'hybrid_delights:salt', 'kaleidoscope_cookery:raw_pork_belly', 'kaleidoscope_cookery:cooked_pork_belly',
  'kaleidoscope_nether:raw_strider_meat', 'kaleidoscope_nether:cooked_strider_meat',
  // doubles of Create Food's (12-26)
  'someassemblyrequired:bread_slice', 'refurbished_furniture:bread_slice', 'someassemblyrequired:toasted_bread_slice', 'refurbished_furniture:toast',
  'someassemblyrequired:burger_bun', 'someassemblyrequired:tomato_slices', 'someassemblyrequired:sliced_onion', 'someassemblyrequired:chopped_beetroot',
  'someassemblyrequired:chopped_carrot', 'someassemblyrequired:apple_slices', 'create_factory:waffle', 'create_factory:chocolate_apple',
  'create_factory:caramel_apple', 'create_factory:dark_chocolate_apple', 'create_factory:white_chocolate_apple', 'create_factory:honey_glazed_berries',
  'create_factory:sweet_berries_jam_bucket', 'create_factory:glow_berries_jam_bucket', 'dndesires:chocolate_milkshake', 'dndesires:glowberry_milkshake',
  'dndesires:chocolate_milkshake_bucket', 'dndesires:glowberry_milkshake_bucket', 'create_things_and_misc:slime_bucket', 'kaleidoscope_tavern:sweet_berries_bucket',
  'kaleidoscope_tavern:glow_berries_bucket', 'kaleidoscope_fruit_brew:apple_bucket', 'vkbc:apple_juice_bucket', 'farmersdelight:pumpkin_pie_slice',
  'butchery:salt',
  'quark:dragon_scale', 'mysticalagradditions:dragon_scale',
  'delightfulcreators:apple_cider_bucket', 'delightfulcreators:melon_juice_bucket', 'delightfulcreators:hot_cocoa_bucket'];
// (Ice and Fire's silver ore no longer generates: kubejs/data/iceandfire/neoforge/biome_modifier/silver_ore.json)

// tags the hidden copies were in (from the mods' data): the kept items join them
var WF_DUP_TAGS = {
  'dndesires:asphalts': ['createdieselgenerators:asphalt_block'],
  'c:foods/bread': ['createfood:bread_slice', 'createfood:toast_slice'], 'c:bread': ['createfood:bread_slice', 'createfood:toast_slice'],
  'c:dusts/sulfur': ['hybrid_aquatic:sulfur'], 'c:raw_materials/silver': ['create_more_additions:raw_silver'],
  'c:storage_blocks/raw_silver': ['create_more_additions:raw_silver_block'], 'c:foods/fruit': ['pineapple_delight:pineapple'],
  'c:foods/fruits/pineapple': ['pineapple_delight:pineapple'],
  'c:cooked_eggs': ["farmersdelight:fried_egg"],
  'c:ingots/bronze': ["alloyed:bronze_ingot"],
  'c:storage_blocks/bronze': ["alloyed:bronze_block"],
  'c:foods/raw_fish': ["naturalist:anglerfish", "naturalist:blobfish", "naturalist:piranha", "starcatcher:sea_bass", "starcatcher:stonefish", "createfisheryindustry:raw_lobster"],
  'c:foods/cooked_fish': ["createfisheryindustry:cooked_lobster"],
  'c:foods/dough': ["create:dough"],
  'c:foods/dough/wheat': ["create:dough"],
  'c:doughs': ["create:dough"],
  'c:doughs/wheat': ["create:dough"],
  'c:dough': ["create:dough"],
  'c:dough/wheat': ["create:dough"],
  'c:flours/wheat': ["create:wheat_flour"],
  'c:flour': ["create:wheat_flour"],
  'c:flours': ["create:wheat_flour"],
  'c:foods/flour': ["create:wheat_flour"],
  'c:flour/wheat': ["create:wheat_flour"],
  'c:foods/bread_slice': ["createfood:bread_slice"],
  'c:foods/fruit': ["pineapple_delight:pineapple"],
  'c:crops/pineapple': ["pineapple_delight:pineapple"],
  'c:foods/fruits/pineapple': ["pineapple_delight:pineapple"],
  'diet:fruits': ["pineapple_delight:pineapple", "pineapple_delight:pineapple_side", "pineapple_delight:pineapple_fried_rice"],
  'c:foods/raw_salmon': ["minecraft:salmon"],
  'c:foods/cooked_salmon': ["minecraft:cooked_salmon"],
  'c:cooked_meats': ["butchery:cooked_pork_belly", "butchery:cooked_strider_meat"],
  'c:cooked_rice': ["farmersdelight:cooked_rice"],
  'c:cooked_strider': ["butchery:cooked_strider_meat"],
  'c:crops/grain': ["farmersdelight:rice"],
  'c:crops/rice': ["farmersdelight:rice"],
  'c:dusts/salt': ["createfood:salt", "butchery:salt"],
  'c:eggs': ["farmersdelight:fried_egg"],
  'c:foods/cooked_egg': ["farmersdelight:fried_egg"],
  'c:foods/cooked_eggs': ["farmersdelight:fried_egg"],
  'c:foods/cooked_pork': ["butchery:cooked_pork_belly"],
  'c:foods/cooked_rice': ["farmersdelight:cooked_rice"],
  'c:foods/raw_pork': ["butchery:raw_pork_belly"],
  'c:foods/raw_strider': ["butchery:raw_strider_meat"],
  'c:grain': ["farmersdelight:rice"],
  'c:grain/rice': ["farmersdelight:rice"],
  'c:grains': ["farmersdelight:rice"],
  'c:raw_ham': ["farmersdelight:ham"],
  'c:raw_meats': ["butchery:raw_strider_meat", "farmersdelight:ham"],
  'c:raw_pork': ["butchery:raw_pork_belly", "farmersdelight:ham"],
  'c:raw_strider': ["butchery:raw_strider_meat"],
  'c:rice': ["farmersdelight:rice"],
  'c:salt': ["createfood:salt", "butchery:salt"],
  'c:sulfur': ["hybrid_aquatic:sulfur"],
  'c:dusts/sulfur': ["hybrid_aquatic:sulfur"],
  'c:salts': ["createfood:salt", "butchery:salt"],
  'c:seeds': ["farmersdelight:rice"],
  'c:seeds/rice': ["farmersdelight:rice"],
  'diet:grains': ["farmersdelight:rice", "farmersdelight:rice_panicle"],
  'kaleidoscope_cookery:cookery_mod_items': ["butchery:cooked_pork_belly", "butchery:raw_pork_belly", "farmersdelight:cooked_rice", "farmersdelight:fried_egg", "farmersdelight:rice", "farmersdelight:rice_bale", "farmersdelight:rice_panicle"],
  'kaleidoscope_cookery:meals': ["butchery:cooked_pork_belly", "butchery:raw_pork_belly", "farmersdelight:cooked_rice", "farmersdelight:fried_egg"],
  'kaleidoscope_cookery:straw_bale': ["farmersdelight:rice_bale", "farmersdelight:straw_bale"],
  'kaleidoscope_nether:mod_items': ["butchery:cooked_strider_meat", "butchery:raw_strider_meat", "farmersdelight:ham"],
  'minecraft:chicken_food': ["farmersdelight:rice"],
  'sereneseasons:autumn_crops': ["farmersdelight:rice"],
  'sereneseasons:summer_crops': ["farmersdelight:rice"]
};

// recipe namespaces of mods that are not in the pack: compat datapacks (Kaleidoscope Compat's Bakeries
// mixing recipes ...) load them anyway when only the machine's mod is present, and JEI then shows
// recipes with empty slots (the "butter" tag) and no result
var WF_ABSENT_RECIPE_MODS = ['bakeries', 'corn_delight', 'trailandtales_delight', 'spectrum',
  'farm_and_charm', 'dungeonsdelight', 'extradelight', 'vinery', 'youkaisfeasts', 'culturaldelights'];

function wfDupExists(id) {
  try { return Item.exists(id) } catch (e) {
    try { return !Item.of(id).isEmpty() } catch (e2) { return false }
  }
}

// recipe viewers: Pineapple Delight's pineapple and fried rice were the hidden copies (the tag file in wf_bakery
// still lists them); they show again and Fruits Delight's merged forms are hidden instead
var WF_PINEAPPLE_SHOWN = ['pineapple_delight:pineapple', 'pineapple_delight:pineapple_fried_rice'];
var WF_PINEAPPLE_HIDDEN = ['fruitsdelight:pineapple', 'fruitsdelight:pineapple_slice', 'fruitsdelight:pineapple_sapling',
  'fruitsdelight:pineapple_crate', 'fruitsdelight:pineapple_fried_rice', 'fruitsdelight:bowl_of_pineapple_fried_rice',
  'fruitsdelight:pineapple_pie', 'fruitsdelight:wild_pineapple'];
// Fruits Delight recipes that would now repeat one of Pineapple Delight's, and Pineapple Delight's crate recipe that
// gives back one pineapple for nine (Fruits Delight's, kept and converted, gives back all nine)
var WF_PINEAPPLE_RECIPES = ['fruitsdelight:cutting/pineapple', 'fruitsdelight:cutting/pineapple_slice',
  'fruitsdelight:cooking/pineapple_fried_rice', 'fruitsdelight:cooking/pineapple_pie', 'fruitsdelight:pineapple_crate',
  'pineapple_delight:pineapple'];

ServerEvents.tags('item', event => {
  WF_PINEAPPLE_SHOWN.forEach(id => {
    try { event.remove('c:hidden_from_recipe_viewers', id) } catch (e) { console.warn('[wf_dup] show ' + id + ': ' + e) }
  });
  WF_DUP_HIDDEN.forEach(id => {
    if (!wfDupExists(id) || !wfDupExists(WF_DUP_TO[id])) return;
    try { event.add('c:hidden_from_recipe_viewers', id); event.add('wf_core:jei_hidden', id) } catch (e) { console.warn('[wf_dup] hide ' + id + ': ' + e) }
  });
  WF_PINEAPPLE_HIDDEN.forEach(id => {
    if (!wfDupExists(id)) return;
    try { event.add('c:hidden_from_recipe_viewers', id) } catch (e) { console.warn('[wf_dup] hide ' + id + ': ' + e) }
  });
  Object.keys(WF_DUP_TAGS).forEach(tag => {
    WF_DUP_TAGS[tag].forEach(id => {
      if (!wfDupExists(id)) return;
      try { event.add(tag, id) } catch (e) { console.warn('[wf_dup] tag ' + tag + ': ' + e) }
    })
  })
});

// the block tag too (D&D treats its asphalts as one family)
ServerEvents.tags('block', event => {
  try { event.add('dndesires:asphalts', 'createdieselgenerators:asphalt_block') } catch (e) { console.warn('[wf_dup] asphalt block tag: ' + e) }
});

ServerEvents.recipes(event => {
  // Kaleidoscope Nether's smoker recipe for its ham would now compete with Farmer's Delight's smoked
  // ham: the smoker keeps making smoked ham, the furnace and campfire roast it
  try { event.remove({ id: 'kaleidoscope_nether:smoking/roasted_ham' }) } catch (e) {}
  try { event.remove({ id: 'dndesires:mixing/asphalt' }) } catch (e) {}
  if (wfDupExists('pineapple_delight:pineapple')) {
    WF_PINEAPPLE_RECIPES.forEach(id => { try { event.remove({ id: id }) } catch (e) {} });
  }

  Object.keys(WF_DUP_TO).forEach(from => {
    var to = WF_DUP_TO[from];
    if (!wfDupExists(from) || !wfDupExists(to)) return;
    // exact: KubeJS otherwise also replaces every tag that merely contains the item (12-26: "cooked fish" had become "cooked cod")
    try { event.replaceInput({}, { match: from, exact: true }, to) } catch (e) { console.warn('[wf_dup] input ' + from + ': ' + e) }
    try { event.replaceOutput({}, from, to) } catch (e) { console.warn('[wf_dup] output ' + from + ': ' + e) }
  });

  var platform = null;
  try { platform = Platform } catch (e) {}
  WF_ABSENT_RECIPE_MODS.forEach(ns => {
    var loaded = true;
    try { loaded = platform ? platform.isLoaded(ns) : true } catch (e) { loaded = true }
    if (loaded) return;
    try { event.remove({ id: new RegExp('^' + ns + ':') }) } catch (e) {}
  });
});

// chest, mob, block and fishing loot
LootJS.modifiers(event => {
  var mod = event.addTableModifier(/.*/);
  Object.keys(WF_DUP_TO).forEach(from => {
    var to = WF_DUP_TO[from];
    if (!wfDupExists(from) || !wfDupExists(to)) return;
    try { mod.modifyLoot(from, stack => Item.of(to, stack.count)) } catch (e) {}
  })
});

function wfDupConvert(stack) {
  if (!stack || stack.empty) return null;
  var to = WF_DUP_TO[String(stack.id)];
  if (!to || !wfDupExists(to)) return null;   // WF6: kept mod may be gone (Butchery) - then keep the copy
  return Item.of(to, stack.count);
}

// item entities: crop and grass drops, mob drops, loot spilled on the ground
EntityEvents.spawned(event => {
  var e = event.entity;
  if (!e || e.level.clientSide || String(e.type) !== 'minecraft:item') return;
  try {
    var conv = wfDupConvert(e.getItem());
    if (conv) e.setItem(conv);
  } catch (err) {}
});

// anything that reaches a player some other way (trades, quest rewards, chests, old worlds)
// event.slot is the inventory *menu* slot (hotbar = 36-44), not the Inventory index (hotbar = 0-8, 36-39 = armour):
// writing to it put the converted copy in an armour slot and left the original, duplicating the item. Convert in
// place by scanning the player's own inventory instead.
PlayerEvents.inventoryChanged(event => {
  if (!event.item || event.item.empty || !WF_DUP_TO[String(event.item.id)]) return;
  var inv = event.player.inventory;
  try {
    for (var i = 0; i < inv.containerSize; i++) {
      var conv = wfDupConvert(inv.getItem(i));
      if (conv) inv.setItem(i, conv);
    }
  } catch (err) {}
});

PlayerEvents.loggedIn(event => {
  var inv = event.player.inventory;
  for (var i = 0; i < inv.containerSize; i++) {
    var conv = wfDupConvert(inv.getItem(i));
    if (conv) inv.setItem(i, conv);
  }
});

// pre-filled containers (village chests with Kaleidoscope rice, straw blocks ...) convert when opened
PlayerEvents.chestOpened(event => {
  var inv;
  try { inv = event.inventory } catch (err) { return }
  if (!inv) return;
  try {
    for (var i = 0; i < inv.containerSize; i++) {
      var conv = wfDupConvert(inv.getItem(i));
      if (conv) inv.setItem(i, conv);
    }
  } catch (err) {}
});
