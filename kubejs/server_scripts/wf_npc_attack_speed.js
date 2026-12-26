// WF6: sane melee swing speed for Easy NPC mobs (goblins etc).
// Easy NPC registers ATTACK_SPEED with base 0. Better Mob Combat Reimagined times the swing as
// 20 / attack_speed, so base 0 + a weapon's speed modifier (e.g. -2.4) clamps to 0.1 -> 200-tick swings.
// Give them the player base (4.0) so a weapon lands on its normal speed; unarmed ones get 1.6.
var $WfasAttr = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');

function wfasFix(e) {
  try {
    if (!e || !e.isAlive()) return;
    var a = e.getAttribute($WfasAttr.ATTACK_SPEED);
    if (!a || a.getBaseValue() > 0) return;
    a.setBaseValue(4.0);
    e.server.scheduleInTicks(2, function () {
      try {
        // no weapon speed modifier -> value stays at 4 (5-tick swings); slow it to a sword-like pace
        if (e.isAlive() && a.getValue() > 3.0) a.setBaseValue(1.6);
      } catch (err2) { }
    });
  } catch (err) { }
}

EntityEvents.spawned(function (event) {
  var e = event.entity;
  try {
    if (e.level.isClientSide()) return;
    if (String(e.type).indexOf('easy_npc:') !== 0) return;
    // wait for outfitting scripts (wf_goblins) and equipment attribute modifiers to apply
    event.server.scheduleInTicks(5, function () { wfasFix(e); });
  } catch (err) { }
});
