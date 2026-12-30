// WarFactions (WF6): goblins (Easy NPC orcs, shrunk) that roam the overworld at night in small bands,
// and treat you by your guild standing. Both guilds count separately, and a member of both gets both reactions.
//  Adventurers' Guild: goblins know the badge. A goblin breaks and runs from an adventurer at or above its nerve rank
//    (cutters and archers C, shaman B, chieftain S). A living chieftain nearby stiffens the band by one rank, and a goblin
//    you hurt in the last few seconds is cornered and fights anyway. Members also earn a guild point per 10 goblins.
//  Merchants' Guild: goblins smell the purse. Greed stiffens their nerve by one rank and they go for merchants first.
//    Merchants also find half again as much coin on goblins. (No theft: raids on deliveries come later as patrols.)
//  Nobody: plain hostile goblins.
// Gear: most wear junk (0-2 worn leather / gambeson / chainmail scraps); ~15% of cutters are veterans in copper or bronze mail;
//   chieftains wear 3-4 bronze or iron mail pieces with the odd plate attachment; shamans wear part of an Iron's Spellbooks
//   robe set (cultist, plagued or wandering magician). Armour never drops. (wf_tweaks 1.0.2 makes it show on the orc model.)
// Presets: kubejs/data/wf_goblins/preset/orc/*.npc.snbt (also usable from Easy NPC's preset screen as Data presets).
// Spawns: at night or in thunderstorms, near players in the overworld, on the surface, away from MCA villages, not in
//   ocean / river / beach / mushroom biomes. At most WFGB_MAX_NEAR goblins near a player. Goblins with nobody nearby
//   despawn, and so do idle ones after sunrise.
// Ruin villages: a goblin village is held by three chieftains, one after the other, and is free for good after the third
//   (wf_ruin_villages.js, 12-30).
// Test: /wfgoblins band   (op) puts a band 10 blocks in front of you;   /wfgoblins clear   removes goblins within 64.
// Rhino: var only.
var WFGB_ENABLED = true;
var WFGB_ROAMING = false;        // 12-18 (user): no night bands in the open - goblins only hold their ruin villages
var WFGB_CHANCE = 0.18;          // per player, every 20 s at night
var WFGB_MAX_NEAR = 6;
var WFGB_COINS = [['numismatics:sun', 4096], ['numismatics:crown', 512], ['numismatics:cog', 64],
  ['numismatics:sprocket', 16], ['numismatics:bevel', 8], ['numismatics:spur', 1]];
var WFGB_RANK_LETTERS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
var WFGB_SPELLS = ['irons_spellbooks:poison_arrow', 'irons_spellbooks:firebolt', 'irons_spellbooks:acid_orb', 'irons_spellbooks:root'];

var $GbRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var $GbCTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
var $GbParser = Java.loadClass('net.minecraft.nbt.TagParser');
var $GbEType = Java.loadClass('net.minecraft.world.entity.EntityType');
var $GbAttr = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
var $GbPos = Java.loadClass('net.minecraft.core.BlockPos');
var $GbAABB = Java.loadClass('net.minecraft.world.phys.AABB');
var $GbHM = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types');
var $GbTagKey = Java.loadClass('net.minecraft.tags.TagKey');
var $GbRegs = Java.loadClass('net.minecraft.core.registries.Registries');
var $GbPT = null, $GbMCA = null, $GbVp = null;
try { $GbPT = Java.loadClass('de.markusbordihn.easynpc.data.preset.PresetType'); } catch (e) { console.warn('[wf_goblins] Easy NPC missing, no goblins'); }
try { $GbMCA = Java.loadClass('net.conczin.mca.entity.VillagerEntityMCA'); } catch (e) { }
try { $GbVp = Java.loadClass('com.warfactions.core.compat.vp.WfVpSpells'); } catch (e) { console.warn('[wf_goblins] wf_core caster missing, shamans only melee-less'); }
// 2026-12-13: biome.is(TagKey) made Rhino pick the is(ResourceLocation) overload ("Could not create ID from TagKey[...]"),
// so the spot search threw every time. Match the biome's tag ids as strings instead.
var WFGB_NO_BIOMES = {};
['minecraft:is_ocean', 'minecraft:is_deep_ocean', 'minecraft:is_river', 'minecraft:is_beach', 'c:is_mushroom'].forEach(function (t) { WFGB_NO_BIOMES[t] = true; });
function wfgbBadBiome(biome) {
  var it = biome.tags().iterator();
  while (it.hasNext()) { if (WFGB_NO_BIOMES[String(it.next().location())]) return true; }
  return false;
}

