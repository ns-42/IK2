// WarFactions (IK2) 2026-12-30: the ruined villages can be won back (user: "you can't clear them out" / "if you kill like
// three chieftains, then it just never spawns a new one" / "do the same thing with any of the other villages").
// Each of the twelve (kubejs/data/warfactions/worldgen/structure/ruin_village_*) belongs to a people with a leader:
//   goblins (and the old ogre villages) - a chieftain    (wf_goblins.js brings him and his band)
//   undead                              - a necromancer  (comes at night; one found in a dark house counts as well)
//   bandits                             - a captain      (wfbCaptain in wf_bandits.js: full iron, red surcoat)
// One leader at a time. When he is dead the next one comes after a short while, and after the third the village is free
// for good: no leader and no band any more, and the undead or bandits no longer appear there by themselves.
// Counted per village, for all players together, kept in the server's persistent data.
// /wfruins (op) tells how it stands with the village you are in, /wfruins reset gives it back. Rhino: var only.
var WFRV_LEADERS = 3;            // so many dead leaders free a village
var WFRV_BREATHER = 600;         // ticks between a leader's death and the next one (30 s)
var WFRV_KINDS = {
  goblin: { of: ['plains_goblin', 'taiga_goblin', 'snowy_goblin', 'plains_ogre', 'taiga_ogre', 'snowy_ogre'],
            fell: 'A goblin chieftain has fallen', next: 'Another will come to hold this village.',
            free: 'The last chieftain has fallen. The goblins give up this village for good!' },
  undead: { of: ['plains_undead', 'taiga_undead', 'snowy_undead'],
            fell: 'A necromancer has fallen', next: 'Another will come to wake the dead here.',
            free: 'The last necromancer has fallen. The dead of this village rest for good!' },
  bandit: { of: ['plains_bandit', 'taiga_bandit', 'snowy_bandit'],
            fell: 'A bandit captain has fallen', next: 'Another will come to hold this village.',
            free: 'The last captain has fallen. The bandits give up this village for good!' }
};
// who no longer appears by himself in a freed village
var WFRV_FOLK = {
  'minecraft:zombie': 'undead', 'minecraft:skeleton': 'undead', 'minecraft:stray': 'undead', 'minecraft:zombie_villager': 'undead',
  'mca:male_zombie_villager': 'undead', 'mca:female_zombie_villager': 'undead',
  'irons_spellbooks:catacombs_zombie': 'undead', 'irons_spellbooks:necromancer': 'undead',
  'minecraft:pillager': 'bandit', 'minecraft:vindicator': 'bandit'
};
var $WfrvRegs = Java.loadClass('net.minecraft.core.registries.Registries');
var $WfrvRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var $WfrvEType = Java.loadClass('net.minecraft.world.entity.EntityType');
var $WfrvSpawn = Java.loadClass('net.minecraft.world.entity.MobSpawnType');
var $WfrvAttr = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
var WFRV_LIST = null;            // [{kind, st}] of this world
var WFRV_DEAD = null;            // village -> dead leaders
var WFRV_NEXT = {};              // village -> game time before which no new leader comes
var WFRV_LIVE = {};              // uuid -> living leader

var WFRV_WARNED = false;

// ---- which village a place belongs to: 'undead:12_-30' (the chunk it starts from), or '' ----
function wfrvList(level) {
  if (WFRV_LIST) return WFRV_LIST;
  var reg = level.registryAccess().registryOrThrow($WfrvRegs.STRUCTURE), out = [];
  Object.keys(WFRV_KINDS).forEach(function (kind) {
    WFRV_KINDS[kind].of.forEach(function (n) {
      var st = reg.get($WfrvRL.parse('warfactions:ruin_village_' + n));
      if (st) out.push({ kind: kind, st: st });
    });
  });
  WFRV_LIST = out;
  return out;
}
function wfrvAt(level, pos, kind) {
  var list = wfrvList(level), sm = level.structureManager();
  for (var i = 0; i < list.length; i++) {
    if (kind && list[i].kind !== kind) continue;
    try {
      var start = sm.getStructureAt(pos, list[i].st);
      if (!start.isValid()) continue;
      var cp = start.getChunkPos();
      if (isFinite(cp.x) && isFinite(cp.z)) return list[i].kind + ':' + Number(cp.x) + '_' + Number(cp.z);
    } catch (err) { if (!WFRV_WARNED) { WFRV_WARNED = true; console.warn('[wf_ruin_villages] place: ' + err); } }
  }
  return '';
}
function wfrvKind(village) { return village.substring(0, village.indexOf(':')); }

