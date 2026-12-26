// WarFactions (WF6): show Apotheosis sockets on Tinkers tools.
// Apotheosis draws its socket row where it finds the line "APOTH_SOCKET_MARKER", and it only adds that line from the
// vanilla attribute tooltip, which Tinkers tools replace with their own stats. So the marker is added here, right
// under the tool's name, for Tinkers tools that have sockets. Rhino: var only.
var $WfsItemTooltipEvent = Java.loadClass('net.neoforged.neoforge.event.entity.player.ItemTooltipEvent');
var $WfsSocketHelper = Java.loadClass('dev.shadowsoffire.apotheosis.socket.SocketHelper');
var $WfsComponent = Java.loadClass('net.minecraft.network.chat.Component');
var WFS_MARKER = $WfsComponent.literal('APOTH_SOCKET_MARKER');
var WFS_WARN = 0;

NativeEvents.onEvent($WfsItemTooltipEvent, function (event) {
  try {
    var st = event.getItemStack();
    if (st.isEmpty() || !st.hasTag('tconstruct:modifiable')) return;
    if ($WfsSocketHelper.getSockets(st) <= 0) return;
    var lines = event.getToolTip();
    for (var i = 0; i < lines.size(); i++) { if (lines.get(i).contains(WFS_MARKER)) return; }
    lines.add(Math.min(1, lines.size()), WFS_MARKER.copy());
  } catch (err) { if (WFS_WARN++ < 3) console.warn('[wf_tc_apoth_sockets] ' + err); }
});
