// WarFactions (WF6): bandits and deserters (after the Industrial Knights bandits). MCA Outlaws draws illagers as people,
// so every pillager and vindicator now dresses the part, wherever it spawns (outposts, patrols, raids, mansions, ruins):
//  - Pillagers are bandits: one padded Knights & Heraldry suit dyed whatever drab colour it was, a hood about half the
//    time, sometimes a torn cloak, and a bit of cheap scavenged metal (a pot helm, mail on the shoulders, a brigandine,
//    cuisses, gloves): one piece most of the time, two in the bandit ruin villages. Copper early, iron once the world is
//    older (day 20). Half keep a crossbow (a Tinkers one - wf_hostility shoots it); half carry a dagger, sword or hand axe.
//  - Vindicators are deserters, better kitted: a mail shirt (copper early, iron later) or a padded jack, a helm over a
//    mail or quilted coif, mail or brigandine on the shoulders/body, gloves, cuisses, a faded surcoat. Still light,
//    low-tier soldier's gear - no plate. A Tinkers sword, hand axe or cleaver (wfTcTool in wf_mob_gear.js).
// Raid captains keep their banner on the head. Plunderer crews (wf_plunderer_swap.js) keep their pirate outfit.
// Gear drops 5%. Named mobs (bounty elites) are left alone. Rhino: var only.
var WFB_STRUCTS = ['warfactions:ruin_village_plains_bandit', 'warfactions:ruin_village_taiga_bandit', 'warfactions:ruin_village_snowy_bandit'];
var WFB_CLOTH = [5917237, 7035710, 4866100, 4080694, 5592895, 4671303, 6181443, 3748907, 6972755, 4996912];
var WFB_SCRAPS = [
  // slot, group, copper pieces, iron pieces
  ['head', 'helm', ['wf_knights:copper_kettle_helm', 'wf_knights:copper_nasal_helm', 'wf_knights:copper_viking_helm', 'wf_knights:copper_morion'],
                   ['wf_knights:iron_kettle_helm', 'wf_knights:iron_nasal_helm', 'wf_knights:iron_viking_helm', 'wf_knights:iron_visorless_sallet']],
  ['head', 'helm', ['wf_knights:copper_kettle_helm', 'wf_knights:copper_nasal_helm'], ['wf_knights:iron_kettle_helm', 'wf_knights:iron_nasal_helm']],
  ['chest', 'shoulders', ['wf_knights:copper_mail_spaulders'], ['wf_knights:iron_mail_spaulders']],
  ['chest', 'body', ['wf_knights:copper_brigandine'], ['wf_knights:iron_brigandine']],
  ['chest', 'hands', ['knightsheraldry:leather_gloves'], ['knightsheraldry:mail_gloves']],
  ['legs', 'thighs', ['wf_knights:copper_brigandine_cuisses'], ['wf_knights:iron_brigandine_cuisses']]
];
var $WfbRegs = Java.loadClass('net.minecraft.core.registries.Registries');
var $WfbRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var $WfbPillager = Java.loadClass('net.minecraft.world.entity.monster.Pillager');
var $WfbVindicator = Java.loadClass('net.minecraft.world.entity.monster.Vindicator');

function wfbPick(list) { return list[Math.floor(Math.random() * list.length)]; }
function wfbWeighted(list) {
  var t = 0, i; for (i = 0; i < list.length; i++) t += list[i][1];
  var r = Math.random() * t; for (i = 0; i < list.length; i++) { r -= list[i][1]; if (r < 0) return list[i][0]; }
  return list[list.length - 1][0];
}
function wfbAttach(id, rgb) {
  return '{id:"' + id + '",count:1' + (rgb ? ',components:{"minecraft:dyed_color":{rgb:' + rgb + '}}' : '') + '}';
}
function wfbUnder(base, rgb, attachments) {
  var comps = [];
  if (attachments.length) comps.push('stoneycore:under_armor_contents={attachments:[' + attachments.join(',') + ']}');
  if (rgb) comps.push('minecraft:dyed_color={rgb:' + rgb + '}');
  return base + (comps.length ? '[' + comps.join(',') + ']' : '');
}
function wfbInBanditVillage(e) {
  try {
    var level = e.level, reg = level.registryAccess().registryOrThrow($WfbRegs.STRUCTURE), pos = e.blockPosition();
    if (!wfReady(level, e.getX(), e.getZ())) return false;
    for (var i = 0; i < WFB_STRUCTS.length; i++) {
      var s = reg.get($WfbRL.parse(WFB_STRUCTS[i]));
      if (s && level.structureManager()['getStructureWithPieceAt(net.minecraft.core.BlockPos,net.minecraft.world.level.levelgen.structure.Structure)'](pos, s).isValid()) return true;
    }
  } catch (err) {}
  return false;
}
function wfbDay(e) { try { return Math.floor(e.level.dayTime / 24000); } catch (err) { return 0; } }

