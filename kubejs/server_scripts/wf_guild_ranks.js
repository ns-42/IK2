// WarFactions (WF6): Adventurers' Guild ranks F to S, and guild contracts as good deeds (MCA: Reputation).
// The jar wf_guild_hooks runs "/wfguildhook contract <player> <difficulty> <contract id>" (as the server) each time a
// Mebahel quest-board contract is claimed. This script:
//  - adds guild points by difficulty and promotes the player through the letter ranks (stored on the player);
//  - records a good deed with the village the player is standing in (wf_guild:contract_* incident types).
// Board contracts are gated by rank (WFR_GATE below): Dangerous needs E, Deadly D, Nightmare C, Legendary B, and any
// dragon hunt (the jar reports those as "dragon", whatever their star rating) needs S.
// The Guilds button in the inventory (jar wf_guild_hooks) shows the Guild screen; its numbers come from
// "/wfguildhook sync <player>" below. Your rank also shows when you talk to a Guild Registrar or use your Guild Charter (right-click); /wfguild also works.
// Rhino: var only.
var $WfrSAT = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType');

// points per finished contract, by the rank the board showed for it (wf_guild_hooks 1.3.3+ remembers it when the
// contract is taken; older contracts fall back to Mebahel's own roll). Dragon hunts are S-rank work.
var WFR_POINTS = { common: 1, dangerous: 2, deadly: 4, nightmare: 6, legendary: 10, dragon: 15 };
// [letter, points needed, colour]. A ladder that gets longer at every step (2026-12-25, user: "maybe 25, 30 quests to get to
// E, and then even more to get to the next rank and more to the next"): 28 contracts to E, then about 31, 34, 42, 46 and 63
// more for D, C, B, A and S when you only take the hardest work open to you, and more than that on a usual mix.
// The same numbers stand in wf_guild_kingdoms.js, mcakingdoms_factions/factions/adventurers.json and the quest book.
var WFR_RANKS = [['F', 0, 'gray'], ['E', 28, 'white'], ['D', 90, 'green'], ['C', 225, 'aqua'],
                 ['B', 475, 'blue'], ['A', 930, 'light_purple'], ['S', 1560, 'gold']];
// rank bonus (2026-12-24, was a small flat stipend): paid in coin on top of the board's own reward for every finished
// contract. It is a share of what a contract of that difficulty usually pays (WFR_PAY, spurs; 8 = 1 bevel, 64 = 1 cog),
// and the share grows with your rank F to S.
var WFR_BONUS = [0, 0.10, 0.20, 0.30, 0.45, 0.60, 0.80];
var WFR_PAY = { common: 96, dangerous: 168, deadly: 216, nightmare: 320, legendary: 440, dragon: 1024 };
// a dragon hunt pays little by itself (Mebahel's own tables give a few bones and XP), so the guild adds a purse: 2 crowns
var WFR_DRAGON_PURSE = 1024;
// Merchants' Board deliveries: bevels on top, by merchant rank (Rookie to Master)
var WFR_MERCHANT_BONUS = [0, 1, 2, 3, 5, 7, 10];
function wfrBonus(player, spurs, label) {
  if (!(spurs > 0) || typeof wffGiveCoins !== 'function') return;
  try {
    wffGiveCoins(player, spurs);
    player.tell(Text.gold(label).append(Text.gray(typeof wffCoinText === 'function' ? wffCoinText(spurs) : spurs + ' spurs')).append(Text.gray('.')));
  } catch (e) { console.warn('[wf_guild_ranks] bonus: ' + e); }
}
// lowest rank (index into WFR_RANKS) allowed to take a board contract of each difficulty (jar wf_guild_hooks asks
// "/wfguildhook gate <player> <difficulty>" before Mebahel hands the contract over). A and S are prestige ranks.
var WFR_GATE = { common: 0, dangerous: 1, deadly: 2, nightmare: 3, legendary: 4, dragon: 6 };
var WFR_TIER_NAMES = [['common', 'Common'], ['dangerous', 'Dangerous'], ['deadly', 'Deadly'], ['nightmare', 'Nightmare'], ['legendary', 'Legendary'], ['dragon', 'Dragon hunts']];
var WFR_HEX = { gray: 'AAAAAA', white: 'FFFFFF', green: '55FF55', aqua: '55FFFF', blue: '5555FF', light_purple: 'FF55FF', gold: 'FFAA00' };
var $WfrDZ = null, $WfrRep = null;
try { $WfrDZ = Java.loadClass('io.github.ildimas.createdelivery.delivery.DeliveryZonesSavedData'); } catch (e) { }
try { $WfrRep = Java.loadClass('dev.otectus.mcareputation.api.McaReputationApi'); } catch (e) { }

