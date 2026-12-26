// WarFactions (WF6): one-off dump for building MineShop prices. Writes every recipe's item inputs/outputs and every item
// tag to kubejs/exported/wf_price_dump_*.json when the world loads. Read-only. Set WF_PRICE_DUMP = false afterwards.
// Rhino: var only.
var WF_PRICE_DUMP = false;   // done 2026-12-08: config/wf_shop_prices.txt built from it
var WFPD_RECIPES = [];

function wfpdIng(o) {
  // one ingredient slot -> array of options ('ns:item' or '#ns:tag'); null if it is a fluid / unknown
  if (o === null || o === undefined) return null;
  if (typeof o === 'string') return [o];
  if (Array.isArray(o)) {
    var all = [];
    o.forEach(function (x) { var r = wfpdIng(x); if (r) all = all.concat(r); });
    return all.length ? all : null;
  }
  if (typeof o === 'object') {
    if (o.item) return [String(o.item)];
    if (o.tag) return ['#' + String(o.tag)];
    if (o.id && typeof o.id === 'string' && !o.amount) return [String(o.id)];
    if (o.ingredient) return wfpdIng(o.ingredient);
    if (o.items) return wfpdIng(o.items);
  }
  return null;
}

function wfpdOut(o, list) {
  if (o === null || o === undefined) return;
  if (Array.isArray(o)) { o.forEach(function (x) { wfpdOut(x, list); }); return; }
  if (typeof o === 'string') { list.push({ id: o, n: 1, c: 1 }); return; }
  if (typeof o === 'object') {
    var id = o.id || o.item;
    if (typeof id === 'string' && !o.fluid && !o.amount) list.push({ id: String(id), n: o.count || 1, c: (o.chance === undefined ? 1 : o.chance) });
    else if (o.result) wfpdOut(o.result, list);
  }
}

ServerEvents.recipes(function (event) {
  if (!WF_PRICE_DUMP) return;
  event.forEachRecipe({}, function (r) {
    var j;
    try { j = JSON.parse(String(r.json)); } catch (e) { return; }
    var outs = [];
    ['result', 'results', 'output', 'outputs'].forEach(function (k) { if (j[k] !== undefined) wfpdOut(j[k], outs); });
    if (!outs.length) return;
    var ins = [];
    if (j.pattern && j.key) {
      var cnt = {};
      j.pattern.forEach(function (row) { for (var i = 0; i < row.length; i++) { var ch = row.charAt(i); if (ch !== ' ') cnt[ch] = (cnt[ch] || 0) + 1; } });
      Object.keys(cnt).forEach(function (ch) { var o = wfpdIng(j.key[ch]); if (o) ins.push([o, cnt[ch]]); });
    } else {
      ['ingredient', 'ingredients', 'input', 'inputs', 'base', 'addition', 'template'].forEach(function (k) {
        var v = j[k];
        if (v === undefined) return;
        if (Array.isArray(v) && k !== 'ingredient') v.forEach(function (x) { var o = wfpdIng(x); if (o) ins.push([o, (x && x.count) || 1]); });
        else { var o = wfpdIng(v); if (o) ins.push([o, (v && v.count) || 1]); }
      });
    }
    WFPD_RECIPES.push({ id: String(r.getId()), t: String(j.type || ''), i: ins, o: outs });
  });
  JsonIO.write('kubejs/exported/wf_price_dump_recipes.json', { recipes: WFPD_RECIPES });
  console.info('[wf_price_dump] recipes: ' + WFPD_RECIPES.length);
});

ServerEvents.loaded(function (event) {
  if (!WF_PRICE_DUMP) return;
  var $Reg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
  var tags = {};
  $Reg.ITEM.getTags().forEach(function (pair) {
    var key = String(pair.getFirst().location());
    var ids = [];
    var hi = pair.getSecond().iterator();
    while (hi.hasNext()) { var h = hi.next(); try { ids.push(String(h.unwrapKey().get().location())); } catch (e) { } }
    tags[key] = ids;
  });
  var items = {};
  var ii = $Reg.ITEM.iterator();
  while (ii.hasNext()) {
    var it = ii.next();
    var id = String($Reg.ITEM.getKey(it));
    var st = it.getDefaultInstance();
    items[id] = [st.getMaxStackSize(), st.isDamageableItem() ? st.getMaxDamage() : 0, String(st.getRarity())];
  }
  JsonIO.write('kubejs/exported/wf_price_dump_tags.json', { tags: tags, items: items });
  console.info('[wf_price_dump] tags: ' + Object.keys(tags).length + ', items: ' + Object.keys(items).length);
});
