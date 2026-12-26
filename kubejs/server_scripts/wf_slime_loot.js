// WarFactions: slime balls in structure chests outside the cities (city containers - wfloot, and the Deceased
// Craft buildings through WfLoot's themed extras - already carry them). Create's super glue, sticky pistons and
// leads all need slime, and there is little of it underground. Bunker normal / supply chests have it in their own
// tables (kubejs/data/underground_bunkers). Each table gets one extra roll at the chance shown.
(function () {
  var GROUPS = [
    { // workshops, factories, quarries and ports: the likeliest places for glue stock
      chance: 0.35, count: [1, 4],
      tables: /^(wfpomkot:chests\/(factory|quarry|port|offshore)|lcmt:chests\/(factory_maintenance_kit|center_basic_components|factory_barrel_metal)|dynamicvillage:chests\/village\/(mechanical_engineer|hydraulic|train_mechanic|miner)|create_ltab:((normal|core|desert|snow|water)\/basic\d*_loot|normal\/trash_loot)|create_easy_structures:chests\/common_chest|create_rustic_structures:chests\/loot_[123]|minecraft:chests\/trial_chambers\/supply)$/
    },
    { // dungeons, mines, ruins and outposts
      chance: 0.22, count: [1, 3],
      tables: /^(minecraft:chests\/(simple_dungeon|abandoned_mineshaft|jungle_temple|shipwreck_supply|trial_chambers\/corridor|trial_chambers\/intersection_barrel|village\/village_toolsmith)|betterstrongholds:chests\/(common|mess|trap)|wfpomkot:chests\/(base|scattered|ships)|lcmt:chests\/town_office_supplies|lostcities:chests\/(lostcitychest|raildungeonchest)|abandoned_watchtower_refurnished:chests\/freshloot)$/
    }
  ];

  LootJS.modifiers(function (event) {
    var n = 0;
    GROUPS.forEach(function (g) {
      try {
        event.addTableModifier(g.tables).randomChance(g.chance).pool(function (pool) {
          pool.addEntry(LootEntry.of('minecraft:slime_ball').setCount(g.count));
        });
        n++;
      } catch (e) { console.warn('[wf_slime_loot] ' + e); }
    });
    console.info('[wf_slime_loot] slime balls added to ' + n + ' groups of structure chests');
  });
})();
