// WarFactions (WF6): arrows from a Tinkers longbow / shortbow and bolts/rockets from a Tinkers crossbow.
// 1) They leave from the weapon, not from the middle of the face (Minecraft fires every projectile from just below the
//    eyes; wf_t3d lines the nocked arrow / loaded bolt up with the look line):
//      longbow / shortbow (drawing pose)  0.14 to the weapon side, 0.324 below the eyes
//      crossbow (two-handed hold pose)    bolt 0.215 / 0.164, firework 0.258 / 0.137
//    12-12: the flight is bent toward whatever is under the crosshair (block or creature, up to 96 blocks; 48 blocks
//    out if nothing is there), so it lands on the crosshair at any range. Before it always aimed 16 blocks out, so
//    close and far shots missed to the side. The bow's own spread and the arrow's drop are kept, as in vanilla.
//    If the weapon-side spot is inside a block (face against a wall) the projectile is left where it was.
// 2) Infinity: Tinkers bows ignore the vanilla Infinity enchantment (their ammo code only knows Tinkers' own modifier),
//    so every shot used an arrow, Tinkers arrows included. With Infinity on the bow, a fired arrow is handed back and
//    can't be picked up, like vanilla Infinity (all arrow types, as allarrowsinfinityfix does for vanilla bows).
// Rhino: var only.
var WFB_ARROW = Java.loadClass('net.minecraft.world.entity.projectile.AbstractArrow');
var WFB_PICKUP = Java.loadClass('net.minecraft.world.entity.projectile.AbstractArrow$Pickup');
var WFB_ROCKET = Java.loadClass('net.minecraft.world.entity.projectile.FireworkRocketEntity');
var WFB_POS = Java.loadClass('net.minecraft.core.BlockPos');
var WFB_PU = Java.loadClass('net.minecraft.world.entity.projectile.ProjectileUtil');
var WFB_EH = Java.loadClass('net.minecraft.world.item.enchantment.EnchantmentHelper');
var WFB_ENCHS = Java.loadClass('net.minecraft.world.item.enchantment.Enchantments');
var WFB_REGS = Java.loadClass('net.minecraft.core.registries.Registries');
var WFB_VEC3 = Java.loadClass('net.minecraft.world.phys.Vec3');
var WFB_RANGE = 96.0, WFB_DEFAULT = 48.0;
// [side, down below the eyes] per weapon and projectile
var WFB_AT = {
  'tconstruct:longbow': { arrow: [0.14, 0.324], rocket: [0.14, 0.324] },
  'tinkers_tools:shortbow': { arrow: [0.14, 0.324], rocket: [0.14, 0.324] },   // same grip and arrow line as the longbow (wf_t3d)
  'tconstruct:crossbow': { arrow: [0.215, 0.164], rocket: [0.258, 0.137] }
};
var WFB_INFINITY_BOWS = { 'tconstruct:longbow': true, 'tinkers_tools:shortbow': true };
var WFB_WARNED = {};
function wfbWarn(k, e) { if (!WFB_WARNED[k]) { WFB_WARNED[k] = true; console.warn('[wf_bow_arrow_offset] ' + k + ': ' + e); } }

// distance along the look line to what the crosshair is on
function wfbAimDist(owner) {
  var eye = owner.getEyePosition(), look = owner.getLookAngle();
  var d = WFB_RANGE, hit = false;
  try {
    var bh = owner.pick(WFB_RANGE, 1.0, false);
    if (bh && String(bh.getType()) !== 'MISS') { d = bh.getLocation().distanceTo(eye); hit = true; }
  } catch (e) { wfbWarn('block aim', e); }
  try {
    var end = eye.add(look.scale(d));
    var box = owner.getBoundingBox().expandTowards(look.scale(d)).inflate(1.0);
    var eh = WFB_PU.getEntityHitResult(owner, eye, end, box, function (t) { return t !== owner && !t.isSpectator() && t.isPickable(); }, d * d);
    if (eh) { d = eh.getLocation().distanceTo(eye); hit = true; }
  } catch (e) { wfbWarn('entity aim', e); }
  return hit ? Math.max(2.0, d) : WFB_DEFAULT;
}

function wfbInfinity(owner, bow) {
  try {
    var holder = owner.level.registryAccess().registryOrThrow(WFB_REGS.ENCHANTMENT).getHolderOrThrow(WFB_ENCHS.INFINITY);
    return WFB_EH.getItemEnchantmentLevel(holder, bow) > 0;
  } catch (e) { wfbWarn('infinity', e); return false; }
}

