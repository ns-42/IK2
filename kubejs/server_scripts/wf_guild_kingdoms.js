// Industrial Knights II, 2026-12-24 (user: "Incorporate it somehow" / the quests can move to MCA: Quests): our two guilds
// inside MCA: Kingdoms' guild screen (Kingdom Hub, N), and guild rank from MCA: Quests.
//  - kubejs/data/wf_guild/mcakingdoms_factions/factions/*.json defines the Adventurers' and the Merchants' Guild for
//    Kingdoms, with our ranks (F-S / Rookie-Master). Our own scripts stay the record (wf_guild_ranks.js, wf_guild_fees.js,
//    the Contractor's merchant XP); this script copies membership and standing into Kingdoms through its public API.
//  - Joining on that screen joins the guild for real: the usual fee is taken (5 bevels / 1 crown) and the charter or seal
//    handed over. Without the coins, or away from a guild hall (2026-12-25), you are taken off the list again and told so.
//  - Standing in Kingdoms only grows in fixed steps (its rule: one credit per named job), so the bar moves every few points.
//  - Villager quests (MCA: Quests) are village work, not guild work (user, 2026-12-24: "maybe it just would stay its own
//    thing, as a way to help the villages"): they give no guild points while WFGK_QUESTS_COUNT is false.
// Rhino: var only, prefix wfgk.
var WFGK_ADV = 'wf_guild:adventurers', WFGK_MER = 'wf_guild:merchants';
var WFGK_STEPS = [6, 11, 17, 22, 28, 40, 53, 65, 78, 90, 117, 144, 171, 198, 225, 275, 325, 375, 425, 475, 566, 657, 748, 839, 930, 1056, 1182, 1308, 1434, 1560];   // points; the "deeds" of adventurers.json, in order
var WFGK_QUEST_POINTS = { easy: 1, medium: 2, hard: 4 };
var WFGK_QUESTS_COUNT = false;
var WFGK_ON = Platform.isLoaded('mcakingdoms');
var $WfgkApi = null, $WfgkRL = Java.loadClass('net.minecraft.resources.ResourceLocation'), $WfgkUUID = Java.loadClass('java.util.UUID'), $WfgkOpt = Java.loadClass('java.util.Optional');
if (WFGK_ON) { try { $WfgkApi = Java.loadClass('dev.otectus.mcakingdoms.api.factions.organization.OrganizationApi'); } catch (e) { WFGK_ON = false; console.warn('[wf_guild_kingdoms] off: ' + e); } }
var WFGK_WARN = 0;
function wfgkWarn(w, e) { if (WFGK_WARN++ < 6) console.warn('[wf_guild_kingdoms] ' + w + ': ' + e); }

function wfgkActive(svc, player, org) {
  var l = svc.ownSnapshot(player).memberships();
  for (var i = 0; i < l.size(); i++) if (String(l.get(i).organizationId()) === org) return String(l.get(i).status()) === 'ACTIVE';
  return false;
}
function wfgkTell(player, guild, text) { player.tell(Text.gold(guild === WFGK_ADV ? '[Guild] ' : "[Merchants' Guild] ").append(Text.white(text))); }

// joined on the Kingdoms screen: the real thing, fee and all
function wfgkJoinReal(svc, player, org) {
  var adv = org === WFGK_ADV, fee = adv ? WFF_ADV_FEE : WFF_MER_FEE;
  if (!wffAtHall(player)) {
    svc.leave(player, $WfgkRL.parse(org));
    wffSendToHall(player, adv ? 'adventurers' : 'merchants');
    return;
  }
  if (wffPurse(player) < fee) {
    svc.leave(player, $WfgkRL.parse(org));
    wfgkTell(player, org, 'Signing on costs ' + wffCoinText(fee) + '. Carry it on you and join again.');
    return;
  }
  player.persistentData.putLong('wf_join_offer_' + (adv ? 'adventurers' : 'merchants'), wfGameTime(player.level));
  wffJoin(player, adv ? 'adventurers' : 'merchants');
}

