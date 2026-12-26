// WarFactions (WF6): MCA adventurers (and the mercenaries they become when hired) travel kitted out.
//  - Each one rolls an archetype - sellsword, ranger, duelist, brute, wanderer or mage - and gets a Knights & Heraldry
//    outfit in copper, bronze or (rarely) iron with randomly chosen attachments and dyed cloth, plus a Tinkers weapon
//    of a low-tier material (flint, copper, bone, iron, rose gold, pig iron, amethyst bronze). The kit goes in their
//    pack: MCA dresses them from it (armour always worn), and the wf_tweaks mod lets them draw the weapon when threatened.
//  - Mages wear Iron's Spellbooks wizard robes dyed for their school and cast that school's spells at whatever they
//    are fighting, using wf_core's wizard caster (the one the Industrial Knights pack used for its Fantasy Knights
//    wizards); they carry a small dagger as a last resort.
//  - Mages carry an Iron's Spellbooks spellbook, worn in the Curios spellbook slot (12-15; in the pack if Curios is
//    missing), and that book decides what they cast (Industrial Knights style): a book put in their pack replaces the
//    worn one, so swapping the book swaps the spells; no book, no spells.
//  - Kit pieces are marked (custom_data wf_kit) and vanish when the wearer dies, so adventurers can't be farmed for gear.
//  - 2026-12-13 pass: adventurers and mercenaries are never left-handed (MCA's left_handed trait made them swing with
//    the left arm), and MCA's mercenary starter iron sword is taken back out of the pack (they fight with their own
//    Tinkers weapon). Permanent hire (1 Sun) is in kubejs/data/mca/dialogues/hire.json + wf_tweaks McaPermanentHireMixin.
//  - They turn up on the road (wf_roaming_adventurers.js) and wait in the guild halls.
//  - The Adventurers' Guild keeps a couple of adventurers around: every minute, a Guild Registrar near a player with
//    fewer than two adventurers within 24 blocks gets one more (these stay; inn adventurers still come and go).
//  - 2026-12-22 (user): every adventurer has a guild rank, F to S, rolled once. Rank decides armour metal, how much plate, the
//    weapon, a mage's book and spell levels, a stat bump and the hire price: all of it is in WFA_RANKS just below. S is
//    1 in 330. You can hire up to your own Adventurers' Guild rank (WFA_GATE). Hired for good, their gear is yours to take;
//    hired by the day, or not hired, the kit stays on them (wf_tweaks 1.0.62). Adventurers from before ranks get the rank
//    of the metal they wear. The rank shows under the name (wf_guild_hooks 1.3.8). Admin: /wfadv spawn|show|roll.
// Needs wf_tweaks for weapons in hand and coin hiring; without it they still wear the armour. Rhino: var only.
var $WfaMCA = null, $WfaProf = null, $WfaVillager = null, $WfaUAC = null, $WfaMut = null, $WfaSCD = null, $WfaUnder = null;
var $WfaDC = null, $WfaCustom = null, $WfaTag = null, $WfaSpawnType = null, $WfaEType = null;
try {
  $WfaMCA = Java.loadClass('net.conczin.mca.entity.VillagerEntityMCA');
  $WfaProf = Java.loadClass('net.conczin.mca.registry.ProfessionsMCA');
  $WfaVillager = Java.loadClass('net.minecraft.world.entity.npc.Villager');
  $WfaUAC = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.UnderArmorContents');
  $WfaMut = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.UnderArmorContents$Mutable');
  $WfaSCD = Java.loadClass('banduty.stoneycore.data.SCDataComponents');
  $WfaUnder = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.SCUnderArmor');
  $WfaDC = Java.loadClass('net.minecraft.core.component.DataComponents');
  $WfaCustom = Java.loadClass('net.minecraft.world.item.component.CustomData');
  $WfaTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
  $WfaSpawnType = Java.loadClass('net.minecraft.world.entity.MobSpawnType');
  $WfaEType = Java.loadClass('net.minecraft.world.entity.EntityType');
} catch (err) { console.warn('[wf_mca_adventurers] classes missing, adventurer kits off: ' + err); }

var $WfaReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WfaTraits = null, $WfaISC = null;
try { $WfaTraits = Java.loadClass('net.conczin.mca.entity.ai.Traits'); } catch (err) { console.warn('[wf_mca_adventurers] MCA traits missing: ' + err); }
var $WfaSpellBook = null, $WfaCurios = null;
try { $WfaCurios = Java.loadClass('top.theillusivec4.curios.api.CuriosApi'); } catch (err) {}
try { $WfaSpellBook = Java.loadClass('io.redspace.ironsspellbooks.item.SpellBook'); } catch (err) {}
try { $WfaISC = Java.loadClass('io.redspace.ironsspellbooks.api.spells.ISpellContainer'); } catch (err) { console.warn('[wf_mca_adventurers] Iron\'s spell containers missing, mage books off: ' + err); }
var $WfaVp = null, $WfaMem = null;
try {
  $WfaVp = Java.loadClass('com.warfactions.core.compat.vp.WfVpSpells');
  $WfaMem = Java.loadClass('net.minecraft.world.entity.ai.memory.MemoryModuleType');
} catch (err) { console.warn('[wf_mca_adventurers] wf_core wizard caster missing, no mages: ' + err); }
var WFA_MAGES = {};   // uuid -> mage villager, ticked by the caster below
var $WfaStack = Java.loadClass('net.minecraft.world.item.ItemStack');
var $WfaEmpty = $WfaStack.EMPTY;

function wfaR(list) { return list[Math.floor(Math.random() * list.length)]; }
function wfaW(list) {
  var t = 0, i; for (i = 0; i < list.length; i++) t += list[i][1];
  var r = Math.random() * t; for (i = 0; i < list.length; i++) { r -= list[i][1]; if (r < 0) return list[i][0]; }
  return list[list.length - 1][0];
}

