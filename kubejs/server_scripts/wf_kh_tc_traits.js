// WarFactions (WF6): the Knights & Heraldry armour made from Tinkers' materials (wf_kh_tc_armor.js) gets the armour
// trait that material has on Tinkers' own plate armour. K&H pieces are not Tinkers tools, so Tinkers cannot run its
// modifiers on them; this script re-creates each trait. Tooltips: client_scripts/wf_kh_tc_traits_tooltip.js.
//
// Level = number of armour slots (head, chest, legs, feet) that hold the metal, as the worn mail piece or as a plate
// attached to it, so a full set is level 4, like four pieces of Tinkers armour.
// Protection points work like Tinkers' (and vanilla Protection): 4% less damage per point, at most 12 points (12-26, was 20).
//
// CAPS (12-26, user: "whatever ones we think could get totally out of hand, maybe we just cap them"). One suit holds up to
// 15 metal pieces (chest alone: mail + 7 plates), and one slot can hold several metals, so mixes could pile up. The rule:
// no mix does more than the best full set of one metal does.
//   protection points   12 together (48% less damage) = a full set of obsidian, seared stone or gold against its own damage
//   armour toughness    +8 together; bronze, skyjade and zanite count per SLOT now (they counted every piece: up to +30)
//   thrown back         brass + stormforged together 4 levels
//   higher jumps        gravitite + stratus together 4 levels
//   crop growth         24 growth ticks a second together
//
//   cobalt          Melee Protection   2 points per level against direct hits from a mob or player
//   obsidian        Blast Protection   3 points per level against explosions
//   seared stone    Fire Protection    3 points per level against fire; burning wears off faster
//   scorched stone  Scorch Protection  1.25 points per level against fire-immune attackers; burning wears off faster
//   hepatizon       Recurrent          each hit adds a stack (max 4) for 5 s per level: 0.5 point per level per stack
//   manyullyn       Warded             at full health, damage after armour -0.5 per level, down to at least 1
//   knightslime     Overshield         1.25 points per level against everything
//   amethyst bronze Crystalstrike      +5% attack speed per level, bad effects last 5% longer per level
//   lead            Heavy              +0.1 knockback resistance per level
//   pig iron        Tasty              when you are hungry you nibble your armour: +1 food per level, 10 durability
//   rose gold       Enhanced           (no upgrade slots on K&H armour) stand-in: +0.5 luck per level
//   slime metals    Overslime          the living slime mends its pieces: knightslime and cinderslime 1, slimesteel
//                   (+Overcast/Overlord/Overburn)   (Overcast) and queen's slime (Overlord) 2 durability every 5 s;
//                                                   cinderslime (Overburn) 3x while burning or in lava
//
// The pack's other metals (wf_knights pieces, and K&H's own dark_/golden_ plate) get the trait Tinkers gives that metal
// on its armour where Tinkers has one, and a trait of their own otherwise:
//   copper          Depth Protection   1.25 points per level, full strength 32 blocks below sea level, none at sea level
//   bronze          Maintained         +2 armour toughness per slot at full durability, fading to 0 at half
//   silver          Consecrated        1.25 points per level against undead attackers
//   electrum        Shock              attackers standing in water: 20% chance per level (in rain 10%) of a 2-5 damage
//                                      shock, costing an electrum piece 1 durability
//   gilded steel    Regal (own)        +1 toughness per level; 3 points per level against magic, bad effects 5%
//                                      shorter per level
//   darkened steel  Ductile + Projectile Protection   +1 toughness per level; 2 points per level against projectiles,
//                                      +0.05 knockback resistance per level
//   brass           Resonant (own)     melee attackers are thrown back, 0.3 strength per level
//   platinum        Untarnished (own)  bad effects 5% shorter per level (12-21)
//   zinc            Galvanized (own)   the zinc shrugs off wear: each zinc piece mends 1 durability every 15 s
//   steel           Ductile            +1 armour toughness per level (K&H's plain pieces, which the pack names Steel)
//   iron            Projectile Protection   2 points per level against projectiles (Tinkers' iron plate)
//   gold            Magic Protection   3 points per level against magic (Tinkers' gold plate; its Golden/piglin part
//                                      is not re-created)
//   diamond         Unbreakable (own)  12-22 (user; Fortunate's Fortune/Looting was too strong): a hit from a mob or
//                                      player is deflected - no damage at all - 1.25% of the time per level (5% with a
//                                      full set), and each diamond piece shrugs off the wear of a hit 6.25% of the
//                                      time per level (25% with a full set)
//   netherite       Fireproof (own)    25% less fire and lava damage per piece; a full set is immune to fire and
//                                      burning (12-12: replaced Brilliant/Ancient's flat cuts, which were too strong)
//   Aether metals (12-16; the Aether's own set abilities are not carried over, these stand in for them):
//   zanite          Tempered (own)     +2 armour toughness per slot once it is worn to half durability, growing from 0
//                                      at full (zanite gets better with use)
//   skyjade         Brittle (own)      the reverse: +2 toughness per slot at full durability, fading to 0 at half
//   gravitite       Ascension          +0.04 jump strength and +1 block of safe fall per level
//   stratus         Ascension          the same as gravitite
//   neptune         Tidal (own)        per level: +25% water movement (a full set moves like on land), +0.5 oxygen
//                                      bonus, +0.2 underwater mining speed (a full set mines as fast as on land)
//   valkyrie        Featherfall (own)  25% less fall damage and +2 blocks of safe fall per level; a full set: none
//   phoenix         Fireproof          as netherite: 25% less fire and lava damage per piece, a full set is immune
//   stormforged     Gale (own)         melee attackers are thrown back, 0.3 strength per level (as brass)
//   Mystical Agriculture metals: Fertile (own) - crops near you grow faster. Every second each piece gives that many
//                   growth ticks to random crops within 5 blocks: inferium 1, prudentium 2, tertium 3, imperium 4,
//                   supremium 5, awakened supremium 6 (a full awakened supremium set: 24 a second)
// Rhino: var only; every constructor call has a single constructor of that length.

