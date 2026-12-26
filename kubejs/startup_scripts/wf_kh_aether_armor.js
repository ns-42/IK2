// WarFactions (WF6), 2026-12-14: Knights & Heraldry armour in the Aether metals.
//  - cast in the smeltery like every other metal: zanite, gravitite (enchanted gravitite), skyjade. Each gets a molten
//    fluid (with bucket) and chain links here; melting / casting: server_scripts/wf_kh_aether_metals.js and
//    wf_kh_casting.js.
//  - upgraded at the smithing table with the Aether's own template and material, like the Aether's armour:
//    neptune (zanite piece + Neptune mesh), valkyrie (gravitite piece + valkyrum ingot), phoenix (gravitite piece +
//    pyral ingot), stratus (gravitite piece + stratus ingot), stormforged (skyjade piece + squall plate).
// Stats: the metal's own Aether / Deep Aether armour (defence, toughness, knockback resistance, durability multiplier;
// skyjade's own armour is very fragile, x3) on the Knights scheme, like the Mystical Agriculture sets. The Aether's
// set abilities (gravitite jump, neptune swimming, valkyrie flight...) are code in its own items and not carried over;
// phoenix pieces are fire resistant. Textures, lang, definitions, slots and tags: kubejs/assets + kubejs/data
// (WF6_AETHER_ARMOR.zip). Same registration as wf_kh_tc_armor.js. Rhino: var only, prefix WFAE.
var WFAE = {"metals":[{"id":"zanite","mail":[2,6,5,2],"tough":0.0,"kb":0.0,"ench":9,"fire":false,"repair":"aether:zanite_gemstone","slotDur":[165,240,225,195],"links":7943902,"temp":900},{"id":"gravitite","mail":[3,8,6,3],"tough":2.0,"kb":0.0,"ench":10,"fire":false,"repair":"#aether:processed/gravitite","slotDur":[363,528,495,429],"links":12469427,"temp":1150},{"id":"skyjade","mail":[3,8,6,3],"tough":0.0,"kb":0.0,"ench":10,"fire":false,"repair":"deep_aether:skyjade","slotDur":[33,48,45,39],"links":8298855,"temp":1000},{"id":"neptune","mail":[2,6,5,2],"tough":1.0,"kb":0.0,"ench":10,"fire":false,"repair":"aether_treasure_reforging:neptune_mesh","slotDur":[165,240,225,195]},{"id":"valkyrie","mail":[3,8,6,3],"tough":2.0,"kb":0.0,"ench":10,"fire":false,"repair":"aether_treasure_reforging:valkyrum_ingot","slotDur":[363,528,495,429]},{"id":"phoenix","mail":[3,8,6,3],"tough":2.0,"kb":0.0,"ench":10,"fire":true,"repair":"aether_treasure_reforging:pyral_ingot","slotDur":[363,528,495,429]},{"id":"stratus","mail":[3,8,6,3],"tough":1.5,"kb":0.15,"ench":15,"fire":false,"repair":"deep_aether:stratus_ingot","slotDur":[407,592,555,481]},{"id":"stormforged","mail":[3,7,5,2],"tough":0.0,"kb":0.15,"ench":15,"fire":false,"repair":"deep_aether:squall_plate","slotDur":[363,528,495,429]}],"shapes":[["aragonese_sallet","KHAragoneseSalletHelmet",["P",true,"R"],1.355,0],["armet","KHHelmetAttachment",["P",true,"R"],1.0,0],["armet_2","KHHelmetAttachment",["P",true,"R"],1.0,0],["aventail","KHChestplateAttachment",["P","R"],0.3,1],["barbute","KHHelmetAttachment",["P","R"],0.63,0],["bascinet","KHHelmetAttachment",["P","R"],0.63,0],["black_sallet","KHBlackSalletHelmet",["P",true,"R"],1.0,0],["black_sallet_bevor","KHBlackSalletHelmet",["P",true,"R"],1.196,0],["brigandine","KHChestplateAttachment",["P",true,-6265792,"R"],0.65,1],["brigandine_cuisses","KHLeggingsAttachment",["P",true,-6265792,"R"],0.926,2],["brigandine_harness","KHChestplateAttachment",["P",true,-6265792,"R"],0.3,1],["brigandine_spaulders","KHChestplateAttachment",["P",true,-6265792,"R"],0.3,1],["brigandine_spaulders_besagews","KHChestplateAttachment",["P",true,-6265792,"R"],0.3,1],["burgonet","KHHelmetAttachment",["P","R"],0.63,0],["burgonet_falling_buffe","KHHelmetAttachment",["P",true,"R"],1.0,0],["cage","KHCageHelmetAttachment",["P",true,"R"],1.0,0],["close_helm","KHCloseHelmet",["P",true,"R"],1.0,0],["frogmouth","KHHelmetAttachment",["P","R"],2.051,0],["gauntlet","KHChestplateAttachment",["P","R"],0.3,1],["great_armet","KHHelmetAttachment",["P",true,"R"],1.355,0],["great_armet_2","KHHelmetAttachment",["P",true,"R"],1.355,0],["great_bascinet","KHHelmetAttachment",["P",true,"R"],1.355,0],["great_helm","KHGreatHelmetAttachment",["P","R"],1.449,0],["great_helm_2","KHGreatHelmetAttachment",["P","R"],1.449,0],["great_houndskul_bascinet","KHHelmetAttachment",["P",true,"R"],1.355,0],["greaves","KHLeggingsAttachment",["P","R"],0.444,2],["houndskull","KHHelmetAttachment",["P",true,"R"],1.0,0],["kettle_helm","KHHelmetAttachment",["P","R"],0.63,0],["mail_gloves","KHGlove",["P",false,-1,"R",true],0.3,1],["mail_spaulders","KHChestplateAttachment",["P","R"],0.3,1],["mail_spaulders_besagews","KHChestplateAttachment",["P","R"],0.3,1],["maximillian_cuirass","KHChestplateAttachment",["P","R"],1.0,1],["maximillian_helmet","KHHelmetAttachment",["P",true,"R"],1.355,0],["morion","KHMorionHelmet",["P","R"],0.63,0],["nasal_helm","KHHelmetAttachment",["P","R"],0.63,0],["plackart","KHChestplateAttachment",["P","R"],0.662,1],["plate_cuirass","KHChestplateAttachment",["P","R"],1.0,1],["plate_cuisses","KHLeggingsAttachment",["P","R"],1.0,2],["plate_harness","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders_besagews","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders_besagews_rimmed","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders_rimmed","KHChestplateAttachment",["P","R"],0.3,1],["sabatons","KHBootsAttachment",["P","R"],1.0,3],["sallet","KHSalletHelmet",["P",true,"R"],1.0,0],["sallet_bevor","KHSalletHelmet",["P",true,"R"],1.196,0],["savoyard","KHSavoyard",["P",true,"R"],1.355,0],["tassets","KHChestplateAttachment",["P","R"],0.338,1],["viking_helm","KHHelmetAttachment",["P","R"],0.63,0],["visored_barbute","KHHelmetAttachment",["P",true,"R"],1.0,0],["visored_bascinet","KHHelmetAttachment",["P",true,"R"],1.0,0],["visored_morion","KHMorionHelmet",["P",true,"R"],1.0,0],["visorless_sallet","KHSalletHelmet",["P","R"],0.63,0],["xiiii_plate_breastplate","KHChestplateAttachment",["P","R"],1.0,1],["xiiii_plate_cuirass","KHChestplateAttachment",["P","R"],1.0,1]]};

