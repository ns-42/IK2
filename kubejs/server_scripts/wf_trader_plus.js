// Industrial Knights II: every wandering trader carries a few Wandering Trader Plus trades.
// Why: WTP only puts its 68 trades into the shared wandering-trader pool, next to roughly 290 other items (mostly
// Biomes O' Plenty / Biomes We've Gone saplings, flowers and sands). A trader draws 5 from that pool, so about a third
// of traders showed no WTP trade, and in one test launch none showed at all. This script adds WFTP_EXTRA of them on top
// of the trader's normal offers, whatever the pool holds.
// The trade list (what is sold, for what, how many times) is the one from Wandering Trader Plus 1.0.4 by Ac3t4t0
// (Academic Free License v3.0), written here as data with emeralds as coins: 1 emerald = 1 bevel, 1 emerald block = 1 cog.
// Rhino: var only, unique top-level names.
var WFTP_EXTRA = 3;
// left out: trident (hidden in this pack), bundle (switched off in 1.21.1)
var WFTP_SKIP = { 'minecraft:trident': true, 'minecraft:bundle': true };
var WFTP_COIN = { 'minecraft:emerald': 'numismatics:bevel', 'minecraft:emerald_block': 'numismatics:cog' };
// [price item, count, second price item or null, count, sold item, count, max uses]
var WFTP_LIST = [
  ['minecraft:emerald', 4, null, 0, 'minecraft:crimson_fungus', 1, 16],
  ['minecraft:emerald', 4, null, 0, 'minecraft:warped_fungus', 1, 16],
  ['minecraft:emerald', 1, null, 0, 'minecraft:weeping_vines', 1, 16],
  ['minecraft:emerald', 1, null, 0, 'minecraft:twisting_vines', 1, 16],
  ['minecraft:emerald', 3, null, 0, 'minecraft:crimson_nylium', 1, 4],
  ['minecraft:emerald', 3, null, 0, 'minecraft:warped_nylium', 1, 4],
  ['minecraft:emerald', 4, null, 0, 'minecraft:magma_cream', 1, 8],
  ['minecraft:emerald', 8, null, 0, 'minecraft:blaze_rod', 1, 8],
  ['minecraft:netherite_scrap', 2, 'minecraft:diamond', 4, 'minecraft:netherite_upgrade_smithing_template', 1, 1],
  ['minecraft:emerald', 2, null, 0, 'minecraft:amethyst_shard', 1, 8],
  ['minecraft:emerald', 64, 'minecraft:amethyst_block', 64, 'minecraft:budding_amethyst', 1, 8],
  ['minecraft:emerald', 16, null, 0, 'minecraft:sponge', 1, 4],
  ['minecraft:emerald', 3, null, 0, 'minecraft:wither_rose', 1, 8],
  ['minecraft:emerald', 2, null, 0, 'minecraft:pitcher_plant', 1, 8],
  ['minecraft:emerald', 2, null, 0, 'minecraft:torchflower', 1, 8],
  ['minecraft:emerald', 32, 'minecraft:lily_pad', 32, 'minecraft:sniffer_egg', 1, 2],
  ['minecraft:emerald', 8, 'minecraft:kelp', 32, 'minecraft:turtle_egg', 1, 2],
  ['minecraft:emerald', 1, null, 0, 'minecraft:large_fern', 1, 10],
  ['minecraft:emerald', 2, null, 0, 'minecraft:candle', 1, 64],
  ['minecraft:emerald', 1, null, 0, 'minecraft:sculk', 1, 8],
  ['minecraft:emerald', 1, null, 0, 'minecraft:sculk_sensor', 1, 8],
  ['minecraft:emerald', 2, null, 0, 'minecraft:sculk_catalyst', 1, 4],
  ['minecraft:emerald', 1, null, 0, 'minecraft:sculk_vein', 1, 8],
  ['minecraft:emerald', 8, null, 0, 'minecraft:turtle_scute', 1, 5],
  ['minecraft:emerald', 8, null, 0, 'minecraft:nether_wart', 1, 3],
  ['minecraft:emerald', 4, null, 0, 'minecraft:sweet_berries', 1, 10],
  ['minecraft:emerald', 8, 'minecraft:glow_berries', 16, 'minecraft:spore_blossom', 1, 4],
  ['minecraft:emerald', 16, 'minecraft:diamond', 8, 'minecraft:totem_of_undying', 1, 1],
  ['minecraft:emerald', 4, null, 0, 'minecraft:carrot', 1, 4],
  ['minecraft:emerald', 4, null, 0, 'minecraft:potato', 1, 4],
  ['minecraft:emerald', 4, 'minecraft:ender_pearl', 8, 'minecraft:chorus_flower', 1, 2],
  ['minecraft:emerald', 10, 'minecraft:popped_chorus_fruit', 64, 'minecraft:shulker_shell', 1, 4],
  ['minecraft:sculk', 16, 'minecraft:emerald', 8, 'minecraft:echo_shard', 1, 5],
  ['minecraft:emerald', 4, null, 0, 'minecraft:ghast_tear', 1, 3],
  ['minecraft:emerald', 16, 'minecraft:bone', 32, 'minecraft:skeleton_skull', 1, 2],
  ['minecraft:emerald', 16, 'minecraft:skeleton_skull', 2, 'minecraft:wither_skeleton_skull', 1, 3],
  ['minecraft:emerald', 16, 'minecraft:gunpowder', 32, 'minecraft:creeper_head', 1, 2],
  ['minecraft:emerald', 16, 'minecraft:rotten_flesh', 32, 'minecraft:zombie_head', 1, 2],
  ['minecraft:emerald', 16, 'minecraft:leather', 32, 'minecraft:player_head', 1, 2],
  ['minecraft:emerald', 16, 'minecraft:gold_block', 3, 'minecraft:piglin_head', 1, 2],
  ['minecraft:crying_obsidian', 16, 'minecraft:nether_star', 4, 'minecraft:dragon_egg', 1, 1],
  ['minecraft:emerald', 16, 'minecraft:ender_pearl', 16, 'minecraft:dragon_head', 1, 2],
  ['minecraft:dragon_egg', 1, 'minecraft:end_stone', 64, 'minecraft:end_portal_frame', 12, 1],
  ['minecraft:emerald', 1, 'minecraft:netherite_ingot', 4, 'minecraft:nether_star', 1, 10],
  ['minecraft:emerald', 4, null, 0, 'minecraft:packed_mud', 16, 10],
  ['minecraft:emerald', 4, null, 0, 'minecraft:mud', 32, 10],
  ['minecraft:emerald', 4, null, 0, 'minecraft:prismarine_shard', 4, 10],
  ['minecraft:emerald', 4, null, 0, 'minecraft:prismarine_crystals', 4, 10],
  ['minecraft:emerald_block', 3, 'minecraft:prismarine', 32, 'minecraft:trident', 1, 1],
  ['minecraft:prismarine', 16, 'minecraft:diamond', 4, 'minecraft:heart_of_the_sea', 1, 2],
  ['minecraft:emerald', 4, null, 0, 'minecraft:lava_bucket', 1, 2],
  ['minecraft:oak_sapling', 8, null, 0, 'minecraft:emerald', 1, 10],
  ['minecraft:emerald', 12, 'minecraft:copper_block', 8, 'minecraft:trial_key', 1, 10],
  ['minecraft:emerald', 12, 'minecraft:trial_key', 1, 'minecraft:ominous_trial_key', 1, 3],
  ['minecraft:emerald', 16, null, 0, 'minecraft:ominous_bottle', 1, 2],
  ['minecraft:emerald', 6, null, 0, 'minecraft:goat_horn', 1, 3],
  ['minecraft:emerald', 1, null, 0, 'minecraft:netherrack', 10, 10],
  ['minecraft:emerald', 1, null, 0, 'minecraft:end_stone', 3, 10],
  ['minecraft:netherite_block', 1, 'minecraft:emerald_block', 3, 'minecraft:heavy_core', 1, 1],
  ['minecraft:emerald', 2, null, 0, 'minecraft:armadillo_scute', 4, 10],
  ['minecraft:emerald', 8, 'minecraft:iron_ingot', 8, 'minecraft:iron_horse_armor', 1, 2],
  ['minecraft:emerald', 16, 'minecraft:gold_ingot', 6, 'minecraft:golden_horse_armor', 1, 2],
  ['minecraft:emerald', 24, 'minecraft:diamond', 3, 'minecraft:diamond_horse_armor', 1, 2],
  ['minecraft:emerald', 3, null, 0, 'minecraft:bundle', 1, 2],
  ['minecraft:emerald', 4, 'minecraft:slime_block', 8, 'minecraft:frogspawn', 1, 4],
  ['minecraft:emerald', 2, 'minecraft:iron_nugget', 4, 'minecraft:soul_lantern', 4, 10],
  ['minecraft:emerald_block', 16, 'minecraft:diamond_block', 8, 'minecraft:spawner', 1, 2],
  ['minecraft:emerald_block', 16, 'minecraft:diamond_block', 8, 'wandering_trader_plus:random_egg_block', 1, 10]
];
var $WftpCost = Java.loadClass('net.minecraft.world.item.trading.ItemCost');
var $WftpOffer = Java.loadClass('net.minecraft.world.item.trading.MerchantOffer');
var $WftpOptional = Java.loadClass('java.util.Optional');
var $WftpReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WftpRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var WFTP_LOG = 0;
var WFTP_WARN = 0;