var WFT_METALS = ['amethyst_bronze', 'cinderslime', 'cobalt', 'hepatizon', 'knightslime', 'manyullyn', 'obsidian',
  'pig_iron', 'queens_slime', 'rose_gold', 'slimesteel', 'seared_stone', 'scorched_stone', 'lead'];
// the pack's own metals (wf_knights prefixes; gilded/darkened also cover K&H's golden_/dark_ items)
var WFT_METALS2 = ['copper', 'bronze', 'silver', 'electrum', 'gilded_steel', 'darkened_steel', 'brass', 'zinc', 'iron', 'gold',
  'diamond', 'netherite', 'zanite', 'gravitite', 'skyjade', 'neptune', 'valkyrie', 'phoenix', 'stratus', 'stormforged', 'inferium', 'prudentium', 'tertium', 'imperium', 'supremium', 'awakened_supremium', 'platinum'];   // 12-14: insanium armour removed
var WFT_FERTILE = { inferium: 1, prudentium: 2, tertium: 3, imperium: 4, supremium: 5, awakened_supremium: 6 };
var WFT_KH = [['knightsheraldry:golden_', 'gilded_steel'], ['knightsheraldry:dark_', 'darkened_steel'],
  ['wf_knights:golden_', 'gilded_steel'], ['wf_knights:dark_', 'darkened_steel']];
