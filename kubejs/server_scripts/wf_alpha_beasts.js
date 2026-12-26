// WarFactions (WF6): alpha beasts. The Naturalist predators and big game spawn now and then as a rare, much bigger,
// much tougher alpha that leads its herd (boar, black bear, grizzly, alligator, komodo, lion, tiger, hippo, rhino,
// elephant, mammoth; contract-only: Rat King, Pack Leader). Hunt contracts on the quest board (elites.json) spawn them by name: an elite whose name is an
// alpha's name below becomes that alpha (keeps its contract name tag showing).
//  - Alpha: scaled up (generic.scale), more health, harder hits, some armour and knockback resistance, a dark name.
//  - It charges any survival player or illager that comes close (radius per entry), and when it fights, every normal animal of the
//    same kind nearby joins the charge.
//  - Extra drops: meat and hide (and a few coins), on top of the animal's own loot.
// Each animal rolls once (pd wf_alpha_rolled); babies and tamed animals never roll and tamed alphas don't charge.
// Rhino: var only.
var $AlAttr = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
var $AlMob = Java.loadClass('net.minecraft.world.entity.Mob');
var $AlIllager = Java.loadClass('net.minecraft.world.entity.monster.AbstractIllager');

var WFAL = {
  // id: natural spawn chance, name (also the name a hunt contract gives it), name colour, size, health x, damage x,
  // + armour, knockback resistance, speed x, charge radius, herd rally radius, extra drops [item, min, max]
  'naturalist:boar':          { on: true, chance: 0.06, name: 'Alpha Boar', color: 'dark_red', scale: 1.9, health: 3.5, damage: 2.5, armor: 6,
    kbres: 0.7, speed: 1.1, aggro: 10, herd: 20, drops: [['minecraft:porkchop', 3, 6], ['naturalist:hide', 2, 4], ['numismatics:spur', 2, 8]] },
  'naturalist:black_bear':    { on: true, chance: 0.05, name: 'Alpha Black Bear', color: 'dark_red', scale: 1.5, health: 3, damage: 2, armor: 4,
    kbres: 0.7, speed: 1.05, aggro: 10, herd: 0, drops: [['naturalist:fur', 2, 4], ['numismatics:spur', 4, 10]] },
  'naturalist:bear':          { on: true, chance: 0.05, name: 'Alpha Brown Bear', alt: 'Alpha Grizzly', color: 'dark_red', scale: 1.5, health: 3.5, damage: 2.2, armor: 6,
    kbres: 0.8, speed: 1.05, aggro: 12, herd: 0, drops: [['naturalist:fur', 3, 6], ['numismatics:bevel', 1, 2]] },
  'naturalist:alligator':     { on: true, chance: 0.05, name: 'Alpha Alligator', alt: 'Alpha Crocodile', color: 'dark_green', scale: 1.6, health: 3, damage: 2.2, armor: 10,
    kbres: 0.9, speed: 1.0, aggro: 8, herd: 12, drops: [['naturalist:tooth', 2, 5], ['naturalist:hide', 1, 3], ['numismatics:bevel', 1, 2]] },
  'naturalist:komodo_dragon': { on: true, chance: 0.05, name: 'Alpha Monitor', alt: 'Alpha Komodo', color: 'dark_green', scale: 1.6, health: 3, damage: 2, armor: 8,
    kbres: 0.7, speed: 1.05, aggro: 10, herd: 12, drops: [['naturalist:hide', 2, 4], ['numismatics:bevel', 1, 2]] },
  'naturalist:lion':          { on: true, chance: 0.05, name: 'Alpha Lion', color: 'gold', scale: 1.4, health: 3, damage: 2, armor: 4,
    kbres: 0.6, speed: 1.1, aggro: 14, herd: 24, drops: [['naturalist:fur', 2, 4], ['naturalist:tooth', 1, 3], ['numismatics:bevel', 1, 2]] },
  'naturalist:tiger':         { on: true, chance: 0.05, name: 'Alpha Leopard', alt: 'Alpha Tiger', color: 'gold', scale: 1.4, health: 3, damage: 2.2, armor: 4,
    kbres: 0.6, speed: 1.1, aggro: 16, herd: 0, drops: [['naturalist:fur', 2, 4], ['naturalist:tooth', 2, 3], ['numismatics:bevel', 1, 3]] },
  'naturalist:hippo':         { on: true, chance: 0.04, name: 'Alpha Hippo', color: 'dark_red', scale: 1.3, health: 2.5, damage: 2, armor: 8,
    kbres: 1, speed: 1.05, aggro: 10, herd: 16, drops: [['naturalist:hide', 2, 4], ['numismatics:bevel', 2, 3]] },
  'naturalist:rhino':         { on: true, chance: 0.04, name: 'Alpha Rhino', color: 'dark_gray', scale: 1.4, health: 2.5, damage: 2, armor: 10,
    kbres: 1, speed: 1.05, aggro: 10, herd: 16, drops: [['naturalist:hide', 3, 5], ['naturalist:bushmeat', 2, 4], ['numismatics:bevel', 2, 4]] },
  'naturalist:elephant':      { on: true, chance: 0.03, name: 'Alpha Elephant', color: 'dark_gray', scale: 1.25, health: 2.5, damage: 2, armor: 8,
    kbres: 1, speed: 1.05, aggro: 12, herd: 20, drops: [['naturalist:hide', 3, 6], ['naturalist:bushmeat', 3, 5], ['numismatics:bevel', 2, 5]] },
  'naturalist:mammoth':       { on: true, chance: 0.03, name: 'Alpha Mammoth', color: 'dark_gray', scale: 1.25, health: 2.5, damage: 2, armor: 10,
    kbres: 1, speed: 1.05, aggro: 12, herd: 16, drops: [['naturalist:fur', 4, 8], ['naturalist:mammoth_meat', 3, 6], ['naturalist:fat', 2, 4], ['numismatics:bevel', 3, 6]] },
  // 2026-12-23 Alex's Mobs (user added it with Wild Threefold Compat, which stops the natural spawns of Naturalist's bear,
  // alligator, komodo dragon, tiger and rhino): the Alex's Mobs animals that take their place get the same alphas, with the
  // multipliers re-cut from their own base stats so an alpha ends up as strong as before (grizzly 55 hp/8, crocodile 30/10 and
  // 8 armour, komodo 30/4, tiger 50/12, rhinoceros 60/8 and 12 armour). 
  // 2026-12-26 (user): Naturalist's bear, alligator, komodo dragon, tiger, rhino spawn again beside them under their own names
  // (Brown Bear, Alligator, Savannah Monitor, Leopard, Black Rhino; startup_scripts/wf_catfish_back.js), and their alphas are
  // named to match. The hunt contracts now spawn the Alex's Mobs animals. alt = the old contract name, still accepted.
  'alexsmobs:grizzly_bear':   { on: true, chance: 0.05, name: 'Alpha Grizzly', color: 'dark_red', scale: 1.5, health: 1.9, damage: 1.65, armor: 6,
    kbres: 0.8, speed: 1.05, aggro: 12, herd: 0, drops: [['naturalist:fur', 3, 6], ['numismatics:bevel', 1, 2]] },
  'alexsmobs:crocodile':      { on: true, chance: 0.05, name: 'Alpha Crocodile', color: 'dark_green', scale: 1.6, health: 3, damage: 1.75, armor: 2,
    kbres: 0.9, speed: 1.0, aggro: 8, herd: 12, drops: [['naturalist:tooth', 2, 5], ['naturalist:hide', 1, 3], ['numismatics:bevel', 1, 2]] },
  'alexsmobs:komodo_dragon':  { on: true, chance: 0.05, name: 'Alpha Komodo', color: 'dark_green', scale: 1.6, health: 3, damage: 2.5, armor: 8,
    kbres: 0.7, speed: 1.05, aggro: 10, herd: 12, drops: [['naturalist:hide', 2, 4], ['numismatics:bevel', 1, 2]] },
  'alexsmobs:tiger':          { on: true, chance: 0.05, name: 'Alpha Tiger', color: 'gold', scale: 1.4, health: 1.9, damage: 1.45, armor: 4,
    kbres: 0.6, speed: 1.1, aggro: 16, herd: 0, drops: [['naturalist:fur', 2, 4], ['naturalist:tooth', 2, 3], ['numismatics:bevel', 1, 3]] },
  'alexsmobs:rhinoceros':     { on: true, chance: 0.04, name: 'Alpha Rhino', color: 'dark_gray', scale: 1.4, health: 2.5, damage: 2.5, armor: 0,
    kbres: 1, speed: 1.0, aggro: 10, herd: 16, drops: [['naturalist:hide', 3, 5], ['naturalist:bushmeat', 2, 4], ['numismatics:bevel', 2, 4]] },
  // 2026-12-26: base 85 hp / 10 damage, so the alpha ends up like Naturalist's (250 hp / 24)
  'alexsmobs:elephant':       { on: true, chance: 0.03, name: 'Alpha Elephant', color: 'dark_gray', scale: 1.25, health: 2.95, damage: 2.4, armor: 8,
    kbres: 1, speed: 1.0, aggro: 12, herd: 20, drops: [['naturalist:hide', 3, 6], ['naturalist:bushmeat', 3, 5], ['numismatics:bevel', 2, 5]] },
  // 2026-12-24 (user): two more Alex's Mobs alphas, both hostile already. Base stats from the jar: tusklin 40 hp / 9 damage,
  // froststalker 24 hp / 4.5 damage / 2 armour (so about 100 hp / 13.5 and 72 hp / 10 as alphas).
  'alexsmobs:tusklin':        { on: true, chance: 0.05, name: 'Alpha Tusklin', color: 'dark_red', scale: 1.5, health: 2.5, damage: 1.5, armor: 6,
    kbres: 1, speed: 1.05, aggro: 12, herd: 16, drops: [['minecraft:porkchop', 3, 6], ['naturalist:hide', 2, 4], ['numismatics:bevel', 1, 2]] },
  'alexsmobs:froststalker':   { on: true, chance: 0.05, name: 'Alpha Froststalker', color: 'dark_gray', scale: 1.6, health: 3, damage: 2.2, armor: 6,
    kbres: 0.6, speed: 1.1, aggro: 14, herd: 24, drops: [['alexsmobs:froststalker_horn', 1, 2], ['numismatics:bevel', 1, 2]] },
  // 2026-12-12 hunt-contract alphas only (chance 0): the Rat King (E-rank contract) and the wolves' Pack Leader.
  // Rats can't attack on their own (no attack goal or damage), so bite: the alpha runs at its target and bites when
  // close, and its swarm does the same for herdBite.
  'naturalist:rat':           { on: true, chance: 0, name: 'Rat King', color: 'dark_gray', scale: 2.2, health: 5, damage: 1, armor: 2,
    kbres: 0.4, speed: 1.25, aggro: 12, herd: 16, bite: 3, herdBite: 1, drops: [['minecraft:bone', 1, 3], ['numismatics:spur', 3, 8]] },
  'minecraft:wolf':           { on: true, chance: 0, name: 'Pack Leader', color: 'dark_gray', scale: 1.45, health: 3, damage: 1.8, armor: 4,
    kbres: 0.6, speed: 1.1, aggro: 14, herd: 24, drops: [['minecraft:bone', 2, 4], ['numismatics:spur', 4, 10]] }
};