function wftpId(id) { return WFTP_COIN[id] || id; }
function wftpCost(id, n) { return new $WftpCost($WftpReg.ITEM.get($WftpRL.parse(wftpId(id))), n); }

function wftpStock(e) {
  var pd = e.persistentData;
  if (pd.getBoolean('wf_wtp')) return;
  pd.putBoolean('wf_wtp', true);
  var offers = e.getOffers();   // rolls the trader's normal offers first if it has none yet
  var have = {};
  for (var i = 0; i < offers.size(); i++) have[String($WftpReg.ITEM.getKey(offers.get(i).getResult().getItem()))] = true;
  var pool = [];
  for (var k = 0; k < WFTP_LIST.length; k++) if (!WFTP_SKIP[WFTP_LIST[k][4]] && !have[wftpId(WFTP_LIST[k][4])]) pool.push(k);
  var rnd = e.getRandom(), added = [];
  while (added.length < WFTP_EXTRA && pool.length > 0) {
    var t = WFTP_LIST[pool.splice(rnd.nextInt(pool.length), 1)[0]];
    var second = t[2] ? $WftpOptional.of(wftpCost(t[2], t[3])) : $WftpOptional.empty();
    offers.add(new $WftpOffer(wftpCost(t[0], t[1]), second, Item.of(wftpId(t[4]), t[5]), 0, t[6], 5, 0.05, 0));
    added.push(t[4]);
  }
  if (WFTP_LOG++ < 10) console.info('[wf_trader_plus] ' + String(e.type) + ': ' + offers.size() + ' offers, added ' + added.join(', '));
}

EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (String(e.type) === 'minecraft:wandering_trader') {
    try { wftpStock(e); }
    catch (err) { if (WFTP_WARN++ < 5) console.warn('[wf_trader_plus] ' + err); }
    return;
  }
  // a Traveler the trader mod has just put in a vanilla trader's place: stocked by the mod in the same tick it joins
  if (String(e.type).indexOf('mca:') === 0 && e.server) {
    var born = e;
    e.server.scheduleInTicks(5, function () { wftpTraveler(born); });
  }
});

// ---- 2026-12-24 (user): Travelers ------------------------------------------------------------------------------------
// "The mod turns wandering traders into something called adventurer, which is just a MCA version of the wandering
// trader. We just want to rename that" / "maybe just rename them to traveler" / "you can hire them still".
// So "MCA Wandering Trader Compat" is switched back on and left to do its job: every vanilla wandering trader becomes
// an MCA villager with the job mca:adventurer, the trader's goods and a leashed animal. The job is only RENAMED, to
// "Traveler" (kubejs/assets/wf_trader/lang). Nothing of the mod is replaced here; this part only adds the Wandering
// Trader Plus extras to a Traveler once the mod has stocked him (at spawn, or on the first click for inn Travelers).
function wftpIsTraveler(e) {
  try { return String($WftpReg.VILLAGER_PROFESSION.getKey(e.getVillagerData().getProfession())) === 'mca:adventurer'; }
  catch (err) { return false; }
}
function wftpTraveler(e) {
  try {
    if (!e || !e.isAlive() || !wftpIsTraveler(e)) return;
    if (e.persistentData.getBoolean('wf_wtp') || e.getOffers().size() === 0) return;   // not stocked by the mod yet
    wftpStock(e);
  } catch (err) { if (WFTP_WARN++ < 5) console.warn('[wf_trader_plus] traveler: ' + err); }
}
ItemEvents.entityInteracted(function (event) {
  var t = event.target;
  if (!t || !event.server || !wftpIsTraveler(t)) return;
  event.server.scheduleInTicks(1, function () { wftpTraveler(t); });
});
