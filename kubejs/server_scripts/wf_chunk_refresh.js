// WarFactions (WF6) 2026-12-13: /wfrefresh [radius]  - resends the chunks around you to your game, the same thing that
// happens when you die/respawn or relog. Workaround for the "invisible area" bug: a chunk section that the client has
// lost (server still has the blocks, F3+A doesn't help, relog/respawn does). Default radius 3 = 7x7 chunks, max 8.
// Rhino: var only.
var $WfcrChunkPos = Java.loadClass('net.minecraft.world.level.ChunkPos');
var $WfcrInt = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType');

function wfcrRun(ctx, r) {
  var p = ctx.getSource().getPlayerOrException();
  var cs = p.serverLevel().getChunkSource();
  var sender = p.connection.chunkSender;
  var cp = p.chunkPosition(), cx = cp.x, cz = cp.z, n = 0;
  for (var dx = -r; dx <= r; dx++) {
    for (var dz = -r; dz <= r; dz++) {
      var ch = cs.getChunkNow(cx + dx, cz + dz);
      if (!ch) continue;
      sender.dropChunk(p, new $WfcrChunkPos(cx + dx, cz + dz));
      sender.markChunkPendingToSend(ch);
      n++;
    }
  }
  p.tell(Text.gray('Resent ' + n + ' chunks around you.'));
  console.info('[wf_chunk_refresh] ' + p.username + ' resent ' + n + ' chunks at ' + cx + ',' + cz + ' r' + r);
  return n;
}

// /wfchunk: what the server thinks about the chunk you're in and the ones around you. If the server has the chunk loaded and
// it's NOT pending, the server believes it was sent (so the client lost it). If it IS pending, the server is holding it back
// (chunk sending stalled - the client stopped acknowledging chunk batches).
function wfcrDiag(ctx) {
  var p = ctx.getSource().getPlayerOrException();
  var cs = p.serverLevel().getChunkSource(), sender = p.connection.chunkSender, cm = cs.chunkMap;
  var cp = p.chunkPosition(), loaded = 0, pending = 0, missing = 0;
  for (var dx = -4; dx <= 4; dx++) for (var dz = -4; dz <= 4; dz++) {
    var ch = cs.getChunkNow(cp.x + dx, cp.z + dz);
    if (!ch) { missing++; continue; }
    loaded++;
    if (sender.isPending($WfcrChunkPos.asLong(cp.x + dx, cp.z + dz))) pending++;
  }
  var here = cs.getChunkNow(cp.x, cp.z);
  var msg = 'chunk ' + cp.x + ',' + cp.z + ': server ' + (here ? 'has it' : 'does NOT have it loaded') +
    (here ? (sender.isPending(cp.toLong()) ? ', still QUEUED to send' : ', marked as sent') : '') +
    ' | 9x9 around: ' + loaded + ' loaded, ' + pending + ' queued, ' + missing + ' not loaded';
  // 2026-12-13: is the server sending you block changes here? It sends them only to players whose tracking view
  // holds the chunk (ghost blocks = broken on the server, update never reached you).
  var view = p.getChunkTrackingView(), lsp = p.getLastSectionPos();
  var listed = false;
  try { listed = cm.getPlayers(cp, false).contains(p); } catch (e) { }
  var cm2 = cs.chunkMap;
  var st = String(cm.getChunkDebugData(cp)).replace(/\s+/g, ' ');
  var track = 'server state of this chunk: ' + st + ' | tracking view ' + String(view) + ' | holds this chunk: ' + view.contains(cp.x, cp.z) +
    ' | gets block updates here: ' + listed + ' | last section ' + lsp.x() + ',' + lsp.z() + ' (now ' + cp.x + ',' + cp.z + ')';
  p.tell(Text.yellow(msg));
  p.tell(Text.gold(track));
  console.info('[wf_chunk_refresh] ' + p.username + ' ' + msg + ' || ' + track);
  return 1;
}


