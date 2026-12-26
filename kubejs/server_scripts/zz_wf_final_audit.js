// WarFactions (WF6) 2026-12-16: one-off dump for the final quest / loot / bug pass. Read-only: changes nothing in the world.
// When a world loads it writes kubejs/exported/wf_final_audit.json with
//   hidden   - items in the "hidden from JEI" tags (so quests and loot can be checked against them)
//   outputs  - every item some recipe makes (so quest items can be checked for a source)
//   loot     - every chest loot table rolled WFFA_ROLLS times THROUGH the loot scripts (what really comes out)
//   tables   - every non-block loot table as JSON (mob drops, fishing, gifts ...)
// It adds a few seconds to the first world load. Set WFFA_ON = false (or empty this file) once the dump exists.
// Rhino: var only, prefix WFFA.
var WFFA_ON = false; // 12-21: OFF. The dump exists (kubejs/exported/wf_final_audit.json, 12-17). On a NEW world a single loot
// roll can block the server thread for minutes (a structure search inside a loot function), which hung world creation at 100%.
var WFFA_ROLLS = 30;
var WFFA_BUDGET_MS = 90000;
var WFFA_OUTS = {};
var WFFA_RECIPES = 0;

ServerEvents.recipes(function (event) {
  if (!WFFA_ON) return;
  var outs = {}, n = 0;
  try {
    event.forEachRecipe({}, function (r) {
      n++;
      var j;
      try { j = JSON.parse(String(r.json)); } catch (e) { return; }
      function walk(o, isOut) {
        if (o === null || o === undefined) return;
        if (typeof o === 'string') { if (isOut && o.indexOf(':') > 0 && o.charAt(0) !== '#') outs[o] = 1; return; }
        if (typeof o !== 'object') return;
        if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) walk(o[i], isOut); return; }
        var ks = Object.keys(o);
        for (var k = 0; k < ks.length; k++) {
          var key = ks[k], v = o[key];
          var out = isOut || key === 'result' || key === 'results' || key === 'output' || key === 'outputs' || key === 'result_item';
          if ((key === 'item' || key === 'id') && typeof v === 'string') { if (out && v.indexOf(':') > 0) outs[v] = 1; }
          else if (key === 'tag' || key === 'type' || key === 'components') continue;
          else walk(v, out);
        }
      }
      walk(j, false);
    });
  } catch (err) { console.error('[wf_final_audit] recipes: ' + err); }
  WFFA_OUTS = outs;
  WFFA_RECIPES = n;
});

