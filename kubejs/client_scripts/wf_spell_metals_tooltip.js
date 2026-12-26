// Industrial Knights II, 2026-12-26: tooltips for the arcane, mithril and pyrium armour traits (server_scripts/wf_spell_metals.js).
// Same look as wf_kh_tc_traits_tooltip.js. Rhino: var only, prefix WFSMT.
var WFSMT_SHAPES = ["aragonese_sallet", "armet", "armet_2", "aventail", "barbute", "bascinet", "black_sallet", "black_sallet_bevor", "brigandine", "brigandine_cuisses", "brigandine_harness", "brigandine_spaulders", "brigandine_spaulders_besagews", "burgonet", "burgonet_falling_buffe", "cage", "close_helm", "frogmouth", "gauntlet", "great_armet", "great_armet_2", "great_bascinet", "great_helm", "great_helm_2", "great_houndskul_bascinet", "greaves", "houndskull", "kettle_helm", "mail_gloves", "mail_spaulders", "mail_spaulders_besagews", "maximillian_cuirass", "maximillian_helmet", "morion", "nasal_helm", "plackart", "plate_cuirass", "plate_cuisses", "plate_harness", "plate_spaulders", "plate_spaulders_besagews", "plate_spaulders_besagews_rimmed", "plate_spaulders_rimmed", "sabatons", "sallet", "sallet_bevor", "savoyard", "tassets", "viking_helm", "visored_barbute", "visored_bascinet", "visored_morion", "visorless_sallet", "xiiii_plate_breastplate", "xiiii_plate_cuirass", "mail_coif", "hauberk", "mail_breeches", "mail_boots"];
var WFSMT_COLOR = {"arcane": 9871077, "mithril": 10077900, "pyrium": 11436342};
ItemEvents.modifyTooltips(function (event) {
  Object.keys(WFSMT_COLOR).forEach(function (m) {
    var lines = [Text.of('Armour trait (counts once per worn slot):').gray(), Text.of(' ').append(Text.of('Mana Flow').color(WFSMT_COLOR[m])),
      Text.of('   your mana comes back 10% faster per slot; arcane, mithril and pyrium count together, 40% at most').darkGray()];
    if (m === 'pyrium') {
      lines.push(Text.of(' ').append(Text.of('Immolating').color(WFSMT_COLOR[m])));
      lines.push(Text.of('   in all four slots: your fire spells build Immolation, a stack every 2 seconds at most; at three the target explodes').darkGray());
    }
    try { event.add(WFSMT_SHAPES.map(function (s) { return 'wf_knights:' + m + '_' + s; }), lines); } catch (err) { console.warn('[wf_spell_metals_tooltip] ' + m + ': ' + err); }
  });
});
