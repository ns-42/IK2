// WarFactions (WF6, 12-18): Rubberworks swaps dried kelp for rubber sheets in Create's own recipes (belts, spout,
// funnels, tunnels, pulleys) but not in the Create add-ons. This does the same for every other recipe that takes
// dried kelp (-> rubber sheet) or dried kelp blocks (-> block of rubber sheets), one for one, except food (anything
// that makes something edible), cooking recipes and vanilla's own (kelp block <-> kelp, etc.).
// Every swapped recipe id, and every one left alone with the reason, is logged to logs/kubejs/server.log on load.
// 12-19: String(r.type) threw for every recipe (the type is a JS function object) and nothing was swapped; each
// value is now read on its own, and the blocks were added (user screenshots: tires, wheels, casings).
// Rhino: var only, unique names (wfrk*).
function wfrkStr(f) {
  try { var v = f(); return v === null || v === undefined ? '' : ('' + v.toString()); } catch (e) { return ''; }
}

ServerEvents.recipes(function (event) {
  if (!Platform.isLoaded('rubberworks')) return;
  var wfrkCooking = { 'minecraft:smelting': 1, 'minecraft:smoking': 1, 'minecraft:campfire_cooking': 1, 'minecraft:blasting': 1 };
  var wfrkPairs = [
    ['minecraft:dried_kelp', 'rubberworks:rubber_sheet'],
    ['minecraft:dried_kelp_block', 'rubberworks:rubber_sheet_block']
  ];
  var wfrkDone = [];
  var wfrkSkip = [];
  wfrkPairs.forEach(function (pair) {
    var from = pair[0], to = pair[1];
    if (!Item.exists(to)) { wfrkSkip.push(to + '=missing'); return; }
    var ids = [];
    event.forEachRecipe({ input: from }, function (r) {
      var id = wfrkStr(function () { return r.getOrCreateId(); });
      if (!id) id = wfrkStr(function () { return r.getId(); });
      if (!id) id = wfrkStr(function () { return r.id; });
      try {
        if (id.indexOf('minecraft:') === 0 || id.indexOf('rubberworks:') === 0) { wfrkSkip.push(id + '=vanilla'); return; }
        var type = wfrkStr(function () { return r.type.idString; });
        if (wfrkCooking[type]) { wfrkSkip.push(id + '=cooking'); return; }
        var out = null;
        try { out = r.getOriginalRecipeResult(); } catch (e1) { out = null; }
        if (out && !out.isEmpty()) {
          var oid = wfrkStr(function () { return out.getItem().builtInRegistryHolder().key().location(); });
          if (oid.indexOf('kelp') >= 0) { wfrkSkip.push(id + '=kelp:' + oid); return; }
          var food = false;
          try { food = out.getFoodProperties(null) != null; } catch (e2) { food = false; }
          if (food) { wfrkSkip.push(id + '=food:' + oid); return; }
        }
        if (id) ids.push(id);
      } catch (err) { wfrkSkip.push(id + '=error:' + err); }
    });
    // 12-19 (2nd): a recipe's own replaceInput(string, string) doesn't exist in this KubeJS - swap through the event,
    // for all the picked recipes at once
    if (ids.length > 0) {
      try {
        event.replaceInput(ids.map(function (i) { return { id: i }; }), from, to);
        ids.forEach(function (i) { wfrkDone.push(i + (from === 'minecraft:dried_kelp' ? '' : ' (block)')); });
      } catch (err) { wfrkSkip.push(from + '=error:' + err); }
    }
  });
  console.info('[wf_rubber_for_kelp] dried kelp -> rubber in ' + wfrkDone.length + ' recipes: ' + wfrkDone.join(', '));
  console.info('[wf_rubber_for_kelp] left alone (' + wfrkSkip.length + '): ' + wfrkSkip.join(', '));
});