var WFGB_SNBT = {
  goblin_cutter: "{ActionData:{ActionEventSet:{}},ArmorDropChances:[0.0f,0.0f,0.0f,0.0f],ArmorItems:[{},{},{},{}],CanPickUpLoot:0b,CustomName:'{\"color\":\"dark_green\",\"text\":\"Goblin Cutter\"}',CustomNameVisible:0b,EasyNPCVersion:3,EntityAttribute:{HealthRegeneration:0.0d,IsAttackableByMonsters:1b,IsAttackableByPlayers:1b,IsExplosionResistant:0b,IsInvulnerable:0b,IsKnockbackResistant:0b},HandDropChances:[0.0f,0.0f],HandItems:[{},{}],Invulnerable:0b,ObjectiveData:{ObjectiveDataSet:[{Type:\"FLOAT\"},{Type:\"MELEE_ATTACK\",SpeedModifier:1.15d},{Type:\"HURT_BY_TARGET\"},{Type:\"RANDOM_STROLL\",SpeedModifier:0.6d},{Type:\"LOOK_AT_PLAYER\"},{Type:\"LOOK_AT_RESET\"}]},PersistenceRequired:0b,SkinData:{Name:\"ORC\",Texture:\"wf_goblins:textures/entity/goblin/cutter.png\",Type:\"RESOURCE_LOCATION\"},Status:{finalized:1b},VariantType:\"ORC\",id:\"easy_npc:orc\"}",
  goblin_archer: "{ActionData:{ActionEventSet:{}},ArmorDropChances:[0.0f,0.0f,0.0f,0.0f],ArmorItems:[{},{},{},{}],CanPickUpLoot:0b,CustomName:'{\"color\":\"dark_green\",\"text\":\"Goblin Archer\"}',CustomNameVisible:0b,EasyNPCVersion:3,EntityAttribute:{HealthRegeneration:0.0d,IsAttackableByMonsters:1b,IsAttackableByPlayers:1b,IsExplosionResistant:0b,IsInvulnerable:0b,IsKnockbackResistant:0b},HandDropChances:[0.0f,0.0f],HandItems:[{},{}],Invulnerable:0b,ObjectiveData:{ObjectiveDataSet:[{Type:\"FLOAT\"},{Type:\"BOW_ATTACK\",SpeedModifier:1.0d},{Type:\"HURT_BY_TARGET\"},{Type:\"RANDOM_STROLL\",SpeedModifier:0.6d},{Type:\"LOOK_AT_PLAYER\"},{Type:\"LOOK_AT_RESET\"}]},PersistenceRequired:0b,SkinData:{Name:\"ORC\",Texture:\"wf_goblins:textures/entity/goblin/archer.png\",Type:\"RESOURCE_LOCATION\"},Status:{finalized:1b},VariantType:\"ORC\",id:\"easy_npc:orc\"}",
  goblin_shaman: "{ActionData:{ActionEventSet:{}},ArmorDropChances:[0.0f,0.0f,0.0f,0.0f],ArmorItems:[{},{},{},{}],CanPickUpLoot:0b,CustomName:'{\"color\":\"dark_green\",\"text\":\"Goblin Shaman\"}',CustomNameVisible:0b,EasyNPCVersion:3,EntityAttribute:{HealthRegeneration:0.0d,IsAttackableByMonsters:1b,IsAttackableByPlayers:1b,IsExplosionResistant:0b,IsInvulnerable:0b,IsKnockbackResistant:0b},HandDropChances:[0.0f,0.0f],HandItems:[{},{}],Invulnerable:0b,ObjectiveData:{ObjectiveDataSet:[{Type:\"FLOAT\"},{Type:\"HURT_BY_TARGET\"},{Type:\"RANDOM_STROLL\",SpeedModifier:0.5d},{Type:\"LOOK_AT_PLAYER\"},{Type:\"LOOK_AT_RESET\"}]},PersistenceRequired:0b,SkinData:{Name:\"ORC_SHAMAN\",Texture:\"wf_goblins:textures/entity/goblin/shaman.png\",Type:\"RESOURCE_LOCATION\"},Status:{finalized:1b},VariantType:\"ORC_SHAMAN\",id:\"easy_npc:orc\"}",
  goblin_chieftain: "{ActionData:{ActionEventSet:{}},ArmorDropChances:[0.0f,0.0f,0.0f,0.0f],ArmorItems:[{},{},{},{}],CanPickUpLoot:0b,CustomName:'{\"color\":\"dark_green\",\"text\":\"Goblin Chieftain\"}',CustomNameVisible:0b,EasyNPCVersion:3,EntityAttribute:{HealthRegeneration:0.0d,IsAttackableByMonsters:1b,IsAttackableByPlayers:1b,IsExplosionResistant:0b,IsInvulnerable:0b,IsKnockbackResistant:0b},HandDropChances:[0.0f,0.0f],HandItems:[{},{}],Invulnerable:0b,ObjectiveData:{ObjectiveDataSet:[{Type:\"FLOAT\"},{Type:\"MELEE_ATTACK\",SpeedModifier:1.0d},{Type:\"HURT_BY_TARGET\"},{Type:\"RANDOM_STROLL\",SpeedModifier:0.5d},{Type:\"LOOK_AT_PLAYER\"},{Type:\"LOOK_AT_RESET\"}]},PersistenceRequired:0b,SkinData:{Name:\"ORC_WARRIOR\",Texture:\"wf_goblins:textures/entity/goblin/chieftain.png\",Type:\"RESOURCE_LOCATION\"},Status:{finalized:1b},VariantType:\"ORC_WARRIOR\",id:\"easy_npc:orc\"}"
};

// role: health, damage, speed, scale, armour, nerve (rank index the goblin breaks at), weapons
var WFGB_ROLES = {
  goblin_cutter:    { hp: 12, dmg: 1.5, speed: 0.23, scale: 0.62, armor: 0, nerve: 3,
    tools: [['tconstruct:dagger', 4], ['tconstruct:kama', 1], ['tconstruct:hand_axe', 1], ['tconstruct:sword', 1]],
    heads: [['tconstruct:flint', 3], ['tconstruct:bone', 2], ['tconstruct:copper', 1]], handles: [['tconstruct:wood', 3], ['tconstruct:bone', 1]] },
  goblin_archer:    { hp: 10, dmg: 1, speed: 0.23, scale: 0.6, armor: 0, nerve: 3 },
  goblin_shaman:    { hp: 16, dmg: 1, speed: 0.23, scale: 0.66, armor: 2, nerve: 4 },
  goblin_chieftain: { hp: 40, dmg: 3, speed: 0.23, scale: 0.92, armor: 6, nerve: 6,
    tools: [['tconstruct:broad_axe', 2], ['tconstruct:sledge_hammer', 1], ['tconstruct:cleaver', 1]],
    heads: [['tconstruct:iron', 2], ['tconstruct:pig_iron', 1], ['tconstruct:amethyst_bronze', 1]], handles: [['tconstruct:wood', 2], ['tconstruct:bone', 1]] }
};
var WFGB_TONES = { cutter: ['olive', 'khaki', 'ruddy', 'slate'], archer: ['olive', 'khaki', 'ruddy', 'slate'],
  shaman: ['olive', 'slate'], chieftain: ['slate', 'olive'] };
