// WarFactions (WF6), 2026-12-15: no Knights & Heraldry Craftman. The Craftman's Forge structures are switched off
// (kubejs/data/knightsheraldry/tags/worldgen/biome/has_structure/*_craftmans_forge.json are empty), and any Craftman
// that spawns or loads in (forges generated before this, spawn eggs) is removed. Rhino: var only, prefix WFNC.
EntityEvents.spawned('knightsheraldry:craftman', function (event) {
  if (event.level.isClientSide()) return;
  event.cancel();
});
