// WarFactions (WF6): the Adventurers' Guild (jobs and blocks: startup_scripts/wf_guild.js).
//  - Guild Registrar: right-click to sign up (fee: wf_guild_fees.js). Sets the player's wf_guild_member flag and hands over a Guild Charter.
//  - Quest boards (Mebahel's) refuse anyone who has not signed up. Quests villagers hand out in conversation stay open.
//  - Guild Quartermaster: buys monster parts for Numismatics coins (1 bevel = 8 spurs, the old emerald).
//    What he buys changes every morning: wf_quartermaster.js.
// Rhino: var only.
var $WfgVillager = Java.loadClass('net.minecraft.world.entity.npc.Villager');
var $WfgItemCost = Java.loadClass('net.minecraft.world.item.trading.ItemCost');
var $WfgMerchantOffer = Java.loadClass('net.minecraft.world.item.trading.MerchantOffer');
var $WfgOptional = Java.loadClass('java.util.Optional');
var $WfgRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WfgRL = Java.loadClass('net.minecraft.resources.ResourceLocation');

function wfgItem(id) { return $WfgRegistries.ITEM.get($WfgRL.parse(id)); }

function wfgProfession(entity) {
  if (!(entity instanceof $WfgVillager)) return '';
  return String($WfgRegistries.VILLAGER_PROFESSION.getKey(entity.getVillagerData().getProfession()));
}

var WFG_STAFF = { 'kubejs:guild_registrar': true, 'kubejs:guild_quartermaster': true, 'kubejs:merchant_clerk': true,
  'kubejs:guild_merchant': true };
function wfgIsStaff(prof) { return WFG_STAFF[prof] === true; }

function wfgIsMember(player) { return player.persistentData.getBoolean('wf_guild_member'); }

function wfgRegister(player) {
  if (wfgIsMember(player)) {
    // members get their standing read out of the ledger (rank logic: wf_guild_ranks.js)
    if (typeof wfrStanding === 'function') wfrStanding(player);
    else player.tell(Text.gold('[Guild] ').append(Text.gray('Your name is already in the ledger. The quest boards are open to you.')));
    return;
  }
  // not signed up: the Registrar names the fee (wf_guild_fees.js); paying runs wfgJoin()
  if (typeof wffOffer === 'function') wffOffer(player, 'adventurers');
  else wfgJoin(player);
}

function wfgJoin(player) {
  player.persistentData.putBoolean('wf_guild_member', true);
  player.give(Item.of('kubejs:guild_charter'));
  player.tell(Text.gold('[Guild] ').append(Text.white('Welcome to the Adventurers\' Guild, ' + player.username + '.')));
  player.tell(Text.gray(' - Guild quest boards will now take contracts from you.'));
  player.tell(Text.gray(' - The Quartermaster buys monster parts for coin.'));
  player.tell(Text.gray(' - Keep your charter; your name stays in the ledger even if you lose it.'));
  player.server.runCommandSilent('playsound minecraft:ui.cartography_table.take_result player ' + player.username);
}

// Guild staff are MCA villagers, and MCA's talk menu would open over everything (with a Trade button that shows MCA's
// own empty trade list, and MineShop's "Shop job" hire button). So a click on staff is taken over completely:
// the Registrar signs you up (or reads your standing), the Quartermaster opens his own trade screen.
function wfgOpenQuartermaster(villager, player) {
  wfqmStock(villager, player);   // wf_quartermaster.js
  if (villager.getTradingPlayer() != null && villager.getTradingPlayer() !== player) {
    player.tell(Text.gold('[Guild] ').append(Text.gray('The Quartermaster is busy with someone else.')));
    return;
  }
  try { if (typeof wfgrPrices === 'function') wfgrPrices(villager, player); } catch (err) { console.warn('[wf_guild] rank prices: ' + err); }   // wf_guild_reactions.js
  villager.setTradingPlayer(player);
  villager.openTradingScreen(player, villager.getDisplayName(), villager.getVillagerData().getLevel());
}

