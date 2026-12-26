// Industrial Knights II, 2026-12-24: the raid captain's last stand, kept from MCA Outlaws (captainLastStand = true).
// User: "we want to get the surrender and redemption settings like the same as we had them on that other mod".
// The numbers are in config/mcamobcompat-server.toml (no random surrender, no disarming, a bevel redeems). MCA Mob
// Compat has no setting for this one: when the captain is the last raider alive in the final wave, he drops his weapon.
// Mob Compat then sees that he has no weapon left and does the rest itself (hands up, raid won, redeem with a bevel).
// Same rules as the old mod: captains only, never spellcasters. Rhino: var only.
var $WfcsCaster = Java.loadClass('net.minecraft.world.entity.monster.SpellcasterIllager');
var $WfcsIllager = Java.loadClass('net.minecraft.world.entity.monster.AbstractIllager');
var WFCS_WARN = 0;
ServerEvents.tick(function (event) {
  var server = event.server;
  if (server.tickCount % 20 !== 13 || !Platform.isLoaded('mcamobcompat')) return;
  server.players.forEach(function (player) {
    try {
      var level = player.level, raid = level.getRaidAt(player.blockPosition());
      if (!raid || raid.isOver() || !raid.hasFirstWaveSpawned() || raid.getTotalRaidersAlive() !== 1) return;
      var waves = raid.getNumGroups(level.getDifficulty()) + (raid.getRaidOmenLevel() > 1 ? 1 : 0);
      if (raid.getGroupsSpawned() < waves) return;
      var cap = raid.getLeader(raid.getGroupsSpawned());
      if (!cap || !cap.isAlive() || !(cap instanceof $WfcsIllager) || cap instanceof $WfcsCaster) return;
      if (cap.persistentData.getBoolean('wf_last_stand') || cap.getMainHandItem().isEmpty()) return;
      cap.persistentData.putBoolean('wf_last_stand', true);
      var weapon = cap.getMainHandItem().copy();
      cap.setItemSlot('mainhand', Item.of('minecraft:air'));
      cap.spawnAtLocation(weapon);
      cap.setTarget(null);
      console.info('[wf_captain_surrender] last raider: ' + cap.type + ' dropped ' + weapon.id);
    } catch (err) { if (WFCS_WARN++ < 3) console.warn('[wf_captain_surrender] ' + err); }
  });
});
