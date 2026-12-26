// WarFactions (WF6): /wfmem - writes logs/wf_mem_report.txt (blocks, models, recipes, structure templates, chunks per mod).
// The work is done in wf_tweaks (wf.tweaks.diag.WfMemDiag). Single player only. Takes a few seconds and freezes the game meanwhile.
ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  event.register(Commands.literal('wfmem').requires(function (src) { return src.hasPermission(2); }).executes(function (ctx) {
    var r = 'wf_tweaks not loaded';
    try { r = String(Java.loadClass('wf.tweaks.diag.WfMemDiag').run()); } catch (err) { r = 'failed: ' + err; }
    ctx.source.sendSystemMessage(Text.gold('[wfmem] ').append(Text.white(r)));
    return 1;
  }));
});