// ---- THE RANK TABLE ----
// weight: how often, out of 100. metals / heads / handles: [[what, weight], ...]; neighbours may overlap.
// plate: 0 = the archetype's own outfit, 1 = mail with some plate, 2 = full plate, 3 = every piece there is.
// mix: chance that a plate piece comes in another metal of the same pool. book, spells: a mage's spellbook and how many
// levels above the usual its spells are (never above the spell's maximum). hp, dmg: extra health / melee damage (0.5 = +50%).
// hire: price in bevels for 3 days, a week, for good (8 bevels = 1 cog, 64 = 1 crown, 512 = 1 sun).
var WFA_RANKS = [
  { id: 'F', weight: 38,  metals: [['copper', 9], ['bronze', 1]], plate: 0, mix: 0,
    heads: [['tconstruct:copper', 4], ['tconstruct:flint', 2], ['tconstruct:bone', 1]], handles: [['tconstruct:wood', 4], ['tconstruct:bone', 1]],
    book: 'copper', spells: 0, hp: 0, dmg: 0, hire: [3, 6, 256] },
  { id: 'E', weight: 30,  metals: [['bronze', 8], ['copper', 1], ['iron', 1]], plate: 0, mix: 0,
    heads: [['tconstruct:bronze', 6], ['tconstruct:amethyst_bronze', 1], ['tconstruct:rose_gold', 1]], handles: [['tconstruct:wood', 3], ['tconstruct:copper', 1]],
    book: 'copper', spells: 0, hp: 0, dmg: 0, hire: [5, 10, 384] },
  { id: 'D', weight: 18,  metals: [['iron', 8], ['bronze', 2]], plate: 0, mix: 0,
    heads: [['tconstruct:iron', 6], ['tconstruct:pig_iron', 1], ['tconstruct:bronze', 1]], handles: [['tconstruct:wood', 2], ['tconstruct:copper', 1]],
    book: 'iron', spells: 0, hp: 0, dmg: 0, hire: [8, 16, 512] },
  { id: 'C', weight: 9,   metals: [['steel', 7], ['iron', 3]], plate: 1, mix: 0.1,
    heads: [['tconstruct:steel', 7], ['tconstruct:iron', 3]], handles: [['tconstruct:iron', 1]],
    book: 'iron', spells: 1, hp: 0.1, dmg: 0.05, hire: [16, 32, 640] },
  { id: 'B', weight: 3.5, metals: [['steel', 6], ['darkened_steel', 2], ['gilded_steel', 2]], plate: 2, mix: 0.15,
    heads: [['tconstruct:steel', 6], ['warfactions:darkened_steel', 2], ['warfactions:gilded_steel', 2]], handles: [['tconstruct:steel', 1]],
    book: 'gold', spells: 2, hp: 0.2, dmg: 0.1, hire: [32, 64, 768] },
  { id: 'A', weight: 1.2, metals: [['darkened_steel', 4], ['gilded_steel', 4], ['diamond', 1], ['steel', 1]], plate: 2, mix: 0.2,
    heads: [['warfactions:darkened_steel', 5], ['warfactions:gilded_steel', 4], ['tcompat:fire_dragonsteel', 1]],
    handles: [['warfactions:gilded_steel', 1], ['warfactions:darkened_steel', 1]],
    book: 'gold', spells: 3, hp: 0.35, dmg: 0.15, hire: [64, 128, 1024] },
  { id: 'S', weight: 0.3, metals: [['diamond', 1], ['gilded_steel', 1], ['darkened_steel', 1]], plate: 3, mix: 0.2,
    heads: [['tcompat:fire_dragonsteel', 1]], handles: [['tcompat:fire_dragonsteel', 1]],
    book: 'diamond', spells: 4, hp: 0.5, dmg: 0.25, hire: [128, 256, 1536] }
];
// who may hire whom: members up to their own guild rank, everyone else up to WFA_GATE_NONMEMBER (1 = E). false = no gate.
// 2026-12-24 (user): "I didn't want to mess with that mod" / not "convert the trader into the adventurer". So the trader
// mod and its people (job mca:adventurer, shown as "Traveler") are left completely alone, here too: no kit, no rank, MCA's
// own hiring. The pack's adventurers are their own people with their own job, mca:guild_adventurer (registered in
// startup_scripts/wf_trader_profession.js, needs wf_tweaks 1.0.63): knights, archers and wizards, spawned by this script
// (guild halls) and wf_roaming_adventurers.js (the road). Hired ones stay ours by the flag wf_fighter. Archers carry a
// Tinkers bow and fight with MCA's own archer moves; hired ones fight at your side.
var WFA_JOB = 'mca:guild_adventurer';
var WFA_KIT = true;
var WFA_GATE = true, WFA_GATE_NONMEMBER = 1;
var WFA_HEX = ['AAAAAA', 'FFFFFF', '55FF55', '55FFFF', '5555FF', 'FF55FF', 'FFAA00'];   // as WFR_RANKS / WFR_HEX, F to S

// plate worn over mail from plate level 1 up: [slot, piece options, chance at level 1, 2, 3]. Gloves go on before the
// gauntlets and the breastplate before plackart and tassets (Knights & Heraldry's slots need it).
var WFA_PLATE = [
  ['head', ['sallet', 'barbute', 'kettle_helm', 'visored_bascinet'], 1, 0, 0],
  ['head', ['armet', 'close_helm', 'visored_bascinet', 'sallet_bevor', 'great_bascinet', 'barbute'], 0, 1, 1],
  ['chest', ['mail_gloves'], 0.8, 0.9, 1],
  ['chest', ['plate_cuirass', 'xiiii_plate_cuirass'], 0.9, 1, 1],
  ['chest', ['plate_spaulders', 'plate_spaulders_besagews'], 0.4, 0.9, 1],
  ['chest', ['gauntlet'], 0.2, 0.9, 1],
  ['chest', ['tassets'], 0, 0.6, 1],
  ['chest', ['plackart'], 0, 0.3, 1],
  ['chest', ['aventail'], 0, 0.3, 1],
  ['legs', ['plate_cuisses'], 0.2, 0.9, 1],
  ['legs', ['greaves'], 0.9, 1, 1],
  ['feet', ['sabatons'], 0.2, 0.9, 1]
];
var WFA_MAIL = { head: 'mail_coif', chest: 'hauberk', legs: 'mail_breeches', feet: 'mail_boots' };
var WFA_PLATE_CLOTH = [0.4, 0.6, 1];   // chance of a cloak (or, half the time, a surcoat) over it, by plate level

