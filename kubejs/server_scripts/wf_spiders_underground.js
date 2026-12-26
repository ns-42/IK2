// Spiders only spawn naturally underground, endermen only in the End: this rule now lives in wf_tweaks (1.0.65,
// wf.tweaks.spawn.WfSpawnRules). It used to be here, but the game asks it from its world generation threads, and a script that
// is asked there can lock up with another script on the server thread: the game froze for good on 2026-12-25.
// Do not listen to MobSpawnEvent.PositionCheck (or anything else that fires during world generation) from a script.