// Guild Merchant (merchants' side of the hall): sells what a trading house needs - delivery and logistics goods,
// Numismatics banking blocks, and MineShop shop fittings (registers, shelves, counters, racks, caps). [item, count, [[coin, n], (coin, n)], max uses]
// Prices: shop value (wf_shop_prices) plus about a quarter, in coins; honey glue has no recipe here, so he is the source.
var WFG_MERCHANT_VERSION = 5;   // 4: bank card only (no ID card); 5: each merchant stocks one random card colour
//   // 2: Numismatics + MineShop added; 3: no Blaze Banker (made with a Banking Guide on a Blaze Burner)
var WFG_MERCHANT_SELLS = [
  ['createdeliveryrequired:delivery_marker', 1, [['numismatics:spur', 6]], 16],
  ['simulated:honey_glue', 1, [['numismatics:bevel', 1]], 16],
  ['create:cardboard', 8, [['numismatics:bevel', 1]], 16],
  ['create:packager', 1, [['numismatics:sprocket', 1], ['numismatics:spur', 3]], 8],
  ['create:stock_link', 1, [['numismatics:bevel', 1]], 8],
  ['create:stock_ticker', 1, [['numismatics:sprocket', 1]], 8],
  ['create:redstone_requester', 1, [['numismatics:bevel', 1], ['numismatics:spur', 5]], 8],
  ['createdeliveryrequired:p2p_link', 1, [['numismatics:sprocket', 2]], 4],
  ['createdeliveryrequired:p2p_terminal', 1, [['numismatics:cog', 1]], 4],
  ['createdeliveryrequired:numismatics_monocle', 1, [['numismatics:sprocket', 2], ['numismatics:spur', 4]], 2],
  ['minecraft:map', 1, [['numismatics:bevel', 1], ['numismatics:spur', 2]], 8],
  // Numismatics: banking and selling
  ['numismatics:banking_guide', 1, [['numismatics:spur', 2]], 4],   // use on a Blaze Burner to make a Blaze Banker
  ['numismatics:vendor', 1, [['numismatics:bevel', 1], ['numismatics:spur', 7]], 8],
  ['numismatics:andesite_depositor', 1, [['numismatics:spur', 5]], 8],
  ['numismatics:brass_depositor', 1, [['numismatics:bevel', 1], ['numismatics:spur', 4]], 8],
  ['numismatics:bank_terminal', 1, [['numismatics:bevel', 2]], 4],
  ['numismatics:salepoint', 1, [['numismatics:bevel', 2]], 4],
  ['CARD', 1, [['numismatics:bevel', 1]], 4],   // a bank card in this merchant's colour (cards can't be dyed)
  // MineShop (villagershop): fittings for your own shop
  ['villagershop:spruce_cash_register', 1, [['numismatics:cog', 1], ['numismatics:sprocket', 3]], 2],
  ['villagershop:spruce_shelf', 4, [['numismatics:spur', 3]], 16],
  ['villagershop:spruce_shop_counter', 1, [['numismatics:spur', 1]], 16],
  ['villagershop:glass_display', 1, [['numismatics:spur', 6]], 8],
  ['villagershop:spruce_warehouse_rack', 1, [['numismatics:spur', 6]], 8],
  ['villagershop:iron_rack', 1, [['numismatics:bevel', 1], ['numismatics:spur', 3]], 8],
  ['villagershop:crate', 4, [['numismatics:spur', 1]], 16],
  ['villagershop:safe', 1, [['numismatics:cog', 3], ['numismatics:sprocket', 3]], 1],
  ['villagershop:cashier_cap', 1, [['numismatics:spur', 4]], 4],
  ['villagershop:stocker_cap', 1, [['numismatics:spur', 4]], 4]
];
var WFG_CARD_COLOURS = ['white', 'orange', 'magenta', 'light_blue', 'yellow', 'lime', 'pink', 'gray', 'light_gray', 'cyan',
  'purple', 'blue', 'brown', 'green', 'red', 'black'];