// a piece in a metal. Copper, bronze, iron and diamond are wf_knights'; plain Knights & Heraldry is steel, its golden_ and
// dark_ pieces gilded and darkened steel, whose mail is wf_knights'. No gilded or darkened gloves / aventail: steel ones.
function wfaPieceId(metal, piece) {
  var gilded = metal === 'gilded_steel';
  if (metal === 'steel') return 'knightsheraldry:' + piece;
  if (!gilded && metal !== 'darkened_steel') return 'wf_knights:' + metal + '_' + piece;
  if (piece === 'mail_coif' || piece === 'hauberk' || piece === 'mail_breeches' || piece === 'mail_boots') return 'wf_knights:' + metal + '_' + piece;
  if (piece === 'mail_gloves' || piece === 'aventail' || (piece === 'mail_spaulders' && !gilded)) return 'knightsheraldry:' + piece;
  return 'knightsheraldry:' + (gilded ? 'golden_' : 'dark_') + piece;
}
function wfaResolve(id, metal) { return id.indexOf('wf_knights:M_') === 0 ? wfaPieceId(metal, id.substring(13)) : id; }
var WFA_CLOTH = [5917237, 7035710, 4866100, 4080694, 5592895, 4671303, 6181443, 3748907, 6972755, 4996912,
  8388608, 2263842, 1644912, 6697728, 3355443, 9109504, 5263440, 3100495];
var WFA_DYED = /^knightsheraldry:(gambeson.*|quilted_coif|arming_.*|cloak|torn_cloak|surcoat.*|helmet_hood|helmet_torn_hood)$/;

// slot spec: base = options, att = [[chance, options], ...] (M_ = the kit's metal); weapons = [[id, weight], ...]
// 2026-12-12: war pick removed from the pack (Item Obliterator) -> cleaver (sellsword) / dagger (wanderer)
var WFA_ARCH = [
  [{ name: 'sellsword',
    head: { base: ['wf_knights:M_mail_coif'], att: [[1, ['wf_knights:M_kettle_helm', 'wf_knights:M_sallet', 'wf_knights:M_nasal_helm', 'wf_knights:M_bascinet']]] },
    chest: { base: ['wf_knights:M_hauberk'], att: [[0.8, ['wf_knights:M_brigandine']], [0.6, ['wf_knights:M_mail_spaulders']],
      [0.7, ['knightsheraldry:leather_gloves', 'wf_knights:M_mail_gloves']], [0.4, ['knightsheraldry:surcoat', 'knightsheraldry:surcoat_sleeveless']]] },
    legs: { base: ['wf_knights:M_mail_breeches', 'knightsheraldry:gambeson_breeches'], att: [[0.5, ['wf_knights:M_greaves']]] },
    feet: { base: ['knightsheraldry:gambeson_boots', 'wf_knights:M_mail_boots'] },
    weapons: [['tconstruct:sword', 3], ['tconstruct:hand_axe', 2], ['tconstruct:broad_axe', 1], ['tconstruct:cleaver', 1]] }, 3],
  [{ name: 'ranger',
    head: { base: ['knightsheraldry:quilted_coif'], att: [[0.7, ['wf_knights:M_nasal_helm', 'wf_knights:M_kettle_helm']],
      [0.7, ['knightsheraldry:helmet_hood', 'knightsheraldry:helmet_torn_hood']]] },
    chest: { base: ['knightsheraldry:gambeson', 'knightsheraldry:arming_doublet'], att: [[0.9, ['knightsheraldry:cloak', 'knightsheraldry:torn_cloak']],
      [0.6, ['knightsheraldry:leather_gloves']]] },
    legs: { base: ['knightsheraldry:arming_hose', 'knightsheraldry:gambeson_breeches'] },
    feet: { base: ['knightsheraldry:gambeson_boots'] },
    bow: true, weapons: [['tconstruct:dagger', 3], ['tconstruct:sword', 2], ['tconstruct:kama', 1], ['tconstruct:hand_axe', 1]] }, 4],
  [{ name: 'duelist',
    head: { base: ['knightsheraldry:quilted_coif'], att: [[0.8, ['wf_knights:M_morion', 'wf_knights:M_burgonet']]] },
    chest: { base: ['knightsheraldry:arming_doublet'], att: [[0.8, ['knightsheraldry:surcoat_sleeveless', 'knightsheraldry:surcoat']],
      [0.5, ['knightsheraldry:cloak']], [0.5, ['knightsheraldry:leather_gloves']]] },
    legs: { base: ['knightsheraldry:arming_hose'] },
    feet: { base: ['knightsheraldry:gambeson_boots'] },
    weapons: [['tinker_rapier:rapier_tic', 3], ['tinker_rapier:estoc_tic', 1], ['tinkers_katanas:katana', 2], ['tconstruct:sword', 1]] }, 2],
  [{ name: 'brute',
    head: { base: ['wf_knights:M_mail_coif'], att: [[1, ['wf_knights:M_viking_helm', 'wf_knights:M_kettle_helm', 'wf_knights:M_burgonet']]] },
    chest: { base: ['knightsheraldry:gambeson'], att: [[0.8, ['wf_knights:M_brigandine']], [0.7, ['wf_knights:M_gauntlet', 'wf_knights:M_mail_gloves']],
      [0.5, ['wf_knights:M_mail_spaulders']]] },
    legs: { base: ['knightsheraldry:gambeson_breeches'], att: [[0.5, ['wf_knights:M_greaves']]] },
    feet: { base: ['knightsheraldry:gambeson_boots'] },
    weapons: [['tconstruct:broad_axe', 3], ['tconstruct:cleaver', 2], ['tconstruct:sledge_hammer', 1], ['tconstruct:scythe', 1], ['tinkers_katanas:naginata', 1]] }, 2],
  [{ name: 'wanderer',
    head: { base: ['knightsheraldry:quilted_coif'], att: [[0.8, ['wf_knights:M_viking_helm', 'wf_knights:M_nasal_helm']]] },
    chest: { base: ['knightsheraldry:gambeson'], att: [[1, ['knightsheraldry:torn_cloak', 'knightsheraldry:cloak']], [0.4, ['knightsheraldry:leather_gloves']]] },
    legs: { base: ['knightsheraldry:arming_hose', 'knightsheraldry:gambeson_breeches'] },
    feet: { base: ['knightsheraldry:gambeson_boots'] },
    weapons: [['tinkers_katanas:naginata', 2], ['tconstruct:scythe', 1], ['tconstruct:kama', 1], ['tconstruct:dagger', 1], ['tconstruct:hand_axe', 1]] }, 1],
  [{ name: 'mage', mage: true, weapons: [['tconstruct:dagger', 1]] }, 3]
];
// what they call themselves when you ask to hire them ("D Rank archer. 3 days: ...")
var WFA_CLASS = { ranger: 'archer', mage: 'wizard' };   // everyone else: knight
var WFA_WANT = { archer: 'ranger', wizard: 'mage', knight: 'sellsword' };   // /wfadv spawn <rank> archer
// bows by rank: [bow, weight] and limb materials; how hard their arrows hit (1 = MCA's archer)
var WFA_BOWS = [['tconstruct:longbow', 3], ['tinkers_tools:shortbow', 2]];
var WFA_LIMBS = { F: ['wood', 'wood', 'bone'], E: ['copper', 'bronze'], D: ['bronze', 'iron'], C: ['iron', 'steel'], B: ['steel'], A: ['steel'], S: ['cobalt'] };
var WFA_ARROW = { F: 1, E: 1.15, D: 1.35, C: 1.6, B: 2, A: 2.4, S: 3 };
function wfaMark(stack) {
  try {
    var cd = stack.get($WfaDC.CUSTOM_DATA);
    var tag = cd != null ? cd.copyTag() : new $WfaTag(); tag.putBoolean('wf_kit', true);
    wfSetComp(stack, $WfaDC.CUSTOM_DATA, $WfaCustom.of(tag));
  } catch (err) {}
  return stack;
}
function wfaIsKit(stack) {
  try {
    if (!stack || stack.isEmpty()) return false;
    var cd = stack.get($WfaDC.CUSTOM_DATA);
    return cd != null && cd.copyTag().getBoolean('wf_kit');
  } catch (err) { return false; }
}