// K&H's own plain metal pieces are steel (lang renames them 'Steel X'); cloth, leather and weapons are not listed
var WFT_STEEL = {};
['knightsheraldry:aragonese_sallet', 'knightsheraldry:armet', 'knightsheraldry:armet_2', 'knightsheraldry:aventail', 'knightsheraldry:barbute', 'knightsheraldry:bascinet'].forEach(function (i) { WFT_STEEL[i] = true; });
['knightsheraldry:black_sallet', 'knightsheraldry:black_sallet_bevor', 'knightsheraldry:brigandine', 'knightsheraldry:brigandine_cuisses', 'knightsheraldry:brigandine_harness', 'knightsheraldry:brigandine_spaulders'].forEach(function (i) { WFT_STEEL[i] = true; });
['knightsheraldry:brigandine_spaulders_besagews', 'knightsheraldry:burgonet', 'knightsheraldry:burgonet_falling_buffe', 'knightsheraldry:cage', 'knightsheraldry:close_helm', 'knightsheraldry:frogmouth'].forEach(function (i) { WFT_STEEL[i] = true; });
['knightsheraldry:gauntlet', 'knightsheraldry:great_armet', 'knightsheraldry:great_armet_2', 'knightsheraldry:great_bascinet', 'knightsheraldry:great_helm', 'knightsheraldry:great_helm_2'].forEach(function (i) { WFT_STEEL[i] = true; });
['knightsheraldry:great_houndskul_bascinet', 'knightsheraldry:greaves', 'knightsheraldry:hauberk', 'knightsheraldry:houndskull', 'knightsheraldry:kettle_helm', 'knightsheraldry:mail_boots'].forEach(function (i) { WFT_STEEL[i] = true; });
['knightsheraldry:mail_breeches', 'knightsheraldry:mail_coif', 'knightsheraldry:mail_gloves', 'knightsheraldry:mail_spaulders', 'knightsheraldry:mail_spaulders_besagews', 'knightsheraldry:maximillian_cuirass'].forEach(function (i) { WFT_STEEL[i] = true; });
['knightsheraldry:maximillian_helmet', 'knightsheraldry:morion', 'knightsheraldry:nasal_helm', 'knightsheraldry:plackart', 'knightsheraldry:plate_cuirass', 'knightsheraldry:plate_cuisses'].forEach(function (i) { WFT_STEEL[i] = true; });
['knightsheraldry:plate_harness', 'knightsheraldry:plate_spaulders', 'knightsheraldry:plate_spaulders_besagews', 'knightsheraldry:plate_spaulders_besagews_rimmed', 'knightsheraldry:plate_spaulders_rimmed', 'knightsheraldry:sabatons'].forEach(function (i) { WFT_STEEL[i] = true; });
['knightsheraldry:sallet', 'knightsheraldry:sallet_bevor', 'knightsheraldry:savoyard', 'knightsheraldry:tassets', 'knightsheraldry:viking_helm', 'knightsheraldry:visored_barbute'].forEach(function (i) { WFT_STEEL[i] = true; });
['knightsheraldry:visored_bascinet', 'knightsheraldry:visored_morion', 'knightsheraldry:visorless_sallet', 'knightsheraldry:xiiii_plate_breastplate', 'knightsheraldry:xiiii_plate_cuirass'].forEach(function (i) { WFT_STEEL[i] = true; });

