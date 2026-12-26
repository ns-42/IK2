// WarFactions (WF6): joining the guilds costs coin.
//  - Adventurers' Guild: a small signing fee, paid to a Guild Registrar (right-click them, then click [Sign up]).
//  - Merchants' Guild: an expensive buy-in, paid at a Merchants' Request Board, Contractor or Market (right-click, then
//    click [Buy in]). Until then the request board, Contractor and Market turn you away. Anyone who already has
//    merchant rank XP from before this script counts as a member.
//  - Both only in person, in a guild hall (user, 2026-12-25: "restrict joining the guild to the place"): near guild staff or
//    inside a Tavern Village. That goes for the Kingdoms screen and for boards a player has put up at home as well.
// Coins are taken from the inventory, smallest first, with change given back. Membership also sets KubeJS stages
// (wf_adventurer, wf_merchant) that the quest book checks. Rhino: var only.
var WFF_ADV_FEE = 40;     // spurs: 5 bevels
var WFF_MER_FEE = 512;    // spurs: 1 crown (64 bevels)
var WFF_COINS = [['numismatics:spur', 1], ['numismatics:bevel', 8], ['numismatics:sprocket', 16],
  ['numismatics:cog', 64], ['numismatics:crown', 512], ['numismatics:sun', 4096]];
var WFF_OFFER_TICKS = 1200;   // the [Sign up] / [Buy in] button works for a minute after the offer
var $WffDZ = null;
try { $WffDZ = Java.loadClass('io.github.ildimas.createdelivery.delivery.DeliveryZonesSavedData'); } catch (e) { }

function wffCoinText(spurs) {
  var parts = [];
  for (var i = WFF_COINS.length - 1; i >= 0; i--) {
    var n = Math.floor(spurs / WFF_COINS[i][1]);
    if (n > 0) { parts.push(n + ' ' + WFF_COINS[i][0].split(':')[1] + (n > 1 ? 's' : '')); spurs -= n * WFF_COINS[i][1]; }
  }
  return parts.length ? parts.join(', ') : '0 spurs';
}

function wffPurse(player) {
  var inv = player.inventory, total = 0;
  for (var s = 0; s < inv.containerSize; s++) {
    var st = inv.getItem(s);
    if (st.isEmpty()) continue;
    for (var c = 0; c < WFF_COINS.length; c++) if (String(st.id) === WFF_COINS[c][0]) total += st.count * WFF_COINS[c][1];
  }
  return total;
}

function wffGiveCoins(player, spurs) {
  for (var i = WFF_COINS.length - 1; i >= 0 && spurs > 0; i--) {
    var n = Math.floor(spurs / WFF_COINS[i][1]);
    if (n > 0) { player.give(Item.of(WFF_COINS[i][0], n)); spurs -= n * WFF_COINS[i][1]; }
  }
}

// takes `fee` spurs worth of coins (smallest coins first), gives change; false if the purse is short
function wffPay(player, fee) {
  if (wffPurse(player) < fee) return false;
  var inv = player.inventory, left = fee;
  for (var c = 0; c < WFF_COINS.length && left > 0; c++) {
    for (var s = 0; s < inv.containerSize && left > 0; s++) {
      var st = inv.getItem(s);
      if (st.isEmpty() || String(st.id) !== WFF_COINS[c][0]) continue;
      var k = Math.min(st.count, Math.ceil(left / WFF_COINS[c][1]));
      st.shrink(k);
      left -= k * WFF_COINS[c][1];
    }
  }
  if (left < 0) wffGiveCoins(player, -left);
  return true;
}

function wffIsAdventurer(player) { return player.persistentData.getBoolean('wf_guild_member'); }
function wffIsMerchant(player) {
  if (player.persistentData.getBoolean('wf_merchant_member')) return true;
  try {   // grandfather anyone who already climbed the merchant ranks
    if ($WffDZ && $WffDZ.get(player.level).contractorRank(wfUuidObj(player)).rankIndex() > 0) {
      player.persistentData.putBoolean('wf_merchant_member', true);
      return true;
    }
  } catch (e) { }
  return false;
}

function wffSyncStages(player) {
  try {
    if (wffIsAdventurer(player)) player.stages.add('wf_adventurer');
    if (wffIsMerchant(player)) player.stages.add('wf_merchant');
    // Road to Legend "Trade Captain": Apprentice merchant rank or better (delivery contracts and requests raise it)
    if (!player.stages.has('wf_trade_captain') && $WffDZ && $WffDZ.get(player.level).contractorRank(wfUuidObj(player)).rankIndex() >= 1)
      player.stages.add('wf_trade_captain');
  } catch (e) { console.warn('[wf_guild_fees] stages: ' + e); }
}
// re-check now and then, so quest stages follow rank-ups without a relog
PlayerEvents.tick(function (event) {
  var player = event.player;
  if (player.level.isClientSide() || player.tickCount % 200 !== 37) return;
  wffSyncStages(player);
});