function wfaStack(id) {
  try {
    var s = WFA_DYED.test(id) ? Item.of(id + '[minecraft:dyed_color={rgb:' + wfaR(WFA_CLOTH) + '}]') : Item.of(id);
    return s && !s.isEmpty() ? s : null;
  } catch (err) { return null; }
}

function wfaPiece(spec, metal) {
  var base = wfaStack(wfaResolve(wfaR(spec.base), metal));
  if (!base) return null;
  if (spec.att && base.item instanceof $WfaUnder) {
    var comp = $WfaSCD.UNDER_ARMOR_CONTENTS.get();
    var mut = new $WfaMut(base.getOrDefault(comp, $WfaUAC.EMPTY));
    spec.att.forEach(function (a) {
      if (Math.random() >= a[0]) return;
      var att = wfaStack(wfaResolve(wfaR(a[1]), typeof a[2] === 'string' ? a[2] : metal));
      if (!att) return;
      try { mut.tryInsert(att, null, base); } catch (err) {}
    });
    var imm = mut.toImmutable();
    if (!imm.isEmpty()) { wfSetComp(base, comp, imm); base.item.rebuildAttachmentAttributes(base); }
  }
  return wfaMark(base);
}

// mail with plate over it, in the shape wfaPiece takes: attachments are [chance, options, metal]
function wfaPlated(rank, slot, metal) {
  var att = [], lv = rank.plate;
  WFA_PLATE.forEach(function (p) {
    if (p[0] !== slot || p[1 + lv] <= 0) return;
    var m = Math.random() < rank.mix ? wfaW(rank.metals) : metal;
    if (m === 'diamond' && rank.id !== 'S') m = metal;   // odd diamond pieces only on S
    att.push([p[1 + lv], p[1].map(function (x) { return 'wf_knights:M_' + x; }), m]);
  });
  if (slot === 'chest') att.push([WFA_PLATE_CLOTH[lv - 1], Math.random() < 0.5 ? ['knightsheraldry:cloak'] : ['knightsheraldry:surcoat', 'knightsheraldry:surcoat_sleeveless']]);
  return { base: ['wf_knights:M_' + WFA_MAIL[slot]], att: att };
}

function wfaWeapon(weapons, rank, head) {
  if (typeof wfTcTool !== 'function') return null;
  for (var tries = 0; tries < 3; tries++) {
    var w = wfTcTool(wfaW(weapons), head || wfaW(rank.heads), wfaW(rank.handles));
    if (w) return wfaMark(w);
  }
  var s = wfTcTool('tconstruct:sword', 'tconstruct:copper', 'tconstruct:wood');
  return s ? wfaMark(s) : null;
}

function wfaBow(rank) {
  if (typeof wfTcTool !== 'function') return null;
  try {
    var item = Item.of(wfaW(WFA_BOWS)).item;
    if (!(item instanceof $WfgIMod)) item = Item.of('tconstruct:longbow').item;
    var limb = 'tconstruct:' + wfaR(WFA_LIMBS[rank.id]), stats = $WfgTMH.stats(item.getToolDefinition()), mats = new $WfgList();
    for (var i = 0; i < stats.size(); i++) {
      var st = String(stats.get(i));
      var m = st.indexOf('bowstring') >= 0 ? 'tconstruct:string' : (st.indexOf('limb') >= 0 ? limb : 'tconstruct:wood');
      mats.add($WfgMatVar['of(slimeknights.tconstruct.library.materials.definition.MaterialVariantId)'](new $WfgMatId(m)));
    }
    var stack = $WfgTBH.buildItemFromMaterials(item, new $WfgMatNBT(mats));
    return stack && !stack.isEmpty() ? wfaMark(stack) : null;
  } catch (err) { console.warn('[wf_mca_adventurers] bow: ' + err); return null; }
}

function wfaRole(e) {
  try {
    var p = String($WfaReg.VILLAGER_PROFESSION.getKey(e.getVillagerData().getProfession())), pd = e.persistentData;
    if (p === WFA_JOB) return p;
    if (p === 'mca:mercenary' && (pd.getBoolean('wf_fighter') || pd.getBoolean('wf_adv_kit'))) return p;   // ours, hired
  } catch (err) {}
  return null;
}

// ---- ranks ----
var $WfaAdv = null, $WfaAdvBook = null, $WfaTagPush = null;
try { $WfaAdv = Java.loadClass('wf.tweaks.adv.WfAdv'); } catch (err) { console.warn('[wf_mca_adventurers] wf_tweaks 1.0.62 missing: ranks without prices, gate or stats'); }
try { $WfaAdvBook = Java.loadClass('wf.tweaks.adv.WfAdvBook'); } catch (err) {}
try { $WfaTagPush = Java.loadClass('wf.guildhooks.WfGuildNpcTag'); } catch (err) { console.warn('[wf_mca_adventurers] wf_guild_hooks 1.3.8 missing: no rank under the name'); }

