// WarFactions (WF6) 2026-12-13: Mebahel's quest board makes its escort (and courier) villagers with MCA's entity type
// but never runs finalizeSpawn on them, so MCA never rolls their genes, skin, hair or clothes: they come out as tiny bald
// "children". Any MCA villager that joins the world still unrolled (no clothes picked) is finished here with
// MCA's own finalizeSpawn - random genes, gender, name, hair, clothes and family, adult age. Quest names Mebahel set
// (custom name) are kept. Villagers that were already broken heal the next time their chunk loads.
// Rhino: var only.
var $WfmuMCA = null, $WfmuSpawn = null;
try {
  $WfmuMCA = Java.loadClass('net.conczin.mca.entity.VillagerEntityMCA');
  $WfmuSpawn = Java.loadClass('net.minecraft.world.entity.MobSpawnType');
} catch (err) { console.warn('[wf_mca_uninit_fix] MCA classes missing: ' + err); }

function wfmuUnrolled(e) {
  try {
    var clothes = e.getClothes();          // MCA's default is "" until initialize() picks an outfit
    return clothes == null || String(clothes) === '';
  } catch (err) { return false; }
}

EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (!$WfmuMCA || !(e instanceof $WfmuMCA) || e.level.isClientSide()) return;
  if (!wfmuUnrolled(e)) return;
  try {
    var lvl = e.level, name = e.getCustomName();
    e.finalizeSpawn(lvl, lvl.getCurrentDifficultyAt(e.blockPosition()), $WfmuSpawn.EVENT, null);
    if (name) e.setCustomName(name);
    if (e.isBaby()) e.setAge(0);
    console.info('[wf_mca_uninit_fix] rolled an unfinished MCA villager' + (name ? ' (' + name.getString() + ')' : ''));
  } catch (err) { console.warn('[wf_mca_uninit_fix] ' + err); }
});
