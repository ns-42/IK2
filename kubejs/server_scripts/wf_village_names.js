// WarFactions (WF6): one name per village. Random Village Names puts an Areas sign ("[Area] 60", then the name) in
// every village, and Areas shows that name when you walk in; MCA keeps its own, different name for the same village.
// While a player is inside an MCA village, the script looks (once per village, retrying while no sign is found) for
// the [Area] sign nearest the village centre in the loaded chunks around it, and renames the MCA village to match.
// So MCA dialogue, the guild screen, reputation etc. all use the name on the sign. Rhino: var only.
var $WfvVillage = null, $WfvSign = null;
try {
  $WfvVillage = Java.loadClass('net.conczin.mca.server.world.data.Village');
  $WfvSign = Java.loadClass('net.minecraft.world.level.block.entity.SignBlockEntity');
} catch (err) { console.warn('[wf_village_names] MCA not loaded: ' + err); }

var WFV_CHUNK_RADIUS = 5;      // chunks searched around the village centre
var WFV_TRIED = {};            // village id -> server tick of the last search that found no sign
var WFV_DONE = {};             // village id -> the sign name it was matched to

function wfvSignName(be) {
  try {
    var t = be.getFrontText();
    var first = String(t.getMessage(0, false).getString()).trim();
    if (first.toLowerCase().indexOf('[area]') !== 0) return null;
    var parts = [];
    for (var i = 1; i < 4; i++) {
      var line = String(t.getMessage(i, false).getString()).trim();
      if (line) parts.push(line);
    }
    var name = parts.join(' ').trim();
    return name || null;
  } catch (err) { return null; }
}

function wfvFindSign(level, center) {
  var cx = center.getX() >> 4, cz = center.getZ() >> 4;
  var best = null, bestD = 1e18;
  var src = level.getChunkSource();
  for (var dx = -WFV_CHUNK_RADIUS; dx <= WFV_CHUNK_RADIUS; dx++) {
    for (var dz = -WFV_CHUNK_RADIUS; dz <= WFV_CHUNK_RADIUS; dz++) {
      var chunk = src.getChunkNow(cx + dx, cz + dz);   // loaded chunks only, never forces a load
      if (!chunk) continue;
      var it = chunk.getBlockEntities().values().iterator();
      while (it.hasNext()) {
        var be = it.next();
        if (!(be instanceof $WfvSign)) continue;
        var name = wfvSignName(be);
        if (!name) continue;
        var p = be.getBlockPos();
        var ddx = p.getX() - center.getX(), ddz = p.getZ() - center.getZ();
        var d = ddx * ddx + ddz * ddz;
        if (d < bestD) { bestD = d; best = name; }
      }
    }
  }
  return best;
}

ServerEvents.tick(function (event) {
  var server = event.server;
  if (!$WfvVillage || server.tickCount % 100 !== 0) return;
  server.players.forEach(function (player) {
    try {
      var opt = $WfvVillage.findNearest(player);
      if (!opt.isPresent()) return;
      var village = opt.get();
      if (!village.isWithinBorder(player)) return;
      var id = village.getId();
      if (WFV_DONE[id] && String(village.getName()) === WFV_DONE[id]) return;
      if (WFV_TRIED[id] && server.tickCount - WFV_TRIED[id] < 1200) return;   // no sign last time: wait a minute
      var name = wfvFindSign(player.level, village.getCenter());
      if (!name) { WFV_TRIED[id] = server.tickCount; return; }
      delete WFV_TRIED[id];
      WFV_DONE[id] = name;
      if (String(village.getName()) === name) return;
      village.setName(name);
      village.markDirty();
    } catch (err) { console.warn('[wf_village_names] ' + err); }
  });
});