var WFGB = {};          // uuid -> goblin entity
var WFGB_TAUNT = {};    // player uuid -> tick of the last band greeting
var WFGB_WARNED = false;

function wfgbW(list) {
  var t = 0, i; for (i = 0; i < list.length; i++) t += list[i][1];
  var r = Math.random() * t; for (i = 0; i < list.length; i++) { r -= list[i][1]; if (r < 0) return list[i][0]; }
  return list[list.length - 1][0];
}
function wfgbRoleOf(e) { try { return String(e.persistentData.getString('wf_goblin')); } catch (err) { return ''; } }
function wfgbSame(a, b) { return a != null && b != null && a.getId() == b.getId(); }
// by dimension: on a dedicated server a script sees neither equals nor hashCode of a world
function wfgbSameLevel(a, b) {
  if (a == null || b == null) return false;
  try { return String(wfCall(a, 'dimension')) === String(wfCall(b, 'dimension')); } catch (err) { return a == b; }
}
function wfgbSurvival(p) { return p && p.isAlive() && !p.isSpectator() && !p.isCreative(); }

function wfgbSetAttr(e, attr, v) { try { var a = e.getAttribute(attr); if (a) a.setBaseValue(v); } catch (err) { } }

// ---- gear kits: shabby junk for most, real mail and the odd plate piece for chieftains ----
var $GbUAC = null, $GbMut = null, $GbSCD = null, $GbUnder = null;
try {
  $GbUAC = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.UnderArmorContents');
  $GbMut = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.UnderArmorContents$Mutable');
  $GbSCD = Java.loadClass('banduty.stoneycore.data.SCDataComponents');
  $GbUnder = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.SCUnderArmor');
} catch (err) { console.warn('[wf_goblins] StoneyCore missing, no plate attachments'); }
var WFGB_MUD = [5917235, 4865834, 4012587, 6044202, 4146485, 7035456, 3880490];   // muddy browns, greys, greens
var WFGB_DYED = /^(minecraft:leather_.*|knightsheraldry:(gambeson.*|quilted_coif))$/;
// slot -> [[item, weight], ...]; M_ = the kit's metal
var WFGB_JUNK = {
  head:  [['knightsheraldry:quilted_coif', 3], ['minecraft:leather_helmet', 3], ['minecraft:chainmail_helmet', 1], ['wf_knights:copper_mail_coif', 1]],
  chest: [['knightsheraldry:gambeson', 3], ['minecraft:leather_chestplate', 3], ['wf_knights:copper_hauberk', 1]],
  legs:  [['knightsheraldry:gambeson_breeches', 1], ['minecraft:leather_leggings', 1]],
  feet:  [['knightsheraldry:gambeson_boots', 2], ['minecraft:leather_boots', 2]]
};
// 2026-12-12 user: no helmets on goblins (their heads are too big for them)
var WFGB_SLOT_W = [['chest', 3], ['feet', 2], ['legs', 1]];
// mail kits: base piece plus [chance, attachment options]
var WFGB_MAIL = {
  head:  { base: 'wf_knights:M_mail_coif', att: [0.6, ['wf_knights:M_kettle_helm', 'wf_knights:M_nasal_helm', 'wf_knights:M_sallet', 'wf_knights:M_viking_helm', 'wf_knights:M_morion']] },
  chest: { base: 'wf_knights:M_hauberk', att: [0.45, ['wf_knights:M_plate_cuirass', 'wf_knights:M_brigandine']], att2: [0.35, ['wf_knights:M_mail_spaulders', 'wf_knights:M_plate_spaulders']] },
  legs:  { base: 'wf_knights:M_mail_breeches', att: [0.3, ['wf_knights:M_greaves']] },
  feet:  { base: 'wf_knights:M_mail_boots' }
};
// how many pieces: [[count, weight], ...] and which metals, per gear tier
var WFGB_TIERS = {
  junk:      { n: [[0, 40], [1, 35], [2, 20], [3, 5]], wear: [0.45, 0.85] },
  veteran:   { n: [[2, 45], [3, 55]], metals: [['copper', 2], ['bronze', 1]], wear: [0.3, 0.7], mail: 0.6, attScale: 0.5 },
  chieftain: { n: [[3, 50], [4, 50]], metals: [['bronze', 1], ['iron', 2]], wear: [0.15, 0.5], mail: 1.0, attScale: 1.0 }
};
// shamans wear Iron's Spellbooks robes: one set each, worn and incomplete
var WFGB_ROBES = [['cultist', 3], ['plagued', 2], ['wandering_magician', 2]];
var WFGB_ROBE_CHANCE = { chest: 0.9, legs: 0.4, feet: 0.2 };
var WFGB_ARMOR_SUFFIX = { head: 'helmet', chest: 'chestplate', legs: 'leggings', feet: 'boots' };

