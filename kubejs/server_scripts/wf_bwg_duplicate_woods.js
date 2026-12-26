// WarFactions (WF6): Oh The Biomes We've Gone brings eight woods Biomes O' Plenty already has (pine, fir, redwood,
// mahogany, jacaranda, palm, willow, maple). User 2026-12-21: on a conflict Biomes O' Plenty stays. BWG's copies and
// their Chipped variants lose their recipes and are hidden in JEI; config/item_obliterator.json5 lists the same ids and
// takes them out of the creative tabs. The datapack global_packs/required_data/wf_bwg_woods_to_bop makes BWG's own trees
// grow BoP logs and leaves. What BWG villages are already built from (willow in the swamp villages) drops the BoP
// block when broken. The jacaranda bushes are flowers, not wood, and stay.
// 12-22 (user): the eight crafting tables are back (BoP has none); data/biomeswevegone/recipe makes them from BoP's planks.
// Rhino: var only.
var WFBWG_WOODS = 'pine|fir|redwood|mahogany|jacaranda|palm|willow|maple';
var WFBWG_ITEM = new RegExp('^(stripped_|flowering_|indigo_|flowering_indigo_|red_|silver_)?(' + WFBWG_WOODS + ')_(?!bush$|crafting_table$)[a-z_]+$');
// Chipped names the wood anywhere in the id (airy_pine_trapdoor); wreaths only borrow the name and stay
var WFBWG_CHIPPED = new RegExp('(^|_)(' + WFBWG_WOODS + ')_(?!([a-z]+_)*wreath$)[a-z0-9_]+$');
// BWG shapes that BoP names differently or does not have
var WFBWG_RENAMED = {
  'maple_leaves': 'biomesoplenty:orange_maple_leaves', 'maple_sapling': 'biomesoplenty:orange_maple_sapling',
  'silver_maple_leaves': 'biomesoplenty:yellow_maple_leaves', 'silver_maple_sapling': 'biomesoplenty:yellow_maple_sapling'
};

var WFBWG_CACHE = null;
function wfbwgItems() {
  if (WFBWG_CACHE) return WFBWG_CACHE;
  var out = { wood: [], chipped: [], crates: [] };
  if (!Platform.isLoaded('biomeswevegone') || !Platform.isLoaded('biomesoplenty')) { WFBWG_CACHE = out; return out; }
  try {
    var $WfbwgReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
    $WfbwgReg.ITEM.forEach(function (item) {
      var id = String($WfbwgReg.ITEM.getKey(item));
      if (id.indexOf('biomeswevegone:') === 0) {
        if (WFBWG_ITEM.test(id.substring(15))) out.wood.push(id);
      } else if (id.indexOf('chipped_bwg:') === 0 && WFBWG_CHIPPED.test(id.substring(12))) {
        out.chipped.push(id);
        if (/_(barrel|crate)$/.test(id)) out.crates.push(id);
      }
    });
  } catch (err) {
    console.error('[wf_bwg_duplicate_woods] ' + err);
  }
  console.info('[wf_bwg_duplicate_woods] ' + out.wood.length + ' wood items (expected 168), ' + out.chipped.length + ' Chipped variants (expected 1297)');
  WFBWG_CACHE = out;
  return out;
}

function wfbwgTarget(id) {
  var path = id.substring(15);
  if (/_bookshelf$/.test(path)) return 'minecraft:bookshelf';
  var to = WFBWG_RENAMED[path] || 'biomesoplenty:' + path.replace(/^(flowering_indigo_|flowering_|indigo_)jacaranda_/, 'jacaranda_');
  try { return Item.exists(to) ? to : null; } catch (e) { return null; }
}

ServerEvents.tags('item', function (event) {
  var l = wfbwgItems();
  if (!l.wood.length) return;
  event.add('wf_core:jei_hidden', l.wood);
  event.add('c:hidden_from_recipe_viewers', l.wood);
  if (l.chipped.length) {
    event.add('wf_core:jei_hidden', l.chipped);
    event.add('c:hidden_from_recipe_viewers', l.chipped);
  }
  // Chipped's workbench offers everything in this shared tag, and a hidden barrel vanishes from the inventory
  if (l.crates.length) event.remove('chipped:barrel', l.crates);
});

ServerEvents.recipes(function (event) {
  var l = wfbwgItems();
  if (!l.wood.length) return;
  l.wood.forEach(function (id) {
    try { event.remove({ output: id }); } catch (e) {}
  });
  // Farmer's Delight cutting (strips the logs, salvages doors and signs) and the Chipped workbench pages of these woods.
  // Matched by id: removing by input would also take every recipe that accepts any planks or logs.
  try { event.remove({ id: new RegExp('^fcbwg:(' + WFBWG_WOODS + ')_') }); } catch (e) { console.warn('[wf_bwg_duplicate_woods] fcbwg: ' + e); }
  try {
    event.remove({ id: new RegExp('^chipped_bwg:[a-z]+_(stripped_|flowering_|indigo_|flowering_indigo_|red_|silver_)?(' + WFBWG_WOODS + ')_') });
  } catch (e) { console.warn('[wf_bwg_duplicate_woods] chipped_bwg: ' + e); }
});

LootJS.modifiers(function (event) {
  var l = wfbwgItems();
  if (!l.wood.length) return;
  var mod = event.addTableModifier(/biomeswevegone:.*/);
  var n = 0;
  l.wood.forEach(function (id) {
    var to = wfbwgTarget(id);
    if (!to) { console.warn('[wf_bwg_duplicate_woods] no BoP match for ' + id); return; }
    try { mod.modifyLoot(id, function (stack) { return Item.of(to, stack.count); }); n++; } catch (err) {}
  });
  console.info('[wf_bwg_duplicate_woods] ' + n + ' wood drops turned into Biomes O\' Plenty / vanilla ones');
});
