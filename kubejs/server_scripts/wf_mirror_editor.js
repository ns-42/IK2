// WarFactions (IK2) 12-17 (user), 12-27 moved from the Cozy Home wall mirror (mod removed) to MrCrayfish's bathroom basins:
// sneak + right-click a basin with an empty main hand opens your MCA character editor (same as typing /mca editor;
// config/mca.json allowLimitedPlayerEditor). A normal click keeps the basin's own behaviour.
// Rhino: var only, names prefixed wfme.
var wfmeBasin = /^refurbished_furniture:[a-z_]+_basin$/;

BlockEvents.rightClicked(function (event) {
  try {
    if (String(event.hand) != 'MAIN_HAND' || !event.player || !event.player.isShiftKeyDown()) return;
    if (!wfmeBasin.test(String(event.block.id))) return;
    if (!event.player.mainHandItem.isEmpty()) return;
    event.player.runCommandSilent('mca editor');
    event.cancel();
  } catch (err) { console.warn('[wf_mirror_editor] ' + err); }
});
