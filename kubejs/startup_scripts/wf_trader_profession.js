// Industrial Knights II, 2026-12-24: the job of the pack's own adventurers, mca:guild_adventurer (shown as "Adventurer").
// Ranked knights, archers and wizards for hire (server_scripts/wf_mca_adventurers.js, wf_tweaks 1.0.63). They are separate
// from MCA's mca:adventurer, which "MCA Wandering Trader Compat" gives its traders: that mod is left alone and its people
// are only shown as "Traveler" (kubejs/assets/wf_trader/lang). Clothes: config/mca.json professionConversionsMap.
// No job site: poiType names a point of interest that does not exist, so no villager can take the job from a workstation.
// Rhino: var only.
StartupEvents.registry('villager_profession', function (event) {
  event.create('mca:guild_adventurer').poiType('kubejs:wf_no_job_site');
});