// /wfchunks: survey of every chunk the server holds within 64 chunks of you: how many at each ticket level / generation
// status, and how far out. Level 33 or less = loaded for play; 34+ with a status below "full" = held half-generated
// (structure searches, distant generation, mods asking for chunks). Writes the table to the log too.
function wfcrSurvey(ctx) {
  var p = ctx.getSource().getPlayerOrException();
  var cs = p.serverLevel().getChunkSource(), cm = cs.chunkMap, cp = p.chunkPosition();
  var buckets = {}, rings = {}, total = 0, far = 0;
  for (var dx = -64; dx <= 64; dx++) for (var dz = -64; dz <= 64; dz++) {
    var s = String(cm.getChunkDebugData(new $WfcrChunkPos(cp.x + dx, cp.z + dz)));
    if (s === 'null' || s.length === 0) continue;
    total++;
    var parts = s.split(/[ ,]+/), key = s.replace(/^-?[0-9]+\s*/, '');
    buckets[key] = (buckets[key] || 0) + 1;
    var d = Math.max(Math.abs(dx), Math.abs(dz)), ring = d <= 12 ? '0-12' : d <= 24 ? '13-24' : d <= 40 ? '25-40' : '41-64';
    rings[ring] = (rings[ring] || 0) + 1;
    if (d > 24) far++;
  }
  var lines = Object.keys(buckets).sort(function (a, b) { return buckets[b] - buckets[a]; }).slice(0, 12)
    .map(function (k) { return buckets[k] + '  ' + k; });
  var head = 'server chunks within 64: ' + total + ' (loaded total in dimension ' + cs.getLoadedChunksCount() + ') | by distance ' + JSON.stringify(rings);
  p.tell(Text.yellow(head));
  lines.forEach(function (l) { p.tell(Text.gray(l)); });
  console.info('[wf_chunk_refresh] SURVEY ' + head + '\n  ' + lines.join('\n  '));
  try { wfcrFar(p, cs, cm, cp); } catch (e) { console.warn('[wf_chunk_refresh] far survey: ' + e); p.tell(Text.red('far survey failed: ' + e)); }
  return total;
}

// 12-14: the chunks held MORE than 64 chunks away (about 2,200 after ~50 min of play, none at the start). Finds them by
// walking every loaded chunk holder when the game lets a script do that, otherwise by checking a 641x641-chunk square
// around you (one short pause). Reports where they sit (16x16-chunk regions, biggest first), their ticket level /
// status, forced chunks, and - when readable - the tickets holding one chunk of each region (that names the mod).
function wfcrFar(p, cs, cm, cp) {
  var $Pos = $WfcrChunkPos, list = [], how = 'scan';
  try {
    var it = cm.getChunks().iterator();
    while (it.hasNext()) { var h = it.next(), q = h.getPos(); list.push([q.x, q.z, h]); }
    how = 'all holders';
  } catch (e) {
    list = [];
    for (var x = -320; x <= 320; x++) for (var z = -320; z <= 320; z++) {
      var hh = cm.getVisibleChunkIfPresent($Pos.asLong(cp.x + x, cp.z + z));
      if (hh) list.push([cp.x + x, cp.z + z, hh]);
    }
  }
  var dm = null; try { dm = cm.getDistanceManager(); } catch (e) { dm = null; }
  var far = 0, levels = {}, regions = {};
  list.forEach(function (e) {
    var d = Math.max(Math.abs(e[0] - cp.x), Math.abs(e[1] - cp.z));
    if (d <= 64) return;
    far++;
    var lv = 'level ' + e[2].getTicketLevel() + ' ' + String(e[2].getFullStatus());
    levels[lv] = (levels[lv] || 0) + 1;
    var rk = (e[0] >> 4) + ',' + (e[1] >> 4);
    if (!regions[rk]) regions[rk] = { n: 0, x: e[0], z: e[1] };
    regions[rk].n++;
  });
  var forced = 0; try { forced = p.serverLevel().getForcedChunks().size(); } catch (e) { forced = -1; }
  var out = ['FAR (>64 chunks away, found by ' + how + ', ' + list.length + ' holders seen): ' + far + ' | forced chunks in this dimension: ' + forced +
    ' | tickets readable: ' + (dm ? 'yes' : 'no')];
  Object.keys(levels).sort(function (a, b) { return levels[b] - levels[a]; }).slice(0, 6)
    .forEach(function (k) { out.push(levels[k] + '  ' + k); });
  Object.keys(regions).sort(function (a, b) { return regions[b].n - regions[a].n; }).slice(0, 8).forEach(function (k) {
    var r = regions[k], dist = Math.max(Math.abs(r.x - cp.x), Math.abs(r.z - cp.z));
    var t = '';
    if (dm) { try { t = ' | tickets ' + String(dm.getTicketDebugString($Pos.asLong(r.x, r.z))).replace(/\s+/g, ' '); } catch (e) { t = ''; } }
    out.push(r.n + ' chunks near block ' + (r.x * 16 + 8) + ', ' + (r.z * 16 + 8) + ' (' + dist + ' chunks away)' + t);
  });
  out.forEach(function (l, i) { p.tell(i === 0 ? Text.yellow(l) : Text.gray(l)); });
  console.info('[wf_chunk_refresh] FAR ' + out.join('\n  '));
}

