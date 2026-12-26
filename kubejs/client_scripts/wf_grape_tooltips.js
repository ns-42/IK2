// Industrial Knights II, 2026-12-26 (user: "the warped and crimson grapes don't say what block it's supposed to grow on. Like all
// the other ones say"). The dimension wines' fruit, worded like Kaleidoscope Tavern's own grape tooltips. Blocks as in the mod's code.
// Rhino: var only.
var WF_GRAPE_TIPS = {
  'kaleidoscope_dim_wine:crimson_grape': ['Grows on a Crimson Grapevine', 'when the block below the trellis is crimson nylium'],
  'kaleidoscope_dim_wine:warped_grape': ['Grows on a Warped Grapevine', 'when the block below the trellis is warped nylium'],
  'kaleidoscope_dim_wine:crimson_grapevine': ['Found in crimson forests in the Nether', 'Plant on a trellis above crimson nylium'],
  'kaleidoscope_dim_wine:warped_grapevine': ['Found in warped forests in the Nether', 'Plant on a trellis above warped nylium'],
  'kaleidoscope_dim_wine:dreamfruit': ['Grows hanging under end stone or purpur blocks']
};

ItemEvents.modifyTooltips(function (event) {
  Object.keys(WF_GRAPE_TIPS).forEach(function (id) {
    if (!Item.exists(id)) return;
    var lines = WF_GRAPE_TIPS[id].map(function (t) { return Text.of(t).gray(); });
    try { event.add(id, lines); } catch (err) { console.warn('[wf_grape_tooltips] ' + id + ': ' + err); }
  });
});
