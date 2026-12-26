// WarFactions (WF6): the Merchants' Guild request board (block: startup_scripts/wf_guild.js).
//  - Right-click a Merchants' Request Board: chat lists today's requests with a [Deliver] button each.
//  - Requests rotate every in-game day and are the same on every board. Each player can fill each request once a day.
//  - Mostly ingredient-tag items (ingots, gems, dusts, sheets, leather, string ...) and crops / food ingredients, plus
//    some commissions for a Tinkers weapon with a given head material.
//  - Each request has a tier 1-7. Tier N needs Merchants' Guild rank N (the Create: Delivery Required contractor rank,
//    renamed Rookie ... Master Merchant). Filling pays Numismatics coins and adds merchant rank XP, so board requests
//    and Contractor delivery runs climb the same ladder.
// Rhino: var only.
var $WfmRandom = Java.loadClass('java.util.Random');
var $WfmUUID = Java.loadClass('java.util.UUID');
var $WfmIAT = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType');
var $WfmBlocks = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WfmDZ = Java.loadClass('io.github.ildimas.createdelivery.delivery.DeliveryZonesSavedData');
var $WfmToolStack = null;
try { $WfmToolStack = Java.loadClass('slimeknights.tconstruct.library.tools.nbt.ToolStack'); } catch (e) { }

var WFM_SLOTS = [1, 1, 2, 2, 3, 4, 5, 6, 7];
var WFM_TARGET = [0, 48, 96, 192, 384, 768, 1536, 3072];      // spurs a request of each tier is worth
var WFM_MARKUP = 1.25;                                         // pay over the goods' base value
var WFM_RANKS = ['Rookie', 'Apprentice', 'Reliable', 'Express', 'Veteran', 'Elite', 'Master'];
var WFM_COINS = [['numismatics:sun', 4096], ['numismatics:crown', 512], ['numismatics:cog', 64],
  ['numismatics:sprocket', 16], ['numismatics:bevel', 8], ['numismatics:spur', 1]];

// [tag, default price in spurs] - items in these tags make up the request pool
var WFM_POOLS = [
  ['c:crops', 2], ['c:foods/vegetable', 2], ['c:foods/fruit', 2], ['c:foods/berry', 1], ['c:foods/raw_meat', 2],
  ['c:foods/raw_fish', 2], ['c:foods/grain', 2], ['c:ingots', 7], ['c:gems', 20], ['c:dusts', 3], ['c:plates', 8],
  ['c:leathers', 3], ['c:strings', 2], ['c:feathers', 2], ['c:slime_balls', 6], ['c:gunpowders', 8],
  ['c:bones', 2], ['c:dyes', 1], ['c:rods/blaze', 12], ['c:ender_pearls', 16], ['c:glass_blocks', 2]
];
// known prices (spurs): the shop value (config/wf_shop_prices.txt) x 4, same as the Delivery Required lists
var WFM_PRICE = {
  'minecraft:coal': 4, 'minecraft:redstone': 2, 'minecraft:copper_ingot': 3, 'minecraft:iron_ingot': 10,
  'minecraft:gold_ingot': 19, 'minecraft:lapis_lazuli': 5, 'minecraft:quartz': 5, 'minecraft:amethyst_shard': 6,
  'minecraft:diamond': 192, 'minecraft:emerald': 19, 'minecraft:netherite_scrap': 256, 'minecraft:netherite_ingot': 960,
  'minecraft:slime_ball': 8, 'minecraft:ender_pearl': 32, 'minecraft:blaze_rod': 32, 'minecraft:leather': 8,
  'minecraft:string': 2, 'minecraft:feather': 2, 'minecraft:gunpowder': 5, 'minecraft:wheat': 2, 'minecraft:glass': 1,
  'minecraft:glowstone_dust': 5, 'create:andesite_alloy': 1, 'create:brass_ingot': 8, 'create:brass_sheet': 8,
  'create:zinc_ingot': 5, 'create:iron_sheet': 10, 'create:copper_sheet': 3, 'alloyed:steel_ingot': 16,
  'alloyed:bronze_ingot': 8, 'createnuclear:lead_ingot': 8, 'minecraft:potato': 2, 'minecraft:carrot': 2,
  'minecraft:beetroot': 2, 'minecraft:sugar_cane': 1, 'tconstruct:cobalt_ingot': 32, 'tconstruct:manyullyn_ingot': 128,
  'tconstruct:hepatizon_ingot': 96, 'tconstruct:queens_slime_ingot': 128, 'tconstruct:slimesteel_ingot': 32,
  'tconstruct:rose_gold_ingot': 14, 'tconstruct:amethyst_bronze_ingot': 29, 'tconstruct:pig_iron_ingot': 14
};
// Tinkers commissions: [tier, material, label]
var WFM_TC_MATERIALS = [
  [3, 'tconstruct:iron', 'Iron'], [3, 'tconstruct:copper', 'Copper'], [3, 'tconstruct:rose_gold', 'Rose Gold'],
  [4, 'tconstruct:steel', 'Steel'], [4, 'tconstruct:slimesteel', 'Slimesteel'], [4, 'tconstruct:amethyst_bronze', 'Amethyst Bronze'],
  [4, 'tconstruct:pig_iron', 'Pig Iron'], [5, 'tconstruct:cobalt', 'Cobalt'], [5, 'tconstruct:hepatizon', 'Hepatizon'],
  [6, 'tconstruct:queens_slime', "Queen's Slime"], [6, 'tconstruct:manyullyn', 'Manyullyn'],
  [7, 'mysticalagradditions:imperium', 'Imperium'], [7, 'mysticalagradditions:supremium', 'Supremium']
];
var WFM_TC_TOOLS = [
  ['tconstruct:sword', 'Sword'], ['tconstruct:cleaver', 'Cleaver'], ['tconstruct:dagger', 'Dagger'],
  ['tconstruct:broad_axe', 'Broad Axe'], ['tconstruct:hand_axe', 'Hand Axe'], ['tconstruct:scythe', 'Scythe'],
  ['tconstruct:longbow', 'Longbow'], ['tconstruct:crossbow', 'Crossbow'], ['tinkers_katanas:katana', 'Katana'],
  ['tinker_rapier:rapier_tic', 'Rapier'], ['tinker_rapier:estoc_tic', 'Estoc']
];