var WFT_SLIME = { knightslime: 1, cinderslime: 1, slimesteel: 2, queens_slime: 2 };
var WFT_SLOTS = ['head', 'chest', 'legs', 'feet'];
var WFT_ATTR = [
  ['platinum', 'tconstruct:generic.bad_effect_duration_multiplier', 'warfactions:tc_untarnished', -0.05, 'add_multiplied_total'],
  // [metal, attribute, id, amount per level, operation]
  ['amethyst_bronze', 'minecraft:generic.attack_speed', 'warfactions:tc_crystalstrike_speed', 0.05, 'add_multiplied_total'],
  ['amethyst_bronze', 'tconstruct:generic.bad_effect_duration_multiplier', 'warfactions:tc_crystalstrike_effects', 0.05, 'add_multiplied_total'],
  ['lead', 'minecraft:generic.knockback_resistance', 'warfactions:tc_heavy', 0.1, 'add_value'],
  ['rose_gold', 'minecraft:generic.luck', 'warfactions:tc_enhanced', 0.5, 'add_value'],
  ['gilded_steel', 'minecraft:generic.armor_toughness', 'warfactions:tc_ductile_gilded', 1.0, 'add_value'],
  ['gilded_steel', 'tconstruct:generic.bad_effect_duration_multiplier', 'warfactions:tc_magic_protection', -0.05, 'add_multiplied_total'],
  ['darkened_steel', 'minecraft:generic.armor_toughness', 'warfactions:tc_ductile_darkened', 1.0, 'add_value'],
  ['darkened_steel', 'minecraft:generic.knockback_resistance', 'warfactions:tc_projectile_protection', 0.05, 'add_value'],
  ['steel', 'minecraft:generic.armor_toughness', 'warfactions:tc_ductile_steel', 1.0, 'add_value'],
  ['gravitite', 'minecraft:generic.jump_strength', 'warfactions:tc_ascension_jump', 0.04, 'add_value'],
  ['gravitite', 'minecraft:generic.safe_fall_distance', 'warfactions:tc_ascension_fall', 1.0, 'add_value'],
  ['stratus', 'minecraft:generic.jump_strength', 'warfactions:tc_ascension_jump_stratus', 0.04, 'add_value'],
  ['stratus', 'minecraft:generic.safe_fall_distance', 'warfactions:tc_ascension_fall_stratus', 1.0, 'add_value'],
  ['neptune', 'minecraft:generic.water_movement_efficiency', 'warfactions:tc_tidal_move', 0.25, 'add_value'],
  ['neptune', 'minecraft:generic.oxygen_bonus', 'warfactions:tc_tidal_air', 0.5, 'add_value'],
  ['neptune', 'minecraft:player.submerged_mining_speed', 'warfactions:tc_tidal_mine', 0.2, 'add_value'],
  ['valkyrie', 'minecraft:generic.fall_damage_multiplier', 'warfactions:tc_featherfall', -0.25, 'add_multiplied_total'],
  ['valkyrie', 'minecraft:generic.safe_fall_distance', 'warfactions:tc_featherfall_safe', 2.0, 'add_value']
];

var WFT_MAX_POINTS = 12;
var WFT_MAX_TOUGHNESS = 8;
var WFT_MAX_LEVEL = 4;
var WFT_MAX_GROW = 24;

var WFT_J = {};
var WFT_WARNED = {};
function wftWarnOnce(k, e) { if (!WFT_WARNED[k]) { WFT_WARNED[k] = true; console.warn('[wf_kh_tc_traits] ' + k + ': ' + e); } }
function wftJava() {
  if (WFT_J.ok !== undefined) return WFT_J.ok;
  try {
    var RL = Java.loadClass('net.minecraft.resources.ResourceLocation');
    var REG = Java.loadClass('net.minecraft.core.registries.Registries');
    var TAG = Java.loadClass('net.minecraft.tags.TagKey');
    var dt = function (s) { return TAG.create(REG.DAMAGE_TYPE, RL.parse(s)); };
    WFT_J.melee = dt('tconstruct:protection/melee');
    WFT_J.blast = dt('tconstruct:protection/blast');
    WFT_J.fire = dt('tconstruct:protection/fire');
    WFT_J.isFire = dt('minecraft:is_fire');
    WFT_J.magic = dt('tconstruct:protection/magic');
    WFT_J.projectile = dt('tconstruct:protection/projectile');
    WFT_J.undead = TAG.create(REG.ENTITY_TYPE, RL.parse('minecraft:undead'));
    WFT_J.bypassEnch = dt('minecraft:bypasses_enchantments');
    WFT_J.bypassInv = dt('minecraft:bypasses_invulnerability');
    WFT_J.comp = Java.loadClass('banduty.stoneycore.data.SCDataComponents').UNDER_ARMOR_CONTENTS;
    WFT_J.Contents = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.UnderArmorContents');
    WFT_J.List = Java.loadClass('java.util.ArrayList');
    WFT_J.BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    WFT_J.crops = TAG.create(REG.BLOCK, RL.parse('minecraft:crops'));
    WFT_J.ok = true;
  } catch (e) {
    console.warn('[wf_kh_tc_traits] setup failed: ' + e);
    WFT_J.ok = false;
  }
  return WFT_J.ok;
}

