// WarFactions (IK2) 12-17 (user: MCA archers still use vanilla bows): MCA hands its archers and guards a vanilla bow
// from config/mca.json, often after they spawn, so any MCA villager seen holding one near a player swaps it for a
// wooden Tinkers bow. wf_tweaks (McaBowShotMixin) lets MCA fire it. Rhino: var only, names unique to this file.
var $WfmbVillager = null;
try { $WfmbVillager = Java.loadClass('net.conczin.mca.entity.VillagerEntityMCA'); } catch (err) { console.warn('[wf_mca_bows] MCA not loaded'); }
var $WfmbAABB = Java.loadClass('net.minecraft.world.phys.AABB');

function wfmbBow() {
  try { return wfTcTool(typeof WFG_MOB_BOW === 'string' ? WFG_MOB_BOW : 'tconstruct:longbow', 'tconstruct:wood', 'tconstruct:wood'); } catch (err) { return null; }
}

ServerEvents.tick(function (event) {
  if (!$WfmbVillager || event.server.tickCount % 100 !== 37) return;
  event.server.players.forEach(function (p) {
    try {
      p.level.getEntitiesOfClass($WfmbVillager, new $WfmbAABB(p.blockPosition()).inflate(64)).forEach(function (v) {
        ['mainhand', 'offhand'].forEach(function (slot) {
          if (String(v.getItemBySlot(slot).id) !== 'minecraft:bow') return;
          var b = wfmbBow();
          if (b) v.setItemSlot(slot, wfLend(b));
        });
      });
    } catch (err) { console.warn('[wf_mca_bows] ' + err); }
  });
});
