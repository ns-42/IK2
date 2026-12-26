// WarFactions (WF6, 12-17): sand casts for Knights & Heraldry armour, gold chain links from gold wire, and the
// Tinkers bronze alloy.
//  - sand casts (items: startup_scripts/wf_kh_sand_cast_items.js): blank sand cast (or red sand cast) on a casting table,
//    right-click with any plate piece of that shape (any metal, stone included) -> that piece's sand cast. Pour the
//    metal into it like the gold cast; the sand cast breaks (single use). Chain links work the same way.
//  - gold chain links: 2 gold wire (Create Crafts & Additions rolling mill) -> 1 gold chain links, so a first chain
//    cast can be poured without a vanilla chain; any chain links now work for pouring the gold chain cast.
//  - bronze: 3 molten copper + 1 molten tin -> 4 molten bronze in the smeltery (Tinkers' own recipe is replaced so
//    it never depends on its tag conditions).
// Uses WFC / WFC_BACKING / wfcFluid / wfcCool from wf_kh_casting.js. Rhino: var only, unique names (wfsc*).
// 2026-12-23: the coloured sand casts (wf_colored_sand_casts.js) mould armour casts too
var WFSCK_SANDS = [['sand', 'tconstruct:casts/sand'], ['red_sand', 'tconstruct:casts/red_sand'], ['colored_sand', 'wf_core:casts/colored_sand']];
ServerEvents.recipes(function (event) {
  var P = 'warfactions:kh_cast/sand/';
  var shapes = {};
  WFC.plates.forEach(function (p) {
    if (WFC_BACKING[p[0]]) return;
    (shapes[p[0]] = shapes[p[0]] || []).push(p[2]);
  });
  Object.keys(shapes).forEach(function (s) {
    var cast = 'kubejs:' + s + '_sand_cast';
    var pattern = shapes[s].concat(['wf_knights:stone_' + s]).map(function (id) { return { item: id }; });
    WFSCK_SANDS.forEach(function (kk) {
      var k = kk[0];
      event.custom({ type: 'tconstruct:molding_table', material: { tag: kk[1] }, pattern: pattern,
        result: cast }).id(P + 'mold/' + k + '/' + s);
    });
  });
  WFC.plates.forEach(function (p) {
    var s = p[0], m = p[1], id = p[2], amount = p[3];
    if (WFC_BACKING[s]) return;
    event.custom({ type: 'tconstruct:casting_table', cast: { item: 'kubejs:' + s + '_sand_cast' }, cast_consumed: true,
      fluid: wfcFluid(m, amount), cooling_time: wfcCool(amount), result: id }).id(P + 'piece/' + id.split(':')[1]);
  });

  // chain links
  WFSCK_SANDS.forEach(function (kk) {
    var k = kk[0];
    event.custom({ type: 'tconstruct:molding_table', material: { tag: kk[1] },
      pattern: { tag: 'wf_core:chain_links' }, result: 'kubejs:chain_sand_cast' }).id(P + 'mold/' + k + '/chain');
  });
  Object.keys(WFC.metals).forEach(function (m) {
    var unit = WFC.metals[m].unit || (m === 'diamond' ? 100 : 90);
    event.custom({ type: 'tconstruct:casting_table', cast: { item: 'kubejs:chain_sand_cast' }, cast_consumed: true,
      fluid: wfcFluid(m, unit), cooling_time: wfcCool(unit), result: 'kubejs:' + m + '_chain_links' }).id(P + 'links/' + m);
  });
  event.custom({ type: 'tconstruct:casting_table', cast: { tag: 'wf_core:chain_links' }, cast_consumed: true, switch_slots: true,
    fluid: { amount: 90, tag: 'c:molten_gold' }, cooling_time: 57, result: 'kubejs:chain_cast' }).id('warfactions:kh_cast/cast/chain_links');
  if (Platform.isLoaded('createaddition')) {
    event.shapeless('kubejs:gold_chain_links', ['createaddition:gold_wire', 'createaddition:gold_wire'])
      .id('warfactions:kh_cast/gold_chain_links_from_wire');
  }

  // bronze in the smeltery
  try { event.remove({ id: 'tconstruct:smeltery/alloys/molten_bronze' }); } catch (e) { console.warn('[wf_kh_sand_casts] ' + e); }
  event.custom({ type: 'tconstruct:alloy', inputs: [{ amount: 270, tag: 'c:molten_copper' }, { amount: 90, tag: 'c:molten_tin' }],
    result: { amount: 360, fluid: 'tconstruct:molten_bronze' }, temperature: 700 }).id('warfactions:smeltery_alloys/bronze');
  // tin has to melt for that: Tinkers' tin melting only loads when it sees a tin ingot tag, so add the basics if missing
  var tinMissing = true;
  try { tinMissing = event.countRecipes({ id: 'tconstruct:smeltery/melting/metal/tin/ingot' }) == 0; } catch (e2) { tinMissing = true; }
  if (tinMissing && Platform.isLoaded('tinore')) {
    [['tin_ingot', 90, 50], ['tin_nugget', 10, 15], ['block_of_tin', 810, 150], ['raw_tin', 90, 60], ['block_of_raw_tin', 810, 300],
     ['tin_ore', 180, 90], ['deepslate_tin_ore', 180, 100]].forEach(function (t) {
      event.custom({ type: 'tconstruct:melting', ingredient: { item: 'tinore:' + t[0] }, result: { amount: t[1], fluid: 'tconstruct:molten_tin' },
        temperature: 225, time: t[2] }).id('warfactions:smeltery_alloys/melt_' + t[0]);
    });
    console.info('[wf_kh_sand_casts] added tin melting (Tinkers tin melting missing)');
  } else console.info('[wf_kh_sand_casts] Tinkers tin melting present: ' + !tinMissing);
});
