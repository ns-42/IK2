// WarFactions (WF6): the Mystical Agriculture metals in the smeltery, so their Knights & Heraldry armour can be cast.
// Ingots / nuggets / blocks melt (90 / 10 / 810 mB) and cast back. Fluids: startup_scripts/wf_kh_ma_armor.js.
// Rhino: var only.
var WFMM = [['inferium', 'mysticalagriculture', 900], ['prudentium', 'mysticalagriculture', 1000], ['tertium', 'mysticalagriculture', 1100],
  ['imperium', 'mysticalagriculture', 1200], ['supremium', 'mysticalagriculture', 1300],
  ['awakened_supremium', 'mysticalagriculture', 1400]];   // 12-14: insanium dropped with its armour

ServerEvents.recipes(function (event) {
  WFMM.forEach(function (w) {
    var m = w[0], mod = w[1], temp = w[2], fl = 'kubejs:molten_' + m, P = 'warfactions:ma_metal/' + m + '/';
    if (!Platform.isLoaded(mod)) return;
    var forms = [['ingot', mod + ':' + m + '_ingot', 90], ['nugget', mod + ':' + m + '_nugget', 10], ['block', mod + ':' + m + '_ingot_block', 810]];
    forms.forEach(function (f) {
      event.custom({ type: 'tconstruct:melting', ingredient: { item: f[1] }, result: { amount: f[2], fluid: fl },
        temperature: temp, time: f[2] === 10 ? 20 : (f[2] === 810 ? 180 : 60) }).id(P + 'melting_' + f[0]);
    });
    [['ingot', mod + ':' + m + '_ingot', 90], ['nugget', mod + ':' + m + '_nugget', 10]].forEach(function (f) {
      event.custom({ type: 'tconstruct:casting_table', cast: { tag: 'tconstruct:casts/multi_use/' + f[0] }, fluid: { amount: f[2], fluid: fl },
        cooling_time: f[2] === 10 ? 20 : 60, result: f[1] }).id(P + 'casting_' + f[0] + '_gold_cast');
      event.custom({ type: 'tconstruct:casting_table', cast: { tag: 'tconstruct:casts/single_use/' + f[0] }, cast_consumed: true,
        fluid: { amount: f[2], fluid: fl }, cooling_time: f[2] === 10 ? 20 : 60, result: f[1] }).id(P + 'casting_' + f[0] + '_sand_cast');
    });
    event.custom({ type: 'tconstruct:casting_basin', fluid: { amount: 810, fluid: fl }, cooling_time: 200,
      result: mod + ':' + m + '_ingot_block' }).id(P + 'casting_block');
  });
});
