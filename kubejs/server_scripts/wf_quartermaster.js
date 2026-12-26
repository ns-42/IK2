// WarFactions (WF6), 2026-12-25: what the Guild Quartermaster buys (user: "have him be a random selection of different
// things and not every single item"). wf_guild.js opens his screen; this file writes his list.
//  - WFQM_ALWAYS is on every list: what new members carry, cow skins and leather (any hide cures into leather, so every
//    hide can be sold), and the dragon and hydra hearts (a quest asks for one, and they are too rare to wait on).
//  - WFQM_DRAWN: from each category a few kinds are drawn every morning; kinds from the day before are drawn last.
//    A kind with several forms (scale colours, horse coats) takes a form the player opening the list carries, else any.
//  - The list is saved on him, so everyone sees the same one until the next morning. It is never changed while he trades.
// Row: [item or [forms], how many, bevels, times a day]. Hides: leather is 0.25 bevel and a hide cures into 2 of it
// (config/Butchery.toml, Skin Rack Yield), so a plain hide is 0.33. Boss carcass parts are left out.
// Uses wfgItem and the $Wfg classes (wf_guild.js), wfLevel (aa_wf_util.js). Rhino: var only.
var WFQM_VERSION = 4;
var WFQM_COIN = 'numismatics:bevel';
var WFQM_ALWAYS = [
  ['minecraft:rotten_flesh', 32, 1, 16],
  ['minecraft:bone', 16, 1, 16],
  ['minecraft:string', 16, 1, 16],
  ['minecraft:spider_eye', 8, 1, 12],
  ['minecraft:gunpowder', 6, 1, 12],
  ['minecraft:leather', 8, 2, 8],
  ['butchery:cow_skin', 6, 2, 8],
  ['iceandfire:fire_dragon_heart', 1, 32, 2],
  ['iceandfire:ice_dragon_heart', 1, 32, 2],
  ['iceandfire:lightning_dragon_heart', 1, 32, 2],
  ['iceandfire:hydra_heart', 1, 32, 2]
];
function wfqmForms(ns, list, tail) { return list.map(function (x) { return ns + x + (tail || ''); }); }
var WFQM_DRAWN = [
  { name: 'monsters', pick: 2, rows: [
    ['minecraft:slime_ball', 8, 1, 12],
    ['minecraft:ender_pearl', 1, 1, 12],
    ['minecraft:blaze_rod', 1, 1, 12],
    ['minecraft:phantom_membrane', 3, 1, 12],
    ['minecraft:ghast_tear', 1, 3, 8]
  ] },
  { name: 'hides', pick: 4, rows: [
    ['butchery:pig_skin', 6, 2, 8],
    ['butchery:sheep_skin', 6, 2, 8],
    ['butchery:goat_skin', 6, 2, 8],
    ['minecraft:rabbit_hide', 8, 2, 8],
    [wfqmForms('butchery:', ['brown', 'creamy', 'gray', 'white'], '_llama_skin'), 6, 2, 8],
    [wfqmForms('butchery:', ['black', 'brown', 'chestnut', 'creamy', 'dark_brown', 'gray', 'white'], '_horse_skin'), 5, 2, 8],
    [['butchery:donkey_skin', 'butchery:mule_skin'], 5, 2, 8],
    ['butchery:camel_skin', 5, 2, 8],
    [['butchery:red_mooshroom_skin', 'butchery:brown_mooshroom_skin'], 5, 2, 8],
    [['butchery:fox_skin', 'butchery:snow_fox_skin'], 4, 2, 6],
    ['butchery:creeper_skin', 4, 2, 6],
    ['butchery:hoglin_skin', 4, 2, 6],
    ['butchery:wolf_pelt', 3, 2, 6],
    ['butchery:zoglin_skin', 3, 2, 6],
    ['butchery:panda_skin', 3, 2, 6],
    ['butchery:polar_bear_skin', 3, 2, 6]
  ] },
  { name: 'butchery', pick: 2, rows: [
    [['butchery:heart', 'butchery:liver', 'butchery:lungs', 'butchery:stomach', 'butchery:kidney', 'butchery:intestines'], 16, 1, 8],
    ['butchery:hoof', 16, 1, 8],
    ['butchery:animal_fat', 16, 1, 8],
    ['butchery:brain', 8, 1, 6],
    ['butchery:tentacles', 16, 1, 6],
    [['butchery:bat_wing', 'butchery:bee_wings'], 8, 1, 6],
    ['butchery:poison_sac', 4, 1, 6],
    ['butchery:icey_bone', 12, 1, 6],
    ['butchery:wither_bone', 6, 1, 6],
    ['butchery:guardian_spike', 12, 1, 6]
  ] },
  { name: 'trophies', pick: 1, rows: [
    [wfqmForms('butchery:', ['cow', 'pig', 'sheep', 'goat'], '_head_mount'), 1, 2, 3],
    [['butchery:fox_head_mount', 'butchery:snowy_fox_head_mount', 'butchery:wolf_head_mount'], 1, 3, 3],
    [['butchery:spider_head_mount', 'butchery:cave_spider_head_mount'], 1, 2, 3],
    ['butchery:creeper_head_mount', 1, 4, 2],
    ['butchery:enderman_head_mount', 1, 4, 2],
    ['butchery:hoglin_head_mount', 1, 4, 2],
    ['butchery:polarbear_head_mount', 1, 4, 2],
    ['butchery:ravager_head_mount', 1, 6, 2]
  ] },
  { name: 'beasts', pick: 3, rows: [
    ['iceandfire:troll_tusk', 1, 3, 8],
    [wfqmForms('iceandfire:troll_leather_', ['forest', 'frost', 'mountain']), 2, 1, 12],
    ['iceandfire:shiny_scales', 4, 2, 12],
    [wfqmForms('iceandfire:deathworm_chitin_', ['red', 'white', 'yellow']), 4, 2, 12],
    ['iceandfire:deathworm_tounge', 1, 6, 8],
    ['iceandfire:deathworm_egg', 1, 4, 8],
    ['iceandfire:deathworm_egg_giant', 1, 12, 4],
    ['iceandfire:cyclops_eye', 1, 16, 4],
    ['iceandfire:cockatrice_eye', 1, 6, 8],
    ['iceandfire:gorgon_head', 1, 32, 2],
    ['iceandfire:siren_tear', 1, 6, 8],
    ['iceandfire:stymphalian_bird_feather', 8, 2, 12],
    ['iceandfire:amphithere_feather', 4, 2, 12],
    ['iceandfire:hippogryph_talon', 2, 2, 12],
    ['iceandfire:hippocampus_fin', 2, 1, 12],
    ['iceandfire:pixie_dust', 4, 1, 12],
    ['iceandfire:ectoplasm', 2, 1, 12],
    ['iceandfire:dread_shard', 4, 2, 12],
    ['iceandfire:witherbone', 4, 1, 12],
    [wfqmForms('iceandfire:', ['amphithere', 'cockatrice', 'hippogryph', 'stymphalian', 'troll'], '_skull'), 1, 2, 4],
    [wfqmForms('iceandfire:', ['cyclops', 'hydra', 'seaserpent'], '_skull'), 1, 3, 4]
  ] },
  { name: 'dragons', pick: 3, rows: [
    [wfqmForms('iceandfire:dragonscales_', ['red', 'green', 'bronze', 'gray', 'blue', 'white', 'sapphire', 'silver',
      'electric', 'amethyst', 'black', 'copper']), 4, 12, 8],
    ['iceandfire:dragonbone', 4, 2, 12],
    [wfqmForms('iceandfire:', ['fire', 'ice', 'lightning'], '_dragon_blood'), 1, 10, 6],
    [wfqmForms('iceandfire:dragon_skull_', ['fire', 'ice', 'lightning']), 1, 4, 4],
    [wfqmForms('iceandfire:sea_serpent_scales_', ['blue', 'bronze', 'deepblue', 'green', 'purple', 'red', 'teal']), 4, 4, 8],
    ['iceandfire:sea_serpent_fang', 2, 3, 12],
    ['iceandfire:hydra_fang', 2, 8, 8]
  ] }
];

