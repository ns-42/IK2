// WarFactions (WF6): MCA village guards wear Knights & Heraldry armour and carry Tinkers' Construct weapons, and every
// kingdom has its own look (2026-12-25, user: "style per kingdom", "a little bit of variety", "unique ish weapons and
// material uses"; was one kit per village type). Table WF_KINGDOM_LOOK; each guard picks from its lists by his own id.
// config/mca.json (guardEquipment / archerEquipment) names the plain base pieces MCA puts on them:
//   guard level 0: iron coif and hauberk over padded breeches and boots
//   guard level 1-2: iron mail (coif, hauberk, breeches, boots) + shield
//   archers: bow with cloth, and an iron hauberk at level 2 (no plate)
// MCA hands out plain items, so this script finishes them the moment they go on a guard or archer:
//   - mail is swapped for mail of the village's metal, with that village's plate fastened on (the way K&H dresses its
//     own mobs); padded cloth is dyed the village colour and gets the village helmet / chest piece over it
//   - a level 1-2 guard also gets a dyed surcoat over the chest, when Knights & Heraldry lets it fasten
//   - the plain Tinkers sword becomes the village's weapon in the village metal; the vanilla shield a Tinkers shield
// 2026-12-13 (user): one kit per village type, was iron plate and an iron sword everywhere.
// 2026-12-25 (user: "give them a full suit of armor"): guards of every level wear mail with a breastplate, spaulders,
// gauntlets, cuisses, greaves and sabatons; helmet, metal, weapon and colour still tell the villages apart. Everything is
// lent (MCA 7.8.5's own mark), so spare sets no longer pile up in a guard's pockets.
// Guards never drop this gear (drop chance 0), so they can't be farmed for armour.
// Guards already in the world with older kit are re-dressed when they load.
// Rhino: var only.
var $WfgdCD = null, $WfgdTag = null, $WfgdMCA = null, $WfgdUAC = null, $WfgdMut = null, $WfgdSCD = null, $WfgdUnder = null, $WfgdDye = null, $WfgdDC = null, $WfgdReg = null;
try {
  $WfgdMCA = Java.loadClass('net.conczin.mca.entity.VillagerEntityMCA');
  $WfgdUAC = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.UnderArmorContents');
  $WfgdMut = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.UnderArmorContents$Mutable');
  $WfgdSCD = Java.loadClass('banduty.stoneycore.data.SCDataComponents');
  $WfgdUnder = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.SCUnderArmor');
  $WfgdDye = Java.loadClass('net.minecraft.world.item.component.DyedItemColor');
  $WfgdDC = Java.loadClass('net.minecraft.core.component.DataComponents');
  $WfgdReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
  $WfgdCD = Java.loadClass('net.minecraft.world.item.component.CustomData');
  $WfgdTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
} catch (err) { console.warn('[wf_mca_guards] classes missing, guard kits off: ' + err); }