function wfgbStack(id) {
  if (!id || !Item.exists(id)) return null;
  try {
    var s = WFGB_DYED.test(id) ? Item.of(id + '[minecraft:dyed_color={rgb:' + WFGB_MUD[Math.floor(Math.random() * WFGB_MUD.length)] + '}]') : Item.of(id);
    return s && !s.isEmpty() ? s : null;
  } catch (err) { return null; }
}
function wfgbWear(s, range) {
  try { if (s.isDamageableItem()) s.setDamageValue(Math.floor(s.getMaxDamage() * (range[0] + Math.random() * (range[1] - range[0])))); } catch (err) { }
  return s;
}
function wfgbAttach(base, ids) {
  if (!$GbUnder || !ids.length || !(base.item instanceof $GbUnder)) return;
  try {
    var comp = $GbSCD.UNDER_ARMOR_CONTENTS.get();
    var mut = new $GbMut(base.getOrDefault(comp, $GbUAC.EMPTY));
    ids.forEach(function (id) { var a = wfgbStack(id); if (a) { try { mut.tryInsert(a, null, base); } catch (err) { } } });
    var imm = mut.toImmutable();
    if (!imm.isEmpty()) { wfSetComp(base, comp, imm); base.item.rebuildAttachmentAttributes(base); }
  } catch (err) { console.warn('[wf_goblins] attach: ' + err); }
}
function wfgbMailPiece(slot, metal, attScale) {
  var spec = WFGB_MAIL[slot];
  var base = wfgbStack(spec.base.replace('M_', metal + '_'));
  if (!base) return null;
  var atts = [];
  [spec.att, spec.att2].forEach(function (a) {
    if (a && Math.random() < a[0] * attScale) atts.push(a[1][Math.floor(Math.random() * a[1].length)].replace('M_', metal + '_'));
  });
  wfgbAttach(base, atts);
  return base;
}
function wfgbDress(e, role) {
  var tier = role === 'goblin_chieftain' ? 'chieftain' : (role === 'goblin_cutter' && Math.random() < 0.15 ? 'veteran' : 'junk');
  e.persistentData.putString('wf_gob_gear', tier);
  if (role === 'goblin_shaman') {
    var set = wfgbW(WFGB_ROBES);
    Object.keys(WFGB_ROBE_CHANCE).forEach(function (slot) {
      if (Math.random() >= WFGB_ROBE_CHANCE[slot]) return;
      var s = wfgbStack('irons_spellbooks:' + set + '_' + WFGB_ARMOR_SUFFIX[slot]);
      if (s) e.setItemSlot(slot, wfgbWear(s, [0.3, 0.75]));
    });
    return;
  }
  var T = WFGB_TIERS[tier], n = Math.min(wfgbW(T.n), WFGB_SLOT_W.length), used = {};
  var metal = T.metals ? wfgbW(T.metals) : null;
  for (var k = 0, guard = 0; k < n && guard < 20; guard++) {
    var slot = wfgbW(WFGB_SLOT_W);
    if (used[slot]) continue;
    used[slot] = true; k++;
    var s = (metal && Math.random() < T.mail) ? wfgbMailPiece(slot, metal, T.attScale) : wfgbStack(wfgbW(WFGB_JUNK[slot]));
    if (s) e.setItemSlot(slot, wfgbWear(s, T.wear));
  }
}

function wfgbTcBow() {
  try { return wfTcTool(typeof WFG_MOB_BOW === 'string' ? WFG_MOB_BOW : 'tconstruct:longbow', 'tconstruct:wood', 'tconstruct:wood'); } catch (err) { return null; }
}
function wfgbOutfit(e, role, band) {
  var R = WFGB_ROLES[role];
  e.persistentData.putString('wf_goblin', role);
  e.persistentData.putInt('wf_gob_band', band);
  e.persistentData.putLong('wf_gob_born', wfGameTime(e.level));
  wfgbSetAttr(e, $GbAttr.MAX_HEALTH, R.hp);
  wfgbSetAttr(e, $GbAttr.ATTACK_DAMAGE, R.dmg);
  wfgbSetAttr(e, $GbAttr.MOVEMENT_SPEED, R.speed);
  wfgbSetAttr(e, $GbAttr.SCALE, R.scale);
  wfgbSetAttr(e, $GbAttr.ARMOR, R.armor);
  wfgbSetAttr(e, $GbAttr.FOLLOW_RANGE, 24);
  wfgbNoName(e);
  e.setHealth(R.hp);
  var held = null;
  if (R.tools && typeof wfTcTool === 'function') {
    for (var k = 0; k < 3 && !held; k++) { try { held = wfTcTool(wfgbW(R.tools), wfgbW(R.heads), wfgbW(R.handles)); } catch (err) { } }
  }
  if (!held && role === 'goblin_cutter') held = Item.of('minecraft:stone_sword');
  if (!held && role === 'goblin_chieftain') held = Item.of('minecraft:iron_axe');
  // 12-17 (user: goblin archers still had vanilla bows): a wooden Tinkers bow (Easy NPC's bow tag lists it, kubejs/data)
  if (role === 'goblin_archer') held = wfgbTcBow() || Item.of('minecraft:bow');
  if (role === 'goblin_shaman') held = Item.of(Math.random() < 0.3 && Item.exists('irons_spellbooks:graybeard_staff') ? 'irons_spellbooks:graybeard_staff' : 'minecraft:stick');
  if (held) e.setItemSlot('mainhand', held);
  try { wfgbDress(e, role); } catch (err) { console.warn('[wf_goblins] gear: ' + err); }
  // a skin tone at random (one texture per role and tone, kubejs/assets/wf_goblins/textures/entity/goblin)
  var short = role.replace('goblin_', ''), tones = WFGB_TONES[short] || ['olive'];
  var tone = tones[Math.floor(Math.random() * tones.length)];
  try { e.mergeNbt({ SkinData: { Type: 'RESOURCE_LOCATION', Texture: 'wf_goblins:textures/entity/goblin/' + short + '_' + tone + '.png' } }); }
  catch (err) { console.warn('[wf_goblins] skin: ' + err); }
  e.persistentData.putString('wf_gob_tone', tone);
  WFGB[wfUuid(e)] = e;
}