function wftMetal(stack) {
  if (!stack || stack.isEmpty()) return null;
  var id = String(stack.id);
  for (var k = 0; k < WFT_KH.length; k++) if (id.indexOf(WFT_KH[k][0]) === 0) return WFT_KH[k][1];
  if (WFT_STEEL[id]) return 'steel';
  if (id.indexOf('wf_knights:') !== 0) return null;
  for (var i = 0; i < WFT_METALS.length; i++) if (id.indexOf('wf_knights:' + WFT_METALS[i] + '_') === 0) return WFT_METALS[i];
  for (var j = 0; j < WFT_METALS2.length; j++) if (id.indexOf('wf_knights:' + WFT_METALS2[j] + '_') === 0) return WFT_METALS2[j];
  return null;
}

function wftAttachments(stack) {
  try {
    var c = stack.get(WFT_J.comp.get());
    return c ? c.attachments() : null;
  } catch (e) { return null; }
}

// levels: {metal: number of slots holding it}
function wftLevels(entity) {
  var lv = {};
  if (!wftJava()) return lv;
  WFT_SLOTS.forEach(function (slot) {
    var stack = entity.getItemBySlot(slot);
    if (stack.isEmpty()) return;
    var seen = {};
    var m = wftMetal(stack);
    if (m) seen[m] = true;
    var att = wftAttachments(stack);
    if (att) for (var i = 0; i < att.size(); i++) { var a = wftMetal(att.get(i)); if (a) seen[a] = true; }
    for (var k in seen) lv[k] = (lv[k] || 0) + 1;
  });
  return lv;
}

// Change the damage of every worn piece of a metal by delta (negative = repair). Returns how many pieces changed.
// limit: stop after this many pieces. Never breaks a piece (stops at 1 durability left).
function wftAdjust(entity, metal, delta, limit) {
  var n = 0;
  if (!wftJava()) return 0;
  WFT_SLOTS.forEach(function (slot) {
    if (limit && n >= limit) return;
    var stack = entity.getItemBySlot(slot);
    if (stack.isEmpty()) return;
    if (wftMetal(stack) === metal && stack.isDamageableItem()) {
      var d = Math.max(0, Math.min(stack.getMaxDamage() - 1, stack.getDamageValue() + delta));
      if (d !== stack.getDamageValue()) { stack.setDamageValue(d); n++; }
    }
    if (limit && n >= limit) return;
    var att = wftAttachments(stack);
    if (!att || att.size() === 0) return;
    var list = new WFT_J.List();
    var changed = false;
    for (var i = 0; i < att.size(); i++) {
      var a = att.get(i);
      if ((!limit || n < limit) && wftMetal(a) === metal && a.isDamageableItem()) {
        var ad = Math.max(0, Math.min(a.getMaxDamage() - 1, a.getDamageValue() + delta));
        if (ad !== a.getDamageValue()) { a = a.copy(); a.setDamageValue(ad); changed = true; n++; }
      }
      list.add(a);
    }
    if (changed) {
      try { wfSetComp(stack, WFT_J.comp.get(), new WFT_J.Contents(list)); } catch (e) { console.warn('[wf_kh_tc_traits] ' + e); }
    }
  });
  return n;
}

// Sum over the worn slots of fn(piece), averaged over the pieces of that metal in the slot: a slot counts once, however
// many plates it holds.
function wftPerSlot(entity, metal, fn) {
  var total = 0;
  if (!wftJava()) return 0;
  WFT_SLOTS.forEach(function (slot) {
    var stack = entity.getItemBySlot(slot);
    if (stack.isEmpty()) return;
    var sum = 0, n = 0;
    if (wftMetal(stack) === metal) { sum += fn(stack); n++; }
    var att = wftAttachments(stack);
    if (att) for (var i = 0; i < att.size(); i++) if (wftMetal(att.get(i)) === metal) { sum += fn(att.get(i)); n++; }
    if (n > 0) total += sum / n;
  });
  return total;
}
// +2 toughness at full durability, fading to 0 at half (bronze, skyjade)
function wftFresh(p) {
  if (!p.isDamageableItem() || p.getMaxDamage() <= 0) return 2;
  var half = p.getMaxDamage() * 0.5, left = p.getMaxDamage() - p.getDamageValue();
  return 2 * Math.max(0, (left - half) / half);
}
// the reverse: 0 at full, +2 from half durability down (zanite)
function wftWorn(p) {
  if (!p.isDamageableItem() || p.getMaxDamage() <= 0) return 0;
  return 2 * Math.min(1, p.getDamageValue() / (p.getMaxDamage() * 0.5));
}

