// Industrial Knights II, 2026-12-24: the village knights (Guard Villagers' guards, four to a village).
// User: "we'll have them be sort of like a knight guy ... give them like a decent set of like plate armor, and then give
// them varied sets based on the village, the same way we did the regular guards" and "some kind of a knight rank".
//  - Every guard Guard Villagers puts in a village is a knight in full plate: helmet, breastplate, spaulders, gauntlets,
//    tassets, cuisses, greaves and sabatons over mail, a surcoat in the kingdom's colour with its emblem, a Tinkers weapon.
//    One look per kingdom with some variety (2026-12-25): table WF_KINGDOM_LOOK in wf_mca_guards.js.
//  - One per village is the captain: better helmet, plackart, cloak and a little more health.
//  - Rank (2026-12-25, user: names were strange, "an actual rank in one of the mods, not like a name"): plain names. MCA
//    Capitals ranks them itself: in a village with a court every guard is a Knight, some become Royal Guard or Lord Commander.
//  - A villager a player turned into a guard is not a knight: they keep what the player gives them (a free plate suit for
//    every recruit would be an armour farm). Guards with a bow keep it, in plate; a crossbow
//    becomes a Tinkers one in the village's metal (wf_tweaks' GuardCrossbowGoal fires it; the guard mod can't).
//  - No more than WFGV_MAX knights to a village (2026-12-25, user: "just 4 knights should do it").
//    Guard Villagers puts four at EVERY golem spot; a grown Tavern Village has 14 of those, so 54 knights stood in it. The
//    first ones to load keep their post, the rest leave, in villages that already exist too. Never one whose gear screen
//    a player opened (that makes him their owner) or one made from a villager; those don't count towards the four.
//  - The kit belongs to the village: anyone can open a guard's gear screen, so kit pieces taken out of it go back on.
//    Nothing drops on death (Guard Villagers' drop chance is 0 in its config).
// Dressed once (wf_gv_knight), and only after Guard Villagers has handed out its own stock gear. It does that on the
// guard's first active tick, which can be long after spawning when the village lies at the edge of the loaded area;
// dressing on a fixed delay let the stock sword, shield and golden breastplate land on top of the plate (2026-12-25).
// The stock table itself is cut down to "a crossbow or nothing" in kubejs/data/guardvillagers.
// Uses WFGD_* / wfgd* from wf_mca_guards.js (server scripts share one scope). Rhino: var only, prefix wfgv.
var $WfgvVT = null, $WfgvReg = null, $WfgvGuard = null, $WfgvMenu = null, $WfgvApi = null, $WfgvAttr = null;
if (Platform.isLoaded('guardvillagers')) {
  try {
    $WfgvVT = Java.loadClass('net.minecraft.world.entity.npc.VillagerType');
    $WfgvReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
    $WfgvAttr = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
    $WfgvGuard = Java.loadClass('tallestegg.guardvillagers.common.entities.Guard');
    $WfgvMenu = Java.loadClass('tallestegg.guardvillagers.common.entities.GuardContainer');
  } catch (e) { console.warn('[wf_gv_guards] off: ' + e); }
  try { if (Platform.isLoaded('mcamobcompat')) $WfgvApi = Java.loadClass('dev.otectus.mcamobcompat.api.MobCompatibilityAPI'); } catch (e) { }
}
var WFGV_LOG = 0;
var WFGV_RANGED = /(^|:)(crossbow|bow)$|crossbow|longbow|shortbow/;
var WFGV_CAPTAIN_RANGE = 220;    // one captain among the knights this close to each other (blocks)
var WFGV_MAX = 4, WFGV_POST_RANGE = 220;          // this many knights to a village (a grown Tavern Village is 210 blocks long)
var WFGV_HEALTH = 30, WFGV_CAPTAIN_HEALTH = 5;    // the captain's comes on top
var WFGV_XBOW = false;           // Tinkers crossbows need wf_tweaks 1.0.66
try { WFGV_XBOW = Java.loadClass('wf.tweaks.gv.GuardCrossbowGoal') != null && Item.exists('tconstruct:crossbow'); } catch (e) { }