function wfaRankIndex(id) {
  for (var i = 0; i < WFA_RANKS.length; i++) if (WFA_RANKS[i].id === id) return i;
  return -1;
}
// what someone dressed before ranks existed is wearing: iron D, bronze E, anything else F
function wfaWornRank(e) {
  var ids = '';
  function look(st) {
    if (!st || st.isEmpty() || !wfaIsKit(st)) return;
    ids += ' ' + st.id;
    try {
      st.getOrDefault($WfaSCD.UNDER_ARMOR_CONTENTS.get(), $WfaUAC.EMPTY).getAttachments().forEach(function (a) { if (a && !a.isEmpty()) ids += ' ' + a.id; });
    } catch (err) {}
  }
  try {
    var inv = e.getInventory();
    for (var i = 0; i < inv.getContainerSize(); i++) look(inv.getItem(i));
    ['head', 'chest', 'legs', 'feet'].forEach(function (s) { look(e.getItemBySlot(s)); });
  } catch (err) {}
  return ids.indexOf('wf_knights:iron_') >= 0 ? 'D' : (ids.indexOf('wf_knights:bronze_') >= 0 ? 'E' : 'F');
}
function wfaRank(e) {
  var pd = e.persistentData;
  var i = wfaRankIndex(String(pd.getString('wf_adv_rank')));
  if (i < 0) {
    var id = pd.getBoolean('wf_adv_kit') ? wfaWornRank(e) : wfaW(WFA_RANKS.map(function (r) { return [r.id, r.weight]; }));
    pd.putString('wf_adv_rank', id);
    i = wfaRankIndex(id);
    if (i >= 5) console.info('[wf_mca_adventurers] ' + id + ' Rank: ' + e.getName().getString());
  }
  return i;
}
// rank, prices and stats onto the villager, for the mods to read; cheap when nothing changed
function wfaPublish(e) {
  if (!$WfaAdv) return;
  var i = wfaRank(e), r = WFA_RANKS[i];
  var kind = String(e.persistentData.getString('wf_adv_archetype'));
  if (kind) e.persistentData.putString('wf_adv_class', WFA_CLASS[kind] || 'knight');
  $WfaAdv.setStats(e, r.hp, r.dmg);
  if ($WfaAdv.setInfo(e, [r.id, i, r.hire[0], r.hire[1], r.hire[2], WFA_HEX[i]].join('|')) && $WfaTagPush) $WfaTagPush.push(e);
}
function wfaMaxHire(player) {
  if (!WFA_GATE) return WFA_RANKS.length - 1;
  if (!player.persistentData.getBoolean('wf_guild_member') || typeof wfrRankIndex !== 'function') return WFA_GATE_NONMEMBER;
  return Math.max(WFA_GATE_NONMEMBER, wfrRankIndex(player.persistentData.getInt('wf_guild_points')));
}
ServerEvents.tick(function (event) {
  if (!$WfaAdv || event.server.tickCount % 40 !== 7) return;
  event.server.players.forEach(function (p) {
    try { $WfaAdv.setMaxHire(p, wfaMaxHire(p)); } catch (err) { console.warn('[wf_mca_adventurers] gate: ' + err); }
  });
});
// kit bought with its owner and taken: an ordinary item from then on, so it won't vanish with the next adventurer it's given to
PlayerEvents.inventoryChanged(function (event) {
  try {
    var st = event.item;
    if (!wfaIsKit(st)) return;
    var tag = st.get($WfaDC.CUSTOM_DATA).copyTag();
    tag.remove('wf_kit');
    wfSetComp(st, $WfaDC.CUSTOM_DATA, $WfaCustom.of(tag));
  } catch (err) { console.warn('[wf_mca_adventurers] taken kit: ' + err); }
});

// ---- right hands, tidy packs, spellbooks ----
function wfaRightHanded(e) {
  try {
    var tr = e.getTraits();
    if ($WfaTraits && tr.hasTrait($WfaTraits.LEFT_HANDED)) tr.removeTrait($WfaTraits.LEFT_HANDED);
  } catch (err) {}
  try { if (e.isLeftHanded()) e.setLeftHanded(false); } catch (err) {}
}
// MCA's makeMercenary() packs an iron sword (and chore tools); the sword goes, they use their own Tinkers weapon
function wfaNoIronSword(e) {
  try {
    var inv = e.getInventory();
    for (var i = 0; i < inv.getContainerSize(); i++) {
      if (String($WfaReg.ITEM.getKey(inv.getItem(i).getItem())) === 'minecraft:iron_sword') inv.setItem(i, $WfaEmpty);
    }
    ['mainhand', 'offhand'].forEach(function (s) {
      if (String($WfaReg.ITEM.getKey(e.getItemBySlot(s).getItem())) === 'minecraft:iron_sword') e.setItemSlot(s, $WfaEmpty);
    });
  } catch (err) {}
}
// 12-15: a real spellbook only. Iron's wizard robes carry a spell container too, so the robe in the pack was taken for
// the book: no book was ever given, and a copy of the robe went into the off hand ("holding a chestplate").
function wfaIsBook(stack) {
  try {
    if (!$WfaISC || !stack || stack.isEmpty() || !$WfaISC.isSpellContainer(stack)) return false;
    return !$WfaSpellBook || stack.getItem() instanceof $WfaSpellBook;
  } catch (err) { return false; }
}
function wfaPackBook(e) {
  try {
    var inv = e.getInventory();
    for (var i = 0; i < inv.getContainerSize(); i++) if (wfaIsBook(inv.getItem(i))) return inv.getItem(i);
  } catch (err) {}
  return null;
}
// 12-15: the book is worn in the Curios spellbook slot (MCA villagers get one from
// kubejs/data/wf_guild/curios/entities/mca_villagers.json), not held. A book put in the pack is moved into the slot (the
// old one goes back into the pack), so swapping books still swaps spells. No slot (Curios missing): the pack, as before.
function wfaSlot(e) {
  if (!$WfaCurios) return null;
  try {
    var inv = $WfaCurios.getCuriosInventory(e);
    if (!inv.isPresent()) return null;
    var h = inv.get().getStacksHandler('spellbook');
    return h.isPresent() && h.get().getSlots() > 0 ? h.get().getStacks() : null;
  } catch (err) { return null; }
}
function wfaWornBook(e) {
  var sl = wfaSlot(e);
  if (sl) { var st = sl.getStackInSlot(0); return wfaIsBook(st) ? st : null; }
  return wfaPackBook(e);
}
function wfaWearBook(e) {
  var sl = wfaSlot(e);
  if (!sl) return;
  try {
    var inv = e.getInventory();
    for (var i = 0; i < inv.getContainerSize(); i++) {
      var st = inv.getItem(i);
      if (!wfaIsBook(st)) continue;
      var old = sl.getStackInSlot(0);
      sl.setStackInSlot(0, st.copy());
      inv.setItem(i, wfaIsBook(old) ? old.copy() : $WfaEmpty);
      return;
    }
  } catch (err) { console.warn('[wf_mca_adventurers] wear book: ' + err); }
}

