// WarFactions (WF6), 2026-12-25: butchery steps the quest book can see (Harvest page). Only sets KubeJS stages.
//  wf_cured_hide  leather taken off a Butchery skin rack    wf_qm_hide  hides or leather sold to a Guild Quartermaster
// (Butchery's own advancements can't be used: they start with crafting one of its cleavers, and this pack has one kitchen knife.)
// Uses wfGet / wfLevel (aa_wf_util.js), wfgProfession (wf_guild.js), wfqsGive (wf_guild_quest_stages.js). Rhino: var only.
var WFBS_HIDE = /^(minecraft:(leather|rabbit_hide)|butchery:[a-z_]+_(skin|pelt))$/;
function wfbsCured(player, pos) {
  if (!player || wfLevel(player).isClientSide() || !player.getMainHandItem().isEmpty()) return;
  var st = String(wfLevel(player).getBlockState(pos));
  if (st.indexOf('butchery:skin_rack') < 0 || !/blockstate=30\b/.test(st)) return;   // 30: cured, ready to take
  wfqsGive(player, 'wf_cured_hide');
}
// highest: before Butchery itself empties the rack
var $WfbsPriority = Java.loadClass('net.neoforged.bus.api.EventPriority');
NativeEvents.onEvent($WfbsPriority.HIGHEST, Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$RightClickBlock'), function (event) {
  try { if (String(event.getHand()) === 'MAIN_HAND') wfbsCured(event.getEntity(), event.getPos()); }
  catch (err) { console.warn('[wf_butchery_stages] rack: ' + err); }
});
NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.TradeWithVillagerEvent'), function (event) {
  try {
    var player = wfGet(event, 'Entity');
    if (!player || wfLevel(player).isClientSide() || typeof wfgProfession !== 'function') return;
    if (wfgProfession(wfGet(event, 'AbstractVillager')) !== 'kubejs:guild_quartermaster') return;
    if (WFBS_HIDE.test(String(wfGet(event, 'MerchantOffer').getBaseCostA().id))) wfqsGive(player, 'wf_qm_hide');
  } catch (err) { console.warn('[wf_butchery_stages] sale: ' + err); }
});
