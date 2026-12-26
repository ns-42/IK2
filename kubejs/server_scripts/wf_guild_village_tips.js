// Industrial Knights II, 2026-12-25 (user: "there should be like bonuses for being either an adventurer or a merchant. Like
// they should have more opportunities to make a little extra money"): a guild member who finishes a villager's quest
// (MCA: Quests) gets a little coin from the guild on top of what the villager pays.
//  - Adventurers' Guild: quests with fighting, guarding, escorting or exploring in them.
//  - Merchants' Guild: quests about goods and work: bringing, making, gathering, building.
//  - The share grows with your rank. Coin only: villager quests still give no guild points and no merchant XP.
// Uses wffGiveCoins / wffCoinText / wffIsAdventurer / wffIsMerchant (wf_guild_fees.js), wfrRankIndex (wf_guild_ranks.js),
// wfmRank (wf_merchant_requests.js). Rhino: var only, prefix wfvt.
var WFVT_PAY = { easy: 28, medium: 48, hard: 72 };                       // spurs a villager usually pays (3.5 / 6 / 9 bevels)
var WFVT_SHARE = [0.15, 0.20, 0.25, 0.30, 0.40, 0.50, 0.60];             // by rank, F to S and Rookie to Master
var WFVT_FIELD = /^(kill_entity|defend_location|defend_villager|protect_entity|escort_entity|surrender_mob|redeem_character|enter_structure|visit_biome|visit_dimension|reach_location|find_missing_relative|cure_villager)$/;
var WFVT_WARN = 0;
function wfvtField(def) {
  var l = def.objectives();
  for (var i = 0; i < l.size(); i++) if (WFVT_FIELD.test(String(l.get(i).type().id().getPath()))) return true;
  return false;
}
function wfvtDone(player, def) {
  var field = wfvtField(def), rank;
  if (field ? !wffIsAdventurer(player) : !wffIsMerchant(player)) return 0;
  rank = field ? wfrRankIndex(player.persistentData.getInt('wf_guild_points')) : wfmRank(player);
  var d = def.difficulty(), pay = WFVT_PAY[d.isPresent() ? String(d.get()).toLowerCase() : 'medium'] || WFVT_PAY.medium;
  var tip = Math.max(1, Math.round(pay * WFVT_SHARE[Math.max(0, Math.min(6, rank))]));
  wffGiveCoins(player, tip);
  player.tell(Text.gold(field ? '[Guild] ' : "[Merchants' Guild] ").append(Text.white(field ? 'Field work bonus: ' : 'Trade bonus: ')).append(Text.gray(wffCoinText(tip) + '.')));
  return tip;
}
if (Platform.isLoaded('mcaquests')) {
  try {
    NativeEvents.onEvent(Java.loadClass('dev.otectus.mcaquests.api.event.QuestCompletedEvent'), function (event) {
      try { wfvtDone(event.getPlayer(), event.getDefinition()); }
      catch (e) { if (WFVT_WARN++ < 4) console.warn('[wf_guild_village_tips] ' + e); }
    });
  } catch (e) { console.warn('[wf_guild_village_tips] off: ' + e); }
}