// a school spellbook from wf_core (it fills the book with the mage's school spells), moved into the pack
function wfaGiveBook(e) {
  if (!$WfaVp || !$WfaISC) return;
  var pd = e.persistentData;
  if (pd.getBoolean('wf_mage_book2')) return;   // 2: once more for mages whose robe was mistaken for the book
  pd.putBoolean('wf_mage_book2', true);
  if (wfaWornBook(e) || wfaPackBook(e)) return;
  try {
    $WfaVp.giveSpellbook(e);
    var book = e.getOffhandItem();
    if (wfaIsBook(book)) {
      var given = book.copy(), r = WFA_RANKS[wfaRank(e)];
      if ($WfaAdvBook && (r.book !== 'copper' || r.spells > 0)) given = $WfaAdvBook.upgrade(given, 'irons_spellbooks:' + r.book + '_spell_book', r.spells);
      e.getInventory().addItem(wfaMark(given));
      e.setItemSlot('offhand', $WfaEmpty);
    }
  } catch (err) { console.warn('[wf_mca_adventurers] spellbook: ' + err); }
}

var WFA_KLOG = 0;
function wfaKit(e) {
  if (!WFA_KIT) return;
  var pd = e.persistentData;
  if (pd.getBoolean('wf_adv_kit')) return;
  var rank = WFA_RANKS[wfaRank(e)];   // before the kit flag: no flag means a fresh roll
  pd.putBoolean('wf_adv_kit', true);
  var arch = wfaW(WFA_ARCH), metal = wfaW(rank.metals), head = wfaW(rank.heads);
  var want = String(pd.getString('wf_adv_want'));   // /wfadv spawn <rank> <archetype>
  if (WFA_WANT[want]) want = WFA_WANT[want];
  WFA_ARCH.forEach(function (a) { if (a[0].name === want) arch = a[0]; });
  // the price of an A covers a diamond set or a dragonsteel weapon, not both
  if (rank.id === 'A' && head === 'tcompat:fire_dragonsteel' && metal === 'diamond') metal = 'darkened_steel';
  if (arch.mage && !$WfaVp) arch = WFA_ARCH[0][0];
  var inv = e.getInventory();
  if (arch.mage) {
    // wf_core robes the mage for a random school (stored on the villager); the robes move into the pack so MCA keeps them on
    try { $WfaVp.dressWizard(e, false); } catch (err) { console.warn('[wf_mca_adventurers] robes: ' + err); }
    ['head', 'chest', 'legs', 'feet'].forEach(function (s) {
      var robe = e.getItemBySlot(s);
      if (robe && !robe.isEmpty()) { inv.addItem(wfaMark(robe.copy())); }
    });
    wfaGiveBook(e);
    WFA_MAGES[wfUuid(e)] = e;
  } else {
    ['head', 'chest', 'legs', 'feet'].forEach(function (s) {
      var piece = wfaPiece(rank.plate > 0 ? wfaPlated(rank, s, metal) : arch[s], metal);
      if (piece) inv.addItem(piece);
    });
  }
  var w = arch.bow ? wfaBow(rank) : null;
  if (!w) w = wfaWeapon(arch.weapons, rank, head);
  if (w) inv.addItem(w);
  pd.putString('wf_adv_archetype', arch.name);
  if (WFA_KLOG++ < 12) console.info('[wf_mca_adventurers] ' + e.getName().getString() + ': ' + rank.id + ' Rank ' + arch.name + ', ' + (w ? w.id : 'no weapon'));
  try { e.getVillagerBrain().setArmorWear(true); } catch (err) {}
  ['head', 'chest', 'legs', 'feet', 'mainhand', 'offhand'].forEach(function (s) { try { e.setDropChance(s, 0); } catch (err) {} });
}

// give someone the job; false if it is not registered (then nobody is made, rather than another Traveler)
function wfaJob(e) {
  var job = $WfaReg.VILLAGER_PROFESSION.get($WfaRL.parse(WFA_JOB));
  if (String($WfaReg.VILLAGER_PROFESSION.getKey(job)) !== WFA_JOB) { console.warn('[wf_mca_adventurers] job ' + WFA_JOB + ' missing (restart needed)'); return false; }
  e.persistentData.putBoolean('wf_fighter', true);
  e.setProfession(job);
  return true;
}
var $WfaRL = Java.loadClass('net.minecraft.resources.ResourceLocation');

function wfaCheck(e) {
  try {
    // our own from before today still have MCA's adventurer job: guild-hall and roadside ones we spawned
    if ($WfaMCA && e instanceof $WfaMCA && e.isAlive() && (e.persistentData.getBoolean('wf_guild_adv') || e.persistentData.getBoolean('wf_roaming_adv'))
      && wfaProfId(e) === 'mca:adventurer') wfaJob(e);
    if (!$WfaMCA || !(e instanceof $WfaMCA) || !e.isAlive() || !wfaRole(e)) return;
    wfaKit(e);
    wfaPublish(e);
    wfaRightHanded(e);
    if (wfaRole(e) === 'mca:mercenary' && e.persistentData.getBoolean('wf_adv_kit')) wfaNoIronSword(e);
    if ($WfaVp && e.persistentData.getString('wf_adv_archetype') === 'mage') {
      wfaGiveBook(e);   // mages kitted before books existed get one now
      WFA_MAGES[wfUuid(e)] = e;
    }
  } catch (err) { console.warn('[wf_mca_adventurers] kit: ' + err); }
}

// inns set the profession as the adventurer arrives, so look again a moment after they join the world
EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (!$WfaMCA || !(e instanceof $WfaMCA) || e.level.isClientSide()) return;
  wfaCheck(e);
  event.server.scheduleInTicks(40, function () { wfaCheck(e); });
});