// Looks: WF_KINGDOM_LOOK in wf_mca_guards.js (2026-12-25: by kingdom, was by village type)
function wfgvType(e) {   // village type, only used where the kingdom can't be told
  var t = '';
  try { t = String(e.nbt.getString('Variant')).replace('minecraft:', ''); } catch (err) { }
  if (WF_KINGDOM_BY_TYPE[t]) return t;
  try { t = String($WfgvReg.VILLAGER_TYPE.getKey($WfgvVT.byBiome(e.level.getBiome(e.blockPosition()))).getPath()); } catch (err) { }
  return WF_KINGDOM_BY_TYPE[t] ? t : 'plains';
}
function wfgvVillage(e) { return wfKingdom(e, true, wfgvType(e)); }
function wfgvMarkOf(kingdom) { return 'knight_' + kingdom + '_2' + ($WfKingdoms ? 'e' : ''); }
// made by a player from a villager (Guard Villagers and Mob Compat both give those a sure drop on every slot)
function wfgvRecruit(e) {
  try { return e.nbt.getList('ArmorDropChances', 5).getFloat(3) > 1; } catch (err) { return false; }
}
function wfgvKnightsNear(e, range) {
  var out = [];
  e.level.getEntitiesOfClass($WfgvGuard, e.boundingBox.inflate(range)).forEach(function (g) { out.push(g); });
  return out;
}

// Who holds a post, also while his part of the village is not loaded: "dimension|x|z|uuid;" in the world's own data.
function wfgvPosts(e) {
  var out = [];
  String(e.server.persistentData.getString('wf_gv_posts')).split(';').forEach(function (s) {
    var a = s.split('|');
    if (a.length === 4) out.push({ dim: a[0], x: Number(a[1]), z: Number(a[2]), id: a[3], raw: s });
  });
  return out;
}
function wfgvSavePosts(e, list) {
  e.server.persistentData.putString('wf_gv_posts', list.map(function (p) { return p.raw; }).join(';'));
}
// true if he was one too many and is gone
function wfgvSurplus(e) {
  var pd = e.persistentData;
  if (pd.getBoolean('wf_gv_post2')) return false;
  var owned = false;
  try { owned = e.nbt.hasUUID('Owner'); } catch (err) { try { owned = e.getOwnerId() != null; } catch (err2) { owned = true; } }
  if (!owned) {
    var all = wfgvPosts(e), dim = String(e.level.dimension), x = Math.floor(e.getX()), z = Math.floor(e.getZ()), id = wfUuid(e);
    var near = all.filter(function (p) { return p.dim === dim && p.id !== id && Math.abs(p.x - x) <= WFGV_POST_RANGE && Math.abs(p.z - z) <= WFGV_POST_RANGE; });
    if (near.length >= WFGV_MAX) {
      // full; but a captain takes a plain knight's place if the four have no captain
      var swap = null, captain = false;
      if (pd.getBoolean('wf_gv_captain')) {
        wfgvKnightsNear(e, WFGV_POST_RANGE).forEach(function (g) {
          if (g.getId() === e.getId() || !g.isAlive() || !g.persistentData.getBoolean('wf_gv_post2')) return;
          if (g.persistentData.getBoolean('wf_gv_captain')) captain = true;
          else if (near.some(function (p) { return p.id === wfUuid(g); })) swap = g;
        });
      }
      WFGV_SENT++;
      if (captain || !swap) { e.discard(); return true; }        // Mob Compat takes his MCA person away with him
      var gone = wfUuid(swap);
      all = all.filter(function (p) { return p.id !== gone; });
      swap.discard();
    }
    all.push({ raw: [dim, x, z, id].join('|') });
    wfgvSavePosts(e, all);
  }
  pd.putBoolean('wf_gv_post2', true);
  return false;
}
var WFGV_SENT = 0, WFGV_SENT_SAID = 0;
ServerEvents.tick(function (event) {
  if (event.server.tickCount % 200 !== 113 || WFGV_SENT === WFGV_SENT_SAID) return;
  console.info('[wf_gv_guards] ' + (WFGV_SENT - WFGV_SENT_SAID) + ' surplus knights left their village');
  WFGV_SENT_SAID = WFGV_SENT;
});