// The six kingdoms of MCA: Kingdoms. colour: the kingdom's own (its heraldry); accent: cloak and plume; emblem: banner patterns on
// the surcoat (pattern:dye). Per rank: metal of the armour, helmets, breastplates, weapons. Weapons with a + need both hands (no shield).
// head / handle / trim: Tinkers materials of blade or axe head, shaft, and guard or binding. travelers: leather shield, else plate.
// User, 2026-12-25: no visored morion, no aragonese sallet, no frogmouth, no black sallet; "anything else is fair game".
var WF_KINGDOM_LOOK = {
  serenum: { name: 'Serenum', colour: 0xE6C65C, accent: 0x3C44AA, emblem: 'straight_cross:blue', handle: 'wood', trim: 'electrum',          // sun and bell: steel, gold cloth
    guard:  { metal: 'iron',   head: 'iron',   helm: ['barbute', 'bascinet', 'sallet'], body: ['plate_cuirass', 'xiiii_plate_breastplate'],
              weapon: ['tconstruct:sword', 'tconstruct:battlesign'] },
    knight: { metal: 'steel',  head: 'steel',  helm: ['armet', 'visored_barbute', 'great_helm'], captain: 'great_armet', body: ['plate_cuirass', 'maximillian_cuirass'],
              weapon: ['tconstruct:sword', 'tconstruct:battlesign', '+construct_arsenal:longsword'] } },
  lunari: { name: 'Lunari', colour: 0x9DB7D6, accent: 0x2E3F73, emblem: 'gradient:blue,circle:white', handle: 'bone', trim: 'amethyst_bronze', // winter moon: silver, slender blades
    guard:  { metal: 'silver', head: 'silver', helm: ['visored_bascinet', 'bascinet', 'kettle_helm'], body: ['xiiii_plate_cuirass', 'xiiii_plate_breastplate'],
              weapon: ['tinkers_tools:spear', 'tconstruct:sword'] },
    knight: { metal: 'silver', head: 'silver', helm: ['houndskull', 'close_helm', 'visored_bascinet'], captain: 'great_bascinet', body: ['xiiii_plate_cuirass'],
              weapon: ['tinker_rapier:rapier_tic', 'tinker_rapier:estoc_tic', 'tinkers_tools:spear'] } },
  madera: { name: 'Madera', colour: 0xC9793E, accent: 0x5A7A2E, emblem: 'half_horizontal_bottom:brown', handle: 'wood', trim: 'leather', travelers: true,  // crafts: copper and bronze, axes
    guard:  { metal: 'copper', head: 'copper', helm: ['kettle_helm', 'nasal_helm', 'burgonet'], body: ['brigandine', 'plate_cuirass'], legs: 'brigandine_cuisses',
              weapon: ['tconstruct:hand_axe', 'tinkers_tools:spear'] },
    knight: { metal: 'bronze', head: 'bronze', helm: ['burgonet_falling_buffe', 'close_helm', 'sallet_bevor'], captain: 'savoyard', body: ['brigandine', 'plate_cuirass'],
              weapon: ['tconstruct:hand_axe', 'tconstruct:battlesign', '+tinkers_things:halberd'] } },
  anemosia: { name: 'Anemosia', colour: 0xD9AE65, accent: 0x3FA6B6, emblem: 'flow:light_blue', handle: 'bone', trim: 'leather', travelers: true,         // desert winds: brass, cutlasses
    guard:  { metal: 'brass',  head: 'bronze', helm: ['visorless_sallet', 'sallet', 'burgonet'], body: ['brigandine'], legs: 'brigandine_cuisses',
              weapon: ['additionalweaponry:cutlass', 'tinkers_tools:spear'] },
    knight: { metal: 'brass',  head: 'steel',  helm: ['sallet_bevor', 'armet_2', 'cage'], captain: 'great_armet_2', body: ['plate_cuirass', 'brigandine'],
              weapon: ['additionalweaponry:cutlass', 'tinker_rapier:estoc_tic', '+tinkers_tools:pike'] } },
  yew: { name: 'Yew', colour: 0x315D3A, accent: 0x6B4A2B, emblem: 'stripe_downright:yellow', handle: 'nahuatl', trim: 'vine', travelers: true,      // old forest: plain iron, green, big axes
    guard:  { metal: 'iron',   head: 'iron',   helm: ['viking_helm', 'nasal_helm', 'kettle_helm'], body: ['brigandine', 'plate_cuirass'],
              weapon: ['tconstruct:hand_axe', 'tinkers_tools:spear'] },
    knight: { metal: 'iron',   head: 'steel',  helm: ['great_helm', 'great_helm_2', 'sallet_bevor'], captain: 'great_houndskul_bascinet', body: ['xiiii_plate_cuirass', 'plate_cuirass'],
              weapon: ['tconstruct:hand_axe', 'tinkers_tools:spear', '+tconstruct:broad_axe'] } },
  shimaguni: { name: 'Shimaguni', colour: 0xC85A54, accent: 0x1D1D21, emblem: 'circle:white,triangles_bottom:white', handle: 'wood', trim: 'string',  // island tides: black steel, red cloth, katanas
    guard:  { metal: 'dark',   head: 'warfactions:darkened_steel',  helm: ['kettle_helm', 'visorless_sallet', 'sallet'], body: ['brigandine'], legs: 'brigandine_cuisses',
              weapon: ['tinkers_tools:spear', 'additionalweaponry:cutlass'] },
    knight: { metal: 'dark',   head: 'warfactions:darkened_steel',  helm: ['sallet_bevor', 'close_helm', 'cage'], captain: 'maximillian_helmet', body: ['brigandine', 'maximillian_cuirass'],
              weapon: ['+tinkers_katanas:katana', '+tinkers_katanas:naginata', 'tinkers_tools:spear'] } }
};
// where the kingdom can't be told (MCA: Kingdoms missing or not ready): by village type
var WF_KINGDOM_BY_TYPE = { plains: 'serenum', snow: 'lunari', taiga: 'yew', desert: 'anemosia', jungle: 'shimaguni', savanna: 'madera', swamp: 'yew' };
var $WfKingdoms = null;           // wf_tweaks 1.0.67
try { if (Platform.isLoaded('mcakingdoms')) $WfKingdoms = Java.loadClass('wf.tweaks.village.WfKingdoms'); } catch (err) { console.warn('[wf_mca_guards] kingdoms by village type only (wf_tweaks 1.0.67 missing)'); }