var WFM_POOL = null;
var WFM_POOL_EMPTY_RETRY = false;   // built once: [{id, price, tier}]
var WFM_CACHE = { day: -1, list: null };

function wfmPriceTier(p) { return p <= 4 ? 1 : p <= 10 ? 2 : p <= 20 ? 3 : p <= 45 ? 4 : p <= 90 ? 5 : p <= 200 ? 6 : 7; }

// item ids in an item tag, read straight from the registry (Ingredient.of('#tag').getItems() came back empty)
var $WfmTagBRI = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WfmTagRegs = Java.loadClass('net.minecraft.core.registries.Registries');
var $WfmTagKey = Java.loadClass('net.minecraft.tags.TagKey');
var $WfmTagRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
function wfmTagItems(tag) {
  var out = [];
  try {
    var key = $WfmTagKey.create($WfmTagRegs.ITEM, $WfmTagRL.parse(tag));
    var it = $WfmTagBRI.ITEM.getTagOrEmpty(key).iterator();
    while (it.hasNext()) {
      var h = it.next();
      var rl = $WfmTagBRI.ITEM.getKey(h.value());
      if (rl) out.push(String(rl));
    }
  } catch (e) { console.warn('[wf_merchant_requests] tag ' + tag + ': ' + e); }
  if (!out.length) {
    try {
      var stacks = Ingredient.of('#' + tag).getItems();
      for (var i = 0; i < stacks.length; i++) out.push(String(stacks[i].getItem().builtInRegistryHolder().key().location()));
    } catch (e2) {}
  }
  return out;
}

function wfmBuildPool() {
  var seen = {}, pool = [];
  WFM_POOLS.forEach(function (p) {
    var ids = wfmTagItems(p[0]);
    for (var si = 0; si < ids.length; si++) {
      var id = ids[si];
      if (seen[id] || id.indexOf('kubejs:') === 0) continue;
      seen[id] = true;
      var it = Item.of(id);
      if (it.hasTag('wf_core:jei_hidden') || it.hasTag('c:hidden_from_recipe_viewers')) continue;
      var price = WFM_PRICE[id] || p[1];
      pool.push({ id: id, price: price, tier: wfmPriceTier(price) });
    }
  });
  console.info('[wf_merchant_requests] request pool: ' + pool.length + ' items');
  if (!pool.length) WFM_POOL_EMPTY_RETRY = true;
  return pool;
}

function wfmTcAvailable() {
  return $WfmToolStack != null && WFM_TC_TOOLS.some(function (t) { return Item.exists(t[0]); });
}