// the next steps up to what our own books say; a few per pass, each one is a save on Kingdoms' side
function wfgkCredit(svc, player, org, key, ids, credits, reached) {
  var pd = player.persistentData, n = pd.getInt(key), done = 0;
  while (n < reached && done < 3) {
    var res = svc.recordDeed(wfUuidObj(player), $WfgkRL.parse(org), $WfgkUUID.randomUUID(), ids[n], credits[n], $WfgkOpt.empty());
    var st = String(res.status());
    if (st !== 'APPLIED' && String(res.reason()) !== 'organization.quest_already_credited') { wfgkWarn(org + ' ' + ids[n], st + ' ' + res.reason()); return; }
    n++; done++;
    pd.putInt(key, n);
  }
}
var WFGK_A_IDS = [], WFGK_A_CR = [], WFGK_M_IDS = [], WFGK_M_CR = [];
WFGK_STEPS.forEach(function (t, i) { WFGK_A_IDS.push('wf_guild:guild_work/' + t + '_points'); WFGK_A_CR.push(t - (i ? WFGK_STEPS[i - 1] : 0)); });
for (var wfgkI = 1; wfgkI <= 24; wfgkI++) { WFGK_M_IDS.push('wf_guild:trade_work/' + wfgkI * 25); WFGK_M_CR.push(25); }

function wfgkMerchantSteps(player) {   // four steps per merchant rank
  try {
    var r = $WffDZ.get(player.level).contractorRank(wfUuidObj(player)), i = r.rankIndex();
    if (i >= 6) return 24;
    var need = r.nextRankXp();
    return i * 4 + (need > 0 ? Math.max(0, Math.min(3, Math.floor(4 * r.displayedProgress() / need))) : 0);
  } catch (e) { return 0; }
}
function wfgkSync(player) {
  var svc = $WfgkApi.get(player.server);
  var a = !!wffIsAdventurer(player), m = !!wffIsMerchant(player);
  [[WFGK_ADV, a], [WFGK_MER, m]].forEach(function (g) {
    var there = wfgkActive(svc, player, g[0]);
    if (g[1] && !there) svc.join(player, $WfgkRL.parse(g[0]));
    else if (!g[1] && there) wfgkJoinReal(svc, player, g[0]);
  });
  if (a) {
    var pts = player.persistentData.getInt('wf_guild_points'), n = 0;
    while (n < WFGK_STEPS.length && WFGK_STEPS[n] <= pts) n++;
    wfgkCredit(svc, player, WFGK_ADV, 'wf_gk_adv', WFGK_A_IDS, WFGK_A_CR, n);
  }
  if (m) wfgkCredit(svc, player, WFGK_MER, 'wf_gk_mer', WFGK_M_IDS, WFGK_M_CR, wfgkMerchantSteps(player));
}
PlayerEvents.tick(function (event) {
  var player = event.player;
  if (!WFGK_ON || player.level.isClientSide() || player.tickCount < 100 || player.tickCount % 40 !== 11) return;
  try { wfgkSync(player); } catch (e) { wfgkWarn('sync', e); }
});

// ---- MCA: Quests: a finished villager quest is guild work ----
function wfgkQuestDone(player, quest, difficulty) {
  if (!wffIsAdventurer(player)) return;
  var pd = player.persistentData, before = pd.getInt('wf_guild_points'), gain = WFGK_QUEST_POINTS[difficulty] || 1;
  pd.putInt('wf_guild_points', before + gain);
  pd.putInt('wf_guild_contracts', pd.getInt('wf_guild_contracts') + 1);
  wfrStages(player);
  var o = wfrRankIndex(before), n = wfrRankIndex(before + gain);
  if (n > o) {
    var r = WFR_RANKS[n];
    player.tell(Text.gold('[Guild] ').append(Text.white('You have been promoted to ')).append(Text.of(r[0] + '-Rank').bold().color(r[2])).append(Text.white('!')));
    player.server.runCommandSilent('playsound minecraft:ui.toast.challenge_complete player ' + player.username);
    wfrtPush(player);
  } else player.tell(Text.gold('[Guild] ').append(Text.gray('+' + gain + ' guild point' + (gain > 1 ? 's' : '') + '.')));
  console.info('[wf_guild_kingdoms] ' + player.username + ' finished ' + quest + ' (' + difficulty + ') +' + gain);
}
if (WFGK_QUESTS_COUNT && Platform.isLoaded('mcaquests')) {
  try {
    NativeEvents.onEvent(Java.loadClass('dev.otectus.mcaquests.api.event.QuestCompletedEvent'), function (event) {
      try {
        var d = event.getDefinition().difficulty();
        wfgkQuestDone(event.getPlayer(), String(event.getQuestId()), d.isPresent() ? String(d.get()).toLowerCase() : 'easy');
      } catch (e) { wfgkWarn('quest', e); }
    });
  } catch (e) { wfgkWarn('quests off', e); }
}
