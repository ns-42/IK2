// WarFactions (WF6): one kitchen knife (user, 2026-12-12). Additional Weaponry's Tinkers butcher knife (ported into
// wf_tinker_arms 1.2.0; 3D cleaver model in wf_t3d 1.8.2) is the only knife. It is built in the Tinker Station like any
// Tinkers tool (small blade + tool handle + large plate) and does everything the other knives did, because every knife
// feature in the pack keys off item tags (and its tool definition carries Farmer's Delight's knife_dig ability):
//  - Farmer's Delight cutting board (c:tools/knife or knife_dig), straw from grass, ham / hide / shell scavenging from
//    kills, pie and feast slicing, Backstabbing and the knife enchantments (farmersdelight:tools/knives)
//  - Kaleidoscope Cookery chopping board, and the oil (lard) pigs, hoglins and piglins drop when killed with a kitchen
//    knife (kaleidoscope_cookery:kitchen_knife)
//  - every other mod's cutting-board recipes (c:tools/knife / c:tools/knives)
// The one thing Farmer's Delight hard-codes to its own knife class is slicing a placed cake; that is done below.
// Retired (Item Obliterator; loot that would have dropped them drops an iron-and-wood butcher knife): Farmer's
// Delight's 5 knives, Kaleidoscope's 4 kitchen knives, Alloyed's steel knife, Create Things & Misc's copper/zinc/brass
// knives, Hybrid Delights' coral and shark-tooth knives, Kaleidoscope End's dragon-tooth knife, Zombie World's kitchen
// knife, the pack's bronze knife, and Butchery's cleavers/skinning knives/hammers/hacksaws. Rhino: var only.
var WFK_KNIFE = 'additionalweaponry:butcher_knife';
var WFK_RETIRED = ['farmersdelight:flint_knife', 'farmersdelight:iron_knife', 'farmersdelight:golden_knife',
  'farmersdelight:diamond_knife', 'farmersdelight:netherite_knife',
  'kaleidoscope_cookery:iron_kitchen_knife', 'kaleidoscope_cookery:gold_kitchen_knife',
  'kaleidoscope_cookery:diamond_kitchen_knife', 'kaleidoscope_cookery:netherite_kitchen_knife',
  'alloyed:steel_knife', 'create_things_and_misc:copper_knife', 'create_things_and_misc:zinc_knife',
  'create_things_and_misc:brass_knife', 'hybrid_delights:coral_knife', 'hybrid_delights:shark_tooth_knife',
  'kaleidoscope_end:dragon_tooth_knife', 'kubejs:bronze_knife', 'zw_equipment:kitchen_knife', 'kubejs:darkened_steel_knife', 'kubejs:gilded_steel_knife'];
['bone', 'copper', 'iron', 'gold', 'diamond', 'netherite'].forEach(function (m) {
  ['cleaver', 'skinning_knife', 'hammer', 'hacksaw'].forEach(function (t) { WFK_RETIRED.push('butchery:' + m + '_' + t); });
});
var WFK_TAGS = ['c:tools/knife', 'c:tools/knives', 'farmersdelight:tools/knives', 'kaleidoscope_cookery:kitchen_knife',
  'kaleidoscope_cookery:enchantable/kitchen_knives', 'c:cleaver', 'c:skinning_knives'];

ServerEvents.tags('item', function (event) {
  WFK_TAGS.forEach(function (t) {
    WFK_RETIRED.forEach(function (id) { try { event.remove(t, id); } catch (err) { } });
    event.add(t, WFK_KNIFE);
  });
});

ServerEvents.recipes(function (event) {
  WFK_RETIRED.forEach(function (id) { if (Item.exists(id)) event.remove({ output: id }); });
});

// a real Tinkers tool (iron blade and plate, wooden handle) - a bare item id would have no materials
function wfkKnifeStack() {
  var st = typeof wfTcTool === 'function' ? wfTcTool(WFK_KNIFE, 'tconstruct:iron', 'tconstruct:wood') : null;
  return st ? st : Item.of(WFK_KNIFE, 1);
}

// loot: wherever a retired knife or butchery tool would have dropped (chests, mobs, blocks), the kitchen knife drops
LootJS.modifiers(function (event) {
  var types = ['CHEST', 'ENTITY', 'BLOCK', 'FISHING', 'GIFT', 'ARCHAEOLOGY', 'VAULT', 'SHEARING'];
  types.forEach(function (t) {
    try {
      var lt = LootType[t];
      if (!lt) return;
      event.addTableModifier(lt).modifyLoot(ItemFilter.ANY, function (stack) {
        return WFK_RETIRED.indexOf(String(stack.id)) >= 0 ? wfkKnifeStack() : stack;
      });
    } catch (err) { console.warn('[wf_knife_unify] loot type ' + t + ': ' + err); }
  });
});

// cake slicing (Farmer's Delight only lets its own KnifeItem do this): a slice per click, the cake loses a bite;
// a candle cake gives up its candle and a slice and becomes a cake with one bite gone
BlockEvents.rightClicked(function (event) {
  try {
    if (String(event.hand) !== 'MAIN_HAND' || String(event.item.id) !== WFK_KNIFE) return;
    var b = event.block, id = String(b.id);
    if (id !== 'minecraft:cake' && !/candle_cake$/.test(id)) return;
    if (!Item.exists('farmersdelight:cake_slice')) return;
    if (id === 'minecraft:cake') {
      var bites = parseInt(String(b.properties.get('bites') || '0'));
      if (bites >= 6) b.set('minecraft:air');
      else b.set('minecraft:cake', { bites: String(bites + 1) });
    } else {
      var candle = id === 'minecraft:candle_cake' ? 'minecraft:candle' : id.replace(/_candle_cake$/, '_candle');
      b.set('minecraft:cake', { bites: '1' });
      if (Item.exists(candle)) b.popItem(Item.of(candle));
    }
    b.popItem(Item.of('farmersdelight:cake_slice'));
    try { event.level.playSound(null, b.pos, 'farmersdelight:block.food.slice', 'players', 0.8, 0.8); } catch (err2) { }
    event.cancel();
  } catch (err) { console.warn('[wf_knife_unify] cake: ' + err); }
});