// ---- the count ----
function wfrvMap(server) {
  if (WFRV_DEAD) return WFRV_DEAD;
  var m = {};
  String(server.persistentData.getString('wf_ruin_villages')).split(';').forEach(function (s) {
    var i = s.indexOf('=');
    if (i > 0) m[s.substring(0, i)] = parseInt(s.substring(i + 1), 10) || 0;
  });
  WFRV_DEAD = m;
  return m;
}
function wfrvSave(server) {
  var m = wfrvMap(server);
  server.persistentData.putString('wf_ruin_villages', Object.keys(m).map(function (k) { return k + '=' + m[k]; }).join(';'));
}
function wfrvDead(server, village) { return wfrvMap(server)[village] || 0; }
function wfrvFreed(server, village) { return wfrvDead(server, village) >= WFRV_LEADERS; }
function wfrvAnyFreed(server, kind) {
  var m = wfrvMap(server);
  return Object.keys(m).some(function (k) { return m[k] >= WFRV_LEADERS && wfrvKind(k) === kind; });
}
// may a new leader come now?
function wfrvLeaderDue(server, level, village) {
  return !wfrvFreed(server, village) && wfGameTime(level) >= (WFRV_NEXT[village] || 0);
}
function wfrvMark(e, village) {
  e.persistentData.putString('wf_rv_hold', village);
  e.persistentData.putBoolean('wf_rv_leader', true);
  WFRV_LIVE[wfUuid(e)] = e;
}
function wfrvLeaderAlive(village) {
  var found = false;
  Object.keys(WFRV_LIVE).forEach(function (k) {
    var o = WFRV_LIVE[k];
    if (!o || o.isRemoved() || !o.isAlive()) { delete WFRV_LIVE[k]; return; }
    if (String(o.persistentData.getString('wf_rv_hold')) === village) found = true;
  });
  return found;
}

EntityEvents.death(function (event) {
  var e = event.entity;
  try {
    if (e.level.isClientSide()) return;
    var pd = e.persistentData;
    if (!pd.getBoolean('wf_rv_leader')) return;
    delete WFRV_LIVE[wfUuid(e)];
    var how = '';
    try { how = String(event.source.getMsgId()); } catch (err) { }
    if (how === 'inWall' || how === 'outOfWorld' || how === 'genericKill' || how === 'cramming') return;   // nobody's doing
    var village = String(pd.getString('wf_rv_hold')), kind = WFRV_KINDS[wfrvKind(village)];
    if (!kind) return;
    var server = e.server, dead = wfrvDead(server, village) + 1;
    if (dead > WFRV_LEADERS) return;
    wfrvMap(server)[village] = dead;
    wfrvSave(server);
    WFRV_NEXT[village] = wfGameTime(e.level) + WFRV_BREATHER;
    var msg = dead >= WFRV_LEADERS ? Text.gold(kind.free) : Text.yellow(kind.fell + ' (' + dead + ' of ' + WFRV_LEADERS + '). ' + kind.next);
    var here = String(wfCall(e.level, 'dimension'));
    server.players.forEach(function (p) {
      if (String(wfCall(p.level, 'dimension')) === here && p.distanceToSqr(e) < 96 * 96) p.tell(msg);
    });
    console.info('[wf_ruin_villages] ' + village + ': leader ' + dead + ' of ' + WFRV_LEADERS + ' dead');
  } catch (err) { console.warn('[wf_ruin_villages] death: ' + err); }
});