function wfrRankIndex(points) {
  var r = 0;
  for (var i = 0; i < WFR_RANKS.length; i++) if (points >= WFR_RANKS[i][1]) r = i;
  return r;
}
function wfrRank(player) { return WFR_RANKS[wfrRankIndex(player.persistentData.getInt('wf_guild_points'))][0]; }
// KubeJS stages wf_rank_f ... wf_rank_s for every rank reached (the quest book checks these)
function wfrStages(player) {
  try {
    var i = wfrRankIndex(player.persistentData.getInt('wf_guild_points'));
    for (var k = 0; k <= i; k++) player.stages.add('wf_rank_' + WFR_RANKS[k][0].toLowerCase());
  } catch (e) { console.warn('[wf_guild_ranks] stages: ' + e); }
}
PlayerEvents.loggedIn(function (event) { wfrStages(event.player); });

function wfrDeed(difficulty) {
  if (difficulty === 'legendary' || difficulty === 'nightmare') return 'wf_guild:contract_heroic';
  if (difficulty === 'deadly' || difficulty === 'dangerous') return 'wf_guild:contract_hard';
  return 'wf_guild:contract_common';
}

// a delivery from a Merchants' Board (wf_guild_hooks tags it "merchant" when taken) pays Merchants' Guild rank instead
var WFR_MERCHANT_XP = 20;
function wfrMerchantContract(server, player, id) {
  var before = -1, after = -1;
  try { before = wfmRank(player); } catch (e) { }
  if (typeof wfmAddXp === 'function') wfmAddXp(player, WFR_MERCHANT_XP);
  try { after = wfmRank(player); } catch (e) { }
  player.tell(Text.gold("[Merchants' Guild] ").append(Text.white('Delivery done: +' + WFR_MERCHANT_XP + ' guild XP.')));
  if (before > 0) wfrBonus(player, (WFR_MERCHANT_BONUS[Math.min(before, 6)] || 0) * 8, "[Merchants' Guild] Rank bonus: ");
  if (after > before && before >= 0 && typeof WFM_RANKS !== 'undefined')
    player.tell(Text.gold("[Merchants' Guild] ").append(Text.yellow('Promoted to ' + WFM_RANKS[after] + ' Merchant!')));
  try { if (typeof wffSyncStages === 'function') wffSyncStages(player); } catch (e) { }
  if (after > before) wfrtPush(player);
  console.info('[wf_guild_ranks] ' + player.username + ' finished merchant delivery ' + id + ' +' + WFR_MERCHANT_XP + ' merchant XP');
}