function wfgbSpawnDirect(level, role, x, y, z) {
  var t = $GbEType.byString('easy_npc:orc');
  if (!t.isPresent()) return null;
  var e = t.get().create(level);
  if (!e) return null;
  wfMoveTo(e, x, y, z, Math.random() * 360, 0);
  var tag = e.saveWithoutId(new $GbCTag());
  var data = $GbParser.parseTag(WFGB_SNBT[role]);
  data.remove('id');
  tag.merge(data);
  e.load(tag);
  level.addFreshEntity(e);
  return e;
}

function wfgbSpawnOne(level, role, x, y, z, band) {
  var e = null;
  if (typeof EasyNPC !== 'undefined' && $GbPT) {
    try {
      var h = EasyNPC.spawn(level, $GbRL.parse('wf_goblins:easy_npc/preset/orc/' + role + '.npc.snbt'), x, y, z, EasyNPC.spawnOptions().type($GbPT.DATA));
      e = h ? h.getEntity() : null;
    } catch (err) {
      if (!WFGB_WARNED) { WFGB_WARNED = true; console.warn('[wf_goblins] preset spawn failed, using direct spawn: ' + err); }
    }
  }
  if (!e) { try { e = wfgbSpawnDirect(level, role, x, y, z); } catch (err) { console.warn('[wf_goblins] spawn: ' + err); } }
  if (!e) return null;
  try { wfgbOutfit(e, role, band); } catch (err) { console.warn('[wf_goblins] outfit: ' + err); }
  return e;
}

// a band: 2-4 cutters, 0-2 archers, sometimes a shaman, now and then a chieftain (more often later in the world)
function wfgbSpawnBand(level, x, y, z, big, garrison) {
  var band = Math.floor(Math.random() * 2000000000);
  var roles = [], i, n = 2 + Math.floor(Math.random() * 3);
  for (i = 0; i < n; i++) roles.push('goblin_cutter');
  n = Math.floor(Math.random() * 3);
  for (i = 0; i < n; i++) roles.push('goblin_archer');
  if (big || Math.random() < 0.3) roles.push('goblin_shaman');
  // in a village one chieftain at a time (wf_ruin_villages.js counts them)
  if (big || (!garrison && Math.random() < (level.getDayTime() > 24000 * 10 ? 0.2 : 0.07))) roles.push('goblin_chieftain');
  var made = 0;
  roles.forEach(function (r) {
    var ox = x + (Math.random() * 4 - 2), oz = z + (Math.random() * 4 - 2);
    if (!wfReady(level, ox, oz)) { ox = x; oz = z; }
    var gy = level.getHeight($GbHM.MOTION_BLOCKING_NO_LEAVES, Math.floor(ox), Math.floor(oz));
    if (Math.abs(gy - y) > 4) { ox = x; oz = z; gy = y; }
    var g = wfgbSpawnOne(level, r, ox, gy, oz, band);
    if (g) {
      made++;
      if (garrison) {
        try {
          g.persistentData.putBoolean('wf_gob_garrison', true);
          if (r === 'goblin_chieftain') wfrvMark(g, garrison);
        } catch (err) { }
      }
    }
  });
  return made;
}

// ---- guild standing ----
function wfgbStanding(p) {
  var adv = false, rank = -1, merch = false;
  try { adv = typeof wffIsAdventurer === 'function' && wffIsAdventurer(p); } catch (err) { }
  try { if (adv && typeof wfrRankIndex === 'function') rank = wfrRankIndex(p.persistentData.getInt('wf_guild_points')); } catch (err) { }
  try { merch = typeof wffIsMerchant === 'function' && wffIsMerchant(p); } catch (err) { }
  return { adv: adv, rank: rank, merch: merch };
}

function wfgbChiefNear(g) {
  var band = g.persistentData.getInt('wf_gob_band'), found = false;
  Object.keys(WFGB).forEach(function (k) {
    var o = WFGB[k];
    if (found || !o || wfgbSame(o, g) || !o.isAlive() || wfgbRoleOf(o) !== 'goblin_chieftain') return;
    if (o.persistentData.getInt('wf_gob_band') === band && o.distanceToSqr(g) < 400) found = true;
  });
  return found;
}

function wfgbAfraid(g, st) {
  if (!st.adv) return false;
  var nerve = WFGB_ROLES[wfgbRoleOf(g)].nerve;
  if (wfgbRoleOf(g) !== 'goblin_chieftain' && wfgbChiefNear(g)) nerve++;
  if (st.merch) nerve++;
  return st.rank >= nerve;
}

function wfgbTaunt(p, g, st, afraid) {
  return; // 12-21 (user): goblins no longer post taunts in chat
  var key = wfUuid(p), now = wfGameTime(p.level);
  if (WFGB_TAUNT[key] && now - WFGB_TAUNT[key] < 1200) return;
  WFGB_TAUNT[key] = now;
  var letter = st.rank >= 0 ? WFGB_RANK_LETTERS[st.rank] : 'F';
  var msg;
  if (afraid && st.merch) msg = Text.gray('The goblins eye your purse, then your ' + letter + '-rank guild badge, and think better of it.');
  else if (afraid) msg = Text.gray('The goblins see your ' + letter + '-rank Adventurers\' Guild badge and scatter!');
  else if (st.merch && st.adv) msg = Text.darkGreen('Goblin: "Guild-pup with a fat merchant purse! Grab the coin, mind the blade!"');
  else if (st.merch) msg = Text.darkGreen('Goblin: "Merchant! Smell the coin on that one! Get it!"');
  else if (st.adv) msg = Text.darkGreen('Goblin: "Little ' + letter + '-rank guild pup! Stick it!"');
  else msg = Text.darkGreen('Goblin: "Soft-skin, all alone! Get \'im!"');
  p.tell(msg);
}

