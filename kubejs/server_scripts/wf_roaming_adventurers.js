// Industrial Knights II, 2026-12-22: wandering adventurers of our own.
// Until now every roaming adventurer was really a vanilla Wandering Trader that "MCA Wandering Trader Compat" had
// swapped for an MCA adventurer. The user wants the two kept apart, so config/mcawtcompat-common.toml now leaves the
// traders alone (replaceWanderingTraders = false) and this script sends the adventurers instead:
//  - about once a day per player (overworld only) there is a 35% chance that an adventurer turns up 24-40 blocks away
//    on open ground, unless one is already within 64 blocks. They stay as long as MCA's inn adventurers do
//    (mca.json adventurerStayTime). No animals and no trades (user, 2026-12-22): the compat mod's companions and
//    extra offers are off in its config, and offers that older adventurers / mercenaries still carry are cleared here.
//  - they are ordinary MCA adventurers, so wf_mca_adventurers.js gives them their rank, kit and hire price.
// 2026-12-24: spawned here directly, nothing of the compat mod is used. Rhino: var only, prefix Wfra.
var $WfraMCA = null, $WfraProf = null, $WfraType = null, $WfraSpawnType = null;
try {
  $WfraMCA = Java.loadClass('net.conczin.mca.entity.VillagerEntityMCA');
  $WfraType = Java.loadClass('net.minecraft.world.entity.EntityType');
  $WfraSpawnType = Java.loadClass('net.minecraft.world.entity.MobSpawnType');
  $WfraProf = Java.loadClass('net.conczin.mca.registry.ProfessionsMCA');
} catch (e) { console.warn('[wf_roaming_adventurers] off: ' + e); }
var $WfraBP = Java.loadClass('net.minecraft.core.BlockPos');
var $WfraHM = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types');
var $WfraReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WfraUp = Java.loadClass('net.minecraft.core.Direction').UP;

// 2026-12-24 (user): the trader mod's people ("Travelers", job mca:adventurer) are left alone; adventurers are the
// knights, archers and wizards for hire with their own job, and this script sends those. false = none on the road.
var WFRA_ON = true;
var WFRA_STAY = 48000;   // ticks, as mca.json adventurerStayTime
var WFRA_EVERY = 24000, WFRA_SPREAD = 12000, WFRA_CHANCE = 0.35;   // ticks between rolls (+ random spread), chance per roll
var WFRA_MIN = 24, WFRA_MAX = 40, WFRA_NEAR = 64, WFRA_TRIES = 8;

function wfraIsAdventurer(e) {
  try { return String($WfraReg.VILLAGER_PROFESSION.getKey(e.getVillagerData().getProfession())) === WFA_JOB; } catch (err) { return false; }
}
function wfraOpen(level, pos) {
  try { return level.getBlockState(pos).getCollisionShape(level, pos).isEmpty() && level.getFluidState(pos).isEmpty(); } catch (err) { return false; }
}
function wfraFloor(level, pos) {
  try { var st = level.getBlockState(pos); return !st.getCollisionShape(level, pos).isEmpty() && st.isFaceSturdy(level, pos, $WfraUp) && level.getFluidState(pos).isEmpty(); } catch (err) { return false; }
}
// open ground under the sky, 24-40 blocks from the player, in a chunk that is already loaded
function wfraSpot(level, player) {
  for (var i = 0; i < WFRA_TRIES; i++) {
    var ang = Math.random() * Math.PI * 2, dist = WFRA_MIN + Math.random() * (WFRA_MAX - WFRA_MIN);
    var x = Math.floor(player.x + Math.cos(ang) * dist), z = Math.floor(player.z + Math.sin(ang) * dist);
    try {
      if (!wfReadyAround(level, x, z, 1)) continue;   // was hasChunk, which is already true while the chunk is still being generated
      var y = level.getHeight($WfraHM.MOTION_BLOCKING_NO_LEAVES, x, z);
      if (Math.abs(y - player.y) > 12) continue;
      var feet = new $WfraBP(x, y, z);
      if (wfraFloor(level, feet.below()) && wfraOpen(level, feet) && wfraOpen(level, feet.above()) && level.canSeeSky(feet)) return feet;
    } catch (err) { }
  }
  return null;
}
function wfraTry(player, force) {
  var level = player.level;
  if (!$WfraProf || String(level.dimension) !== 'minecraft:overworld') return 'not here';
  if (!force) {
    var near = level.getEntitiesOfClass($WfraMCA, player.boundingBox.inflate(WFRA_NEAR));
    for (var i = 0; i < near.size(); i++) if (wfraIsAdventurer(near.get(i))) return 'one is near';
  }
  var spot = wfraSpot(level, player);
  if (!spot) return 'no open ground';
  var type = $WfraType.byString(Math.random() < 0.5 ? 'mca:male_villager' : 'mca:female_villager');
  var e = type.isPresent() ? type.get().create(level) : null;
  if (!e) return 'MCA gave none';
  wfMoveTo(e, spot.getX() + 0.5, spot.getY(), spot.getZ() + 0.5, Math.random() * 360, 0);
  try { e.finalizeSpawn(level, level.getCurrentDifficultyAt(spot), $WfraSpawnType.EVENT, null); } catch (err) { }
  if (!wfaJob(e)) return 'job missing';   // wf_mca_adventurers.js
  try { e.setDespawnDelay(WFRA_STAY); } catch (err) { }
  e.persistentData.putBoolean('wf_roaming_adv', true);
  level.addFreshEntity(e);
  return 'sent to ' + spot.getX() + ' ' + spot.getY() + ' ' + spot.getZ();
}
ServerEvents.tick(function (event) {
  var server = event.server;
  if (!WFRA_ON || !$WfraProf || server.tickCount % 1200 !== 611) return;
  server.players.forEach(function (player) {
    try {
      if (player.isSpectator()) return;
      var now = wfGameTime(player.level), pd = player.persistentData;
      var next = Number(pd.getLong('wf_roam_next'));
      if (next === 0 || next > now + WFRA_EVERY + WFRA_SPREAD) {   // first time, or the clock was set back
        pd.putLong('wf_roam_next', now + Math.floor(Math.random() * WFRA_EVERY));
        return;
      }
      if (now < next) return;
      pd.putLong('wf_roam_next', now + WFRA_EVERY + Math.floor(Math.random() * WFRA_SPREAD));
      if (Math.random() >= WFRA_CHANCE) return;
      var res = wfraTry(player, false);
      console.info('[wf_roaming_adventurers] ' + player.username + ': ' + res);
    } catch (err) { console.warn('[wf_roaming_adventurers] ' + err); }
  });
});
// admin test: /wfroam sends one to you now
ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  event.register(Commands.literal('wfroam').requires(function (src) { return src.hasPermission(2); }).executes(function (ctx) {
    var p = ctx.source.getPlayer();
    if (!p) return 0;
    var res = 'failed';
    try { res = wfraTry(p, true); } catch (err) { res = String(err); }
    ctx.source.sendSystemMessage(Text.of('[wf_roaming_adventurers] ' + res));
    return 1;
  }));
});