function wfqmCarried(player) {
  var have = {};
  try {
    var inv = player.getInventory(), n = Number(inv.getContainerSize());
    for (var i = 0; i < n; i++) {
      var s = inv.getItem(i);
      if (s && !s.isEmpty()) have[String($WfgRegistries.ITEM.getKey(s.getItem()))] = true;
    }
  } catch (err) { }
  return have;
}
function wfqmKey(row) { return typeof row[0] === 'string' ? row[0] : row[0][0]; }
function wfqmShuffle(list) {
  var a = list.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function wfqmForm(row, have, exists) {
  var forms = (typeof row[0] === 'string' ? [row[0]] : row[0]).filter(exists);
  if (!forms.length) return null;
  var mine = forms.filter(function (id) { return have[id] === true; });
  var from = mine.length ? mine : forms;
  return from[Math.floor(Math.random() * from.length)];
}
// the rows of one day: [[item, how many, bevels, times], ...] and the keys drawn
function wfqmDraw(have, last, exists) {
  var rows = [], keys = [];
  WFQM_ALWAYS.forEach(function (r) { if (exists(r[0])) rows.push(r); });
  WFQM_DRAWN.forEach(function (g) {
    var ok = g.rows.filter(function (r) { return wfqmForm(r, {}, exists) !== null; });
    var fresh = wfqmShuffle(ok.filter(function (r) { return last[wfqmKey(r)] !== true; }));
    var old = wfqmShuffle(ok.filter(function (r) { return last[wfqmKey(r)] === true; }));
    fresh.concat(old).slice(0, g.pick).forEach(function (r) {
      rows.push([wfqmForm(r, have, exists), r[1], r[2], r[3]]);
      keys.push(wfqmKey(r));
    });
  });
  return { rows: rows, keys: keys };
}
function wfqmDay(villager) {
  var level = wfLevel(villager), t = 0;
  try { t = Number(level.getDayTime()); } catch (err) { t = Number(level.dayTime); }
  return Math.floor(t / 24000);
}

function wfqmStock(villager, player) {
  if (villager.getTradingPlayer() != null) return;           // somebody is reading the list
  var pd = villager.persistentData, day = wfqmDay(villager), offers = villager.getOffers();
  if (pd.getInt('wf_guild_trades') === WFQM_VERSION && pd.getInt('wf_qm_day') === day && offers.size() > 0) return;
  var last = {};
  String(pd.getString('wf_qm_last') || '').split(',').forEach(function (k) { if (k) last[k] = true; });
  var draw = wfqmDraw(wfqmCarried(player), last, function (id) { return Item.exists(id); });
  offers.clear();
  draw.rows.forEach(function (r) {
    offers.add(new $WfgMerchantOffer(new $WfgItemCost(wfgItem(r[0]), r[1]), $WfgOptional.empty(),
      Item.of(WFQM_COIN, r[2]), 0, r[3], 2, 0.05, 0));
  });
  pd.putString('wf_qm_last', draw.keys.join(','));
  pd.putInt('wf_qm_day', day);
  pd.putInt('wf_guild_trades', WFQM_VERSION);
}