// diamond, Unbreakable: remember how worn each diamond piece is before the hit lands; a tick later every piece that
// lost durability gets it back 6.25% of the time per level (25% with a full set). Mail pieces only (a diamond plate attached to other mail counts for
// the level but keeps wearing).
var WFT_DEFLECT_PER_LEVEL = 0.0125;
var WFT_NO_WEAR_PER_LEVEL = 0.0625;
function wftUnbreakable(entity, level) {
  try {
    var before = [];
    var chance = WFT_NO_WEAR_PER_LEVEL * level;
    WFT_SLOTS.forEach(function (slot) {
      var stack = entity.getItemBySlot(slot);
      if (!stack.isEmpty() && wftMetal(stack) === 'diamond' && stack.isDamageableItem()) before.push([slot, String(stack.id), stack.getDamageValue()]);
    });
    if (before.length === 0) return;
    var server = entity.server;
    if (!server) return;
    server.scheduleInTicks(1, function () {
      try {
        if (!entity.isAlive()) return;
        for (var i = 0; i < before.length; i++) {
          var now = entity.getItemBySlot(before[i][0]);
          if (now.isEmpty() || String(now.id) !== before[i][1]) continue;
          if (now.getDamageValue() > before[i][2] && Math.random() < chance) now.setDamageValue(before[i][2]);
        }
      } catch (e) { wftWarnOnce('unbreakable', e); }
    });
  } catch (e) { wftWarnOnce('unbreakable', e); }
}