var WFAE_RL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var WFAE_REG = Java.loadClass('net.minecraft.core.registries.Registries');
var WFAE_PROPS = Java.loadClass('net.minecraft.world.item.Item$Properties');

function wfaeRepair(m) { return Ingredient.of(m.repair); }
function wfaeProps(dur, fire) {
  var p = new WFAE_PROPS().stacksTo(1).durability(dur);
  return fire ? p.fireResistant() : p;
}
function wfaeBuild(cls, args, props, repair) {
  var K = Java.loadClass('banduty.knightsheraldry.items.armor.attachment.' + cls);
  var a = args.map(function (x) { return x === 'P' ? props : (x === 'R' ? repair : x); });
  if (a.length === 2) return new K(a[0], a[1]);
  if (a.length === 3) return new K(a[0], a[1], a[2]);
  if (a.length === 4) return new K(a[0], a[1], a[2], a[3]);
  return new K(a[0], a[1], a[2], a[3], a[4]);
}

StartupEvents.registry('armor_material', function (event) {
  WFAE.metals.forEach(function (m) {
    event.create('wf_knights:' + m.id + '_mail')
      .defense({ HELMET: m.mail[0], CHESTPLATE: m.mail[1], LEGGINGS: m.mail[2], BOOTS: m.mail[3], BODY: m.mail[1] })
      .enchantmentValue(m.ench).toughness(m.tough).knockbackResistance(m.kb)
      .repairIngredient(function () { return wfaeRepair(m); });
  });
});

StartupEvents.registry('item', function (event) {
  var DH = Java.loadClass('net.neoforged.neoforge.registries.DeferredHolder');
  var RKEY = Java.loadClass('net.minecraft.resources.ResourceKey');
  var TYPE = Java.loadClass('net.minecraft.world.item.ArmorItem$Type');
  var UNDER = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.SCUnderArmor');
  var MAIL = [['mail_coif', TYPE.HELMET], ['hauberk', TYPE.CHESTPLATE], ['mail_breeches', TYPE.LEGGINGS], ['mail_boots', TYPE.BOOTS]];
  WFAE.metals.forEach(function (m) {
    WFAE.shapes.forEach(function (s) {
      event.createCustom('wf_knights:' + m.id + '_' + s[0], function () {
        return wfaeBuild(s[1], s[2], wfaeProps(Math.max(1, Math.round(s[3] * m.slotDur[s[4]])), m.fire), wfaeRepair(m));
      });
    });
    // one-argument create(ResourceKey): the two-argument overloads are ambiguous to Rhino
    var mat = DH.create(RKEY.create(WFAE_REG.ARMOR_MATERIAL, WFAE_RL.fromNamespaceAndPath('wf_knights', m.id + '_mail')));
    MAIL.forEach(function (p) {
      event.createCustom('wf_knights:' + m.id + '_' + p[0], function () {
        var props = new WFAE_PROPS().durability(m.slotDur[MAIL.indexOf(p)]);
        if (m.fire) props = props.fireResistant();
        return new UNDER(mat, p[1], props);
      });
    });
    if (m.links) event.create(m.id + '_chain_links').texture('tconstruct:item/tool/parts/maille').color(0, m.links).tag('wf_core:chain_links');
  });
});

StartupEvents.registry('fluid', function (event) {
  WFAE.metals.forEach(function (m) {
    if (!m.links) return;
    event.create('molten_' + m.id).stillTexture('tconstruct:fluid/molten/still').flowingTexture('tconstruct:fluid/molten/flowing')
      .tint(m.links).type(function (t) { t.temperature(m.temp).lightLevel(12).density(2000).viscosity(6000); })
      .tag('c:molten_' + m.id);
  });
});
