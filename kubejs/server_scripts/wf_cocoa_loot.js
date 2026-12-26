// Industrial Knights II: cocoa beans as an occasional find in structure chests.
// Why: vanilla jungle is now a rare biome (Biomes O' Plenty and Biomes We've Gone take almost all the land). Cocoa
// still grows on the jungle trees of BoP's Rainforest / Tropics and BWG's jungles, but this gives a second way in:
// a bean or two in ship, port and jungle-temple chests, and now and then in a village house. Plant them on jungle logs.
// Each table gets one extra roll at the chance shown. Same pattern as wf_slime_loot.js.
(function () {
  var GROUPS = [
    { // ships, ports and jungle temples: trade goods
      chance: 0.2, count: [1, 3],
      tables: /^(minecraft:chests\/(shipwreck_supply|jungle_temple)|wfpomkot:chests\/(port|ships|offshore))$/
    },
    { // village houses: a kitchen leftover
      chance: 0.06, count: [1, 2],
      tables: /^minecraft:chests\/village\/village_(plains|savanna|desert|taiga|snowy)_house$/
    }
  ];

  LootJS.modifiers(function (event) {
    var n = 0;
    GROUPS.forEach(function (g) {
      try {
        event.addTableModifier(g.tables).randomChance(g.chance).pool(function (pool) {
          pool.addEntry(LootEntry.of('minecraft:cocoa_beans').setCount(g.count));
        });
        n++;
      } catch (e) { console.warn('[wf_cocoa_loot] ' + e); }
    });
    console.info('[wf_cocoa_loot] cocoa beans added to ' + n + ' groups of structure chests');
  });
})();