function wfgStockMerchant(villager) {
  var pd = villager.persistentData;
  if (pd.getInt('wf_merchant_trades') === WFG_MERCHANT_VERSION && villager.getOffers().size() > 0) return;
  var offers = villager.getOffers();
  offers.clear();
  if (!pd.getString('wf_card_colour')) pd.putString('wf_card_colour', WFG_CARD_COLOURS[Math.floor(Math.random() * WFG_CARD_COLOURS.length)]);
  var card = 'numismatics:' + pd.getString('wf_card_colour') + '_card';
  WFG_MERCHANT_SELLS.forEach(function (t0) {
    var t = t0[0] === 'CARD' ? [card, t0[1], t0[2], t0[3]] : t0;
    if (!Item.exists(t[0])) return;
    var a = new $WfgItemCost(wfgItem(t[2][0][0]), t[2][0][1]);
    var b = t[2].length > 1 ? $WfgOptional.of(new $WfgItemCost(wfgItem(t[2][1][0]), t[2][1][1])) : $WfgOptional.empty();
    offers.add(new $WfgMerchantOffer(a, b, Item.of(t[0], t[1]), 0, t[3], 2, 0.05, 0));
  });
  pd.putInt('wf_merchant_trades', WFG_MERCHANT_VERSION);
}
// Registrar and Merchants' Clerk: MCA's own menu opens on them (joining is a Talk answer), and its Trade button showed
// an empty list. They now stock a few desk goods. [item, count, [[coin, n], (coin, n)], max uses]
var WFG_DESK_VERSION = 1;
var WFG_REGISTRAR_SELLS = [
  ['kubejs:guild_charter', 1, [['numismatics:bevel', 1]], 4],          // a replacement charter
  ['minecraft:map', 1, [['numismatics:bevel', 1], ['numismatics:spur', 2]], 8],
  ['minecraft:compass', 1, [['numismatics:bevel', 1]], 8],
  ['minecraft:spyglass', 1, [['numismatics:sprocket', 1]], 4],
  ['minecraft:writable_book', 1, [['numismatics:spur', 6]], 8],
  ['minecraft:paper', 8, [['numismatics:spur', 2]], 16],
  ['minecraft:name_tag', 1, [['numismatics:sprocket', 1]], 2],
  ['minecraft:lantern', 1, [['numismatics:spur', 3]], 8]
];
var WFG_CLERK_SELLS = [
  ['create:clipboard', 1, [['numismatics:spur', 4]], 16],              // contracts need a blank clipboard
  ['kubejs:merchant_seal', 1, [['numismatics:bevel', 2]], 2],          // a replacement seal
  ['createdeliveryrequired:delivery_marker', 1, [['numismatics:spur', 6]], 16],
  ['minecraft:map', 1, [['numismatics:bevel', 1], ['numismatics:spur', 2]], 8],
  ['minecraft:writable_book', 1, [['numismatics:spur', 6]], 8],
  ['minecraft:paper', 8, [['numismatics:spur', 2]], 16]
];
function wfgStockDesk(villager, list) {
  var pd = villager.persistentData;
  if (pd.getInt('wf_desk_trades') === WFG_DESK_VERSION && villager.getOffers().size() > 0) return;
  var offers = villager.getOffers();
  offers.clear();
  list.forEach(function (t) {
    if (!Item.exists(t[0])) return;
    var a = new $WfgItemCost(wfgItem(t[2][0][0]), t[2][0][1]);
    var b = t[2].length > 1 ? $WfgOptional.of(new $WfgItemCost(wfgItem(t[2][1][0]), t[2][1][1])) : $WfgOptional.empty();
    offers.add(new $WfgMerchantOffer(a, b, Item.of(t[0], t[1]), 0, t[3], 2, 0.05, 0));
  });
  pd.putInt('wf_desk_trades', WFG_DESK_VERSION);
}

function wfgOpenTrades(villager, player, stock) {
  stock(villager);
  if (villager.getTradingPlayer() != null && villager.getTradingPlayer() !== player) {
    player.tell(Text.gold('[Guild] ').append(Text.gray('They are busy with someone else.')));
    return;
  }
  villager.setTradingPlayer(player);
  villager.openTradingScreen(player, villager.getDisplayName(), villager.getVillagerData().getLevel());
}

