// WarFactions (IK2) 12-17 (user): right-click any Cozy Home wall mirror to reopen your MCA character editor
// (the same as typing /mca editor; config/mca.json allowLimitedPlayerEditor). Sneak-click keeps normal behaviour.
// Rhino: var only, names prefixed wfme.
var wfmeMirror = /^cozyhome:[a-z_]+_wall_mirror$/;

BlockEvents.rightClicked(function (event) {
  try {
    if (String(event.hand) != 'MAIN_HAND' || !event.player || event.player.isShiftKeyDown()) return;
    if (!wfmeMirror.test(String(event.block.id))) return;
    event.player.runCommandSilent('mca editor');
    event.cancel();
  } catch (err) { console.warn('[wf_mirror_editor] ' + err); }
});