EntityEvents.spawned(function (event) {
  var a = event.entity;
  var isArrow = a instanceof WFB_ARROW, isRocket = a instanceof WFB_ROCKET;
  if ((!isArrow && !isRocket) || a.level.isClientSide()) return;
  var owner = a.getOwner();
  if (!owner || !owner.isPlayer()) return;
  var mainId = String(owner.mainHandItem.id), offId = String(owner.offHandItem.id);
  var main = !!WFB_AT[mainId];
  var weapon = main ? mainId : (WFB_AT[offId] ? offId : null);
  if (!weapon) return;
  var pd = a.persistentData;
  if (pd.getBoolean('wf_bow_off')) return;
  // only a freshly fired projectile sits exactly where Minecraft puts it
  var eye = owner.getEyeY();
  if (Math.abs(a.x - owner.x) > 0.05 || Math.abs(a.z - owner.z) > 0.05 || a.y > eye + 0.01 || a.y < eye - 0.2) return;
  pd.putBoolean('wf_bow_off', true);

  // Infinity on a Tinkers bow: give the arrow back, and the fired one can't be picked up
  if (isArrow && WFB_INFINITY_BOWS[weapon] && !owner.isCreative() && String(a.pickup) === 'ALLOWED') {
    var bow = main ? owner.mainHandItem : owner.offHandItem;
    if (wfbInfinity(owner, bow)) {
      try {
        var back = a.getPickupItemStackOrigin().copyWithCount(1);
        if (back.isEmpty()) back = Item.of('minecraft:arrow');
        a.pickup = WFB_PICKUP.CREATIVE_ONLY;
        if (!owner.getInventory().add(back)) owner.drop(back, false);
      } catch (e) { wfbWarn('refund', e); }
    }
  }

  try {
    var at = WFB_AT[weapon][isArrow ? 'arrow' : 'rocket'];
    var rightArm = String(owner.getMainArm()) === 'RIGHT';
    var side = (main === rightArm) ? 1 : -1;                       // +1: weapon in the right hand
    var L = owner.getLookAngle();
    var rx = -L.z(), rz = L.x(), rl = Math.sqrt(rx * rx + rz * rz);
    if (rl < 1e-4) return;                                         // looking straight up or down: leave it
    rx /= rl; rz /= rl;
    var ux = -rz * L.y(), uy = rz * L.x() - rx * L.z(), uz = rx * L.y();   // up = right x look
    var nx = owner.x + rx * at[0] * side - ux * at[1];
    var ny = eye - uy * at[1];
    var nz = owner.z + rz * at[0] * side - uz * at[1];
    var bp = WFB_POS.containing(nx, ny, nz);
    if (!a.level.getBlockState(bp).getCollisionShape(a.level, bp).isEmpty()) return;
    // aim point: what the crosshair is on
    var d = wfbAimDist(owner);
    var px = owner.x + L.x() * d, py = eye + L.y() * d, pz = owner.z + L.z() * d;
    // direction change from moving the start point, added to the fired velocity (keeps spread and speed)
    var ax = px - a.x, ay = py - a.y, az = pz - a.z, al = Math.sqrt(ax * ax + ay * ay + az * az);
    var bx = px - nx, by = py - ny, bz = pz - nz, bl = Math.sqrt(bx * bx + by * by + bz * bz);
    a.setPos(nx, ny, nz);
    try { a.setOldPosAndRot(); } catch (e) {}
    var v = a.getDeltaMovement(), sp = v.length();
    if (sp > 0 && al > 0 && bl > 0) {
      // 12-14: setDeltaMovement(x, y, z) is not found by this Rhino ("Can't find method ...(number,number,number)"),
      // so the bend to the crosshair never happened; the one-argument Vec3 form has no overload to confuse it with
      var nx2 = Number(v.x()) + (bx / bl - ax / al) * sp, ny2 = Number(v.y()) + (by / bl - ay / al) * sp, nz2 = Number(v.z()) + (bz / bl - az / al) * sp;
      if (isFinite(nx2) && isFinite(ny2) && isFinite(nz2)) {
        var nv = new WFB_VEC3(nx2, ny2, nz2);
        try { a.setDeltaMovement(nv); } catch (e2) { a.deltaMovement = nv; }
        try { a.hasImpulse = true; } catch (e3) {}
      }
    }
  } catch (e) {
    wfbWarn('offset', e);
  }
});