// Whose guard is he: his settlement's kingdom, else what he was before, else the homeland he stands in. look: ask again (on load).
function wfKingdom(e, look, type) {
  var pd = e.persistentData, k = String(pd.getString('wf_kingdom'));
  if (WF_KINGDOM_LOOK[k] && !look) return k;
  var now = '';
  if ($WfKingdoms) { try { now = String($WfKingdoms.of(e)); } catch (err) { } }
  if (!WF_KINGDOM_LOOK[now] && WF_KINGDOM_LOOK[k]) return k;
  if (!WF_KINGDOM_LOOK[now] && $WfKingdoms) { try { now = String($WfKingdoms.land(e)); } catch (err) { } }
  if (!WF_KINGDOM_LOOK[now]) return WF_KINGDOM_BY_TYPE[type] || 'serenum';      // not kept, so a better answer can come later
  if (now !== k) pd.putString('wf_kingdom', now);
  return now;
}
// his own pick from a list, the same one every time
function wfPick(e, list, salt) {
  var s = salt + String(wfUuid(e)), h = 7;
  // this Rhino's charCodeAt gives NaN
  for (var i = 0; i < s.length; i++) h = (h * 31 + 'abcdefghijklmnopqrstuvwxyz0123456789-'.indexOf(s.charAt(i)) + 2) % 1000003;
  h = (h * h + 12345) % 1000003;      // or helmet and weapon would go together
  return list[h % list.length];
}
// id of a mail or plate piece in a metal: steel and black steel are Knights & Heraldry's own, the rest wf_knights'
function wfPiece(metal, piece) {
  if (metal === 'steel') return 'knightsheraldry:' + piece;
  if (metal !== 'dark') return 'wf_knights:' + metal + '_' + piece;
  if (piece === 'mail_gloves') return 'wf_knights:dark_mail_gloves';
  return (/^(mail_|hauberk)/.test(piece) ? 'wf_knights:darkened_steel_' : 'knightsheraldry:dark_') + piece;
}
// cloth in the kingdom's colour; the two surcoats that can carry a banner get the emblem
function wfCloth(stack, colour, emblem, e) {
  try { if ($WfKingdoms) { $WfKingdoms.cloth(stack, colour, emblem || '', e); return stack; } } catch (err) { console.warn('[wf_mca_guards] cloth: ' + err); }
  try { wfSetComp(stack, $WfgdDC.DYED_COLOR, new $WfgdDye(colour, true)); } catch (err) { }
  return stack;
}
function wfMat(m) { return m.indexOf(':') > 0 ? m : 'tconstruct:' + m; }
// a Tinkers weapon from the kingdom's materials: head for blades and heads, handle for shafts, trim for the guard or binding
function wfArm(id, look, head) {
  try {
    if (!Item.exists(id)) return null;
    var item = Item.of(id).item;
    if (!(item instanceof $WfgIMod)) return null;
    var stats = $WfgTMH.stats(item.getToolDefinition()), mats = new $WfgList(), handles = 0, m, st, i, all = 0;
    for (i = 0; i < stats.size(); i++) if (String(stats.get(i)).indexOf('handle') >= 0) all++;
    for (i = 0; i < stats.size(); i++) {
      st = String(stats.get(i));
      if (st.indexOf('binding') >= 0) m = look.trim;
      else if (st.indexOf('handle') >= 0) m = (++handles === 1 && all > 1 && !WF_BINDING_ONLY[look.trim]) ? look.trim : look.handle;   // with two, the first is the guard
      else if (st.indexOf('bowstring') >= 0) m = 'string';
      else m = head;
      mats.add($WfgMatVar['of(slimeknights.tconstruct.library.materials.definition.MaterialVariantId)'](new $WfgMatId(wfMat(m))));
    }
    var out = $WfgTBH.buildItemFromMaterials(item, new $WfgMatNBT(mats));
    return out && !out.isEmpty() ? out : null;
  } catch (err) { console.warn('[wf_mca_guards] ' + id + ': ' + err); return null; }
}
var WF_BINDING_ONLY = { leather: true, vine: true, string: true };
var WFGD_SURCOAT = 'knightsheraldry:civilian_surcoat';
// MCA's plain base pieces (config/mca.json) by slot
var WFGD_CLOTH = { 'knightsheraldry:quilted_coif': 'head', 'knightsheraldry:gambeson': 'chest', 'knightsheraldry:gambeson_breeches': 'legs',
  'knightsheraldry:gambeson_boots': 'feet' };
