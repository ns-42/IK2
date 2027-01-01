// Industrial Knights II, 2026-12-26: the armour traits of arcane, mithril and pyrium (Iron's Spells metals). Stands on its own:
// wf_kh_tc_traits.js does not know these metals. Tooltip: client_scripts/wf_spell_metals_tooltip.js.
// MANA FLOW (all three): +10% mana recovery (irons_spellbooks:mana_regen) for each worn SLOT that holds one of them, as the mail
// or as a plate on it. Slots, never pieces, and the three metals count together: at most 4 = +40%. On weapons it is a Tinkers
// module in mods/wf_spell_metals-1.0.0.jar (+5% per part).
// IMMOLATING (pyrium; user: it should have the fire passive of the Infernal Sorcerer Chestplate).
// Calls Iron's Spells' own Immolation effect: each stack lasts 15 s; at three stacks the target explodes (10 damage x your spell
// power x your fire spell power, less further out, 6 blocks) and everything it hits gets a stack of its own.
//  - pyrium weapon (Tinkers trait wf_spell_metals:immolating): your blows and arrows add a stack.
//  - full pyrium set (pyrium in all four slots): your fire spells add a stack, as with the chestplate.
//  - both share one clock: at most one stack every 2 s per player, however many targets are hit.
//  - the chestplate fills the chest slot, so it can never be worn with a full set; with a pyrium weapon and the chestplate
//    only the chestplate works. (The chestplate adds a stack for every fire hit and the explosion is a fire hit too.)
//  - no stack while a villager or guard stands within 6 blocks of the target: the explosion would hurt them and make you a
//    criminal. Outlaws do not count (wfshIsPerson in wf_stray_hits.js).
// Rhino: var only, prefix WFSM.
var WFSM_EVERY = 40;                        // ticks between two stacks
var WFSM_MANA = 0.10, WFSM_MAX = 4;         // per worn slot, most slots that count
var WFSM_SLOTS = ['head', 'chest', 'legs', 'feet'];
var WFSM_NEXT = {}, WFSM_WARN = {}, WFSM_J = null;
function wfsmWarn(k, e) { if (!WFSM_WARN[k]) { WFSM_WARN[k] = true; console.warn('[wf_spell_metals] ' + k + ': ' + e); } }
function wfsmJava() {
  if (WFSM_J !== null) return WFSM_J;
  WFSM_J = false;
  try {
    var RL = Java.loadClass('net.minecraft.resources.ResourceLocation');
    var REG = Java.loadClass('net.minecraft.core.registries.Registries');
    var TAG = Java.loadClass('net.minecraft.tags.TagKey');
    var MID = Java.loadClass('slimeknights.tconstruct.library.modifiers.ModifierId');
    WFSM_J = {
      comp: Java.loadClass('banduty.stoneycore.data.SCDataComponents').UNDER_ARMOR_CONTENTS,
      immolate: Java.loadClass('io.redspace.ironsspellbooks.effect.ImmolateEffect'),
      util: Java.loadClass('slimeknights.tconstruct.library.tools.helper.ModifierUtil'),
      person: Java.loadClass('net.minecraft.world.entity.LivingEntity'),
      mod: MID.tryParse('wf_spell_metals:immolating'),
      blow: TAG.create(REG.DAMAGE_TYPE, RL.parse('minecraft:is_player_attack')),
      shot: TAG.create(REG.DAMAGE_TYPE, RL.parse('minecraft:is_projectile')),
      fire: TAG.create(REG.DAMAGE_TYPE, RL.parse('irons_spellbooks:fire_magic'))
    };
  } catch (e) { wfsmWarn('setup', e); }
  return WFSM_J;
}
function wfsmMetal(stack) {
  var m = /^wf_knights:(arcane|mithril|pyrium)_/.exec(String(stack.id));
  return m ? String(m[1]) : null;
}
// worn slots that hold any of the three metals (mana) and that hold pyrium
function wfsmWorn(entity, J) {
  var out = { mana: 0, pyrium: 0 };
  WFSM_SLOTS.forEach(function (slot) {
    var stack = entity.getItemBySlot(slot);
    if (!stack || stack.isEmpty()) return;
    var any = false, pyr = false, m = wfsmMetal(stack);
    if (m) { any = true; if (m === 'pyrium') pyr = true; }
    var c = null;
    try { c = stack.get(J.comp.get()); } catch (e) { c = null; }
    var att = c ? c.attachments() : null;
    if (att) for (var i = 0; i < att.size(); i++) {
      m = wfsmMetal(att.get(i));
      if (m) { any = true; if (m === 'pyrium') pyr = true; }
    }
    if (any) out.mana++;
    if (pyr) out.pyrium++;
  });
  out.mana = Math.min(WFSM_MAX, out.mana);
  return out;
}
PlayerEvents.tick(function (event) {
  var player = event.player;
  if (player.tickCount % 20 !== 10 || player.level.isClientSide()) return;
  try {
    var J = wfsmJava();
    if (!J) return;
    var pd = player.persistentData, sig = 'm' + wfsmWorn(player, J).mana;
    if (pd.getString('wf_sm_mana') === sig) return;
    var n = Number(sig.substring(1));
    try { player.removeAttribute('irons_spellbooks:mana_regen', 'warfactions:mana_flow'); } catch (e) { }
    if (n > 0) player.modifyAttribute('irons_spellbooks:mana_regen', 'warfactions:mana_flow', WFSM_MANA * n, 'add_multiplied_base');
    pd.putString('wf_sm_mana', sig);
  } catch (err) { wfsmWarn('mana', err); }
});
PlayerEvents.loggedIn(function (event) { event.player.persistentData.putString('wf_sm_mana', '-'); });
PlayerEvents.respawned(function (event) { event.player.persistentData.putString('wf_sm_mana', '-'); });
function wfsmBystander(target) {
  if (typeof wfshIsPerson !== 'function') return false;
  var list = wfLevel(target).getEntitiesOfClass(WFSM_J.person, target.getBoundingBox().inflate(6));
  for (var i = 0; i < list.size(); i++) if (wfshIsPerson(list.get(i))) return true;
  return false;
}
EntityEvents.afterHurt(function (event) {
  try {
    var src = event.getSource(), by = src ? wfGet(src, 'Entity', 'actual') : null, target = event.entity;
    if (!by || !target || !by.isPlayer() || by === target || !(event.damage > 0) || !target.isAlive()) return;
    var J = wfsmJava();
    if (!J) return;
    var spell = src.is(J.fire);
    if (!spell && !src.is(J.blow) && !src.is(J.shot)) return;
    var id = wfUuid(by), now = wfGameTime(wfLevel(by)), next = WFSM_NEXT[id];
    if (next !== undefined && now < next && next - now <= WFSM_EVERY) return;
    if (spell) {
      if (wfsmWorn(by, J).pyrium < 4) return;
    } else {
      if (!(J.util.getModifierLevel(by.getMainHandItem(), J.mod) > 0)) return;
      if (String(by.getItemBySlot('chest').id) === 'irons_spellbooks:infernal_sorcerer_chestplate') return;
    }
    if (wfsmBystander(target)) return;
    J.immolate.addImmolateStack(target, by);
    WFSM_NEXT[id] = now + WFSM_EVERY;
  } catch (err) { wfsmWarn('hit', err); }
});
ServerEvents.unloaded(function (event) { WFSM_NEXT = {}; });
