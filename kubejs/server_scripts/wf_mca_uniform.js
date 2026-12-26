// WarFactions (WF6): every MCA villager gets the same standard body - no random height or width.
// 12-16 (user: the chest never shows): breast size is random again (MCA's own roll). Villagers that this script had
// set to exactly 0 get a fresh random value once; MCA only draws it on women.
// MCA has no config switch for this, so the body genes are set whenever a villager (or MCA zombie villager) enters the
// world: newly spawned, converted, born, or loaded from the save. Body scale = 0.75 + gene / 2, so 0.5 is exactly 1.0.
// The height/width factors per gender are set to 1.0 in config/mca.json to match. Skin, hair and face still vary.
// Rhino: var only.
var $WfmVillagerLike = null, $WfmGenetics = null;
try {
  $WfmVillagerLike = Java.loadClass('net.conczin.mca.entity.VillagerLike');
  $WfmGenetics = Java.loadClass('net.conczin.mca.entity.ai.Genetics');
} catch (err) { console.warn('[wf_mca] MCA not loaded, uniform bodies off: ' + err); }

var WFM_BODY = [['SIZE', 0.5], ['WIDTH', 0.5]];

function wfmUniform(entity) {
  var g = entity.getGenetics();
  WFM_BODY.forEach(function (b) {
    var type = $WfmGenetics[b[0]];
    if (Math.abs(g.getGene(type) - b[1]) > 0.001) g.setGene(type, b[1]);
  });
  if (g.getGene($WfmGenetics.BREAST) < 0.0001) g.setGene($WfmGenetics.BREAST, Math.random());
}

EntityEvents.spawned(function (event) {
  if (!$WfmVillagerLike || event.level.isClientSide() || !(event.entity instanceof $WfmVillagerLike)) return;
  try { wfmUniform(event.entity); } catch (err) { console.warn('[wf_mca] ' + err); }
});