// run at the target and bite it when close (for animals with no attack of their own)
function wfalBite(m, t, dmg) {
  try { m.getNavigation().moveTo(t, 1.5); } catch (err) { }
  try {
    var reach = Number(m.getBbWidth()) / 2 + 1.6;
    if (m.distanceToSqr(t) > reach * reach) return;
    var src = null;
    try { src = m.damageSources().mobAttack(m); } catch (err) { src = m.level.damageSources().mobAttack(m); }
    t.hurt(src, dmg);
  } catch (err) { }
}
var WFAL_ALPHAS = {};   // uuid -> entity
var WFAL_COLORS = { dark_red: 'darkRed', gold: 'gold', dark_gray: 'darkGray', dark_green: 'darkGreen' };

function wfalTame(e) { try { return !!(e.isTame && e.isTame()); } catch (err) { return false; } }
function wfalName(e) { try { var n = e.getCustomName(); return n ? String(n.getString()) : ''; } catch (err) { return ''; } }

function wfalMul(e, attr, f) { try { var a = e.getAttribute(attr); if (a) a.setBaseValue(a.getBaseValue() * f); } catch (err) { } }
function wfalAdd(e, attr, v) { try { var a = e.getAttribute(attr); if (a) a.setBaseValue(a.getBaseValue() + v); } catch (err) { } }
function wfalSet(e, attr, v) { try { var a = e.getAttribute(attr); if (a) a.setBaseValue(v); } catch (err) { } }