var WFGD_MAIL_PIECE = { head: 'mail_coif', chest: 'hauberk', legs: 'mail_breeches', feet: 'mail_boots' };
var WFGD_VANILLA_ARMOR = /^minecraft:(leather|chainmail|iron|golden|diamond|netherite)_(helmet|chestplate|leggings|boots)$/;
var WFGD_VANILLA_SWORD = /^minecraft:(wooden|stone|golden|iron|diamond|netherite)_sword$/;

function wfgdRole(e) {
  try {
    var p = String(e.getProfessionId());
    if (p === 'mca:guard') return 'guard';
    if (p === 'mca:archer') return 'archer';
  } catch (err) {}
  return null;
}

function wfgdKit(e, look) {
  var type = 'plains';
  try { type = String($WfgdReg.VILLAGER_TYPE.getKey(e.getVillagerData().getType()).getPath()); } catch (err) {}
  var k = wfKingdom(e, look, type), l = WF_KINGDOM_LOOK[k], g = l.guard;
  return { key: k + '_3' + ($WfKingdoms ? 'e' : ''), look: l, metal: g.metal, head: g.head, colour: l.colour, emblem: l.emblem,
    helm: wfPick(e, g.helm, 'helm'), chest: [wfPick(e, g.body, 'body'), 'plate_spaulders', 'mail_gloves', 'gauntlet'],
    legs: [g.legs || 'plate_cuisses', 'greaves'], feet: ['sabatons'], weapon: wfPick(e, g.weapon, 'weapon'), travelers: !!l.travelers,
    surcoat: wfPick(e, ['knightsheraldry:civilian_surcoat', 'knightsheraldry:giornea', 'knightsheraldry:surcoat_sleeveless'], 'coat') };
}
// every finished piece carries the kingdom's kit it was made for, so it isn't rebuilt (custom data wf_guard_kit)
function wfgdMark(stack, kit) {
  try { var tag = new $WfgdTag(); tag.putString('wf_guard_kit', kit.key); wfSetComp(stack, $WfgdDC.CUSTOM_DATA, $WfgdCD.of(tag)); } catch (err) {}
  return stack;
}
function wfgdMarked(stack, kit) {
  try {
    var cd = stack.get($WfgdDC.CUSTOM_DATA);
    if (cd == null) return false;
    var key = String(cd.copyTag().getString('wf_guard_kit'));
    return key === kit.key || key.indexOf('knight_') === 0;   // a village knight's plate (wf_gv_guards.js) is left as it is
  } catch (err) { return false; }
}