function wfrContract(server, player, difficulty, id) {
  if (difficulty === 'merchant') return wfrMerchantContract(server, player, id);
  var pd = player.persistentData;
  var before = pd.getInt('wf_guild_points');
  var gain = WFR_POINTS[difficulty] || 1;
  pd.putInt('wf_guild_points', before + gain);
  pd.putInt('wf_guild_contracts', pd.getInt('wf_guild_contracts') + 1);
  try { player.stages.add('wf_first_contract'); if (difficulty !== 'common') player.stages.add('wf_hard_contract'); } catch (e) { }
  var oldR = wfrRankIndex(before), newR = wfrRankIndex(before + gain);
  wfrStages(player);
  // whole bevels, at least one from E-Rank up
  var bonus = WFR_BONUS[oldR] > 0 ? Math.max(1, Math.round((WFR_PAY[difficulty] || WFR_PAY.common) * WFR_BONUS[oldR] / 8)) * 8 : 0;
  if (difficulty === 'dragon') wfrBonus(player, WFR_DRAGON_PURSE, '[Guild] Dragon purse: ');
  wfrBonus(player, bonus, '[Guild] ' + WFR_RANKS[oldR][0] + '-Rank bonus: ');
  if (newR > oldR) {
    var r = WFR_RANKS[newR];
    player.tell(Text.gold('[Guild] ').append(Text.white('You have been promoted to ')).append(Text.of(r[0] + '-Rank').bold().color(r[2])).append(Text.white('!')));
    server.runCommandSilent('playsound minecraft:ui.toast.challenge_complete player ' + player.username);
    wfrtPush(player);
  }
  // good deed with the village the player is in (MCA: Reputation); silently skipped if the mod or a village is missing
  try { server.runCommandSilent('mcareputation incident add ' + player.username + ' ' + wfrDeed(difficulty)); } catch (err) { }
  console.info('[wf_guild_ranks] ' + player.username + ' finished ' + id + ' (' + difficulty + ') +' + gain + ' -> ' + (before + gain));
}

// the hardest contract tier this rank may take, and the next one (with the rank it needs)
function wfrTiers(rankIdx) {
  var top = 'Common', next = '', nextRank = '';
  for (var i = 0; i < WFR_TIER_NAMES.length; i++) {
    var need = WFR_GATE[WFR_TIER_NAMES[i][0]];
    if (need <= rankIdx) top = WFR_TIER_NAMES[i][1];
    else if (!next) { next = WFR_TIER_NAMES[i][1]; nextRank = WFR_RANKS[need][0]; }
  }
  return { top: top, next: next, nextRank: nextRank };
}

// the rank a player can show with their name (picked on the Guild screen; jar wf_guild_hooks 1.3.7+ asks
// "/wfguildhook tag <player>"): title | colour. Nothing after the = : not a member. Adventurers: "F Rank" ... "S Rank";
// merchants: the rank's name as the board and promotions say it, "Rookie Merchant" ... "Master Merchant", in the same
// ladder of colours as F to S.
var $WfrtTag = null;
try { $WfrtTag = Java.loadClass('wf.guildhooks.WfGuildTag'); } catch (e) { }
function wfrtMerchant(player) {
  var i = 0;
  try { i = wfmRank(player); } catch (e) { }
  var name = typeof WFM_RANKS !== 'undefined' ? WFM_RANKS[i] : '';
  return { title: name ? name + ' Merchant' : '', color: WFR_HEX[(WFR_RANKS[i] || WFR_RANKS[0])[2]] };
}
function wfrtIsMerchant(player) {
  try { return typeof wffIsMerchant === 'function' && !!wffIsMerchant(player); } catch (e) { return false; }
}
// Dragon Slayer (2026-12-25, user): a title for killing a dragon yourself. It shows in the journal and can be picked on the
// Guild screen to show by your name. Counts: a wild Ice and Fire dragon past hatchling age, or the Ender Dragon.
var WFRT_SLAYER_HEX = 'E0483A';
function wfrtSlayer(player) {
  try { return !!player.persistentData.getBoolean('wf_dragon_slayer'); } catch (e) { return false; }
}
function wfrtDragonDeath(event) {
  try {
    var killer = event.source.player, d = event.entity;
    if (!killer || !killer.persistentData || wfrtSlayer(killer)) return;
    if (String(d.type) !== 'minecraft:ender_dragon' && (d.isTame() || d.getDragonStage() < 2)) return;
    killer.persistentData.putBoolean('wf_dragon_slayer', true);
    killer.tell(Text.gold('You have earned the title ').append(Text.of('Dragon Slayer').bold().color('red')).append(Text.gold('!')));
    killer.tell(Text.gray('To show it by your name, pick it on the Guilds screen.'));
    killer.server.runCommandSilent('playsound minecraft:ui.toast.challenge_complete player ' + killer.username);
    wfrtPush(killer);
    console.info('[wf_guild_ranks] ' + killer.username + ' is a Dragon Slayer (' + d.type + ')');
  } catch (e) { console.warn('[wf_guild_ranks] dragon slayer: ' + e); }
}
EntityEvents.death('minecraft:ender_dragon', wfrtDragonDeath);
if (Platform.isLoaded('iceandfire')) {
  EntityEvents.death('iceandfire:fire_dragon', wfrtDragonDeath);
  EntityEvents.death('iceandfire:ice_dragon', wfrtDragonDeath);
  EntityEvents.death('iceandfire:lightning_dragon', wfrtDragonDeath);
}
function wfrtLines(player) {
  var adv = '', mer = '';
  if (player.persistentData.getBoolean('wf_guild_member')) {
    var r = WFR_RANKS[wfrRankIndex(player.persistentData.getInt('wf_guild_points'))];
    adv = r[0] + ' Rank|' + WFR_HEX[r[2]];
  }
  if (wfrtIsMerchant(player)) {
    var m = wfrtMerchant(player);
    if (m.title) mer = m.title + '|' + m.color;
  }
  // "sla" needs wf_guild_hooks 1.6.0; older ones ignore the line
  return 'adv=' + adv + '\nmer=' + mer + '\nsla=' + (wfrtSlayer(player) ? 'Dragon Slayer|' + WFRT_SLAYER_HEX : '');
}
// after a promotion: show the new rank at once (the jar also checks every 5 seconds)
function wfrtPush(player) {
  wfrtJournal(player);
  try { if ($WfrtTag) $WfrtTag.push(player, wfrtLines(player)); } catch (e) { console.warn('[wf_guild_ranks] name rank: ' + e); }
}

