// WarFactions (IK2) 12-17 (user): the Cozy Home wall mirror opens your MCA character editor (same as typing /mca editor;
// config/mca.json allowLimitedPlayerEditor). 12-27 the mod was removed and the shortcut moved to MrCrayfish's bathroom basins;
// 12-28 Cozy Home is back (NeoForge port, same block ids), so both work:
//   - right-click a wall mirror (main hand, not sneaking)
//   - sneak + right-click a basin with an empty main hand (a normal click keeps the basin's own behaviour)
// Rhino: var only, names prefixed wfme.
var wfmeBasin = /^refurbished_furniture:[a-z_]+_basin$/;
var wfmeMirror = /^cozyhome:[a-z_]+_wall_mirror$/;

BlockEvents.rightClicked(function (event) {
  try {
    if (String(event.hand) != 'MAIN_HAND' || !event.player) return;
    var wfmeId = String(event.block.id);
    if (wfmeMirror.test(wfmeId)) {
      if (event.player.isShiftKeyDown()) return;
    } else if (wfmeBasin.test(wfmeId)) {
      if (!event.player.isShiftKeyDown() || !event.player.mainHandItem.isEmpty()) return;
    } else return;
    event.player.runCommandSilent('mca editor');
    event.cancel();
  } catch (err) { console.warn('[wf_mirror_editor] ' + err); }
});