function wfgbFlee(g, p, speed) {
  var dx = g.getX() - p.getX(), dz = g.getZ() - p.getZ(), l = Math.sqrt(dx * dx + dz * dz) || 1;
  try { g.getNavigation().moveTo(g.getX() + dx / l * 14, g.getY(), g.getZ() + dz / l * 14, speed); } catch (err) { }
}

// nearest survival player within 20 blocks; a merchant within that range comes first
// 12-17 (user: goblins and zombies should always fight): goblins and zombies (husks, drowned and zombie villagers
// too) within 16 blocks and in sight go for each other. Players still come first for the goblin.
var $GbZombie = null;
try { $GbZombie = Java.loadClass('net.minecraft.world.entity.monster.Zombie'); } catch (err) { }
function wfgbFeud(g) {
  if (!$GbZombie) return;
  var t = g.getTarget();
  var busy = t && t.isAlive() && !(t instanceof $GbZombie);
  var best = null, bd = 257;
  g.level.getEntitiesOfClass($GbZombie, g.getBoundingBox().inflate(16)).forEach(function (z) {
    if (!z.isAlive()) return;
    var d = z.distanceToSqr(g);
    if (d < bd && g.hasLineOfSight(z)) { bd = d; best = z; }
  });
  if (!best) return;
  if (!busy && !(t && t.isAlive())) g.setTarget(best);
  var zt = best.getTarget();
  if (!zt || !zt.isAlive()) best.setTarget(g);
}

function wfgbPick(g) {
  var best = null, bd = 1e9, bestM = null, bdM = 1e9;
  wfCall(g.level, 'players').forEach(function (p) {
    if (!wfgbSurvival(p)) return;
    var d = p.distanceToSqr(g);
    if (d > 400) return;
    if (d < bd) { bd = d; best = p; }
    if (d < bdM && wfgbStanding(p).merch) { bdM = d; bestM = p; }
  });
  return bestM || best;
}

function wfgbNearestDistSq(g) {
  var bd = 1e12;
  wfCall(g.level, 'players').forEach(function (p) { if (!p.isSpectator()) bd = Math.min(bd, p.distanceToSqr(g)); });
  return bd;
}

function wfgbIsDay(level) { var t = level.getDayTime() % 24000; return t < 12500 || t > 23500; }

// ---- brains, every half second ----
ServerEvents.tick(function (event) {
  var server = event.server, tick = server.tickCount;
  if (tick % 10 !== 0) return;
  Object.keys(WFGB).forEach(function (k) {
    var g = WFGB[k];
    try {
      if (!g || g.isRemoved() || !g.isAlive()) { delete WFGB[k]; return; }
      var level = g.level, now = wfGameTime(level), pd = g.persistentData;
      var near = wfgbNearestDistSq(g);
      var age = now - pd.getLong('wf_gob_born');
      // despawn: nobody about, or idle after sunrise
      var garrison = pd.getBoolean('wf_gob_garrison');
      // quest-board targets (wf_goblin_contracts.js) wait at their ruin for the hunter: the board decides their fate
      if (!pd.getBoolean('wf_gob_contract') && (near > 96 * 96 || (!garrison && near > 32 * 32 && age > 1200 && wfgbIsDay(level) && !g.getTarget()))) { g.discard(); delete WFGB[k]; return; }
      wfgbFeud(g);
      var p = wfgbPick(g);
      if (!p) { if (g.getTarget() && g.getTarget().isPlayer && g.getTarget().isPlayer()) g.setTarget(null); return; }
      var st = wfgbStanding(p);
      var afraid = wfgbAfraid(g, st);
      var cornered = wfgbSame(g.getLastHurtByMob(), p) && g.tickCount - g.getLastHurtByMobTimestamp() < 100;
      var d2 = p.distanceToSqr(g);
      if (afraid && !cornered) {
        if (wfgbSame(g.getTarget(), p)) g.setTarget(null);
        if (d2 < 144) wfgbFlee(g, p, 1.25);
        if (d2 < 256 && g.hasLineOfSight(p)) wfgbTaunt(p, g, st, true);
        return;
      }
      if (!wfgbSame(g.getTarget(), p) && d2 <= 256 && g.hasLineOfSight(p)) {
        g.setTarget(p);
        wfgbTaunt(p, g, st, false);
      }
    } catch (err) { delete WFGB[k]; console.warn('[wf_goblins] brain: ' + err); }
  });
});

// ---- shamans cast Iron's Spells ----
ServerEvents.tick(function (event) {
  if (!$GbVp) return;
  var tick = event.server.tickCount;
  Object.keys(WFGB).forEach(function (k) {
    var g = WFGB[k];
    if (!g || wfgbRoleOf(g) !== 'goblin_shaman') return;
    try {
      if (g.isRemoved() || !g.isAlive()) return;
      $GbVp.tickCast(g);
      if (tick % 4 !== 0 || $GbVp.isCasting(g)) return;
      var t = g.getTarget();
      if (!t || !t.isAlive() || g.distanceToSqr(t) > 196 || !g.hasLineOfSight(t)) return;
      var now = wfGameTime(g.level);
      if (now < g.persistentData.getLong('wf_gob_cast')) return;
      g.persistentData.putLong('wf_gob_cast', now + 50 + Math.floor(Math.random() * 40));
      $GbVp.startCast(g, t, WFGB_SPELLS[Math.floor(Math.random() * WFGB_SPELLS.length)], 2, 60);
    } catch (err) { console.warn('[wf_goblins] shaman: ' + err); }
  });
});

