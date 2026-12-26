// WarFactions (WF6): the three crafting items of the GTNH modifier set, from "A Tinkers' New Horizon" 2.8.0
// (c) 2026 smokahs, MIT. Recipes: data/tic3nh/recipe, names: assets/tic3nh/lang. Rhino: var only.
StartupEvents.registry('item', function (event) {
  ['silky_jewel', 'ball_of_moss', 'reinforcement'].forEach(function (id) {
    event.create('tic3nh:' + id).texture('tic3nh:item/' + id);
  });
});