// ---- necromancers and captains ----
function wfrvHealth(e, hp) {
  try { if (e.getMaxHealth() < hp) { e.getAttribute($WfrvAttr.MAX_HEALTH).setBaseValue(hp); e.setHealth(hp); } } catch (err) { }
}
function wfrvBring(level, village, pos) {
  var kind = wfrvKind(village), t = $WfrvEType.byString(kind === 'undead' ? 'irons_spellbooks:necromancer' : 'minecraft:vindicator');
  if (!t.isPresent()) return false;
  var e = t.get().create(level);
  if (!e) return false;
  wfMoveTo(e, pos.getX() + 0.5, pos.getY(), pos.getZ() + 0.5, Math.random() * 360, 0);
  try { e.finalizeSpawn(level, level.getCurrentDifficultyAt(pos), $WfrvSpawn.EVENT, null); } catch (err) { console.warn('[wf_ruin_villages] outfit: ' + err); }
  wfrvMark(e, village);
  if (kind === 'bandit') {
    e.persistentData.putBoolean('wf_bandit_v2', true);     // wf_bandits.js leaves him as he is
    try { wfbCaptain(e); } catch (err) { console.warn('[wf_ruin_villages] captain: ' + err); }
  }
  wfrvHealth(e, kind === 'undead' ? 40 : 48);
  level.addFreshEntity(e);
  return true;
}
ServerEvents.tick(function (event) {
  var server = event.server;
  if (server.tickCount % 200 !== 150) return;
  server.players.forEach(function (p) {
    try {
      var level = p.level;
      if (!p.isAlive() || p.isSpectator() || p.isCreative() || String(wfCall(level, 'dimension')).indexOf('minecraft:overworld') < 0) return;
      if (String(level.getDifficulty()).toLowerCase() === 'peaceful') return;
      var village = wfrvAt(level, p.blockPosition());
      if (!village || wfrvKind(village) === 'goblin') return;      // goblins: wf_goblins.js
      if (!wfrvLeaderDue(server, level, village) || wfrvLeaderAlive(village)) return;
      if (wfrvKind(village) === 'undead' && wfgbIsDay(level)) return;
      var pos = wfgbSpot(level, p);
      if (!pos || wfrvAt(level, pos, wfrvKind(village)) !== village) return;
      wfrvBring(level, village, pos);
    } catch (err) { console.warn('[wf_ruin_villages] tick: ' + err); }
  });
});

// 'stop' when this one must not join the world
function wfrvJoin(e, kind, id) {
  var pd = e.persistentData;
  var necro = id === 'irons_spellbooks:necromancer';
  if (pd.getBoolean('wf_rv_seen') || (!necro && !wfrvAnyFreed(e.server, kind))) return '';
  if (e.hasCustomName() || e.isPersistenceRequired() || String(wfCall(e, 'getSpawnType')) !== 'NATURAL') return '';
  if (!wfReady(e.level, e.getX(), e.getZ())) return '';
  var village = wfrvAt(e.level, e.blockPosition(), kind);
  if (village) {
    if (wfrvFreed(e.server, village)) return 'stop';
    if (necro) {
      if (wfrvLeaderAlive(village) || !wfrvLeaderDue(e.server, e.level, village)) return 'stop';   // one at a time
      wfrvMark(e, village);
      wfrvHealth(e, 40);
      return '';
    }
  }
  pd.putBoolean('wf_rv_seen', true);
  return '';
}
EntityEvents.spawned(function (event) {
  var e = event.entity, id = String(e.type), kind = WFRV_FOLK[id];
  if ((!kind && id !== 'easy_npc:orc') || e.level.isClientSide()) return;
  try { if (e.persistentData.getBoolean('wf_rv_leader')) { WFRV_LIVE[wfUuid(e)] = e; return; } } catch (err) { }   // loaded back in
  if (!kind) return;
  var verdict = '';
  try { verdict = wfrvJoin(e, kind, id); } catch (err) { console.warn('[wf_ruin_villages] join: ' + err); }
  if (verdict === 'stop') event.cancel();          // ends the handler, so outside the try
});

ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  function here(ctx) {
    var p = ctx.source.getPlayerOrException(), village = wfrvAt(p.level, p.blockPosition());
    if (!village) p.tell(Text.gray('You are not in a ruined village.'));
    return { p: p, village: village };
  }
  event.register(Commands.literal('wfruins').requires(function (s) { return s.hasPermission(2); })
    .executes(function (ctx) {
      var h = here(ctx);
      if (!h.village) return 0;
      var n = wfrvDead(h.p.server, h.village);
      h.p.tell(Text.gray('Ruined village ' + h.village + ': ' + n + ' of ' + WFRV_LEADERS + ' leaders dead' + (n >= WFRV_LEADERS ? ', free for good.' : '.')));
      return 1;
    })
    .then(Commands.literal('reset').executes(function (ctx) {
      var h = here(ctx);
      if (!h.village) return 0;
      delete wfrvMap(h.p.server)[h.village];
      delete WFRV_NEXT[h.village];
      wfrvSave(h.p.server);
      h.p.tell(Text.gray('Ruined village ' + h.village + ' is theirs again.'));
      return 1;
    })));
});
// drop everything that belongs to the old world
ServerEvents.unloaded(function (event) { WFRV_LIST = null; WFRV_DEAD = null; WFRV_NEXT = {}; WFRV_LIVE = {}; });