// a piece of mail with everything fastened on; every part carries the kingdom's mark, so none of it can be kept
function wfgvSuit(e, l, slot, captain, mark) {
  var k = l.knight, id = function (p) { return wfPiece(k.metal, p); };
  var out = Item.of(id(WFGD_MAIL_PIECE[slot])), ids = [];
  if (slot === 'head') {
    ids = [id(captain ? k.captain : wfPick(e, k.helm, 'helm'))];
    if (captain) ids.push('knightsheraldry:fluffy_plume');
    else if (wfPick(e, [0, 1, 2], 'plume') === 0) ids.push('knightsheraldry:plume');
  }
  if (slot === 'chest') {
    // gloves before gauntlets and the breastplate before plackart and tassets: Knights & Heraldry's slots need it
    ids = [id('mail_gloves'), id(captain ? k.body[k.body.length - 1] : wfPick(e, k.body, 'body')), id(wfPick(e, ['plate_spaulders_besagews', 'plate_spaulders_rimmed'], 'spaulders')),
      id('gauntlet'), id('tassets')];
    if (captain) ids.push(id('plackart'), 'knightsheraldry:cloak');
    ids.push(captain ? 'knightsheraldry:surcoat' : wfPick(e, ['knightsheraldry:surcoat', 'knightsheraldry:surcoat_sleeveless'], 'coat'));
  }
  if (slot === 'legs') ids = [id('plate_cuisses'), id('greaves')];
  if (slot === 'feet') ids = [id('sabatons')];
  var comp = $WfgdSCD.UNDER_ARMOR_CONTENTS.get(), mut = new $WfgdMut($WfgdUAC.EMPTY);
  ids.forEach(function (i) {
    if (!Item.exists(i)) { console.warn('[wf_gv_guards] no such piece: ' + i); return; }
    var piece = Item.of(i);
    if (/surcoat/.test(i)) wfCloth(piece, l.colour, l.emblem, e); else wfgdDye(piece, /cloak|plume/.test(i) ? l.accent : l.colour);
    wfgdMark(piece, mark);
    try { mut.tryInsert(piece, null, out); } catch (err) { console.warn('[wf_gv_guards] ' + i + ': ' + err); }
  });
  var imm = mut.toImmutable();
  if (!imm.isEmpty()) { wfSetComp(out, comp, imm); out.item.rebuildAttachmentAttributes(out); }
  return wfgdMark(out, mark);
}
// any part of a village kit (the mark wfgdMark leaves)
function wfgvOurs(stack) {
  try {
    if (!stack || stack.isEmpty()) return false;
    var cd = stack.get($WfgdDC.CUSTOM_DATA);
    return cd != null && String(cd.copyTag().getString('wf_guard_kit')).indexOf('knight_') === 0;
  } catch (err) { return false; }
}
function wfgvMarkTool(stack, mark) {   // a Tinkers tool keeps its own custom data
  try {
    var cd = stack.get($WfgdDC.CUSTOM_DATA), tag = cd != null ? cd.copyTag() : new $WfgdTag();
    tag.putString('wf_guard_kit', mark.key);
    wfSetComp(stack, $WfgdDC.CUSTOM_DATA, $WfgdCD.of(tag));
  } catch (err) { }
  return stack;
}

function wfgvDress(e, again) {   // again: only what is missing
  var pd = e.persistentData, home = String(pd.getString('wf_gv_village')), captain = pd.getBoolean('wf_gv_captain');
  if (!WF_KINGDOM_LOOK[home]) home = 'serenum';
  var l = WF_KINGDOM_LOOK[home], head = l.knight.head, mark = { key: wfgvMarkOf(home) }, done = [];
  ['head', 'chest', 'legs', 'feet'].forEach(function (slot) {
    if (again && !e.getItemBySlot(slot).isEmpty()) return;
    e.setItemSlot(slot, wfgvSuit(e, l, slot, captain, mark));
    done.push(slot);
  });
  var held = e.getMainHandItem(), hid = String(held.id);
  var ranged = WFGV_RANGED.test(hid) || (held.isEmpty() && pd.getBoolean('wf_gv_ranged'));
  if (ranged && WFGV_XBOW && (held.isEmpty() || hid === 'minecraft:crossbow')) {
    var x = wfgdTinkers('tconstruct:crossbow', [wfMat(head), 'tconstruct:wood', 'tconstruct:string']);
    if (x) { e.setItemSlot('mainhand', wfgvMarkTool(x, mark)); done.push('crossbow'); }
  }
  if (ranged) pd.putBoolean('wf_gv_ranged', true);
  // a captain carries the first weapon of the list; a + needs both hands, so no shield
  var arm = captain ? l.knight.weapon[0] : wfPick(e, l.knight.weapon, 'weapon'), both = arm.charAt(0) === '+';
  if (both) arm = arm.substring(1);
  if (!ranged && (!again || held.isEmpty())) {
    var w = wfArm(arm, l, head);
    if (!w) { both = false; w = wfArm('tconstruct:sword', l, head); }
    if (w) { e.setItemSlot('mainhand', wfgvMarkTool(w, mark)); done.push('weapon'); }
  }
  if (!ranged && both && !again && !e.getOffhandItem().isEmpty()) e.setItemSlot('offhand', Item.empty);
  if (!ranged && !both && (!again || e.getOffhandItem().isEmpty())) {
    var s = wfgdTinkers('tconstruct:plate_shield', ['tconstruct:wood', wfMat(head)]);
    if (s) { e.setItemSlot('offhand', wfgvMarkTool(s, mark)); done.push('shield'); }
  }
  return done;
}