function wfalMake(e, A, keepTag, tagName) {
  var pd = e.persistentData;
  pd.putBoolean('wf_alpha', true);
  wfalSet(e, $AlAttr.SCALE, A.scale);
  wfalMul(e, $AlAttr.MAX_HEALTH, A.health);
  if (e.getAttribute($AlAttr.ATTACK_DAMAGE)) { wfalMul(e, $AlAttr.ATTACK_DAMAGE, A.damage); if (e.getAttribute($AlAttr.ATTACK_DAMAGE).getBaseValue() < 4) wfalSet(e, $AlAttr.ATTACK_DAMAGE, 6); }
  wfalAdd(e, $AlAttr.ARMOR, A.armor);
  wfalSet(e, $AlAttr.KNOCKBACK_RESISTANCE, A.kbres);
  wfalMul(e, $AlAttr.MOVEMENT_SPEED, A.speed);
  wfalMul(e, $AlAttr.FOLLOW_RANGE, 1.5);
  e.setHealth(e.getMaxHealth());
  e.setCustomName(Text[WFAL_COLORS[A.color] || 'red'](tagName || A.name));
  if (!keepTag) e.setCustomNameVisible(false);
}

EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (e.level.isClientSide() || !(e instanceof $AlMob)) return;
  var A = WFAL[String(e.type)];
  if (!A || !A.on) return;
  var pd = e.persistentData;
  if (pd.getBoolean('wf_alpha')) { WFAL_ALPHAS[wfUuid(e)] = e; return; }
  if (pd.getBoolean('wf_alpha_rolled')) return;
  pd.putBoolean('wf_alpha_rolled', true);
  var nm = wfalName(e);
  if (nm !== '' && (nm === A.name || nm === A.alt)) { wfalMake(e, A, true, nm); WFAL_ALPHAS[wfUuid(e)] = e; return; }   // hunt contract
  if (e.isBaby() || wfalTame(e) || Math.random() >= A.chance) return;
  wfalMake(e, A, false);
  WFAL_ALPHAS[wfUuid(e)] = e;
});

