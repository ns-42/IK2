// WarFactions (WF6, 12-17): mobs that spawn holding a Knights & Heraldry weapon (Stoneycore's mob gear, from any mod's
// mob_gear data) get the Tinkers weapon of the same kind instead, iron head on a wooden handle - the pack's weapons are
// Tinkers only. K&H shields and anything not listed here are left alone. Runs on spawn, like wf_mob_gear.js (whose
// wfTcTool() builds the tool). Rhino: var only, unique names (wfkmw*).
var WFKMW_MAP = {
  sword: 'tconstruct:sword', arming_sword: 'tconstruct:sword', v_sword: 'tconstruct:sword', manuscript_sword: 'tconstruct:sword',
  falchion: 'tconstruct:sword', scimitar: 'tconstruct:sword',
  longsword: 'construct_arsenal:longsword', v_longsword: 'construct_arsenal:longsword',
  claymore: 'tconstruct:cleaver', greatsword: 'tconstruct:cleaver', flamberge: 'tconstruct:cleaver', zweihander: 'tconstruct:cleaver',
  rapier: 'tinker_rapier:rapier_tic', dagger: 'tconstruct:dagger', stiletto: 'tconstruct:dagger',
  axe: 'tconstruct:hand_axe', crooked_axe: 'tconstruct:hand_axe', straight_crooked_axe: 'tconstruct:hand_axe',
  broad_axe: 'tconstruct:broad_axe', bardiche: 'tconstruct:broad_axe',
  mace: 'tconstruct:sledge_hammer', spiked_mace: 'tconstruct:sledge_hammer', morning_star: 'tconstruct:sledge_hammer',
  flail: 'tconstruct:sledge_hammer', ball_flail: 'tconstruct:sledge_hammer', hammer: 'tconstruct:sledge_hammer',
  war_hammer: 'tconstruct:sledge_hammer', polehammer: 'tconstruct:sledge_hammer', bec_de_corbin: 'tconstruct:sledge_hammer',
  halberd: 'tinkers_things:halberd', poleaxe: 'tinkers_things:halberd', glaive: 'tinkers_things:halberd',
  curved_glaive: 'tinkers_things:halberd', billhook: 'tinkers_things:halberd',
  pike: 'tinkers_tools:pike', spear: 'tinkers_tools:spear', pitchfork: 'tinkers_tools:spear',
  lance: 'tinkers_tools:spear', wooden_lance: 'tinkers_tools:spear', wardart: 'tconstruct:javelin'
};
var $WfkmwMob = Java.loadClass('net.minecraft.world.entity.Mob');
function wfkmwSwap(e, slot) {
  var held = e.getItemBySlot(slot);
  if (!held || held.isEmpty()) return;
  var id = String(held.id);
  if (id.indexOf('knightsheraldry:') !== 0) return;
  var kind = WFKMW_MAP[id.substring(16)];
  if (!kind) return;
  var tool = null;
  try { tool = wfTcTool(kind, 'tconstruct:iron', 'tconstruct:wood'); } catch (err) { tool = null; }
  if (!tool) tool = wfTcTool('tconstruct:sword', 'tconstruct:iron', 'tconstruct:wood');
  if (tool) e.setItemSlot(slot, tool);
}
EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (!(e instanceof $WfkmwMob) || e.level.isClientSide()) return;
  if (e.persistentData.getBoolean('wf_kh_weapon_checked')) return;
  e.persistentData.putBoolean('wf_kh_weapon_checked', true);
  try { wfkmwSwap(e, 'mainhand'); wfkmwSwap(e, 'offhand'); }
  catch (err) { console.warn('[wf_kh_mob_weapons] ' + e.type + ': ' + err); }
});