function wfgvKnight(e) {
  try {
    if (!e || !e.isAlive()) return;
    var pd = e.persistentData;
    if (pd.getInt('wf_gv_knight') > 0 || pd.getBoolean('wf_adventurer')) return;
    if (typeof wfgdDye !== 'function' || typeof WF_KINGDOM_LOOK === 'undefined' || !$WfgdMut) return;   // wf_mca_guards.js missing
    if (wfgvRecruit(e)) { pd.putInt('wf_gv_knight', 2); return; }
    if (wfgvSurplus(e)) return;
    var type = wfgvVillage(e), captain = true;
    wfgvKnightsNear(e, WFGV_CAPTAIN_RANGE).forEach(function (g) { if (g.persistentData.getBoolean('wf_gv_captain')) captain = false; });
    pd.putInt('wf_gv_knight', 1);
    pd.putString('wf_gv_village', type);
    pd.putBoolean('wf_gv_captain', captain);
    var done = wfgvDress(e, false);
    wfgvHealth(e, captain);
    if (WFGV_LOG++ < 12) console.info('[wf_gv_guards] ' + (captain ? 'knight-captain' : 'knight') + ' of ' + type + ' dressed: ' + done.join(', '));
  } catch (err) { console.warn('[wf_gv_guards] ' + err); }
}

function wfgvHealth(e, captain) {
  try {
    var want = WFGV_HEALTH + (captain ? WFGV_CAPTAIN_HEALTH : 0), hp = e.getAttribute($WfgvAttr.MAX_HEALTH), full = e.getHealth() >= e.getMaxHealth();
    if (hp.getBaseValue() === want) return;
    hp.setBaseValue(want);
    if (full) e.setHealth(e.getMaxHealth());
  } catch (err) { }
}

// knights named before 2026-12-25 carry a title in their name: take it off. Mob Compat carries the new name over to MCA.
var WFGV_TITLED = /^(Sir|Dame|Knight-Captain) /;
function wfgvPlainName(e) {
  e.server.scheduleInTicks(60, function () {
    try {
      if (!e.isAlive() || e.isRemoved() || !e.hasCustomName()) return;
      var name = String(e.getCustomName().getString());
      if (WFGV_TITLED.test(name)) e.setCustomName(Text.of(name.replace(WFGV_TITLED, '')));
    } catch (err) { console.warn('[wf_gv_guards] name: ' + err); }
  });
}