// Merchants' Clerk: buy-in offer for non-members (wf_guild_fees.js), rank for members (wf_merchant_requests.js)
function wfgMerchantClerk(player) {
  var member = typeof wffIsMerchant === 'function' ? wffIsMerchant(player) : false;
  if (!member) {
    if (typeof wffOffer === 'function') wffOffer(player, 'merchants');
    return;
  }
  var rank = typeof wfmRank === 'function' ? wfmRank(player) : 0;
  var name = typeof WFM_RANKS !== 'undefined' && WFM_RANKS[rank] ? WFM_RANKS[rank] + ' Merchant' : 'rank ' + (rank + 1);
  player.tell(Text.gold("[Merchants' Guild] ").append(Text.white('Your name is in the ledger: ' + name + '.')));
  player.tell(Text.gray(" - Fill requests at the Merchants' Request Board, or take contracts at the Contractor, to rise in rank."));
}

// the Registrar and the Merchants' Clerk open MCA's own menu: joining is an answer under Talk, like Hire on an
// adventurer (data/wf_guild/dialogues/main.json, shown only on them by wf_tweaks); see /wfguilddesk below
var WFG_TALK_STAFF = { 'kubejs:guild_registrar': true, 'kubejs:merchant_clerk': true };
function wfgStaffClick(target, player, hand) {
  var prof = wfgProfession(target);
  if (WFG_TALK_STAFF[prof]) {
    try { wfgStockDesk(target, prof === 'kubejs:guild_registrar' ? WFG_REGISTRAR_SELLS : WFG_CLERK_SELLS); }
    catch (err) { console.warn('[wf_guild] desk stock: ' + err); }
    return false;
  }
  if (!wfgIsStaff(prof)) return false;
  if (String(hand) !== 'MAIN_HAND') return true;
  try {
    if (prof === 'kubejs:guild_registrar') wfgRegister(player);
    else if (prof === 'kubejs:guild_quartermaster') wfgOpenQuartermaster(target, player);
    else if (prof === 'kubejs:merchant_clerk') wfgMerchantClerk(player);
    else if (prof === 'kubejs:guild_merchant') wfgOpenTrades(target, player, wfgStockMerchant);
  } catch (err) { console.warn('[wf_guild] ' + err); }
  return true;
}

// MCA opens its menu from interactAt (the "specific" interact event), and then the ordinary interact event never
// fires - which is why the Registrar and Quartermaster used to do nothing. Server side only: MCA's menu is opened by
// a packet from the server, so cancelling here is enough.
var $WfgInteractResult = Java.loadClass('net.minecraft.world.InteractionResult');
NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$EntityInteractSpecific'), function (event) {
  try {
    var player = event.getEntity();
    if (!player || wfLevel(player).isClientSide()) return;
    if (wfgStaffClick(event.getTarget(), player, event.getHand())) {
      event.setCancellationResult($WfgInteractResult.SUCCESS);
      event.setCanceled(true);
    }
  } catch (err) { console.warn('[wf_guild] staff click: ' + err); }
});
// the plain interact event, for anything that skips interactAt
ItemEvents.entityInteracted(function (event) {
  var player = event.player;
  if (!player || player.level.isClientSide()) return;
  if (wfgStaffClick(event.target, player, event.hand)) event.cancel();
});

// a Merchants' Board (a quest board carrying wf_merchant, see wf_guild_hooks) is for the Merchants' Guild instead
function wfgIsMerchantBoard(block) {
  try { var be = block.entity; if (be && typeof be['wf$isMerchant'] === 'function') return be['wf$isMerchant'](); } catch (err) {}
  try { var d = block.entityData; return !!(d && d.getBoolean('wf_merchant')); } catch (err) {}
  return false;
}
BlockEvents.rightClicked('mebahelrpgrquest:quest_board', function (event) {
  var player = event.player;
  if (!player || wfgIsMember(player)) return;
  if (wfgIsMerchantBoard(event.block)) {
    if (typeof wffIsMerchant !== 'function' || wffIsMerchant(player)) return;
    if (!player.level.isClientSide() && String(event.hand) === 'MAIN_HAND' && typeof wffOffer === 'function') wffOffer(player, 'merchants');
    event.cancel();
    return;
  }
  if (!player.level.isClientSide() && String(event.hand) === 'MAIN_HAND') {
    player.tell(Text.gold('[Guild] ').append(Text.gray('Contracts on this board are for guild members. Sign up with a Guild Registrar in a Tavern Village guild hall (5 bevels).')));
  }
  event.cancel();
});

