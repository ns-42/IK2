// Industrial Knights II, 2026-12-26 (user: Mystical Agriculture's metals are far too strong; "yeah, that makes sense" to bringing the
// armour down like the weapons): what every plate and mail piece in these metals protects. The old files in
// data/wf_knights/definitions made an inferium cuirass better than a netherite one; this script is the last word over them.
// Each piece sits on the pack's own scale from its iron twin (0) to its netherite twin (1); above 1 it is better than netherite:
//   inferium = iron, prudentium between bronze and steel, tertium between steel and diamond, imperium about diamond to netherite,
//   supremium above netherite, awakened supremium above that. The worn mail's own armour points: startup_scripts/wf_kh_ma_armor.js.
// Rhino: var only, prefix WFMD.
var WFMD_AT = { inferium: 0, prudentium: 0.33, tertium: 0.65, imperium: 0.93, supremium: 1.2, awakened_supremium: 1.4 };
// piece: slot, armour iron/netherite, toughness iron/netherite, deflect iron/netherite, rechargeTime
var WFMD_PLATE = {"aragonese_sallet":["HELMET",2.0,4.0,2.25,4.25,0.111,0.209,null],
  "armet":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "armet_2":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "aventail":["CHESTPLATE",null,null,1.5,2.75,null,null,null],
  "barbute":["HELMET",0.5,1.5,0.75,1.5,0.037,0.07,null],
  "bascinet":["HELMET",0.5,1.5,0.75,1.5,0.037,0.07,null],
  "black_sallet":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "black_sallet_bevor":["HELMET",1.5,3.0,1.75,3.5,0.074,0.139,null],
  "brigandine":["CHESTPLATE",2.0,4.0,0.75,1.5,null,null,null],
  "brigandine_cuisses":["LEGGINGS",0.5,1.5,0.75,1.5,null,null,null],
  "brigandine_harness":["CHESTPLATE",1.5,3.0,0.75,1.5,null,null,0],
  "brigandine_spaulders":["CHESTPLATE",0.5,1.5,0.75,1.5,null,null,null],
  "brigandine_spaulders_besagews":["CHESTPLATE",1.5,3.0,0.75,1.5,0.007,0.014,null],
  "burgonet":["HELMET",0.5,1.5,0.75,1.5,0.037,0.07,null],
  "burgonet_falling_buffe":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "cage":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "close_helm":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "frogmouth":["HELMET",2.0,4.0,2.25,4.25,0.111,0.209,null],
  "gauntlet":["CHESTPLATE",1.5,3.0,null,null,0.037,0.07,0],
  "great_armet":["HELMET",2.0,4.0,2.25,4.25,0.111,0.209,null],
  "great_armet_2":["HELMET",2.0,4.0,2.25,4.25,0.111,0.209,null],
  "great_bascinet":["HELMET",2.0,4.0,2.25,4.25,0.111,0.209,null],
  "great_helm":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "great_helm_2":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "great_houndskul_bascinet":["HELMET",2.0,4.0,2.25,4.25,0.111,0.209,null],
  "greaves":["LEGGINGS",0.5,1.5,null,null,0.037,0.07,null],
  "houndskull":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "kettle_helm":["HELMET",0.5,1.5,0.75,1.5,0.037,0.07,null],
  "mail_gloves":["CHESTPLATE",null,null,0.25,0.75,null,null,0],
  "mail_spaulders":["CHESTPLATE",null,null,0.75,1.5,0.007,0.014,null],
  "mail_spaulders_besagews":["CHESTPLATE",0.5,1.5,0.75,1.5,0.015,0.028,null],
  "maximillian_cuirass":["CHESTPLATE",2.0,4.0,1.5,2.75,0.111,0.209,null],
  "maximillian_helmet":["HELMET",2.0,4.0,2.25,4.25,0.111,0.209,null],
  "morion":["HELMET",0.5,1.5,0.75,1.5,0.037,0.07,null],
  "nasal_helm":["HELMET",0.5,1.5,0.75,1.5,0.037,0.07,null],
  "plackart":["CHESTPLATE",0.5,0.5,0.25,0.75,0.03,0.056,null],
  "plate_cuirass":["CHESTPLATE",2.0,4.0,1.5,2.75,0.111,0.209,null],
  "plate_cuisses":["LEGGINGS",0.5,1.5,1.5,2.75,0.074,0.139,null],
  "plate_harness":["CHESTPLATE",1.5,3.0,1.5,2.75,0.037,0.07,0],
  "plate_spaulders":["CHESTPLATE",1.5,3.0,1.5,2.75,0.03,0.056,null],
  "plate_spaulders_besagews":["CHESTPLATE",2.0,4.0,1.5,2.75,0.037,0.07,null],
  "plate_spaulders_besagews_rimmed":["CHESTPLATE",2.0,4.0,2.25,4.25,0.044,0.083,null],
  "plate_spaulders_rimmed":["CHESTPLATE",1.5,3.0,2.25,4.25,0.037,0.07,null],
  "sabatons":["BOOTS",1.5,3.0,0.75,1.5,0.015,0.028,null],
  "sallet":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "sallet_bevor":["HELMET",1.5,3.0,1.75,3.5,0.074,0.139,null],
  "savoyard":["HELMET",2.0,4.0,2.25,4.25,0.111,0.209,null],
  "tassets":["CHESTPLATE",0.5,1.5,0.75,1.5,0.037,0.07,null],
  "viking_helm":["HELMET",0.5,1.5,0.75,1.5,0.037,0.07,null],
  "visored_barbute":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "visored_bascinet":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "visored_morion":["HELMET",1.5,3.0,1.5,2.75,0.074,0.139,null],
  "visorless_sallet":["HELMET",0.5,1.5,0.75,1.5,0.037,0.07,null],
  "xiiii_plate_breastplate":["CHESTPLATE",2.0,4.0,0.75,1.5,0.074,0.139,null],
  "xiiii_plate_cuirass":["CHESTPLATE",2.0,4.0,1.5,2.75,0.111,0.209,null]};