// goblins loaded back in from saved chunks rejoin the brain list
EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (e.level.isClientSide() || String(e.type) !== 'easy_npc:orc') return;
  if (wfgbRoleOf(e) && WFGB_ROLES[wfgbRoleOf(e)]) WFGB[wfUuid(e)] = e;
  try {   // a chieftain from before 12-30 doesn't know his village yet
    var pd = e.persistentData;
    if (wfgbRoleOf(e) === 'goblin_chieftain' && pd.getBoolean('wf_gob_garrison') && !pd.getBoolean('wf_rv_leader') && wfReady(e.level, e.getX(), e.getZ())) {
      var village = wfrvAt(e.level, e.blockPosition(), 'goblin');
      if (village) wfrvMark(e, village);
    }
  } catch (err) { }
});

// ---- loot and bounties ----
function wfgbDropCoins(g, spurs) {
  WFGB_COINS.forEach(function (c) {
    var n = Math.floor(spurs / c[1]);
    spurs -= n * c[1];
    while (n > 0) { var k = Math.min(64, n); g.spawnAtLocation(Item.of(c[0], k)); n -= k; }
  });
}
var WFGB_LOOT = {
  goblin_cutter:    { coin: [1, 6],  junk: [['minecraft:string', 3], ['minecraft:flint', 3], ['minecraft:rotten_flesh', 3], ['minecraft:bone', 2], ['minecraft:leather', 1]] },
  goblin_archer:    { coin: [1, 6],  junk: [['minecraft:arrow', 4], ['minecraft:string', 3], ['minecraft:feather', 2], ['minecraft:flint', 1]] },
  goblin_shaman:    { coin: [4, 12], junk: [['minecraft:glowstone_dust', 2], ['minecraft:redstone', 2], ['minecraft:spider_eye', 2], ['minecraft:fermented_spider_eye', 1], ['minecraft:bone_meal', 2]] },
  goblin_chieftain: { coin: [16, 40], junk: [['minecraft:copper_ingot', 3], ['minecraft:iron_ingot', 2], ['minecraft:gold_nugget', 3], ['minecraft:leather', 2]] }
};
EntityEvents.death(function (event) {
  var g = event.entity;
  var role = wfgbRoleOf(g);
  if (!role || !WFGB_LOOT[role] || g.level.isClientSide()) return;
  delete WFGB[wfUuid(g)];
  try {
    var killer = event.source.player;
    var st = killer ? wfgbStanding(killer) : { adv: false, merch: false };
    var L = WFGB_LOOT[role];
    var coin = L.coin[0] + Math.floor(Math.random() * (L.coin[1] - L.coin[0] + 1));
    if (st.merch) coin = Math.floor(coin * 1.5);       // a merchant knows where goblins hide their coin
    wfgbDropCoins(g, coin);
    g.spawnAtLocation(Item.of(wfgbW(L.junk), 1 + Math.floor(Math.random() * 2)));
    // guild points come only from finished board contracts (wf_guild_ranks.js); goblin kills pay coin, not rank
  } catch (err) { console.warn('[wf_goblins] loot: ' + err); }
});

// ---- spawning: night bands near players ----
function wfgbSpot(level, p) {
  for (var tries = 0; tries < 6; tries++) {
    var a = Math.random() * Math.PI * 2, r = 26 + Math.random() * 14;
    var x = Math.floor(p.getX() + Math.cos(a) * r), z = Math.floor(p.getZ() + Math.sin(a) * r);
    var probe = new $GbPos(x, 64, z);
    if (!wfReadyAround(level, x, z, 2)) continue;   // was hasChunkAt, which is already true while the chunk is still being generated
    var y = level.getHeight($GbHM.MOTION_BLOCKING_NO_LEAVES, x, z);
    var pos = new $GbPos(x, y, z);
    if (Math.abs(y - p.getY()) > 24) continue;
    var below = level.getBlockState(pos.below());
    if (!below.getFluidState().isEmpty() || !below.isSolid() || !level.getBlockState(pos).isAir()) continue;
    if (!level.canSeeSky(pos)) continue;
    if (wfgbBadBiome(level.getBiome(pos))) continue;
    if ($GbMCA && level.getEntitiesOfClass($GbMCA, new $GbAABB(pos).inflate(48)).size() > 0) continue;
    return pos;
  }
  return null;
}
ServerEvents.tick(function (event) {
  var server = event.server;
  if (!WFGB_ENABLED || !WFGB_ROAMING || !$GbPT || server.tickCount % 400 !== 0) return;
  server.players.forEach(function (p) {
    try {
      var level = p.level;
      if (!wfgbSurvival(p) || String(wfCall(level, 'dimension')).indexOf('minecraft:overworld') < 0) return;
      if (String(level.getDifficulty()) === 'PEACEFUL' || String(level.getDifficulty()) === 'peaceful') return;
      if (wfgbIsDay(level) && !level.isThundering()) return;
      if (Math.random() > WFGB_CHANCE) return;
      var count = 0;
      Object.keys(WFGB).forEach(function (k) { var g = WFGB[k]; if (g && wfgbSameLevel(g.level, level) && g.distanceToSqr(p) < 64 * 64) count++; });
      if (count >= WFGB_MAX_NEAR) return;
      var pos = wfgbSpot(level, p);
      if (pos) wfgbSpawnBand(level, pos.getX() + 0.5, pos.getY(), pos.getZ() + 0.5, false);
    } catch (err) { console.warn('[wf_goblins] spawn tick: ' + err); }
  });
});