// Guild staff can't be hurt (a boar killed the first Registrar we met). /kill still works. If one dies anyway, the
// ledger desk and trade counter are job blocks, so a jobless villager nearby takes the job over.
// No entity filter: MCA Reborn replaces vanilla villagers with its own villager types (still Villager subclasses).
EntityEvents.beforeHurt(function (event) {
  if (!(event.entity instanceof $WfgVillager)) return;
  var prof = wfgProfession(event.entity);
  if (!wfgIsStaff(prof)) return;
  var src = event.getSource();
  if (src && String(src).indexOf('genericKill') >= 0) return;   // KubeJS hides getMsgId(); the text is "DamageSource (genericKill)"
  event.setDamage(0);
});

// Guild staff stay at their posts, like the shopkeepers in the last pack: invulnerable, never despawn, and a
// movement-speed modifier of -100% so they stand at their desk / counter instead of wandering off.
var $WfgAttributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
var $WfgModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
var $WfgOperation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');
var WFG_STAY = $WfgRL.parse('wf_guild:stay');

function wfgStay(villager) {
  var prof = wfgProfession(villager);
  if (!wfgIsStaff(prof)) return;
  villager.setInvulnerable(true);
  villager.setPersistenceRequired();
  var speed = villager.getAttribute($WfgAttributes.MOVEMENT_SPEED);
  if (speed && !speed.hasModifier(WFG_STAY)) speed.addPermanentModifier(new $WfgModifier(WFG_STAY, -1.0, $WfgOperation.ADD_MULTIPLIED_TOTAL));
}

EntityEvents.spawned(function (event) {
  if (event.level.isClientSide() || !(event.entity instanceof $WfgVillager)) return;
  try { wfgStay(event.entity); } catch (err) { console.warn('[wf_guild] stay: ' + err); }
});

ItemEvents.entityInteracted(function (event) {
  if (!event.player || event.player.level.isClientSide()) return;
  try { if (event.target instanceof $WfgVillager) wfgStay(event.target); } catch (err) { }
});

// MCA dialogue answers on guild staff (wf_tweaks runs this as the server): join / standing for each guild
ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  var $Sat = Java.loadClass('com.mojang.brigadier.arguments.StringArgumentType');
  event.register(Commands.literal('wfguilddesk').requires(function (src) { return src.hasPermission(2); })
    .then(Commands.argument('player', $Sat.word()).then(Commands.argument('action', $Sat.word()).executes(function (ctx) {
      var server = ctx.source.getServer();
      var player = server.getPlayerList().getPlayerByName($Sat.getString(ctx, 'player'));
      if (!player) return 0;
      var action = String($Sat.getString(ctx, 'action'));
      try {
        if (action === 'join_guild' || action === 'join_merchants') {
          var guild = action === 'join_guild' ? 'adventurers' : 'merchants';
          player.persistentData.putLong('wf_join_offer_' + guild, wfGameTime(player.level));
          if (typeof wffJoin === 'function') wffJoin(player, guild);
          else if (guild === 'adventurers') wfgJoin(player);
        } else if (action === 'guild_standing') wfgRegister(player);
        else if (action === 'merchant_standing') wfgMerchantClerk(player);
      } catch (err) { console.warn('[wf_guild] desk ' + action + ': ' + err); }
      return 1;
    }))));
});

// Merchants' Board: Mebahel's quest board, but every contract on it is a delivery (wf_guild_hooks)
ServerEvents.recipes(function (event) {
  event.shaped(Item.of('mebahelrpgrquest:quest_board',
    '[minecraft:block_entity_data={id:"mebahelrpgrquest:quest_board",wf_merchant:1b},minecraft:custom_name=\'{"text":"Merchant Guild Board","italic":false}\',minecraft:lore=[\'{"text":"Delivery contracts for guild merchants","color":"gray","italic":false}\']]'),
    ['PPP', 'WGW', 'W W'], { P: 'minecraft:paper', W: '#minecraft:planks', G: 'minecraft:gold_ingot' }).id('wf_guild:merchants_board');
});