function wfgdDye(stack, colour) {
  try { if (stack.hasTag('minecraft:dyeable')) wfSetComp(stack, $WfgdDC.DYED_COLOR, new $WfgdDye(colour, true)); } catch (err) {}
}

// fasten pieces onto a bare base piece, in place; true if anything was added
function wfgdFasten(stack, ids, colour, emblem, e) {
  if (!$WfgdMut || !stack || stack.isEmpty() || !(stack.item instanceof $WfgdUnder)) return false;
  var comp = $WfgdSCD.UNDER_ARMOR_CONTENTS.get();
  var cur = stack.getOrDefault(comp, $WfgdUAC.EMPTY);
  if (!cur.isEmpty()) return false;
  var mut = new $WfgdMut(cur);
  for (var i = 0; i < ids.length; i++) {
    if (!Item.exists(ids[i])) continue;
    var piece = Item.of(ids[i]);
    // Knights & Heraldry has emblem pictures for these two coats only; on the others the emblem shows as a missing texture
    if (/surcoat|giornea/.test(ids[i])) wfCloth(piece, colour, /:surcoat(_sleeveless)?$/.test(ids[i]) ? emblem : '', e); else wfgdDye(piece, colour);
    try { mut.tryInsert(piece, null, stack); }
    catch (err) { console.warn('[wf_mca_guards] ' + ids[i] + ' onto ' + stack.id + ': ' + err); }
  }
  var imm = mut.toImmutable();
  if (imm.isEmpty()) return false;
  wfSetComp(stack, comp, imm);
  stack.item.rebuildAttachmentAttributes(stack);
  return true;
}

function wfgdPieces(kit, slot, role) {
  var id = function (p) { return wfPiece(kit.metal, p); };
  if (slot === 'head') return [id(kit.helm)];
  if (slot === 'chest') return kit.chest.map(id).concat([kit.surcoat]);
  return (slot === 'legs' ? kit.legs : kit.feet).map(id);
}

// the finished piece for a base piece MCA just put on (or an older kit), or null if it is already this village's
var WFGD_MAIL_RE = /^wf_knights:([a-z_]+)_(mail_coif|hauberk|mail_breeches|mail_boots)$/;
var WFGD_PIECE_SLOT = { mail_coif: 'head', hauberk: 'chest', mail_breeches: 'legs', mail_boots: 'feet' };
function wfgdArmor(stack, kit, role, e) {
  if (!stack || stack.isEmpty()) return null;
  var id = String(stack.id), slot, padded = false, mm = WFGD_MAIL_RE.exec(id);
  if (wfgdMarked(stack, kit)) return null;                                            // already this kingdom's kit
  if (mm) slot = WFGD_PIECE_SLOT[mm[2]];
  else { slot = WFGD_CLOTH[id]; padded = !!slot && role !== 'guard'; if (!slot) return null; }   // guards: mail, never cloth
  var out = Item.of(padded ? id : wfPiece(kit.metal, WFGD_MAIL_PIECE[slot]));
  if (padded) wfgdDye(out, kit.colour);
  if (role === 'guard') wfgdFasten(out, wfgdPieces(kit, slot, role), kit.colour, kit.emblem, e);
  else if (!padded && role === 'archer' && slot === 'chest') wfgdFasten(out, [WFGD_SURCOAT], kit.colour, '', e);
  return wfLend(wfgdMark(out, kit));
}