// piece: blunt iron/netherite, slash iron/netherite, deflect iron/netherite
var WFMD_MAIL = {"mail_breeches":[0.03,0.056,0.074,0.139,0.037,0.07],"hauberk":[0.03,0.056,0.074,0.139,0.052,0.097],"mail_coif":[0.03,0.056,0.074,0.139,0.03,0.056],"mail_boots":[0.03,0.056,0.074,0.139,0.015,0.028]};

function wfmdMix(a, b, t, step) { return Math.round((a + (b - a) * t) / step) * step; }
function wfmdNum(v) { return Number(v.toFixed(3)); }
ServerEvents.generateData('last', function (event) {
  var n = 0;
  Object.keys(WFMD_AT).forEach(function (m) {
    var t = WFMD_AT[m], td = Math.min(t, 1);     // deflecting adds up over a whole suit: never above netherite
    Object.keys(WFMD_PLATE).forEach(function (p) {
      var r = WFMD_PLATE[p], d = { armorSlot: r[0] };
      if (r[1] !== null) d.armor = wfmdNum(wfmdMix(r[1], r[2], t, 0.25));
      if (r[3] !== null) d.toughness = wfmdNum(wfmdMix(r[3], r[4], t, 0.25));
      if (r[5] !== null) d.deflectChance = wfmdNum(wfmdMix(r[5], r[6], td, 0.001));
      d.weight = 0; d.hungerDrainMultiplier = 0;
      if (r[7] !== null) d.rechargeTime = r[7];
      event.text('wf_knights:definitions/attachments/' + m + '_' + p + '.json', JSON.stringify(d)); n++;
    });
    Object.keys(WFMD_MAIL).forEach(function (p) {
      var r = WFMD_MAIL[p];
      event.text('wf_knights:definitions/armor/' + m + '_' + p + '.json', JSON.stringify({
        damageResistance: { BLUDGEONING: wfmdNum(wfmdMix(r[0], r[1], t, 0.001)), PIERCING: 0, SLASHING: wfmdNum(wfmdMix(r[2], r[3], t, 0.001)) },
        deflectChance: wfmdNum(wfmdMix(r[4], r[5], td, 0.001)), weight: 0
      })); n++;
    });
  });
  console.info('[wf_ma_armor_stats] ' + n + ' pieces (expected 354)');
});
