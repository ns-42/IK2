// Industrial Knights II, 2026-12-24 (user: "if a villager gets in the way while you're fighting, then you're
// automatically a criminal"): while you are fighting an enemy, a blow that would land on a villager or guard is pulled:
// no damage, no crime, no anger. Sneak to strike anyway. Not in a fight, or against somebody who is after you, or
// against an outlaw, everything works as before.
// Goes with config/bettercombat/server.json5 (wide swings pass MCA people by) and config/mcacrime-common.toml
// (one accidental hit up to 5 hearts per villager is forgiven).
// Rhino: var only, prefix wfsh.
var WFSH_FIGHT = 160;                       // ticks after the last blow given to or taken from an enemy
var WFSH_LAST = {}, WFSH_TOLD = {}, WFSH_WARN = false;
var $WfshEnemy = Java.loadClass('net.minecraft.world.entity.monster.Enemy');
var $WfshVillager = Java.loadClass('net.minecraft.world.entity.npc.AbstractVillager');

function wfshHostileTag(e) { try { return e.getTags().contains('mcamobcompat_hostile'); } catch (x) { return false; } }
function wfshIsEnemy(e) {
  if (!e) return false;
  return e instanceof $WfshEnemy || wfshHostileTag(e) || String(e.type).indexOf('easy_npc:') === 0;
}
function wfshIsPerson(e) {
  var t = String(e.type);
  if (t === 'guardvillagers:guard' || t === 'mcakingdoms:soldier') return true;
  if (!(e instanceof $WfshVillager) || wfshHostileTag(e)) return false;
  try { return String(e.getVillagerData().getProfession()).indexOf('outlaw') < 0; } catch (x) { return true; }
}
function wfshAfter(e, player) {             // this one is attacking the player
  try { var t = e.getTarget(); return !!t && wfUuid(t) === wfUuid(player); } catch (x) { return false; }
}

// a fight = blows between the player and an enemy, either way
EntityEvents.afterHurt(function (event) {
  try {
    var src = event.getSource(), by = src ? wfGet(src, 'Entity', 'actual') : null, e = event.entity;
    if (!by) return;
    if (e.isPlayer() && wfshIsEnemy(by)) WFSH_LAST[wfUuid(e)] = wfGameTime(wfLevel(e));
    else if (by.isPlayer() && wfshIsEnemy(e)) WFSH_LAST[wfUuid(by)] = wfGameTime(wfLevel(e));
  } catch (err) { if (!WFSH_WARN) { WFSH_WARN = true; console.warn('[wf_stray_hits] ' + err); } }
});

NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.AttackEntityEvent'), function (event) {
  try {
    var player = event.getEntity(), target = event.getTarget(), level = wfLevel(player);
    if (!target || level.isClientSide()) return;
    var id = wfUuid(player), last = WFSH_LAST[id], now = wfGameTime(level);
    if (last === undefined || now < last || now - last > WFSH_FIGHT) return;
    if (player.isShiftKeyDown() || !wfshIsPerson(target) || wfshAfter(target, player)) return;
    event.setCanceled(true);
    if (!(WFSH_TOLD[id] > now)) {
      WFSH_TOLD[id] = now + 200;
      player.displayClientMessage(Text.gray('You pull your blow. (Sneak to strike anyway.)'), true);
    }
  } catch (err) { if (!WFSH_WARN) { WFSH_WARN = true; console.warn('[wf_stray_hits] ' + err); } }
});
ServerEvents.unloaded(function (event) { WFSH_LAST = {}; WFSH_TOLD = {}; });
