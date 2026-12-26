// WarFactions (WF6), 2026-12-15: items on display in structures get the same swaps as chest loot. Item frames and
// armour stands (when they load) and Farmer's Delight cutting boards (when a player comes within 8 blocks, checked every
// 5 s) holding a vanilla tool, a non-Tinkers tool, old armour, a retired knife or a duplicate item get the pack's
// version: Tinkers tool (wf_loot_cleanup / wf_tool_convert), converted armour (wf_armor_convert), the kept duplicate
// (wf_dup_convert), the Tinkers kitchen knife (wf_knife_unify). Items removed from the pack are taken off.
// 2026-12-22: Supplementaries pedestals (Integrated Dungeons/Villages put vanilla swords, bows and shields on them) are
// swapped the same way before a player gets near: every 5 s the loaded chunks within 8 chunks of each player are
// checked once each (chunks already checked this session are skipped).
// Rhino: var only, prefix WFDC.
var WFDC_FRAMES = { 'minecraft:item_frame': true, 'minecraft:glow_item_frame': true, 'tconstruct:fancy_item_frame': true };
var $WfdcSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
var $WfdcMPos = Java.loadClass('net.minecraft.core.BlockPos$MutableBlockPos');
var $WfdcRegs = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WfdcRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var WFDC_BOARD = null;

// the pack's version of a displayed item: a new stack, Item.empty to take it off, or null to leave it
function wfdcConvert(stack) {
  if (!stack || stack.isEmpty()) return null;
  var id = String(stack.id), out = null;
  try { if (typeof WFLC_GONE !== 'undefined' && WFLC_GONE.indexOf(id) >= 0) return Item.empty; } catch (err) {}
  try { if (stack.hasTag('warfactions:aether_gear_gone')) return Item.empty; } catch (err) {}
  try { if (typeof wfConvertArmor === 'function') out = wfConvertArmor(stack); } catch (err) {}
  try { if (!out && typeof wflcConvert === 'function') out = wflcConvert(stack); } catch (err) {}
  try { if (!out && typeof wftcConvert === 'function') out = wftcConvert(stack); } catch (err) {}
  try { if (!out && typeof wfDupConvert === 'function') out = wfDupConvert(stack); } catch (err) {}
  try {
    if (!out && typeof WFK_RETIRED !== 'undefined' && WFK_RETIRED.indexOf(id) >= 0 && typeof wfkKnifeStack === 'function') out = wfkKnifeStack();
  } catch (err) {}
  return out;
}

EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (!e || e.level.isClientSide()) return;
  var type = String(e.type);
  try {
    if (WFDC_FRAMES[type]) {
      var conv = wfdcConvert(e.getItem());
      if (conv) e.setItem(conv, false);
    } else if (type === 'minecraft:armor_stand') {
      ['MAINHAND', 'OFFHAND', 'HEAD', 'CHEST', 'LEGS', 'FEET'].forEach(function (s) {
        var slot = $WfdcSlot[s], c = wfdcConvert(e.getItemBySlot(slot));
        if (c) e.setItemSlot(slot, c);
      });
    }
  } catch (err) { console.warn('[wf_display_convert] ' + type + ': ' + err); }
});

function wfdcBoard(lvl, pos) {
  var be = lvl.getBlockEntity(pos);
  if (!be || typeof be.getStoredItem !== 'function') return;
  var stored = be.getStoredItem(), conv = wfdcConvert(stored);
  if (!conv) return;
  var carving = be.isItemCarvingBoard();
  be.removeItem();
  if (conv.isEmpty()) return;
  if (carving) be.carveToolOnBoard(conv); else be.addItem(conv);
}

ServerEvents.tick(function (event) {
  var server = event.server;
  if (server.getTickCount() % 100 !== 53) return;
  if (!WFDC_BOARD) WFDC_BOARD = $WfdcRegs.BLOCK.get($WfdcRL.parse('farmersdelight:cutting_board'));
  server.getPlayerList().getPlayers().forEach(function (p) {
    try {
      var lvl = p.level, bx = Math.floor(p.getX()), by = Math.floor(p.getY()), bz = Math.floor(p.getZ()), m = new $WfdcMPos();
      // finished land only: waiting for a chunk from here froze the game for good on 2026-12-25
      if (!wfReadyAround(lvl, bx, bz, 8)) return;
      for (var x = -8; x <= 8; x++) for (var z = -8; z <= 8; z++) for (var y = -4; y <= 4; y++) {
        m.set(bx + x, by + y, bz + z);
        if (lvl.getBlockState(m).getBlock() === WFDC_BOARD) wfdcBoard(lvl, m.immutable());
      }
    } catch (err) { console.warn('[wf_display_convert] boards: ' + err); }
  });
});

// --- pedestals -------------------------------------------------------------------------------------------------------
var WFDC_PED = null, WFDC_PED_SEEN = {}, WFDC_PED_SEEN_N = 0, WFDC_PED_RADIUS = 8, WFDC_PED_LOGGED = 0;

function wfdcPedestal(be) {
  if (typeof be.getDisplayedItem !== 'function') return false;
  var conv = wfdcConvert(be.getDisplayedItem());
  if (!conv) return false;
  be.setDisplayedItem(conv);
  be.setChanged();
  return true;
}

function wfdcPedestalsNear(p) {
  // 2026-12-24: was String(lvl.hashCode()), which Rhino cannot call on a level ("Cannot find function hashCode"), so the
  // whole pedestal pass failed every time. The dimension id tells the worlds apart just as well.
  var lvl = p.level, src = lvl.getChunkSource(), key = 'd';
  try { key = String(lvl.dimension); } catch (err) {}
  key += '|';
  var pcx = Math.floor(p.getX()) >> 4, pcz = Math.floor(p.getZ()) >> 4, done = 0;
  for (var dx = -WFDC_PED_RADIUS; dx <= WFDC_PED_RADIUS; dx++) {
    for (var dz = -WFDC_PED_RADIUS; dz <= WFDC_PED_RADIUS; dz++) {
      var k = key + (pcx + dx) + '|' + (pcz + dz);
      if (WFDC_PED_SEEN[k]) continue;
      var chunk = src.getChunkNow(pcx + dx, pcz + dz);   // loaded chunks only, never forces a load
      if (!chunk) continue;
      if (WFDC_PED_SEEN_N > 60000) { WFDC_PED_SEEN = {}; WFDC_PED_SEEN_N = 0; }
      WFDC_PED_SEEN[k] = true; WFDC_PED_SEEN_N++;
      var it = chunk.getBlockEntities().values().iterator();
      while (it.hasNext()) {
        var be = it.next();
        try {
          if (be.getBlockState().getBlock() === WFDC_PED && wfdcPedestal(be)) done++;
        } catch (err) { if (WFDC_PED_LOGGED++ < 5) console.warn('[wf_display_convert] pedestal: ' + err); }
      }
    }
  }
  if (done > 0 && WFDC_PED_LOGGED < 20) { WFDC_PED_LOGGED++; console.info('[wf_display_convert] ' + done + ' pedestal item(s) swapped near ' + p.username); }
}

ServerEvents.tick(function (event) {
  var server = event.server;
  if (server.getTickCount() % 100 !== 71) return;
  if (!WFDC_PED) {
    try { WFDC_PED = $WfdcRegs.BLOCK.get($WfdcRL.parse('supplementaries:pedestal')); } catch (err) { return; }
  }
  server.getPlayerList().getPlayers().forEach(function (p) {
    try { wfdcPedestalsNear(p); } catch (err) { if (WFDC_PED_LOGGED++ < 5) console.warn('[wf_display_convert] pedestals: ' + err); }
  });
});
