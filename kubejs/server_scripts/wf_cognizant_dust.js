// WarFactions (WF6): Mystical Agriculture's cognizant dust (needed for awakened supremium) normally drops only when the
// Wither or the Ender Dragon is killed with an essence weapon enchanted with Mystical Enlightenment. Essence weapons are
// disabled in this pack (Tinkers makes every weapon), so the two bosses drop it to any player kill instead.
// Rhino: var only.
var WFCD_ID = 'mysticalagriculture:cognizant_dust';

LootJS.modifiers(function (event) {
  try {
    event.addEntityModifier('minecraft:wither').killedByPlayer().pool(function (pool) {
      pool.addEntry(LootEntry.of(WFCD_ID).setCount([2, 4]));
    });
  } catch (err) { console.warn('[wf_cognizant_dust] wither: ' + err); }
});

// the dragon has no death loot table: every player fighting it (within 256 blocks) gets the dust in hand
EntityEvents.death('minecraft:ender_dragon', function (event) {
  try {
    var e = event.entity;
    e.level.players.forEach(function (p) {
      if (p.distanceToEntity(e) < 256) {
        p.give(Item.of(WFCD_ID, 4));
        p.tell(Text.lightPurple('The dragon\'s death leaves a glittering dust in your hands.'));
      }
    });
  } catch (err) { console.warn('[wf_cognizant_dust] dragon: ' + err); }
});
