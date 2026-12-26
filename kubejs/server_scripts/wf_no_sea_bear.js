// WarFactions (IK2) 2026-12-24 (user: "disable the sea bear"): Alex's Mobs' sea bear never joins the world.
// The mod only makes one as an April Fools joke (a mob in a sombrero swimming on April 1st), and it has no config switch.
// Checked in game 12-24: /summon reports "Summoned new Sea Bear" but no sea bear exists afterwards.
// Rhino: var only. The log line comes first: event.cancel() ends the handler.
var WFNSB_LOGGED = false;
EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (String(e.type) !== 'alexsmobs:sea_bear') return;
  if (!WFNSB_LOGGED) { WFNSB_LOGGED = true; console.info('[wf_no_sea_bear] sea bear spawn stopped (logged once)'); }
  event.cancel();
});