// Tinkers tool from an explicit material list (stat order of its definition)
function wfgdTinkers(id, mats) {
  try {
    if (!Item.exists(id)) return null;
    var item = Item.of(id).item, list = new $WfgList();
    mats.forEach(function (m) { list.add($WfgMatVar['of(slimeknights.tconstruct.library.materials.definition.MaterialVariantId)'](new $WfgMatId(m))); });
    var st = $WfgTBH.buildItemFromMaterials(item, new $WfgMatNBT(list));
    return st && !st.isEmpty() ? st : null;
  } catch (err) { console.warn('[wf_mca_guards] ' + id + ': ' + err); return null; }
}
function wfgdWeapon(kit) { return wfArm(kit.weapon, kit.look, kit.head) || wfArm('tconstruct:sword', kit.look, kit.head); }
function wfgdShield(kit) {
  return kit.travelers ? wfgdTinkers('tconstruct:travelers_shield', ['tconstruct:wood', 'tconstruct:leather'])
    : wfgdTinkers('tconstruct:plate_shield', ['tconstruct:wood', wfMat(kit.head)]);
}

// a tool as MCA hands it out: nothing on it but, at most, MCA's own "lent" mark
function wfgdPlain(stack) {
  try { if ($WfuKits) return $WfuKits.plain(stack); } catch (err) { }
  try { return stack.getComponentsPatch().isEmpty(); } catch (err) { return false; }
}
function wfgdNoDrop(e, slot) { try { e.setDropChance(slot, 0); } catch (err) {} }

// the replacement for whatever MCA (or an old world) put in this slot, or null to leave it
function wfgdFinish(e, role, slotName, stack, look) {
  if (!stack || stack.isEmpty()) return null;
  var kit = wfgdKit(e, look), id = String(stack.id);
  if (slotName === 'mainhand' || slotName === 'offhand') {
    if (id === 'minecraft:shield' && role === 'guard') return wfLend(wfgdShield(kit));
    if (WFGD_VANILLA_SWORD.test(id) || (id === 'tconstruct:sword' && wfgdPlain(stack))) return wfLend(wfgdWeapon(kit));
    return null;
  }
  if (WFGD_VANILLA_ARMOR.test(id)) stack = Item.of('wf_knights:iron_' + WFGD_MAIL_PIECE[slotName]);
  return wfgdArmor(stack, kit, role, e);
}

// MCA puts gear on (and takes it off) as guards go on and off duty: finish it one tick later. Not inside the event: Lithium
// drops its "something changed" mark right after it, so the finished piece was on the guard but never shown to players, and his
// weapon's speed never counted (2026-12-25, user: Adam with "a vanilla shield", "just chainmail", "swinging very quickly").
var WFGD_SLOTS = ['head', 'chest', 'legs', 'feet', 'mainhand', 'offhand'], WFGD_DUE = {};
function wfgdDress(e, look) {
  var role = wfgdRole(e);
  if (!role) return;
  if (look) wfgdKit(e, true);
  WFGD_SLOTS.forEach(function (s) {
    var out = wfgdFinish(e, role, s, e.getItemBySlot(s));
    if (out) { e.setItemSlot(s, out); wfgdNoDrop(e, s); }
  });
}
if ($WfgdMCA) {
  NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingEquipmentChangeEvent'), function (event) {
    try {
      var e = event.getEntity();
      if (!(e instanceof $WfgdMCA) || wfLevel(e).isClientSide() || !wfgdRole(e)) return;
      var id = String(wfUuid(e)), server = e.getServer();
      if (WFGD_DUE[id] || !server) return;
      WFGD_DUE[id] = true;
      server.scheduleInTicks(1, function () {
        delete WFGD_DUE[id];
        try { if (!e.isRemoved() && e.isAlive()) wfgdDress(e, false); } catch (err) { console.warn('[wf_mca_guards] ' + err); }
      });
    } catch (err) { console.warn('[wf_mca_guards] ' + err); }
  });
}

// guards in another kit: re-dress them when they load, after asking once more which kingdom they serve
EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (!$WfgdMCA || !(e instanceof $WfgdMCA) || e.level.isClientSide()) return;
  try {
    wfgdDress(e, true);
  } catch (err) { console.warn('[wf_mca_guards] re-dress: ' + err); }
});