ServerEvents.loaded(function (event) {
  if (!WFFA_ON) return;
  var t0 = Date.now();
  var result = { rolls: WFFA_ROLLS, recipes: WFFA_RECIPES };
  var server = event.server;
  // ---- hidden tags
  try {
    var $BRI = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
    var $Regs = Java.loadClass('net.minecraft.core.registries.Registries');
    var $TagKey = Java.loadClass('net.minecraft.tags.TagKey');
    var $RL = Java.loadClass('net.minecraft.resources.ResourceLocation');
    var hidden = {};
    ['c:hidden_from_recipe_viewers', 'wf_core:jei_hidden'].forEach(function (tag) {
      var ids = [];
      try {
        var key = $TagKey.create($Regs.ITEM, $RL.parse(tag));
        var it = $BRI.ITEM.getTagOrEmpty(key).iterator();
        while (it.hasNext()) { var rl = $BRI.ITEM.getKey(it.next().value()); if (rl) ids.push(String(rl)); }
      } catch (e) { console.warn('[wf_final_audit] tag ' + tag + ': ' + e); }
      hidden[tag] = ids;
    });
    result.hidden = hidden;
  } catch (err) { console.error('[wf_final_audit] hidden: ' + err); }
  result.outputs = Object.keys(WFFA_OUTS);

  // ---- loot
  try {
    var $Regs2 = Java.loadClass('net.minecraft.core.registries.Registries');
    var $RK = Java.loadClass('net.minecraft.resources.ResourceKey');
    var $LT = Java.loadClass('net.minecraft.world.level.storage.loot.LootTable');
    var $JsonOps = Java.loadClass('com.mojang.serialization.JsonOps');
    var $LPB = Java.loadClass('net.minecraft.world.level.storage.loot.LootParams$Builder');
    var $LCP = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParams');
    var $LCPS = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParamSets');
    var $Vec3 = Java.loadClass('net.minecraft.world.phys.Vec3');
    var $BRI2 = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
    var rr = server.reloadableRegistries();
    var ops = server.registryAccess().createSerializationContext($JsonOps.INSTANCE);
    var level = server.overworld();
    var tables = {}, text = {}, chest = [], bad = 0;
    var it2 = rr.getKeys($Regs2.LOOT_TABLE).iterator();
    while (it2.hasNext()) {
      var rl2 = it2.next(), id = String(rl2);
      if (id.split(':')[1].indexOf('blocks/') === 0) continue;
      try {
        var table = rr.getLootTable($RK.create($Regs2.LOOT_TABLE, rl2));
        var res = $LT.DIRECT_CODEC.encodeStart(ops, table).result();
        if (res.isPresent()) {
          var s = String(res.get().toString());
          text[id] = s;
          tables[id] = JSON.parse(s);
          if (table.getParamSet() === $LCPS.CHEST || String(tables[id].type) === 'minecraft:chest') chest.push([id, table]);
        } else bad++;
      } catch (e) { bad++; }
    }
    // tables that make explorer maps (a structure search per roll) are not rolled; neither is anything that pulls one in
    var heavy = {}, changed = true, ids2 = Object.keys(text);
    ids2.forEach(function (i) { if (text[i].indexOf('exploration_map') >= 0) heavy[i] = true; });
    var guard = 0;
    while (changed && guard++ < 6) {
      changed = false;
      var hk = Object.keys(heavy);
      ids2.forEach(function (i) {
        if (heavy[i]) return;
        for (var h = 0; h < hk.length; h++) {
          if (text[i].indexOf('"' + hk[h] + '"') >= 0) { heavy[i] = true; changed = true; return; }
        }
      });
    }
    var params = new $LPB(level).withParameter($LCP.ORIGIN, new $Vec3(0.5, 80, 0.5)).create($LCPS.CHEST);
    var loot = {}, skipped = [], failed = {}, done = 0, cut = false;
    for (var c = 0; c < chest.length; c++) {
      var cid = chest[c][0], ct = chest[c][1];
      if (heavy[cid]) { skipped.push(cid); continue; }
      if (Date.now() - t0 > WFFA_BUDGET_MS) { cut = true; skipped.push(cid); continue; }
      var tally = {}, empty = 0;
      try {
        var tt = Date.now(), rolled = 0;
        for (var r = 0; r < WFFA_ROLLS; r++) {
          if (Date.now() - tt > 2500) break;   // a table that is slow to roll (structure searches and the like)
          rolled++;
          var list = ct.getRandomItems(params);
          var sz = list.size(), any = false;
          for (var x = 0; x < sz; x++) {
            var st = list.get(x);
            if (st.isEmpty()) continue;
            any = true;
            var iid = String($BRI2.ITEM.getKey(st.getItem()));
            tally[iid] = (tally[iid] || 0) + 1;
          }
          if (!any) empty++;
        }
        loot[cid] = { rolled: rolled, empty: empty, items: tally };
        done++;
      } catch (e) { failed[cid] = String(e); }
    }
    result.loot = loot;
    result.lootSkipped = skipped;
    result.lootFailed = failed;
    result.lootCut = cut;
    JsonIO.write('kubejs/exported/wf_final_audit_tables.json', { tables: tables });
    console.info('[wf_final_audit] rolled ' + done + ' chest tables x' + WFFA_ROLLS + ', skipped ' + skipped.length + ', failed '
      + Object.keys(failed).length + ', ' + bad + ' unreadable');
  } catch (err) { console.error('[wf_final_audit] loot: ' + err); result.lootError = String(err); }

  result.ms = Date.now() - t0;
  try {
    JsonIO.write('kubejs/exported/wf_final_audit.json', result);
    console.info('[wf_final_audit] wrote kubejs/exported/wf_final_audit.json in ' + result.ms + ' ms ('
      + (result.outputs ? result.outputs.length : 0) + ' recipe outputs)');
  } catch (err) { console.error('[wf_final_audit] write: ' + err); }
});
