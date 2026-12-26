// Industrial Knights II, 2026-12-22 (user): crafting tables and the crafting station.
//  - #warfactions:crafting_tables = the vanilla table and Biomes We've Gone's 25 wooden ones. A recipe that asks for the
//    vanilla crafting table takes any of them.
//  - craftingstation:crafting_station (Crafting Station: J/EMI Edition Updated, by Project8gbDeRam) is the pack's crafting
//    station: one crafting table makes it. Tinkers' own has no recipe (kubejs/data/tconstruct/recipe/tables), is hidden, and
//    turns into the new one when a placed one is broken or when it rolls in loot. Without the mod nothing here touches it.
// Rhino: var only, prefix WFCT.
var WFCT_OLD = 'tconstruct:crafting_station', WFCT_NEW = 'craftingstation:crafting_station';
var WFCT_ON = Platform.isLoaded('craftingstation');

function wfctSwap(event, from, to) {
  var ids = [];
  try {
    event.forEachRecipe({ input: from }, function (r) {
      var txt, id;
      try { txt = String(r.json); id = String(r.getId()); } catch (e) { return; }
      // only recipes that name the item itself; tags that contain it are left alone
      if (txt.indexOf('"item":"' + from + '"') >= 0 && ids.indexOf(id) < 0) ids.push(id);
    });
  } catch (err) { console.warn('[wf_crafting_tables] ' + from + ': ' + err); }
  ids.forEach(function (id) {
    try { event.replaceInput({ id: id }, from, to); } catch (err) { console.warn('[wf_crafting_tables] ' + id + ': ' + err); }
  });
  console.info('[wf_crafting_tables] ' + from + ' -> ' + to + ' in ' + ids.length + ' recipes: ' + ids.join(', '));
}

ServerEvents.recipes(function (event) {
  wfctSwap(event, 'minecraft:crafting_table', '#warfactions:crafting_tables');
  if (WFCT_ON) wfctSwap(event, WFCT_OLD, WFCT_NEW);
});

ServerEvents.tags('item', function (event) {
  if (!WFCT_ON) return;
  event.add('wf_core:jei_hidden', WFCT_OLD);
  event.add('c:hidden_from_recipe_viewers', WFCT_OLD);
});

LootJS.modifiers(function (event) {
  if (!WFCT_ON) return;
  try {
    event.addTableModifier(/.*/).modifyLoot(WFCT_OLD, function (stack) { return Item.of(WFCT_NEW, stack.count); });
  } catch (err) { console.warn('[wf_crafting_tables] loot: ' + err); }
});