// an adventurer's arrows hit harder with rank (Tinkers bow stats don't reach arrows shot by villagers)
EntityEvents.spawned('minecraft:arrow', function (event) {
  try {
    var o = event.entity.getOwner();
    if (!o || !$WfaMCA || !(o instanceof $WfaMCA) || !wfaRole(o)) return;
    var f = WFA_ARROW[String(o.persistentData.getString('wf_adv_rank'))];
    if (f && f !== 1) event.entity.setBaseDamage(event.entity.getBaseDamage() * f);
  } catch (err) { if (WFA_ALOG++ < 3) console.warn('[wf_mca_adventurers] arrow: ' + err); }
});
var WFA_ALOG = 0;

// a dead adventurer's kit goes with them
EntityEvents.death(function (event) {
  var e = event.entity;
  if (!$WfaMCA || !(e instanceof $WfaMCA) || !e.persistentData.getBoolean('wf_adv_kit')) return;
  try {
    var inv = e.getInventory();
    for (var i = 0; i < inv.getContainerSize(); i++) if (wfaIsKit(inv.getItem(i))) inv.setItem(i, $WfaEmpty);
    ['head', 'chest', 'legs', 'feet', 'mainhand', 'offhand'].forEach(function (s) {
      if (wfaIsKit(e.getItemBySlot(s))) e.setItemSlot(s, $WfaEmpty);
    });
    var sl = wfaSlot(e);
    if (sl && wfaIsKit(sl.getStackInSlot(0))) sl.setStackInSlot(0, $WfaEmpty);
  } catch (err) { console.warn('[wf_mca_adventurers] death: ' + err); }
});

// ---- the Adventurers' Guild keeps a couple of adventurers about ----
var WFA_GUILD_TARGET = 2;
function wfaProfId(v) {
  try { return String($WfaReg.VILLAGER_PROFESSION.getKey(v.getVillagerData().getProfession())); } catch (err) { return ''; }
}
var $WfaBP = Java.loadClass('net.minecraft.core.BlockPos');
var $WfaUp = Java.loadClass('net.minecraft.core.Direction').UP;
function wfaOpen(level, pos) {
  try { return level.getBlockState(pos).getCollisionShape(level, pos).isEmpty() && level.getFluidState(pos).isEmpty(); } catch (err) { return false; }
}
function wfaFloor(level, pos) {
  try { var st = level.getBlockState(pos); return !st.getCollisionShape(level, pos).isEmpty() && st.isFaceSturdy(level, pos, $WfaUp); } catch (err) { return false; }
}
// somewhere to stand on the customers' side of the registrar's counter: a free 2-high spot 3-8 blocks away on the
// registrar's floor, closest to the player who is about (the player stands in the hall, not behind the desk)
function wfaHallSpot(level, reg, player) {
  var rx = Math.floor(reg.getX()), ry = Math.floor(reg.getY()), rz = Math.floor(reg.getZ());
  if (!wfReadyAround(level, rx, rz, 9)) return null;   // never wait for land still being generated
  var px = player ? player.getX() : rx, pz = player ? player.getZ() : rz;
  var regToPlayer = Math.sqrt((px - rx) * (px - rx) + (pz - rz) * (pz - rz));
  var best = null, bestD = 1e9;
  for (var dy = 0; dy >= -1; dy--) {
    for (var dx = -8; dx <= 8; dx++) for (var dz = -8; dz <= 8; dz++) {
      var r2 = dx * dx + dz * dz;
      if (r2 < 9 || r2 > 64) continue;
      var x = rx + dx, y = ry + dy, z = rz + dz;
      if (!wfaOpen(level, new $WfaBP(x, y, z)) || !wfaOpen(level, new $WfaBP(x, y + 1, z)) || !wfaFloor(level, new $WfaBP(x, y - 1, z))) continue;
      var d = Math.sqrt((x + 0.5 - px) * (x + 0.5 - px) + (z + 0.5 - pz) * (z + 0.5 - pz));
      if (player && regToPlayer > 3 && d >= regToPlayer) continue;   // must be nearer the player than the desk is
      if (d < bestD) { bestD = d; best = [x + 0.5, y, z + 0.5]; }
    }
    if (best) return best;
  }
  return null;
}
function wfaSpawnAt(level, reg, player) {
  var spot = wfaHallSpot(level, reg, player);
  if (!spot) return;   // no room in front of the desk: skip rather than drop them behind it
  var type = $WfaEType.byString(Math.random() < 0.5 ? 'mca:male_villager' : 'mca:female_villager');
  if (!type.isPresent()) return;
  var e = type.get().create(level);
  if (!e) return;
  wfMoveTo(e, spot[0], spot[1], spot[2], Math.random() * 360, 0);
  try { e.finalizeSpawn(level, level.getCurrentDifficultyAt(reg.blockPosition()), $WfaSpawnType.EVENT, null); } catch (err) {}
  if (!wfaJob(e)) return;
  try { e.setDespawnDelay(0); } catch (err) {}
  e.persistentData.putBoolean('wf_guild_adv', true);
  level.addFreshEntity(e);
}
ServerEvents.tick(function (event) {
  var server = event.server;
  if (!$WfaMCA || server.tickCount % 1200 !== 0) return;
  var done = {};
  server.players.forEach(function (player) {
    try {
      var level = player.level;
      var regs = level.getEntitiesOfClass($WfaVillager, player.boundingBox.inflate(64));
      for (var i = 0; i < regs.size(); i++) {
        var reg = regs.get(i);
        if (wfaProfId(reg) !== 'kubejs:guild_registrar') continue;
        var key = wfUuid(reg);
        if (done[key]) continue;
        done[key] = true;
        var near = level.getEntitiesOfClass($WfaMCA, reg.boundingBox.inflate(24));
        var advs = 0;
        for (var j = 0; j < near.size(); j++) {
          var a = near.get(j);
          if (wfaRole(a) !== WFA_JOB) continue;
          advs++;
          // one of ours stuck behind the desk (spawned there before this fix): walk them round to the hall
          if (a.persistentData.getBoolean('wf_guild_adv') && a.distanceToSqr(reg) < 6.25) {
            var spot = wfaHallSpot(level, reg, player);
            if (spot) wfMoveTo(a, spot[0], spot[1], spot[2], Math.random() * 360, 0);
          }
        }
        if (advs < WFA_GUILD_TARGET) wfaSpawnAt(level, reg, player);
      }
    } catch (err) { console.warn('[wf_mca_adventurers] guild: ' + err); }
  });
});