// true while Guard Villagers still has its stock gear to hand out
function wfgvStockDue(e) {
  try { return e.nbt.getBoolean('SpawnWithArmor'); } catch (err) { return false; }
}
function wfgvWait(e, ticks) {
  e.server.scheduleInTicks(ticks, function () {
    try {
      if (!e.isAlive() || e.isRemoved()) return;               // unloaded: the next load starts this again
      if (wfgvStockDue(e)) { wfgvWait(e, 40); return; }
      if (e.persistentData.getInt('wf_gv_knight') === 1) wfgvMend(e); else wfgvKnight(e);
    } catch (err) { console.warn('[wf_gv_guards] wait: ' + err); }
  });
}
// every time a knight loads: fill what is missing. If any of his armour is not his kingdom's kit (an older kit, another kingdom,
// stock gear the guard mod put over it), all of that goes first.
var WFGV_STOCK = /^minecraft:(iron_sword|shield|bread)$/;
function wfgvKitKey(stack) {
  try { return String(stack.get($WfgdDC.CUSTOM_DATA).copyTag().getString('wf_guard_kit')); } catch (err) { return ''; }
}
function wfgvMend(e) {
  var pd = e.persistentData, gone = [];
  if (wfgvSurplus(e)) return;
  var type = wfgvVillage(e), key = wfgvMarkOf(type), other = false;
  ['head', 'chest', 'legs', 'feet'].forEach(function (slot) { var st = e.getItemBySlot(slot); if (!st.isEmpty() && wfgvKitKey(st) !== key) other = true; });
  if (other || String(pd.getString('wf_gv_village')) !== type) {
    pd.putString('wf_gv_village', type);
    ['head', 'chest', 'legs', 'feet'].forEach(function (slot) {
      var st = e.getItemBySlot(slot);
      if (st.isEmpty() || wfgvKitKey(st) === key) return;
      e.setItemSlot(slot, Item.empty);
      gone.push(slot);
    });
    ['mainhand', 'offhand'].forEach(function (slot) {
      var st = e.getItemBySlot(slot);
      if (st.isEmpty() || !(WFGV_STOCK.test(String(st.id)) || (wfgvOurs(st) && wfgvKitKey(st) !== key))) return;
      e.setItemSlot(slot, Item.empty);
      gone.push(slot);
    });
    // a crossbow needs both hands
    if (WFGV_RANGED.test(String(e.getMainHandItem().id)) && !e.getOffhandItem().isEmpty() && wfgvOurs(e.getOffhandItem())) e.setItemSlot('offhand', Item.empty);
  }
  wfgvHealth(e, pd.getBoolean('wf_gv_captain'));
  var done = wfgvDress(e, true);
  if ((gone.length || done.length) && WFGV_LOG++ < 24) console.info('[wf_gv_guards] knight of ' + pd.getString('wf_gv_village') + ' mended: off ' + (gone.join(', ') || '-') + '; on ' + (done.join(', ') || '-'));
}

EntityEvents.spawned('guardvillagers:guard', function (event) {
  var e = event.entity;
  if (!$WfgvVT || !$WfgvGuard || !e.server) return;
  if (e.persistentData.getInt('wf_gv_knight') > 0) {
    if (e.persistentData.getInt('wf_gv_knight') === 1) { wfgvPlainName(e); wfgvWait(e, 20); }
    return;
  }
  wfgvWait(e, 5);
});

// the kit stays with the knight: what a player took out of the gear screen is put back when the screen closes
function wfgvTakeBack(player) {
  var n = 0, inv = player.getInventory();
  for (var i = 0; i < inv.getContainerSize(); i++) if (wfgvOurs(inv.getItem(i))) { inv.setItem(i, Item.empty); n++; }
  return n;
}
if ($WfgvMenu) {
  try {
    NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerContainerEvent$Close'), function (event) {
      try {
        if (!(event.getContainer() instanceof $WfgvMenu)) return;
        var player = event.getEntity(), server = player.server;
        if (!server || player.isCreative()) return;
        // two ticks later: what was still on the cursor is back in the inventory by then
        server.scheduleInTicks(2, function () {
          try {
            var n = wfgvTakeBack(player);
            wfgvKnightsNear(player, 12).forEach(function (g) { if (g.isAlive() && g.persistentData.getInt('wf_gv_knight') === 1) wfgvDress(g, true); });
            if (n > 0) player.tell(Text.gold('[Village] ').append(Text.white("A knight's arms belong to the village. They have been put back.")));
          } catch (err) { console.warn('[wf_gv_guards] gear: ' + err); }
        });
      } catch (err) { console.warn('[wf_gv_guards] gear screen: ' + err); }
    });
  } catch (err) { console.warn('[wf_gv_guards] gear screen not watched: ' + err); }
}
// thrown out of the gear screen instead of taken
EntityEvents.spawned('minecraft:item', function (event) {
  try { if ($WfgvMenu && wfgvOurs(event.entity.item)) event.entity.discard(); } catch (err) { }
});
