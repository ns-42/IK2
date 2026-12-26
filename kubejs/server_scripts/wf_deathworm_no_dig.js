// Industrial Knights II, 2026-12-23 (user: "turn off death worms block breaking").
// Ice and Fire CE has no config switch for it (iaf-common.json deathworm = spawn chance, search length, health,
// damage, attackMonsters only). Before a death worm breaks blocks, in aiStep and in doHurtTarget, the mod posts its own
// cancellable event com.iafenvoy.iceandfire.event.GriefBreakBlockEvent and skips the breaking when it is cancelled.
// This cancels that event for death worms only; dragons, cyclopes and the rest keep their own settings, and the
// mobGriefing game rule is not touched. Rhino: var only.
var $WfdwGrief = null;
try { $WfdwGrief = Java.loadClass('com.iafenvoy.iceandfire.event.GriefBreakBlockEvent'); } catch (e) { console.warn('[wf_deathworm_no_dig] off: ' + e); }
if ($WfdwGrief) {
  NativeEvents.onEvent($WfdwGrief, function (event) {
    try {
      var who = event.getGriefer();
      if (who && String(who.type) === 'iceandfire:deathworm') event.setCanceled(true);
    } catch (err) { }
  });
}