function wfmRequests(day) {
  if (WFM_CACHE.day === day && WFM_CACHE.list) return WFM_CACHE.list;
  if (!WFM_POOL || !WFM_POOL.length) WFM_POOL = wfmBuildPool();
  var rnd = new $WfmRandom(day * 7919 + 1013), list = [], used = {};
  WFM_SLOTS.forEach(function (tier, i) {
    var req = null;
    if (tier >= 3 && wfmTcAvailable() && rnd.nextFloat() < 0.3) {
      var mats = WFM_TC_MATERIALS.filter(function (m) { return m[0] === tier; });
      var tools = WFM_TC_TOOLS.filter(function (t) { return Item.exists(t[0]); });
      if (mats.length && tools.length) {
        var m = mats[rnd.nextInt(mats.length)], t = tools[rnd.nextInt(tools.length)];
        req = { kind: 'tool', id: t[0], material: m[1], label: m[2] + ' ' + t[1], count: 1, tier: tier,
          reward: Math.round(WFM_TARGET[tier] * 1.5) };
      }
    }
    if (!req) {
      var cands = WFM_POOL.filter(function (p) { return p.tier <= tier && p.tier >= tier - 2 && !used[p.id]; });
      if (!cands.length) cands = WFM_POOL.filter(function (p) { return !used[p.id]; });
      if (!cands.length) return;
      var c = cands[rnd.nextInt(cands.length)];
      used[c.id] = true;
      var count = Math.max(1, Math.min(192, Math.round(WFM_TARGET[tier] / c.price)));
      req = { kind: 'item', id: c.id, count: count, tier: tier, reward: Math.max(1, Math.round(count * c.price * WFM_MARKUP)) };
    }
    req.n = i + 1;
    list.push(req);
  });
  if (WFM_POOL.length) { WFM_CACHE.day = day; WFM_CACHE.list = list; }
  return list;
}

function wfmDay(level) { return Math.floor(level.getDayTime() / 24000); }

function wfmRank(player) {
  try { return $WfmDZ.get(player.level).contractorRank(wfUuidObj(player)).rankIndex(); } catch (e) { return 0; }
}

function wfmAddXp(player, xp) {
  try { $WfmDZ.get(player.level).addContractorRankXp(wfUuidObj(player), xp); } catch (e) { console.warn('[wf_merchant_requests] xp: ' + e); }
}

function wfmCoinText(spurs) {
  var parts = [];
  WFM_COINS.forEach(function (c) {
    var n = Math.floor(spurs / c[1]);
    if (n > 0) { parts.push(n + ' ' + c[0].split(':')[1] + (n > 1 ? 's' : '')); spurs -= n * c[1]; }
  });
  return parts.join(', ');
}

function wfmPay(player, spurs) {
  WFM_COINS.forEach(function (c) {
    var n = Math.floor(spurs / c[1]);
    spurs -= n * c[1];
    while (n > 0) { var k = Math.min(64, n); player.give(Item.of(c[0], k)); n -= k; }
  });
}

function wfmMatches(req, stack) {
  if (stack.isEmpty() || String(stack.id) !== req.id) return false;
  if (req.kind !== 'tool') return !stack.isDamaged() || stack.getMaxDamage() === 0;
  try {
    var mats = $WfmToolStack.from(stack).getMaterials();
    return mats.size() > 0 && String(mats.get(0).getId()) === req.material;
  } catch (e) { return false; }
}

function wfmCount(player, req) {
  var inv = player.getInventory(), n = 0;
  for (var i = 0; i < inv.getContainerSize(); i++) { var s = inv.getItem(i); if (wfmMatches(req, s)) n += s.getCount(); }
  return n;
}

function wfmTake(player, req) {
  var inv = player.getInventory(), left = req.count;
  for (var i = 0; i < inv.getContainerSize() && left > 0; i++) {
    var s = inv.getItem(i);
    if (!wfmMatches(req, s)) continue;
    var k = Math.min(left, s.getCount());
    s.shrink(k); left -= k;
  }
  inv.setChanged();
}

function wfmDoneKey(day) { return 'wf_mreq_' + day; }

function wfmIsDone(player, day, n) { return player.persistentData.getString(wfmDoneKey(day)).indexOf('|' + n + '|') >= 0; }

function wfmMarkDone(player, day, n) {
  var pd = player.persistentData, k = wfmDoneKey(day);
  pd.getAllKeys().forEach(function (key) { if (String(key).indexOf('wf_mreq_') === 0 && String(key) !== k) pd.remove(key); });
  var s = pd.getString(k); pd.putString(k, (s || '|') + n + '|');
}