// The journal of MCA: Quests lists "titles" (2026-12-25, user: show the guild ranks you hold there). Each guild shows the
// one rank you hold now (plus Dragon Slayer, if earned), as "F-Rank Adventurer" or "Rookie Merchant"; names in data/wf_guild/mcaquests/titles. Only the
// journal shows them. Checked at login and whenever the jar asks for the name rank (every 5 seconds), so joining,
// promotions and leaving all follow by themselves; nothing is sent unless something changed.
var $WfrtCaps = null, $WfrtJournal = null, $WfrtRL = null, WFRT_IDS = null, WFRT_WARNED = false;
try {
  $WfrtCaps = Java.loadClass('dev.otectus.mcaquests.state.QuestCapabilities');
  $WfrtJournal = Java.loadClass('dev.otectus.mcaquests.quest.JournalService');
  $WfrtRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
} catch (e) { console.warn('[wf_guild_ranks] no MCA: Quests journal: ' + e); }
function wfrtJournal(player) {
  if (!$WfrtCaps || !$WfrtJournal || !$WfrtRL) return;
  try {
    var i;
    if (!WFRT_IDS) {
      if (typeof WFM_RANKS === 'undefined') return;
      WFRT_IDS = [];
      for (i = 0; i < WFR_RANKS.length; i++) WFRT_IDS.push('adventurer_' + WFR_RANKS[i][0].toLowerCase());
      for (i = 0; i < WFM_RANKS.length; i++) WFRT_IDS.push('merchant_' + WFM_RANKS[i].toLowerCase());
      WFRT_IDS.push('dragon_slayer');
    }
    var data = $WfrtCaps.get(player);
    if (!data.isPresent()) return;
    var titles = data.get().titles();
    var adv = '', mer = '', changed = false;
    if (player.persistentData.getBoolean('wf_guild_member'))
      adv = 'adventurer_' + wfrRank(player).toLowerCase();
    if (wfrtIsMerchant(player)) mer = 'merchant_' + String(WFM_RANKS[wfmRank(player)] || WFM_RANKS[0]).toLowerCase();
    for (i = 0; i < WFRT_IDS.length; i++) {
      var id = $WfrtRL.fromNamespaceAndPath('wf_guild', WFRT_IDS[i]);
      var want = WFRT_IDS[i] === adv || WFRT_IDS[i] === mer || (WFRT_IDS[i] === 'dragon_slayer' && wfrtSlayer(player));
      if (titles.hasGlobal(id) === want) continue;
      if (want) titles.grantGlobal(id);
      else {
        titles.global().remove(id);
        // MCA: Reputation may have copied an old one on its first import; the journal would take it back from there
        try { if ($WfrRep) $WfrRep.revokeTitle(player.server, wfUuidObj(player), id, null); } catch (e2) { }
      }
      changed = true;
    }
    if (changed) $WfrtJournal.markDirty(wfUuidObj(player));
  } catch (e) { if (!WFRT_WARNED) { WFRT_WARNED = true; console.warn('[wf_guild_ranks] journal titles: ' + e); } }
}
PlayerEvents.loggedIn(function (event) { wfrtJournal(event.player); });