// true in a guild hall: a Registrar, Quartermaster, Merchants' Clerk or Guild Merchant close by, or standing in a building
// of a Tavern Village (should the staff be missing)
var WFF_HALL_REACH = 24, WFF_HALL = 'integrated_villages:tavern_village', WFF_WARN = 0;
function wffAtHall(player) {
  try {
    if (typeof wfgIsStaff === 'function') {
      var near = player.level.getEntitiesOfClass($WfgVillager, player.boundingBox.inflate(WFF_HALL_REACH, 12, WFF_HALL_REACH));
      for (var i = 0; i < near.size(); i++) if (near.get(i).isAlive() && wfgIsStaff(wfgProfession(near.get(i)))) return true;
    }
  } catch (e) { if (WFF_WARN++ < 4) console.warn('[wf_guild_fees] hall staff: ' + e); }
  try {   // the player's own chunk, so nothing has to be waited for
    var pos = player.blockPosition();
    if (!wfReady(player.level, player.getX(), player.getZ())) return false;
    var reg = player.level.registryAccess().registryOrThrow(Java.loadClass('net.minecraft.core.registries.Registries').STRUCTURE);
    var st = reg.get($WfgRL.parse(WFF_HALL));
    return !!st && player.level.structureManager()['getStructureWithPieceAt(net.minecraft.core.BlockPos,net.minecraft.world.level.levelgen.structure.Structure)'](pos, st).isValid();
  } catch (e2) { if (WFF_WARN++ < 4) console.warn('[wf_guild_fees] hall place: ' + e2); }
  return false;
}
function wffSendToHall(player, guild) {
  if (guild === 'adventurers')
    player.tell(Text.gold('[Guild] ').append(Text.white("You sign on in person. The Adventurers' Guild has its hall in the big tavern of every Tavern Village: talk to the Guild Registrar at the ledger desk.")));
  else
    player.tell(Text.gold("[Merchants' Guild] ").append(Text.white("A seat is bought in person. The Merchants' Guild keeps a corner of the guild hall, in the big tavern of every Tavern Village: ask the Merchants' Clerk there, or use the Contractor, Market or Merchants' Board.")));
}

function wffOffer(player, guild) {
  if (!wffAtHall(player)) { wffSendToHall(player, guild); return; }
  player.persistentData.putLong('wf_join_offer_' + guild, wfGameTime(player.level));
  var fee = guild === 'adventurers' ? WFF_ADV_FEE : WFF_MER_FEE;
  var have = wffPurse(player);
  if (guild === 'adventurers') {
    player.tell(Text.gold('[Guild] ').append(Text.white("Signing on with the Adventurers' Guild costs ")).append(Text.yellow(wffCoinText(fee))).append(Text.white(' for the ledger and your charter.')));
    player.tell(Text.gray(' Members can take contracts from the quest boards, climb the ranks F to S and sell monster parts to the Quartermaster.'));
  } else {
    player.tell(Text.gold("[Merchants' Guild] ").append(Text.white('A seat in the Merchants\' Guild costs ')).append(Text.yellow(wffCoinText(fee))).append(Text.white('.')));
    player.tell(Text.gray(' Members fill the daily requests on this board, run delivery contracts for the Contractor and buy cargo at the Market.'));
  }
  var btn = have >= fee
    ? Text.green(guild === 'adventurers' ? '[Sign up]' : '[Buy in]').clickRunCommand('/wfjoin ' + guild).hover('Pay ' + wffCoinText(fee) + ' from your purse')
    : Text.red('[You carry ' + wffCoinText(have) + ']');
  player.tell(Text.of(' ').append(btn));
}

function wffJoin(player, guild) {
  var pd = player.persistentData;
  var at = pd.getLong('wf_join_offer_' + guild);
  if (at <= 0 || wfGameTime(player.level) - at > WFF_OFFER_TICKS) {
    player.tell(Text.red(guild === 'adventurers' ? 'Talk to a Guild Registrar first.' : "Use a Merchants' Request Board, Contractor or Market first."));
    return;
  }
  if (guild === 'adventurers' && wffIsAdventurer(player)) return player.tell(Text.gray('Your name is already in the ledger.'));
  if (guild === 'merchants' && wffIsMerchant(player)) return player.tell(Text.gray('You already hold a seat in the Merchants\' Guild.'));
  if (!wffAtHall(player)) return wffSendToHall(player, guild);
  var fee = guild === 'adventurers' ? WFF_ADV_FEE : WFF_MER_FEE;
  if (!wffPay(player, fee)) return player.tell(Text.red('You need ' + wffCoinText(fee) + ' in coins on you.'));
  pd.remove('wf_join_offer_' + guild);
  if (guild === 'adventurers') {
    if (typeof wfgJoin === 'function') wfgJoin(player);
    else pd.putBoolean('wf_guild_member', true);
  } else {
    pd.putBoolean('wf_merchant_member', true);
    player.give(Item.of('kubejs:merchant_seal'));
    player.tell(Text.gold("[Merchants' Guild] ").append(Text.white('Welcome to the guild, ' + player.username + '. Your seal opens the request board, the Contractor and the Market.')));
    player.server.runCommandSilent('playsound minecraft:block.note_block.bell player ' + player.username);
  }
  wffSyncStages(player);
}

ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  ['adventurers', 'merchants'].forEach(function (g) {
    event.register(Commands.literal('wfjoin').then(Commands.literal(g).executes(function (ctx) {
      var p = ctx.source.getPlayer();
      if (!p) return 0;
      try { wffJoin(p, g); } catch (err) { console.warn('[wf_guild_fees] ' + err); }
      return 1;
    })));
  });
});

// the Merchants' Guild blocks turn non-members away with the buy-in offer
['createdeliveryrequired:contractor', 'createdeliveryrequired:market'].forEach(function (id) {
  BlockEvents.rightClicked(id, function (event) {
    var p = event.player;
    if (!p || event.level.isClientSide() || wffIsMerchant(p)) return;
    if (String(event.hand) === 'MAIN_HAND') { try { wffOffer(p, 'merchants'); } catch (err) { console.warn('[wf_guild_fees] ' + err); } }
    event.cancel();
  });
});

PlayerEvents.loggedIn(function (event) { wffSyncStages(event.player); });