var WFB_DESERTER_HELMS = [
  ['wf_knights:copper_kettle_helm', 'wf_knights:copper_nasal_helm', 'wf_knights:copper_visorless_sallet', 'wf_knights:copper_bascinet', 'wf_knights:copper_morion'],
  ['wf_knights:iron_kettle_helm', 'wf_knights:iron_nasal_helm', 'wf_knights:iron_visorless_sallet', 'wf_knights:iron_bascinet', 'wf_knights:iron_morion', 'wf_knights:iron_barbute']
];
var WFB_SURCOAT = [7351087, 3624282, 6031659, 5855577, 8282429, 3947580];

function wfbSet(e, slot, s) {
  try { e.setItemSlot(slot, Item.of(s)); } catch (err) { console.warn('[wf_bandits] ' + slot + ': ' + err); }
}
function wfbWeapon(e, late) {
  if (typeof wfTcTool !== 'function') return;
  var w = wfTcTool(wfbWeighted([['tconstruct:sword', 3], ['tconstruct:hand_axe', 3], ['tconstruct:dagger', 1], ['tconstruct:cleaver', 1]]),
    wfbWeighted(late ? [['tconstruct:iron', 3], ['tconstruct:bronze', 2], ['tconstruct:steel', 1]] : [['tconstruct:copper', 4], ['tconstruct:iron', 2], ['tconstruct:rock', 1]]),
    'tconstruct:wood');
  if (w) e.setItemSlot('mainhand', w);
}

// pillager: padded suit + 1 (bandit villages: 2) scavenged pieces
function wfbBandit(e, scraps, keepHead) {
  var late = wfbDay(e) >= 20;
  var cloth = wfbPick(WFB_CLOTH), dark = wfbPick(WFB_CLOTH);
  var att = { head: [], chest: [], legs: [], feet: [] };
  var used = {}, picked = 0, guard = 0;
  if (keepHead) used.helm = true;
  while (picked < scraps && guard++ < 20) {
    var s = wfbPick(WFB_SCRAPS);
    if (used[s[1]]) continue;
    used[s[1]] = true; picked++;
    var iron = Math.random() < (late ? 0.65 : 0.2);
    att[s[0]].push(wfbAttach(wfbPick(iron ? s[3] : s[2])));
  }
  // on the head it is a helm, or a hood, or nothing - never a hood pulled over a helm
  if (!used.helm && Math.random() < 0.5) att.head.push(wfbAttach(wfbPick(['knightsheraldry:hood', 'knightsheraldry:torn_hood']), dark));
  if (Math.random() < 0.25) att.chest.push(wfbAttach('knightsheraldry:torn_cloak', dark));
  [['head', 'knightsheraldry:quilted_coif', cloth, 0.8], ['chest', 'knightsheraldry:gambeson', cloth, 1.0],
   ['legs', 'knightsheraldry:gambeson_breeches', cloth, 0.95], ['feet', 'knightsheraldry:gambeson_boots', dark, 0.85]].forEach(function (p) {
    if (p[0] === 'head' && keepHead) return;
    // a slot carrying scavenged metal always has the padding under it
    if (!att[p[0]].length && Math.random() >= p[3]) return;
    wfbSet(e, p[0], wfbUnder(p[1], p[2], att[p[0]]));
  });
}

// vindicator: deserter - mail or padded base, a helm, two or three pieces of light armour, a faded surcoat
function wfbDeserter(e, keepHead) {
  var late = wfbDay(e) >= 20;
  var iron = function () { return Math.random() < (late ? 0.75 : 0.3); };
  var cloth = wfbPick(WFB_CLOTH), dark = wfbPick(WFB_CLOTH), coat = wfbPick(WFB_SURCOAT);
  var mat = function (m) { return m ? 'iron' : 'copper'; };
  // head: helm over a mail coif (55%) or a quilted coif
  if (!keepHead) {
    var helm = Math.random() < 0.85 ? [wfbAttach(wfbPick(WFB_DESERTER_HELMS[iron() ? 1 : 0]))] : [];
    if (!helm.length) helm.push(wfbAttach(wfbPick(['knightsheraldry:hood', 'knightsheraldry:torn_hood']), dark));
    if (Math.random() < 0.55) wfbSet(e, 'head', wfbUnder('wf_knights:' + mat(iron()) + '_mail_coif', null, helm));
    else wfbSet(e, 'head', wfbUnder('knightsheraldry:quilted_coif', cloth, helm));
  }
  // body: mail shirt (60%) or padded jack, with 2 of: brigandine / mail spaulders / gloves; surcoat 65%, else cloak 20%
  var chest = [];
  var bits = [['body', function (m) { return 'wf_knights:' + mat(m) + '_brigandine'; }],
              ['shoulders', function (m) { return 'wf_knights:' + mat(m) + '_mail_spaulders'; }],
              ['hands', function (m) { return m ? 'knightsheraldry:mail_gloves' : 'knightsheraldry:leather_gloves'; }]];
  var take = 2, used = {}, g = 0;
  while (take > 0 && g++ < 20) { var b = wfbPick(bits); if (used[b[0]]) continue; used[b[0]] = true; take--; chest.push(wfbAttach(b[1](iron()))); }
  if (Math.random() < 0.65) chest.push(wfbAttach('knightsheraldry:surcoat_sleeveless', coat));
  else if (Math.random() < 0.2) chest.push(wfbAttach('knightsheraldry:torn_cloak', dark));
  if (Math.random() < 0.6) wfbSet(e, 'chest', wfbUnder('wf_knights:' + mat(iron()) + '_hauberk', null, chest));
  else wfbSet(e, 'chest', wfbUnder('knightsheraldry:gambeson', cloth, chest));
  // legs: mail breeches (35%) or padded breeches with brigandine cuisses (50%)
  if (Math.random() < 0.35) wfbSet(e, 'legs', wfbUnder('wf_knights:' + mat(iron()) + '_mail_breeches', null, []));
  else wfbSet(e, 'legs', wfbUnder('knightsheraldry:gambeson_breeches', cloth,
    Math.random() < 0.5 ? [wfbAttach('wf_knights:' + mat(iron()) + '_brigandine_cuisses')] : []));
  // feet: mail boots (30%) or padded boots
  if (Math.random() < 0.3) wfbSet(e, 'feet', wfbUnder('wf_knights:' + mat(iron()) + '_mail_boots', null, []));
  else wfbSet(e, 'feet', wfbUnder('knightsheraldry:gambeson_boots', dark, []));
  wfbWeapon(e, late);
}