// ---- goblin-held ruin villages (kubejs/data/warfactions/worldgen/structure/ruin_village_*_goblin and *_ogre - the
// ogres are gone, goblins hold those too): a player inside one meets goblins day or night ----
// 12-30: a chieftain leads each wave and his band gets help once. The next chieftain comes when he is dead and most of
// his band with him, and after the third the village is free for good (wf_ruin_villages.js keeps the count).
// No trolls any more (user: they and the goblins kill each other, and trolls have their own places).
var WFGB_GARRISON_MAX = 9;
var WFGB_HELPED = {};            // village -> the wave that already got its second band
ServerEvents.tick(function (event) {
  var server = event.server;
  if (!WFGB_ENABLED || !$GbPT || server.tickCount % 200 !== 100) return;
  server.players.forEach(function (p) {
    try {
      var level = p.level;
      if (!wfgbSurvival(p) || String(wfCall(level, 'dimension')).indexOf('minecraft:overworld') < 0) return;
      if (String(level.getDifficulty()).toLowerCase() === 'peaceful') return;
      var village = wfrvAt(level, p.blockPosition(), 'goblin');
      if (!village || wfrvFreed(server, village)) return;
      var wave = wfrvDead(server, village), count = 0, chief = wfrvLeaderAlive(village);
      Object.keys(WFGB).forEach(function (k) {
        var g = WFGB[k];
        if (!g || g.isRemoved() || !g.isAlive() || !wfgbSameLevel(g.level, level) || g.persistentData.getBoolean('wf_gob_contract')) return;
        if (g.distanceToSqr(p) < 64 * 64) count++;
      });
      if (count >= WFGB_GARRISON_MAX) return;
      if (chief) {
        if (WFGB_HELPED[village] === wave) return;             // help comes once
      } else {
        if (!wfrvLeaderDue(server, level, village)) return;
        // the last of the old band first - but one stuck in a cellar doesn't hold things up for longer than 3 minutes
        if (count > 2 && WFRV_NEXT[village] && wfGameTime(level) < WFRV_NEXT[village] + 3000) return;
      }
      var pos = wfgbSpot(level, p);
      if (!pos || wfrvAt(level, pos, 'goblin') !== village) return;
      if (wfgbSpawnBand(level, pos.getX() + 0.5, pos.getY(), pos.getZ() + 0.5, !chief, village) && chief) WFGB_HELPED[village] = wave;
    } catch (err) { console.warn('[wf_goblins] garrison tick: ' + err); }
  });
});

// ---- test commands ----
ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  event.register(Commands.literal('wfgoblins').requires(function (s) { return s.hasPermission(2); })
    .then(Commands.literal('band').executes(function (ctx) {
      var p = ctx.source.getPlayerOrException(), level = p.level;
      var look = p.getLookAngle();
      var x = p.getX() + wfCall(look, 'x') * 10, z = p.getZ() + wfCall(look, 'z') * 10;
      if (!wfReadyAround(level, x, z, 3)) { x = p.getX(); z = p.getZ(); }
      var y = level.getHeight($GbHM.MOTION_BLOCKING_NO_LEAVES, Math.floor(x), Math.floor(z));
      var n = wfgbSpawnBand(level, x, y, z, true);
      p.tell(Text.gray('Spawned ' + n + ' goblins.'));
      return n;
    }))
    .then(Commands.literal('clear').executes(function (ctx) {
      var p = ctx.source.getPlayerOrException(), n = 0;
      Object.keys(WFGB).forEach(function (k) { var g = WFGB[k]; if (g && wfgbSameLevel(g.level, p.level) && g.distanceToSqr(p) < 64 * 64) { g.discard(); delete WFGB[k]; n++; } });
      p.tell(Text.gray('Removed ' + n + ' goblins.'));
      return n;
    })));
});

// goblins dressed before 2026-12-12 may still wear a helmet: take it off when they load
var $WfgbNoHelmEmpty = Java.loadClass('net.minecraft.world.item.ItemStack').EMPTY;
EntityEvents.spawned(function (event) {
  var e = event.entity;
  try {
    if (e.level.isClientSide() || !e.persistentData.contains('wf_goblin')) return;
    if (!e.getItemBySlot('head').isEmpty()) e.setItemSlot('head', $WfgbNoHelmEmpty);
  } catch (err) { }
});
// Leaving the world: drop the entity references so the old world can be freed (heap dump 2026-12-13 found
// an old world kept alive through this map after quitting to the title screen).
ServerEvents.unloaded(function (event) { WFGB = {}; WFGB_HELPED = {}; });

// 12-17 (user: goblins too fast, no name tags): speeds were 0.42-0.5 (a zombie is 0.23); now 0.23, a zombie's speed (user). Easy NPC draws
// its own name tag, so it is switched off with Easy NPC's name-visibility setting. Goblins already in the world get
// both when they load.
var $GbDAT = null, $GbNVT = null;
try {
  $GbDAT = Java.loadClass('de.markusbordihn.easynpc.data.display.DisplayAttributeType');
  $GbNVT = Java.loadClass('de.markusbordihn.easynpc.data.display.NameVisibilityType');
} catch (err) { console.warn('[wf_goblins] Easy NPC name settings missing: ' + err); }
function wfgbNoName(e) {
  try { e.setCustomNameVisible(false); } catch (err) { }
  try { if ($GbDAT && $GbNVT) e.setDisplayAttribute($GbDAT.NAME_VISIBILITY, $GbNVT.NEVER); } catch (err) { console.warn('[wf_goblins] name tag: ' + err); }
}
EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (event.level.isClientSide() || String(e.type) !== 'easy_npc:orc') return;
  var role = wfgbRoleOf(e), R = WFGB_ROLES[role];
  if (!R) return;
  wfgbSetAttr(e, $GbAttr.MOVEMENT_SPEED, R.speed);
  wfgbNoName(e);
  if (role === 'goblin_archer' && String(e.getMainHandItem().id) === 'minecraft:bow') { var b = wfgbTcBow(); if (b) e.setItemSlot('mainhand', b); }
});