function wfmReqName(req) {
  if (req.kind === 'tool') return Text.of('a ' + req.label + ' (Tinkers, ' + req.label.split(' ').slice(0, -1).join(' ') + ' head)');
  return Text.of(req.count + 'x ').append(Item.of(req.id).getHoverName());
}

function wfmShowBoard(player) {
  var day = wfmDay(player.level), reqs = wfmRequests(day), rank = wfmRank(player);
  player.tell(Text.gold("[Merchants' Guild] ").append(Text.white('Requests for day ' + day + ' - your rank: ' + WFM_RANKS[rank] + ' Merchant')));
  reqs.forEach(function (r) {
    var line = Text.gray(' ' + r.n + '. ').append(wfmReqName(r)).append(Text.gray(' - ' + wfmCoinText(r.reward) + ' '));
    if (wfmIsDone(player, day, r.n)) line = line.append(Text.darkGreen('[done]'));
    else if (rank + 1 < r.tier) line = line.append(Text.red('[needs ' + WFM_RANKS[r.tier - 1] + ' Merchant]'));
    else line = line.append(Text.green('[Deliver]').clickRunCommand('/wfrequest ' + r.n).hover('Hand in ' + (r.kind === 'tool' ? 'the weapon' : r.count + ' items') + ' from your inventory'));
    player.tell(line);
  });
  player.tell(Text.darkGray(' New requests every morning. Filling them raises your Merchants\' Guild rank.'));
}

function wfmNearBoard(player) {
  var pos = player.blockPosition(), lvl = player.level;
  for (var dx = -6; dx <= 6; dx++) for (var dy = -3; dy <= 3; dy++) for (var dz = -6; dz <= 6; dz++) {
    if (String($WfmBlocks.BLOCK.getKey(lvl.getBlockState(pos.offset(dx, dy, dz)).getBlock())) === 'kubejs:merchant_request_board') return true;
  }
  return false;
}

function wfmFill(player, n) {
  var day = wfmDay(player.level), reqs = wfmRequests(day), req = null;
  reqs.forEach(function (r) { if (r.n === n) req = r; });
  if (!req) return player.tell(Text.red('No such request.'));
  if (typeof wffIsMerchant === 'function' && !wffIsMerchant(player)) return player.tell(Text.red("Only members of the Merchants' Guild can fill requests."));
  if (!wfmNearBoard(player)) return player.tell(Text.red("Stand by a Merchants' Request Board to hand that in."));
  if (wfmIsDone(player, day, n)) return player.tell(Text.gray('You already filled that request today.'));
  var rank = wfmRank(player);
  if (rank + 1 < req.tier) return player.tell(Text.red('That request needs ' + WFM_RANKS[req.tier - 1] + ' Merchant rank.'));
  var have = wfmCount(player, req);
  if (have < req.count) return player.tell(Text.red('You have ' + have + ' of ' + req.count + '.'));
  wfmTake(player, req);
  wfmPay(player, req.reward);
  var xp = Math.max(5, Math.round(req.tier * 8 + req.reward / 24));
  wfmAddXp(player, xp);
  wfmMarkDone(player, day, n);
  var after = wfmRank(player);
  player.tell(Text.gold("[Merchants' Guild] ").append(Text.white('Request filled: ' + wfmCoinText(req.reward) + ', +' + xp + ' guild XP.')));
  if (after > rank) player.tell(Text.gold("[Merchants' Guild] ").append(Text.yellow('Promoted to ' + WFM_RANKS[after] + ' Merchant!')));
  player.server.runCommandSilent('playsound minecraft:entity.villager.trade player ' + player.username);
}

// 12-15: the board itself is now a Mebahel Merchants' Board (wf_request_board_parts.js); /wfrequest still works next to
// an old KubeJS board, but those are swapped as soon as a player comes near.

ServerEvents.commandRegistry(function (event) {
  var Commands = event.commands;
  event.register(Commands.literal('wfrequest').then(Commands.argument('n', $WfmIAT.integer(1, 20)).executes(function (ctx) {
    var p = ctx.source.getPlayer();
    if (!p) return 0;
    try { wfmFill(p, $WfmIAT.getInteger(ctx, 'n')); } catch (err) { console.warn('[wf_merchant_requests] ' + err); }
    return 1;
  })));
});

ServerEvents.loaded(function (event) { WFM_POOL = null; WFM_CACHE.day = -1; });