// neutral animals (bears, boars, elephants) drop a plain target unless they're angry at it
function wfalAnger(e, t) {
  e.setTarget(t);
  try { if (e.setPersistentAngerTarget) { e.setPersistentAngerTarget(wfUuidObj(t)); e.startPersistentAngerTimer(); } } catch (err) { }
}

function wfalSame(a, b) { return a != null && b != null && a.getId() == b.getId(); }

// every second: alphas charge nearby players and rally their herd
ServerEvents.tick(function (event) {
  if (event.server.tickCount % 20 !== 0) return;
  Object.keys(WFAL_ALPHAS).forEach(function (k) {
    var e = WFAL_ALPHAS[k];
    try {
      if (!e || e.isRemoved() || !e.isAlive()) { delete WFAL_ALPHAS[k]; return; }
      var A = WFAL[String(e.type)];
      if (wfalTame(e)) { delete WFAL_ALPHAS[k]; return; }
      var t = e.getTarget();
      if (!t || !t.isAlive()) {
        var best = null, bd = A.aggro * A.aggro;
        wfCall(e.level, 'players').forEach(function (p) {
          if (p.isCreative() || p.isSpectator() || !p.isAlive()) return;
          var d = p.distanceToSqr(e);
          if (d < bd && e.hasLineOfSight(p)) { bd = d; best = p; }
        });
        // 2026-12-14 (user): illagers are fair game too, like players (wf_hostility does the same for hostile mobs)
        e.level.getEntitiesOfClass($AlIllager, e.boundingBox.inflate(A.aggro)).forEach(function (i) {
          if (!i.isAlive()) return;
          var d = i.distanceToSqr(e);
          if (d < bd && e.hasLineOfSight(i)) { bd = d; best = i; }
        });
        if (best) { wfalAnger(e, best); t = best; }
      }
      if (t && A.bite) wfalBite(e, t, A.bite);
      if (t && A.herd > 0) {
        e.level.getEntitiesOfClass($AlMob, e.boundingBox.inflate(A.herd)).forEach(function (o) {
          if (wfalSame(o, e) || String(o.type) !== String(e.type) || o.isBaby() || !o.isAlive()) return;
          if (wfalTame(o)) return;
          if (!o.getTarget() || !o.getTarget().isAlive()) wfalAnger(o, t);
          if (A.herdBite) wfalBite(o, t, A.herdBite);
        });
      }
    } catch (err) { delete WFAL_ALPHAS[k]; console.warn('[wf_alpha_beasts] ' + err); }
  });
});

