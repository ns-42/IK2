// WarFactions (WF6), 2026-12-22: guild progress the quest book can see. It only sets KubeJS stages; it changes no rule, price or reward.
// (The rank stages wf_rank_f .. wf_rank_s, wf_adventurer and wf_first_contract already come from wf_guild_ranks.js / wf_guild_fees.js.)
//  wf_contracts_5/25/50/100  finished board contracts: read from wf_guild_contracts, so old contracts count too
//  wf_c_<difficulty>_<n>     finished contracts of one difficulty (n: WFQS_STEPS). Counted from the day this file is installed:
//                            nobody kept them per difficulty before. Read off the jar's own "/wfguildhook contract" call.
//  wf_qm_1/50/250            bundles sold to a Guild Quartermaster; wf_qm_heart: a dragon or hydra heart among them
//  wf_sworn_blade            a permanently hired adventurer of yours is within 32 blocks
// Uses wfUuid / wfLevel / wfGet (aa_wf_util.js) and wfgProfession (wf_guild.js). Rhino: var only, no for-of, prefix WFQS / wfqs.
var WFQS_TOTAL = [5, 25, 50, 100];
var WFQS_STEPS = { common: [10, 30], dangerous: [1, 10], deadly: [1, 10], nightmare: [1, 10], legendary: [1, 5], dragon: [1, 3] };
var WFQS_SALES = [1, 50, 250];
var $WfqsMCA = null;
try { $WfqsMCA = Java.loadClass('net.conczin.mca.entity.VillagerEntityMCA'); } catch (e) { console.warn('[wf_guild_quest_stages] MCA missing: ' + e); }

function wfqsGive(player, stage) { if (!player.stages.has(stage)) player.stages.add(stage); }
function wfqsSteps(player, prefix, steps, count) {
  for (var i = 0; i < steps.length; i++) if (count >= steps[i]) wfqsGive(player, prefix + steps[i]);
}

function wfqsSync(player) {
  var pd = player.persistentData;
  if (!pd.getBoolean('wf_guild_member')) return;
  wfqsSteps(player, 'wf_contracts_', WFQS_TOTAL, pd.getInt('wf_guild_contracts'));
  if (!$WfqsMCA || player.stages.has('wf_sworn_blade')) return;
  var me = wfUuid(player), near = wfLevel(player).getEntitiesOfClass($WfqsMCA, player.boundingBox.inflate(32));
  for (var i = 0; i < near.size(); i++) {
    var fd = wfGet(near.get(i), 'ForgePersistentData');
    if (fd && fd.getBoolean('wf_permanent_hire') && fd.hasUUID('wf_permanent_owner') && String(fd.getUUID('wf_permanent_owner')) === me) {
      wfqsGive(player, 'wf_sworn_blade');
      return;
    }
  }
}
PlayerEvents.tick(function (event) {
  var player = event.player;
  if (player.level.isClientSide() || player.tickCount % 200 !== 113) return;
  try { wfqsSync(player); } catch (err) { console.warn('[wf_guild_quest_stages] sync: ' + err); }
});

// the jar runs "wfguildhook contract <player> <difficulty> <id>" as the server for every contract claimed
ServerEvents.command('wfguildhook', function (event) {
  try {
    var a = String(event.input).replace(/^\//, '').split(' ');
    if (a[1] !== 'contract' || a.length < 5) return;
    var steps = WFQS_STEPS[a[3]];
    if (!steps) return;                                  // "merchant" deliveries are the other guild's business
    var player = event.parseResults.getContext().getSource().getServer().getPlayerList().getPlayerByName(a[2]);
    if (!player) return;
    var pd = player.persistentData, key = 'wf_guild_done_' + a[3], n = pd.getInt(key) + 1;
    pd.putInt(key, n);
    wfqsSteps(player, 'wf_c_' + a[3] + '_', steps, n);
  } catch (err) { console.warn('[wf_guild_quest_stages] contract: ' + err); }
});

NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.TradeWithVillagerEvent'), function (event) {
  try {
    var player = wfGet(event, 'Entity');
    if (!player || wfLevel(player).isClientSide() || typeof wfgProfession !== 'function') return;
    if (wfgProfession(wfGet(event, 'AbstractVillager')) !== 'kubejs:guild_quartermaster') return;
    var pd = player.persistentData, n = pd.getInt('wf_qm_sales') + 1;
    pd.putInt('wf_qm_sales', n);
    wfqsSteps(player, 'wf_qm_', WFQS_SALES, n);
    if (/_heart$/.test(String(wfGet(event, 'MerchantOffer').getBaseCostA().id))) wfqsGive(player, 'wf_qm_heart');
  } catch (err) { console.warn('[wf_guild_quest_stages] sale: ' + err); }
});
