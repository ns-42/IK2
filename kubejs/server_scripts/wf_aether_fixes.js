// WarFactions (WF6), 2026-12-16: Aether dead ends left by hiding the Aether tool sets.
//  - Golden amber only drops from golden oak logs cut with an axe in aether:golden_amber_harvesters, which held the
//    zanite, gravitite and valkyrie axes only. Zanite and gravitite axes are hidden, valkyrie axes no longer drop,
//    so any axe (Tinkers hand axe, broad axe, mattock ...) now counts.
// The matching loot fix (treasure armour arrives as its metal) is in wf_loot_cleanup.js.
// Rhino: var only, prefix WFAF.
var WFAF_TAGS = [['aether:golden_amber_harvesters', '#minecraft:axes']];
ServerEvents.tags('item', function (event) {
  WFAF_TAGS.forEach(function (t) {
    try { event.add(t[0], t[1]); } catch (err) { console.warn('[wf_aether_fixes] ' + t[0] + ': ' + err); }
  });
});
