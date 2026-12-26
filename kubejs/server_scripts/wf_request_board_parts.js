// WarFactions (WF6), 2026-12-15 v2: the Merchants' Request Board is now a real Mebahel quest board marked as a
// Merchants' Board (block entity flag wf_merchant, see wf_guild_hooks: delivery contracts only, Merchants' Guild members
// only, finished contracts pay Merchants' Guild rank). The old KubeJS board (kubejs:merchant_request_board, still in the
// tavern guild hall template and in placed items) turns into one when it is placed, clicked, or when a player comes near.
// Facing: its back goes against a wall if it has one beside it, otherwise it faces the player.
// Rhino: var only, prefix WFRB.
var WFRB_BOARD = 'kubejs:merchant_request_board', WFRB_TOP = 'kubejs:merchant_request_board_top';
var $WfrbRegs = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WfrbRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var $WfrbDir = Java.loadClass('net.minecraft.core.Direction');
var $WfrbMPos = Java.loadClass('net.minecraft.core.BlockPos$MutableBlockPos');
var WFRB_DIRS = [$WfrbDir.NORTH, $WfrbDir.SOUTH, $WfrbDir.EAST, $WfrbDir.WEST];
var WFRB_B = null;

function wfrbBlocks() {
  if (!WFRB_B) WFRB_B = {
    board: $WfrbRegs.BLOCK.get($WfrbRL.parse(WFRB_BOARD)),
    top: $WfrbRegs.BLOCK.get($WfrbRL.parse(WFRB_TOP))
  };
  return WFRB_B;
}

function wfrbIsOld(state) {
  var b = wfrbBlocks(), blk = state.getBlock();
  return blk === b.board || blk === b.top;
}

// the side with a wall behind it (both halves sturdy beats one), else the way the player looks / stands
function wfrbFacing(lvl, pos, player) {
  var best = null, bestScore = 0;
  WFRB_DIRS.forEach(function (d) {
    var score = 0;
    [pos, pos.above()].forEach(function (p) {
      var n = p.relative(d);
      try { if (lvl.getBlockState(n).isFaceSturdy(lvl, n, d.getOpposite())) score++; } catch (e) { }
    });
    if (score > bestScore) { bestScore = score; best = d; }
  });
  if (best) return best;
  if (player) {
    var dx = pos.getX() + 0.5 - player.getX(), dz = pos.getZ() + 0.5 - player.getZ();
    if (Math.abs(dx) > Math.abs(dz)) return dx > 0 ? $WfrbDir.EAST : $WfrbDir.WEST;
    return dz > 0 ? $WfrbDir.SOUTH : $WfrbDir.NORTH;
  }
  return $WfrbDir.NORTH;
}

// pos = the lower half. Returns true when the board was swapped.
function wfrbConvert(lvl, pos, player) {
  var up = pos.above(), upState = lvl.getBlockState(up);
  if (!wfrbIsOld(upState) && !upState.canBeReplaced()) {
    if (player) player.tell(Text.gold("[Merchants' Guild] ").append(Text.gray('This board needs a free block above it.')));
    return false;
  }
  var face = String(wfrbFacing(lvl, pos, player).getSerializedName());
  var block = lvl.getBlock(pos);
  block.set('mebahelrpgrquest:quest_board', { facing: face, half: 'lower' });
  lvl.getBlock(up).set('mebahelrpgrquest:quest_board', { facing: face, half: 'upper' });
  var be = lvl.getBlockEntity(pos);
  if (!be) { console.warn('[wf_request_board_parts] no board entity at ' + pos); return true; }
  var reg = lvl.registryAccess();
  var tag = be.saveWithoutMetadata(reg);
  tag.putBoolean('wf_merchant', true);
  be.loadWithComponents(tag, reg);
  be.setChanged();
  console.info('[wf_request_board_parts] Merchants\' Board at ' + pos.toShortString() + ' facing ' + face);
  return true;
}

BlockEvents.placed(WFRB_BOARD, function (event) {
  try { wfrbConvert(event.level, event.block.pos, event.player); }
  catch (err) { console.warn('[wf_request_board_parts] place: ' + err); }
});

[WFRB_BOARD, WFRB_TOP].forEach(function (id) {
  BlockEvents.rightClicked(id, function (event) {
    if (event.level.isClientSide()) return;
    event.cancel();
    if (String(event.hand) !== 'MAIN_HAND') return;
    var pos = event.block.pos;
    if (String(event.block.id) === WFRB_TOP) pos = pos.below();
    try {
      if (wfrbConvert(event.level, pos, event.player))
        event.player.tell(Text.gold("[Merchants' Guild] ").append(Text.gray('The board has been put up properly. Use it again to see the delivery contracts.')));
    } catch (err) { console.warn('[wf_request_board_parts] click: ' + err); }
  });
});

// old boards near a player (tavern guild halls) are swapped every 5 s: 13 x 13 x 7 blocks around each player
ServerEvents.tick(function (event) {
  var server = event.server;
  if (server.getTickCount() % 100 !== 37) return;
  server.getPlayerList().getPlayers().forEach(function (p) {
    try {
      var lvl = p.level, bx = Math.floor(p.getX()), by = Math.floor(p.getY()), bz = Math.floor(p.getZ());
      // finished land only: waiting for a chunk from here froze the game for good on 2026-12-25
      if (!wfReadyAround(lvl, bx, bz, 7)) return;
      var m = new $WfrbMPos(), b = wfrbBlocks(), found = [];
      for (var x = -6; x <= 6; x++) for (var z = -6; z <= 6; z++) for (var y = -3; y <= 3; y++) {
        m.set(bx + x, by + y, bz + z);
        if (lvl.getBlockState(m).getBlock() === b.board) found.push(m.immutable());
      }
      found.forEach(function (pos) { wfrbConvert(lvl, pos, p); });
    } catch (err) { console.warn('[wf_request_board_parts] scan: ' + err); }
  });
});