ServerEvents.commandRegistry(function (event) {
  var C = event.commands;
  event.register(C.literal('wfchunk').executes(function (ctx) { return wfcrDiag(ctx); }));
  event.register(C.literal('wfchunks').executes(function (ctx) { return wfcrSurvey(ctx); }));
  event.register(C.literal('wfrefresh')
    .executes(function (ctx) { return wfcrRun(ctx, 3); })
    .then(C.argument('radius', $WfcrInt.integer(1, 8))
      .executes(function (ctx) { return wfcrRun(ctx, $WfcrInt.getInteger(ctx, 'radius')); })));
});

// 2026-12-13 watchdog (log only): the user gets invisible areas + ghost blocks "after travelling a certain distance".
// The server only sends chunks / block changes for chunks inside the player's tracking view, which should be centred on
// the player's chunk. Every 2 s compare them, and log the first mismatch per minute with how far the player has travelled.
var WFCR_START = {}, WFCR_LAST = {};
PlayerEvents.loggedIn(function (event) {
  // Some KubeJS builds hand this event the server instead of the player; skip quietly then.
  // (getUUID isn't visible to scripts in this KubeJS - key by name; 12-14 fix)
  var p = event.getEntity();
  if (!p || !p.username || typeof p.getX !== 'function') return;
  WFCR_START[String(p.username)] = [p.getX(), p.getZ()];
});
ServerEvents.tick(function (event) {
  var server = event.server;
  if (server.tickCount % 40 !== 0) return;
  server.players.forEach(function (p) {
    try {
      var cs = p.serverLevel().getChunkSource(), cm = cs.chunkMap, cp = p.chunkPosition(), view = p.getChunkTrackingView();
      var c = null; try { c = view.center(); } catch (e) { }
      var off = c ? Math.max(Math.abs(c.x - cp.x), Math.abs(c.z - cp.z)) : -1;
      var listed = cm.getPlayers(cp, false).contains(p);
      if (off < 2 && listed) return;
      var id = String(p.username), now = server.tickCount;
      if (WFCR_LAST[id] && now - WFCR_LAST[id] < 1200) return;
      WFCR_LAST[id] = now;
      var s0 = WFCR_START[id], dist = s0 ? Math.round(Math.sqrt(Math.pow(p.getX() - s0[0], 2) + Math.pow(p.getZ() - s0[1], 2))) : -1;
      var lsp = p.getLastSectionPos();
      console.warn('[wf_chunk_refresh] VIEW MISMATCH ' + p.username + ' at chunk ' + cp.x + ',' + cp.z + ' (block ' + Math.floor(p.getX()) + ',' + Math.floor(p.getZ()) +
        ') travelled ' + dist + ' blocks since login | view ' + String(view) + ' (off by ' + off + ' chunks) | listed for block updates: ' + listed +
        ' | last section ' + lsp.x() + ',' + lsp.y() + ',' + lsp.z() + ' | chunk ' + String(cm.getChunkDebugData(cp)).replace(/\s+/g, ' ') +
        ' | queued to send: ' + p.connection.chunkSender.isPending(cp.toLong()) + ' | vehicle ' + (p.getVehicle() ? String(p.getVehicle().getType()) : 'none'));
    } catch (e) { console.warn('[wf_chunk_refresh] watchdog: ' + e); }
  });
});
ServerEvents.unloaded(function (event) { WFCR_START = {}; WFCR_LAST = {}; });