// 2026-12-14 (user): not every bandit carries a crossbow - half fight hand to hand with a Tinkers dagger,
// sword or hand axe (pillagers melee anything that isn't a crossbow: wf_core / wf_tweaks melee goal).
function wfbBanditWeapon(e, late) {
  if (typeof wfTcTool !== 'function' || Math.random() >= 0.5) return;
  var w = wfTcTool(wfbWeighted([['tconstruct:dagger', 4], ['tconstruct:sword', 3], ['tconstruct:hand_axe', 3]]),
    wfbWeighted(late ? [['tconstruct:iron', 3], ['tconstruct:copper', 2], ['tconstruct:bronze', 1]] : [['tconstruct:copper', 3], ['tconstruct:rock', 2], ['tconstruct:flint', 2], ['tconstruct:iron', 1]]),
    'tconstruct:wood');
  if (w) e.setItemSlot('mainhand', w);
}

function wfbGear(e) {
  var keepHead = !e.getItemBySlot('head').isEmpty(); // raid captain's banner
  if (e instanceof $WfbVindicator) wfbDeserter(e, keepHead);
  else {
    wfbBandit(e, wfbInBanditVillage(e) ? 2 : (Math.random() < 0.7 ? 1 : 0), keepHead);
    wfbBanditWeapon(e, wfbDay(e) >= 20);
  }
  ['head', 'chest', 'legs', 'feet', 'mainhand'].forEach(function (s) {
    if (s === 'head' && keepHead) return;
    try { e.setDropChance(s, 0.05); } catch (err) {}
  });
}

// 12-30: the captain of a bandit village (wf_ruin_villages.js): full iron over mail, a red surcoat, a good blade
function wfbCaptain(e) {
  wfbSet(e, 'head', wfbUnder('wf_knights:iron_mail_coif', null, [wfbAttach(wfbPick(['wf_knights:iron_barbute', 'wf_knights:iron_bascinet', 'wf_knights:iron_visorless_sallet']))]));
  wfbSet(e, 'chest', wfbUnder('wf_knights:iron_hauberk', null, [wfbAttach('wf_knights:iron_brigandine'), wfbAttach('wf_knights:iron_mail_spaulders'),
    wfbAttach('knightsheraldry:mail_gloves'), wfbAttach('knightsheraldry:surcoat_sleeveless', 9313051)]));
  wfbSet(e, 'legs', wfbUnder('knightsheraldry:gambeson_breeches', wfbPick(WFB_CLOTH), [wfbAttach('wf_knights:iron_brigandine_cuisses')]));
  wfbSet(e, 'feet', wfbUnder('wf_knights:iron_mail_boots', null, []));
  if (typeof wfTcTool === 'function') {
    var w = wfTcTool(wfbWeighted([['tconstruct:sword', 2], ['tconstruct:cleaver', 1]]), wfbWeighted([['tconstruct:bronze', 2], ['tconstruct:steel', 1]]), 'tconstruct:wood');
    if (w) e.setItemSlot('mainhand', w);
  }
  ['head', 'chest', 'legs', 'feet', 'mainhand'].forEach(function (s) { try { e.setDropChance(s, 0.05); } catch (err) {} });
}

EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (!(e instanceof $WfbPillager) && !(e instanceof $WfbVindicator)) return;
  if (e.level.isClientSide() || e.hasCustomName()) return;
  var pd = e.persistentData;
  // v2 (2026-12-12): all illagers, not just the bandit villages; ones geared by v1 already wear a chest piece
  if (pd.getBoolean('wf_bandit_v2')) return;
  pd.putBoolean('wf_bandit_v2', true);
  if (pd.getBoolean('wf_from_plunderer')) return;
  if (!e.getItemBySlot('chest').isEmpty()) return;
  try { wfbGear(e); } catch (err) { console.warn('[wf_bandits] ' + err); }
});