// key=value lines for the Guild screen
function wfrView(server, player) {
  var pd = player.persistentData, pts = pd.getInt('wf_guild_points'), i = wfrRankIndex(pts), r = WFR_RANKS[i], n = WFR_RANKS[i + 1];
  var out = ['member=' + (pd.getBoolean('wf_guild_member') ? 1 : 0), 'rank=' + r[0], 'rank_color=' + WFR_HEX[r[2]],
    'points=' + pts, 'contracts=' + pd.getInt('wf_guild_contracts'), 'rank_from=' + r[1],
    'next=' + (n ? n[0] : ''), 'next_at=' + (n ? n[1] : 0)];
  var t = wfrTiers(i);
  out.push('tier_top=' + t.top);
  out.push('tier_next=' + (t.next ? t.next + ' at ' + t.nextRank : ''));
  var mr = 0;
  try { if ($WfrDZ) mr = $WfrDZ.get(player.level).contractorRank(wfUuidObj(player)).rankIndex(); } catch (e) { }
  out.push('merchant_rank=' + mr);
  out.push('merchant_member=' + (wfrtIsMerchant(player) ? 1 : 0));
  out.push('merchant_name=' + wfrtMerchant(player).title);
  out.push('slayer=' + (wfrtSlayer(player) ? 1 : 0));
  try {
    if ($WfrRep) {
      // resolveCommunity(entity) only works for MCA villagers; a player is looked up by position (MCA village within 128 blocks)
      var key = $WfrRep.resolveCommunity(player);
      if (!key.isPresent()) key = $WfrRep.resolveCommunity(player.serverLevel(), player.blockPosition(), 128);
      if (key.isPresent()) {
        out.push('village_tier=' + $WfrRep.getTierId(server, wfUuidObj(player), key.get()));
        out.push('village_score=' + $WfrRep.getScoreOrZero(server, wfUuidObj(player), key.get()));
      }
    }
  } catch (e) { console.warn('[wf_guild_ranks] reputation: ' + e); }
  return out.join('\n');
}

ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  event.register(Commands.literal('wfguildhook').requires(function (s) { return s.hasPermission(2); })
    .then(Commands.literal('sync')
      .then(Commands.argument('player', $WfrSAT.word()).executes(function (ctx) {
        var server = ctx.source.getServer();
        var player = server.getPlayerList().getPlayerByName($WfrSAT.getString(ctx, 'player'));
        if (!player) return 0;
        try { ctx.source.sendSystemMessage(Text.of(wfrView(server, player))); } catch (err) { console.warn('[wf_guild_ranks] sync: ' + err); }
        return 1;
      })))
    .then(Commands.literal('tag')
      .then(Commands.argument('player', $WfrSAT.word()).executes(function (ctx) {
        var player = ctx.source.getServer().getPlayerList().getPlayerByName($WfrSAT.getString(ctx, 'player'));
        if (!player) return 0;
        wfrtJournal(player);
        try { ctx.source.sendSystemMessage(Text.of(wfrtLines(player))); } catch (err) { console.warn('[wf_guild_ranks] tag: ' + err); }
        return 1;
      })))
    .then(Commands.literal('gate')
      .then(Commands.argument('player', $WfrSAT.word())
        .then(Commands.argument('difficulty', $WfrSAT.word()).executes(function (ctx) {
          var server = ctx.source.getServer();
          var player = server.getPlayerList().getPlayerByName($WfrSAT.getString(ctx, 'player'));
          var ok = true;
          try {
            if (player) {
              var d = String($WfrSAT.getString(ctx, 'difficulty'));
              var need = WFR_GATE[d];
              var have = wfrRankIndex(player.persistentData.getInt('wf_guild_points'));
              if (need !== undefined && have < need) {
                ok = false;
                var nr = WFR_RANKS[need];
                player.tell(Text.gold('[Guild] ').append(Text.white(d.charAt(0).toUpperCase() + d.substring(1) + ' contracts are for guild members of ')).append(Text.of(nr[0] + '-Rank').bold().color(nr[2])).append(Text.white(' or higher. You are ')).append(Text.of(WFR_RANKS[have][0] + '-Rank').bold().color(WFR_RANKS[have][2])).append(Text.white('.')));
                server.runCommandSilent('playsound minecraft:entity.villager.no player ' + player.username);
              }
            }
          } catch (err) { console.warn('[wf_guild_ranks] gate: ' + err); }
          ctx.source.sendSystemMessage(Text.of(ok ? 'ok' : 'no'));
          return 1;
        }))))
    .then(Commands.literal('mgate')
      .then(Commands.argument('player', $WfrSAT.word()).executes(function (ctx) {
        var server = ctx.source.getServer();
        var player = server.getPlayerList().getPlayerByName($WfrSAT.getString(ctx, 'player'));
        var ok = true;
        try {
          if (player && typeof wffIsMerchant === 'function' && !wffIsMerchant(player)) {
            ok = false;
            player.tell(Text.gold("[Merchants' Guild] ").append(Text.white("Contracts on a Merchants' Board are for guild members.")));
            if (typeof wffOffer === 'function') wffOffer(player, 'merchants');
          }
        } catch (err) { console.warn('[wf_guild_ranks] mgate: ' + err); }
        ctx.source.sendSystemMessage(Text.of(ok ? 'ok' : 'no'));
        return 1;
      })))
    .then(Commands.literal('contract')
      .then(Commands.argument('player', $WfrSAT.word())
        .then(Commands.argument('difficulty', $WfrSAT.word())
          .then(Commands.argument('id', $WfrSAT.greedyString()).executes(function (ctx) {
            var server = ctx.source.getServer();
            var player = server.getPlayerList().getPlayerByName($WfrSAT.getString(ctx, 'player'));
            if (!player) return 0;
            try { wfrContract(server, player, $WfrSAT.getString(ctx, 'difficulty'), $WfrSAT.getString(ctx, 'id')); }
            catch (err) { console.warn('[wf_guild_ranks] ' + err); }
            return 1;
          }))))));
  event.register(Commands.literal('wfguild').executes(function (ctx) {
    var p = ctx.source.getPlayer();
    if (!p) return 0;
    wfrStanding(p);
    return 1;
  }));
});

function wfrStanding(p) {
  var pts = p.persistentData.getInt('wf_guild_points'), i = wfrRankIndex(pts), r = WFR_RANKS[i];
  var next = WFR_RANKS[i + 1];
  p.tell(Text.gold('[Guild] ').append(Text.white('Your standing: ')).append(Text.of(r[0] + '-Rank').bold().color(r[2]))
    .append(Text.gray(' - ' + p.persistentData.getInt('wf_guild_contracts') + ' contracts, ' + pts + ' points' +
      (next ? ' (' + (next[1] - pts) + ' more for ' + next[0] + '-Rank)' : ''))));
  var t = wfrTiers(i);
  p.tell(Text.gold('[Guild] ').append(Text.gray('Board contracts open to you: up to ' + t.top + (t.next ? ' (' + t.next + ' at ' + t.nextRank + '-Rank)' : '') + '.')));
}

// the Guild Charter shows your standing when used
ItemEvents.rightClicked('kubejs:guild_charter', function (event) {
  if (event.level.isClientSide() || String(event.hand) !== 'MAIN_HAND') return;
  wfrStanding(event.player);
});