// ---------------------------------------------------------------- damage
EntityEvents.beforeHurt(function (event) {
  var entity = event.entity;
  if (!entity || !entity.isLiving() || !wftJava()) return;
  var lv = wftLevels(entity);
  var any = false;
  for (var k in lv) { any = true; break; }
  if (!any) return;
  var src = event.source;
  var dmg = event.damage;
  if (src.is(WFT_J.bypassEnch) || src.is(WFT_J.bypassInv)) return;
  var attacker = wfGet(src, 'Entity', 'actual', 'causingEntity');
  var direct = wfGet(src, 'DirectEntity', 'immediate');
  var pts = 0;
  // diamond, Unbreakable: deflect the hit, or at least keep the diamond pieces from wearing
  if (lv.diamond) {
    if (attacker && attacker !== entity && Math.random() < WFT_DEFLECT_PER_LEVEL * lv.diamond) {
      try { entity.level.playSound(null, entity.x, entity.y, entity.z, 'minecraft:block.amethyst_block.hit', 'players', 0.9, 0.7); } catch (e) {}
      event.cancel();
      return;
    }
    wftUnbreakable(entity, lv.diamond);
  }
  if (lv.cobalt && attacker && direct === attacker && src.is(WFT_J.melee)) pts += 2 * lv.cobalt;
  if (lv.obsidian && src.is(WFT_J.blast)) pts += 3 * lv.obsidian;
  if (lv.seared_stone && src.is(WFT_J.fire)) pts += 3 * lv.seared_stone;
  if (lv.scorched_stone && attacker && attacker.fireImmune()) pts += 1.25 * lv.scorched_stone;
  if (lv.knightslime) pts += 1.25 * lv.knightslime;
  if (lv.copper) {
    var depth = Math.max(0, Math.min(1, (64 - entity.y) / 32));
    pts += 1.25 * lv.copper * depth;
  }
  if (lv.silver && attacker && attacker.isLiving() && attacker.isUndead()) pts += 1.25 * lv.silver;
  if (lv.gilded_steel && src.is(WFT_J.magic)) pts += 3 * lv.gilded_steel;
  if (lv.darkened_steel && src.is(WFT_J.projectile)) pts += 2 * lv.darkened_steel;
  if (lv.iron && src.is(WFT_J.projectile)) pts += 2 * lv.iron;
  if (lv.gold && src.is(WFT_J.magic)) pts += 3 * lv.gold;
  if (attacker && attacker.isLiving() && attacker !== entity) {
    // electrum: shock attackers standing in water (or rain)
    if (lv.electrum) {
      var wet = attacker.isInWater() ? 0.2 : (attacker.level.isRainingAt(attacker.blockPosition()) ? 0.1 : 0);
      if (wet > 0 && Math.random() < wet * lv.electrum) {
        try {
          attacker.hurt(entity.damageSources().thorns(entity), 2 + Math.random() * 3);
          wftAdjust(entity, 'electrum', 1, 1);
        } catch (e) {}
      }
    }
    // brass: melee attackers are thrown back
    // stormforged, Gale: the same push
    var push = Math.min(WFT_MAX_LEVEL, (lv.brass || 0) + (lv.stormforged || 0));
    if (push > 0 && direct === attacker && src.is(WFT_J.melee)) {
      try { attacker.knockback(0.3 * push, entity.x - attacker.x, entity.z - attacker.z); } catch (e) {}
    }
  }
  var pd = entity.persistentData;
  var now = wfGameTime(entity.level);
  if (lv.hepatizon) {
    var stacks = pd.getLong('wf_tc_rec_until') > now ? pd.getInt('wf_tc_rec_stacks') : 0;
    pts += 0.5 * lv.hepatizon * stacks;
    pd.putInt('wf_tc_rec_stacks', Math.min(4, stacks + 1));
    pd.putLong('wf_tc_rec_until', now + 100 * lv.hepatizon);
  }
  if (pts > 0) dmg = dmg * (1 - Math.min(WFT_MAX_POINTS, pts) * 0.04);
  // netherite, Fireproof: 25% less fire/lava damage per piece, none at all with a full set
  // phoenix (12-16) is fireproof the same way
  var proof = Math.max(lv.netherite || 0, lv.phoenix || 0);
  if (proof > 0 && src.is(WFT_J.isFire)) {
    if (proof >= 4) { event.cancel(); return; }
    dmg = dmg * (1 - 0.25 * proof);
  }
  if (lv.manyullyn && entity.getHealth() >= entity.getMaxHealth() && dmg > 1) dmg = Math.max(1, dmg - 0.5 * lv.manyullyn);
  if (dmg !== event.damage) event.setDamage(dmg);
});

// ---------------------------------------------------------------- worn effects (players, once a second)
function wftSetAttr(player, a, level) {
  try { player.removeAttribute(a[1], a[2]); } catch (e) {}
  if (level !== 0) {
    try { player.modifyAttribute(a[1], a[2], a[3] * level, a[4]); } catch (e) { console.warn('[wf_kh_tc_traits] ' + a[1] + ': ' + e); }
  }
}

