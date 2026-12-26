// The shortbow (tinkers_tools, our port) wears out when fired but never showed it: no durability bar, no durability line.
// Tinkers only shows them on items that carry the max_damage + damage components. The longbow gets those by accident of
// sharing its item properties with the other Tinkers tools; the port's shortbow has its own properties and got none.
// The number is only a marker: Tinkers takes the real durability from the bow's materials.
// Rhino: var only.
var WFSB_BOW = 'tinkers_tools:shortbow';
ItemEvents.modification(function (event) {
  if (!Platform.isLoaded('tinkers_tools')) return;
  try {
    event.modify(WFSB_BOW, function (item) {
      item.setMaxDamage(1);
      item.setDamage(0);
    });
    console.info('[wf] shortbow durability display on');
  } catch (e) {
    console.warn('[wf] shortbow durability not set: ' + e);
  }
});