EntityEvents.death(function (event) {
  var e = event.entity;
  if (!e.persistentData.getBoolean('wf_alpha')) return;
  delete WFAL_ALPHAS[wfUuid(e)];
  var A = WFAL[String(e.type)];
  if (!A) return;
  A.drops.forEach(function (d) {
    var it = d[0];
    // 2026-12-23: with Alex's Mobs in, its bear fur is the pack's fur (Wild Threefold Compat strips Naturalist's fur from loot)
    if (it === 'naturalist:fur' && Item.exists('alexsmobs:bear_fur')) it = 'alexsmobs:bear_fur';
    if (!Item.exists(it)) return;
    var n = d[1] + Math.floor(Math.random() * (d[2] - d[1] + 1));
    if (n > 0) e.spawnAtLocation(Item.of(it, n));
  });
});

// /wfalpha <animal>: spawn an alpha 6 blocks ahead (op), for testing
ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  var cmd = Commands.literal('wfalpha').requires(function (s) { return s.hasPermission(2); });
  Object.keys(WFAL).forEach(function (id) {
    // Alex's Mobs animals get an am_ prefix (komodo_dragon and tiger exist in both mods)
    cmd = cmd.then(Commands.literal((id.indexOf('alexsmobs:') === 0 ? 'am_' : '') + id.split(':')[1]).executes(function (ctx) {
      var p = ctx.source.getPlayerOrException();
      var e = p.level.createEntity(id);
      if (!e) return 0;
      var look = p.getLookAngle();
      wfMoveTo(e, p.getX() + wfCall(look, 'x') * 6, p.getY(), p.getZ() + wfCall(look, 'z') * 6, p.getYRot() + 180, 0);
      e.persistentData.putBoolean('wf_alpha_rolled', true);
      wfalMake(e, WFAL[id], false);
      p.level.addFreshEntity(e);
      WFAL_ALPHAS[wfUuid(e)] = e;
      return 1;
    }));
  });
  event.register(cmd);
});
// Leaving the world: drop the entity references so the old world can be freed (heap dump 2026-12-13 found
// an old world kept alive through this map after quitting to the title screen).
ServerEvents.unloaded(function (event) { WFAL_ALPHAS = {}; });