// 2027-01-01: this read player.age, which this KubeJS calls tickCount: the value was undefined and the whole handler never ran.
PlayerEvents.tick(function (event) {
  var player = event.player;
  if (player.tickCount % 20 !== 0 || player.level.isClientSide()) return;
  var lv = wftLevels(player);
  var pd = player.persistentData;

  // gravitite and stratus share one trait: together they count as one full set at most
  if (lv.stratus) lv.stratus = Math.min(lv.stratus, WFT_MAX_LEVEL - (lv.gravitite || 0));

  // bronze (Maintained), skyjade (Brittle) and zanite (Tempered): up to +2 toughness per slot (rounded to 0.25)
  var maint = 0;
  if (lv.bronze) maint += wftPerSlot(player, 'bronze', wftFresh);
  if (lv.skyjade) maint += wftPerSlot(player, 'skyjade', wftFresh);
  if (lv.zanite) maint += wftPerSlot(player, 'zanite', wftWorn);
  // the toughness of all traits together stops at WFT_MAX_TOUGHNESS; the steels' share is in WFT_ATTR, so this modifier
  // carries the rest, and goes below 0 when the three steels alone are over it
  var ductile = (lv.steel || 0) + (lv.gilded_steel || 0) + (lv.darkened_steel || 0);
  maint = Math.min(WFT_MAX_TOUGHNESS, ductile + maint) - ductile;
  maint = Math.round(maint * 4) / 4;

  // attributes: only touch them when the levels change
  var sig = WFT_ATTR.map(function (a) { return lv[a[0]] || 0; }).join(',') + ',' + maint;
  if (pd.getString('wf_tc_attr') !== sig) {
    WFT_ATTR.forEach(function (a) { wftSetAttr(player, a, lv[a[0]] || 0); });
    wftSetAttr(player, ['bronze', 'minecraft:generic.armor_toughness', 'warfactions:tc_maintained', 1.0, 'add_value'], maint);
    pd.putString('wf_tc_attr', sig);
  }

  // zinc, Galvanized: each zinc piece mends 1 durability every 15 s
  if (lv.zinc && player.tickCount % 300 === 0) wftAdjust(player, 'zinc', -1, 0);

  // diamond used to be Fortunate (Fortune/Looting through wf_tc_lucky): clear what an older version stored
  var oldLucky = pd.getString('wf_tc_lucky');
  if (oldLucky && oldLucky !== '0,0') pd.putString('wf_tc_lucky', '0,0');

  // netherite, Fireproof: a full set never burns
  if (Math.max(lv.netherite || 0, lv.phoenix || 0) >= 4 && player.getRemainingFireTicks() > 0) player.clearFire();

  // burning wears off faster
  var fireLv = (lv.seared_stone || 0) + (lv.scorched_stone || 0) + (lv.netherite || 0) + (lv.phoenix || 0);
  if (fireLv > 0 && player.getRemainingFireTicks() > 0 && !player.isInLava()) {
    player.setRemainingFireTicks(Math.max(0, player.getRemainingFireTicks() - Math.round(3 * fireLv)));
  }

  // Mystical Agriculture metals, Fertile: growth ticks on random crops within 5 blocks
  var grow = 0;
  for (var fm in WFT_FERTILE) if (lv[fm]) grow += WFT_FERTILE[fm] * lv[fm];
  grow = Math.min(WFT_MAX_GROW, grow);
  if (grow > 0) {
    try {
      var rnd = null;
      try { rnd = player.level.getRandom(); } catch (e0) { rnd = player.level.random; }
      var lvl = player.level, bx = Math.floor(player.x), by = Math.floor(player.y), bz = Math.floor(player.z);
      for (var g = 0; g < grow; g++) {
        var pos = new WFT_J.BlockPos(bx + Math.floor(Math.random() * 11) - 5, by + Math.floor(Math.random() * 3) - 1, bz + Math.floor(Math.random() * 11) - 5);
        var st = lvl.getBlockState(pos);
        if (st.is(WFT_J.crops)) st.randomTick(lvl, pos, rnd);
      }
    } catch (e) { wftWarnOnce('fertile', e); }
  }

  // living slime mends its pieces
  if (player.tickCount % 100 === 0) {
    for (var m in WFT_SLIME) {
      if (!lv[m]) continue;
      var rate = WFT_SLIME[m];
      if (m === 'cinderslime' && (player.isOnFire() || player.isInLava())) rate *= 3;
      wftAdjust(player, m, -rate, 0);
    }
  }

  // tasty: nibble the pig iron when hungry
  if (lv.pig_iron && player.tickCount % 300 === 0) {
    var food = player.getFoodData();
    if (food.getFoodLevel() <= 14 && wftAdjust(player, 'pig_iron', 10, 1) > 0) {
      food.eat(lv.pig_iron, 0.3);
      try { player.level.playSound(null, player.x, player.y, player.z, 'minecraft:entity.generic.eat', 'players', 0.6, 1.0); } catch (e) {}
    }
  }
});

PlayerEvents.loggedIn(function (event) { event.player.persistentData.putString('wf_tc_attr', '-'); });
PlayerEvents.respawned(function (event) { event.player.persistentData.putString('wf_tc_attr', '-'); });