// ---- hired adventurers: MCA turns them into mercenaries mid-life (hire), so sweep loaded ones every 10 s ----
ServerEvents.tick(function (event) {
  var server = event.server;
  if (!$WfaMCA || server.tickCount % 200 !== 100) return;
  server.players.forEach(function (player) {
    try {
      var near = player.level.getEntitiesOfClass($WfaMCA, player.boundingBox.inflate(64));
      for (var i = 0; i < near.size(); i++) {
        var v = near.get(i);
        var role = wfaRole(v);
        if (!role) continue;
        wfaKit(v);
        wfaPublish(v);   // picks up changes to the table after /reload, too
        wfaRightHanded(v);
        if (role === 'mca:mercenary' && v.persistentData.getBoolean('wf_adv_kit')) wfaNoIronSword(v);
        if ($WfaVp && v.persistentData.getString('wf_adv_archetype') === 'mage') WFA_MAGES[wfUuid(v)] = v;
      }
    } catch (err) { console.warn('[wf_mca_adventurers] sweep: ' + err); }
  });
});

// ---- mages cast: wf_core's wizard caster, driven for each loaded mage ----
function wfaMageTarget(e) {
  try {
    var t = e.getBrain().getMemory($WfaMem.ATTACK_TARGET);
    if (t && t.isPresent()) return t.get();
  } catch (err) {}
  var h = e.getLastHurtByMob();
  return h && h.isAlive() ? h : null;
}
ServerEvents.tick(function (event) {
  if (!$WfaVp) return;
  var tick = event.server.tickCount;
  Object.keys(WFA_MAGES).forEach(function (k) {
    var e = WFA_MAGES[k];
    try {
      if (!e || e.isRemoved() || !e.isAlive()) { delete WFA_MAGES[k]; return; }
      $WfaVp.tickCast(e);
      if (tick % 4 !== 0 || $WfaVp.isCasting(e)) return;
      // the caster reads the hand slots; hold a copy of the pack's book there while fighting (MCA clears the off hand
      // whenever it re-equips, so this is refreshed every time). No book in the pack: no spells, just the dagger.
      // nothing spell-ish in the hands (book copies from before, robe copies from the old book check)
      var held = e.getOffhandItem();
      if (held && !held.isEmpty() && $WfaISC && $WfaISC.isSpellContainer(held)) e.setItemSlot('offhand', $WfaEmpty);
      wfaWearBook(e);
      var book = wfaWornBook(e);
      if (!book) return;
      var target = wfaMageTarget(e);
      if (!target) return;
      // the caster reads the hands: lend it the worn book for this call only (set and cleared in the same tick, so
      // nothing is ever sent to the client and the mage is never seen holding it)
      e.setItemSlot('offhand', book.copy());
      try { $WfaVp.wizardAttackTick(e, target); } finally { e.setItemSlot('offhand', $WfaEmpty); }
    } catch (err) { delete WFA_MAGES[k]; console.warn('[wf_mca_adventurers] mage: ' + err); }
  });
});
// Leaving the world: drop the entity references so the old world can be freed.
ServerEvents.unloaded(function (event) { WFA_MAGES = {}; });

// ---- admin: /wfadv spawn <rank> [archetype]   /wfadv show   /wfadv roll <n> ----
var $WfaSAT = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType');
var $WfaIAT = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType');
function wfaTestSpawn(p, rankId, want) {
  var id = String(rankId).toUpperCase();
  if (wfaRankIndex(id) < 0) { p.tell(Text.red('ranks: F E D C B A S')); return; }
  var type = $WfaEType.byString(Math.random() < 0.5 ? 'mca:male_villager' : 'mca:female_villager');
  var level = p.level, e = type.get().create(level);
  wfMoveTo(e, p.getX() + 1.5, p.getY(), p.getZ(), 0, 0);
  e.persistentData.putString('wf_adv_rank', id);
  if (want) e.persistentData.putString('wf_adv_want', want);
  try { e.finalizeSpawn(level, level.getCurrentDifficultyAt(p.blockPosition()), $WfaSpawnType.EVENT, null); } catch (err) {}
  if (!wfaJob(e)) { p.tell(Text.red('the adventurer job is not registered: restart the game')); return; }
  try { e.setDespawnDelay(0); } catch (err) {}
  level.addFreshEntity(e);
  p.tell(Text.gray(id + ' Rank: ' + e.getName().getString()));
}
ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  function run(fn) {
    return function (ctx) {
      var p = ctx.source.getPlayer();
      if (!p) return 0;
      try { fn(p, ctx); } catch (err) { p.tell(Text.red('' + err)); console.warn('[wf_mca_adventurers] command: ' + err); }
      return 1;
    };
  }
  event.register(Commands.literal('wfadv').requires(function (s) { return s.hasPermission(2); })
    .then(Commands.literal('spawn').then(Commands.argument('rank', $WfaSAT.word())
      .executes(run(function (p, ctx) { wfaTestSpawn(p, $WfaSAT.getString(ctx, 'rank'), null); }))
      .then(Commands.argument('archetype', $WfaSAT.word()).executes(run(function (p, ctx) {
        wfaTestSpawn(p, $WfaSAT.getString(ctx, 'rank'), String($WfaSAT.getString(ctx, 'archetype')));
      })))))
    .then(Commands.literal('show').executes(run(function (p) {
      p.tell(Text.gray('you may hire up to ' + WFA_RANKS[wfaMaxHire(p)].id + ' Rank'));
      var near = p.level.getEntitiesOfClass($WfaMCA, p.boundingBox.inflate(16));
      for (var i = 0; i < near.size(); i++) {
        var v = near.get(i);
        if (!wfaRole(v)) continue;
        p.tell(Text.gray(v.getName().getString() + ': ' + WFA_RANKS[wfaRank(v)].id + ' Rank ' + v.persistentData.getString('wf_adv_archetype')
          + ', ' + wfaRole(v) + ', health ' + Math.round(v.getHealth()) + '/' + Math.round(v.getMaxHealth())));
      }
    })))
    .then(Commands.literal('roll').then(Commands.argument('n', $WfaIAT.integer(1, 100000)).executes(run(function (p, ctx) {
      var n = $WfaIAT.getInteger(ctx, 'n'), c = {}, list = WFA_RANKS.map(function (r) { return [r.id, r.weight]; });
      for (var i = 0; i < n; i++) { var id = wfaW(list); c[id] = (c[id] || 0) + 1; }
      p.tell(Text.gray(WFA_RANKS.map(function (r) { return r.id + ' ' + (c[r.id] || 0); }).join(', ')));
    })))));
});
