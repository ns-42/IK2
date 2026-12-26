// WarFactions (WF6): one honey. Create, Productive Bees and Tinkers' Construct each register a honey fluid with its own
// bucket; Create's is the one kept.
//  - every recipe that names Productive Bees' or Tinkers' honey fluid (centrifuges, melting, casting, bottling ...)
//    is rewritten to Create's honey, so whatever makes honey makes Create's and whatever takes honey takes it
//  - Create's honey joins the honey fluid tags, so tag-based machines and mod code accept it
//  - the other two buckets are hidden (Item Obliterator) and turn into Create's honey bucket in recipes, loot and
//    inventories (wf_dup_convert.js)
// Hot Bath's honey bath is a different fluid and stays.
// Rhino: var only.
var WF_HONEY = 'create:honey';
var WF_HONEY_FROM = ['productivebees:honey', 'productivebees:flowing_honey', 'tconstruct:honey', 'tconstruct:flowing_honey'];

ServerEvents.tags('fluid', function (event) {
  ['c:honey', 'c:honeys', 'neoforge:honey', 'productivebees:honey', 'tconstruct:honey'].forEach(function (tag) {
    try { event.add(tag, WF_HONEY); } catch (e) {}
    try { event.add(tag, 'create:flowing_honey'); } catch (e) {}
  });
});

ServerEvents.recipes(function (event) {
  var done = 0, failed = 0;
  var pattern = new RegExp('"(' + WF_HONEY_FROM.map(function (s) { return s.replace(':', '\\:'); }).join('|') + ')"', 'g');
  var hits = [];
  event.forEachRecipe({}, function (r) {
    var json;
    try { json = r.json; } catch (e) { return; }
    if (!json) return;
    var text = String(json.toString());
    if (text.indexOf('productivebees:honey"') < 0 && text.indexOf('tconstruct:honey"') < 0 &&
        text.indexOf('productivebees:flowing_honey"') < 0 && text.indexOf('tconstruct:flowing_honey"') < 0) return;
    var rid = String(r.getId());
    // Productive Bees' Tinkers melting/casting recipes use a component ingredient that does not survive being
    // rewritten through KubeJS (each one logged a parse error and vanished); they keep their own honey byproduct.
    if (rid.indexOf('productivebees:tconstruct/') === 0) return;
    hits.push([rid, text.replace(pattern, function (m, id) {
      return '"' + (id.indexOf('flowing') >= 0 ? 'create:flowing_honey' : WF_HONEY) + '"';
    })]);
  });
  hits.forEach(function (h) {
    try {
      var parsed = JSON.parse(h[1]);   // parse before removing, so a bad rewrite leaves the original alone
      event.remove({ id: h[0] });
      event.custom(parsed).id(h[0]);
      done++;
    } catch (e) {
      failed++;
      if (failed <= 5) console.warn('[wf_honey] ' + h[0] + ': ' + e);
    }
  });
  console.info('[wf_honey] ' + done + ' recipes now use Create honey' + (failed ? ', ' + failed + ' left as they were' : ''));
});
