// WarFactions (WF6): Knights & Heraldry armour in the Tinkers' Construct armour materials (amethyst bronze,
// cinderslime, cobalt, hepatizon, knightslime, manyullyn, obsidian, pig iron, queen's slime, rose gold, slimesteel,
// seared stone, scorched stone, lead) and, 12-21, platinum (no Tinkers armour: the pack's diamond set's numbers) - replaces Tinkers' own armour, which is removed (wf_no_tinkers_armor.js).
// Same as wf_kh_ma_armor.js: registered with Knights & Heraldry's own item classes; stats scale from iron by the
// material's Tinkers chestplate plating stats (durability, armour, toughness, knockback resistance). Textures, lang,
// definitions, slots and tags: kubejs/assets + kubejs/data (WF6_TC_ARMOR.zip). Casting: wf_kh_casting.js.
// Durability (2026-12-06 rebalance): each metal carries slotDur = its own armour's durability for helmet, chestplate,
// leggings, boots; mail takes that number, a plate takes it times the weight of its shape (shape[3], slot shape[4]).
// Rhino: var only, and every constructor call has exactly one constructor of that length.
var WFTC = {"metals":[{"id":"amethyst_bronze","mail":[2,6,5,2],"tough":2.0,"kb":0,"ench":15,"fire":false,"repair":"#c:ingots/amethyst_bronze","tex":"tconstruct:item/tool/parts/maille_tconstruct_amethyst_bronze","slotDur":[308,448,420,364]},{"id":"cinderslime","mail":[3,7,6,3],"tough":0,"kb":0.1,"ench":15,"fire":true,"repair":"#c:ingots/cinderslime","tex":"tconstruct:item/tool/parts/maille_tconstruct_cinderslime","slotDur":[462,672,630,546]},{"id":"cobalt","mail":[3,7,6,3],"tough":1.0,"kb":0.05,"ench":15,"fire":false,"repair":"#c:ingots/cobalt","tex":"tconstruct:item/tool/parts/maille_tconstruct_cobalt","slotDur":[330,480,450,390]},{"id":"hepatizon","mail":[3,7,6,3],"tough":2.0,"kb":0.1,"ench":15,"fire":true,"repair":"#c:ingots/hepatizon","tex":"tconstruct:item/tool/parts/maille_tconstruct_hepatizon","slotDur":[352,512,480,416]},{"id":"knightslime","mail":[3,7,6,3],"tough":1.0,"kb":0.1,"ench":15,"fire":false,"repair":"#c:ingots/knightslime","tex":"tconstruct:item/tool/parts/maille_tconstruct_knightslime","slotDur":[363,528,495,429]},{"id":"manyullyn","mail":[3,7,6,3],"tough":3.0,"kb":0.05,"ench":15,"fire":true,"repair":"#c:ingots/manyullyn","tex":"tconstruct:item/tool/parts/maille_tconstruct_manyullyn","slotDur":[385,560,525,455]},{"id":"obsidian","mail":[2,5,4,2],"tough":0,"kb":0.15,"ench":15,"fire":true,"repair":"#c:obsidians","tex":"tconstruct:item/tool/parts/maille_tconstruct_obsidian","slotDur":[121,176,165,143]},{"id":"pig_iron","mail":[2,4,3,2],"tough":1.0,"kb":0.1,"ench":15,"fire":false,"repair":"#c:ingots/pig_iron","tex":"tconstruct:item/tool/parts/maille_tconstruct_pig_iron","slotDur":[253,368,345,299]},{"id":"queens_slime","mail":[3,7,6,3],"tough":1.0,"kb":0,"ench":15,"fire":true,"repair":"#c:ingots/queens_slime","tex":"tconstruct:item/tool/parts/maille_tconstruct_queens_slime","slotDur":[550,800,750,650]},{"id":"rose_gold","mail":[2,5,4,2],"tough":0,"kb":0,"ench":15,"fire":false,"repair":"#c:ingots/rose_gold","tex":"tconstruct:item/tool/parts/maille_tconstruct_rose_gold","slotDur":[99,144,135,117]},{"id":"slimesteel","mail":[2,6,5,2],"tough":0,"kb":0,"ench":15,"fire":false,"repair":"#c:ingots/slimesteel","tex":"tconstruct:item/tool/parts/maille_tconstruct_slimesteel","slotDur":[440,640,600,520]},{"id":"seared_stone","mail":[2,4,3,2],"tough":0,"kb":0.1,"ench":15,"fire":false,"repair":"tconstruct:seared_brick","tex":"tconstruct:item/tool/parts/maille_tconstruct_seared_stone","slotDur":[154,224,210,182]},{"id":"scorched_stone","mail":[2,5,4,2],"tough":0,"kb":0.05,"ench":15,"fire":true,"repair":"tconstruct:scorched_brick","tex":"tconstruct:item/tool/parts/maille_tconstruct_scorched_stone","slotDur":[110,160,150,130]},{"id":"lead","mail":[2,4,3,2],"tough":0,"kb":0.1,"ench":15,"fire":false,"repair":"#c:ingots/lead","tex":"tconstruct:item/tool/parts/maille_tconstruct_lead","slotDur":[132,192,180,156]},{"id":"platinum","mail":[3,8,6,3],"tough":1.5,"kb":0,"ench":10,"fire":false,"repair":"#c:ingots/platinum","tex":"tconstruct:item/tool/parts/maille_tconstruct_platinum","slotDur":[363,528,495,429]}],"shapes":[["aragonese_sallet","KHAragoneseSalletHelmet",["P",true,"R"],1.355,0],["armet","KHHelmetAttachment",["P",true,"R"],1.0,0],["armet_2","KHHelmetAttachment",["P",true,"R"],1.0,0],["aventail","KHChestplateAttachment",["P","R"],0.3,1],["barbute","KHHelmetAttachment",["P","R"],0.63,0],["bascinet","KHHelmetAttachment",["P","R"],0.63,0],["black_sallet","KHBlackSalletHelmet",["P",true,"R"],1.0,0],["black_sallet_bevor","KHBlackSalletHelmet",["P",true,"R"],1.196,0],["brigandine","KHChestplateAttachment",["P",true,-6265792,"R"],0.65,1],["brigandine_cuisses","KHLeggingsAttachment",["P",true,-6265792,"R"],0.926,2],["brigandine_harness","KHChestplateAttachment",["P",true,-6265792,"R"],0.3,1],["brigandine_spaulders","KHChestplateAttachment",["P",true,-6265792,"R"],0.3,1],["brigandine_spaulders_besagews","KHChestplateAttachment",["P",true,-6265792,"R"],0.3,1],["burgonet","KHHelmetAttachment",["P","R"],0.63,0],["burgonet_falling_buffe","KHHelmetAttachment",["P",true,"R"],1.0,0],["cage","KHCageHelmetAttachment",["P",true,"R"],1.0,0],["close_helm","KHCloseHelmet",["P",true,"R"],1.0,0],["frogmouth","KHHelmetAttachment",["P","R"],2.051,0],["gauntlet","KHChestplateAttachment",["P","R"],0.3,1],["great_armet","KHHelmetAttachment",["P",true,"R"],1.355,0],["great_armet_2","KHHelmetAttachment",["P",true,"R"],1.355,0],["great_bascinet","KHHelmetAttachment",["P",true,"R"],1.355,0],["great_helm","KHGreatHelmetAttachment",["P","R"],1.449,0],["great_helm_2","KHGreatHelmetAttachment",["P","R"],1.449,0],["great_houndskul_bascinet","KHHelmetAttachment",["P",true,"R"],1.355,0],["greaves","KHLeggingsAttachment",["P","R"],0.444,2],["houndskull","KHHelmetAttachment",["P",true,"R"],1.0,0],["kettle_helm","KHHelmetAttachment",["P","R"],0.63,0],["mail_gloves","KHGlove",["P",false,-1,"R",true],0.3,1],["mail_spaulders","KHChestplateAttachment",["P","R"],0.3,1],["mail_spaulders_besagews","KHChestplateAttachment",["P","R"],0.3,1],["maximillian_cuirass","KHChestplateAttachment",["P","R"],1.0,1],["maximillian_helmet","KHHelmetAttachment",["P",true,"R"],1.355,0],["morion","KHMorionHelmet",["P","R"],0.63,0],["nasal_helm","KHHelmetAttachment",["P","R"],0.63,0],["plackart","KHChestplateAttachment",["P","R"],0.662,1],["plate_cuirass","KHChestplateAttachment",["P","R"],1.0,1],["plate_cuisses","KHLeggingsAttachment",["P","R"],1.0,2],["plate_harness","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders_besagews","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders_besagews_rimmed","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders_rimmed","KHChestplateAttachment",["P","R"],0.3,1],["sabatons","KHBootsAttachment",["P","R"],1.0,3],["sallet","KHSalletHelmet",["P",true,"R"],1.0,0],["sallet_bevor","KHSalletHelmet",["P",true,"R"],1.196,0],["savoyard","KHSavoyard",["P",true,"R"],1.355,0],["tassets","KHChestplateAttachment",["P","R"],0.338,1],["viking_helm","KHHelmetAttachment",["P","R"],0.63,0],["visored_barbute","KHHelmetAttachment",["P",true,"R"],1.0,0],["visored_bascinet","KHHelmetAttachment",["P",true,"R"],1.0,0],["visored_morion","KHMorionHelmet",["P",true,"R"],1.0,0],["visorless_sallet","KHSalletHelmet",["P","R"],0.63,0],["xiiii_plate_breastplate","KHChestplateAttachment",["P","R"],1.0,1],["xiiii_plate_cuirass","KHChestplateAttachment",["P","R"],1.0,1]]};

var WFTC_RL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var WFTC_REG = Java.loadClass('net.minecraft.core.registries.Registries');
var WFTC_PROPS = Java.loadClass('net.minecraft.world.item.Item$Properties');

function wftcRepair(m) { return Ingredient.of(m.repair); }
function wftcProps(dur, fire) {
  var p = new WFTC_PROPS().stacksTo(1).durability(dur);
  return fire ? p.fireResistant() : p;
}
function wftcBuild(cls, args, props, repair) {
  var K = Java.loadClass('banduty.knightsheraldry.items.armor.attachment.' + cls);
  var a = args.map(function (x) { return x === 'P' ? props : (x === 'R' ? repair : x); });
  if (a.length === 2) return new K(a[0], a[1]);
  if (a.length === 3) return new K(a[0], a[1], a[2]);
  if (a.length === 4) return new K(a[0], a[1], a[2], a[3]);
  return new K(a[0], a[1], a[2], a[3], a[4]);
}

StartupEvents.registry('armor_material', function (event) {
  WFTC.metals.forEach(function (m) {
    event.create('wf_knights:' + m.id + '_mail')
      .defense({ HELMET: m.mail[0], CHESTPLATE: m.mail[1], LEGGINGS: m.mail[2], BOOTS: m.mail[3], BODY: m.mail[1] })
      .enchantmentValue(m.ench).toughness(m.tough).knockbackResistance(m.kb)
      .repairIngredient(function () { return wftcRepair(m); });
  });
});

StartupEvents.registry('item', function (event) {
  var DH = Java.loadClass('net.neoforged.neoforge.registries.DeferredHolder');
  var RKEY = Java.loadClass('net.minecraft.resources.ResourceKey');
  var TYPE = Java.loadClass('net.minecraft.world.item.ArmorItem$Type');
  var UNDER = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.SCUnderArmor');
  var MAIL = [['mail_coif', TYPE.HELMET], ['hauberk', TYPE.CHESTPLATE], ['mail_breeches', TYPE.LEGGINGS], ['mail_boots', TYPE.BOOTS]];
  WFTC.metals.forEach(function (m) {
    WFTC.shapes.forEach(function (s) {
      event.createCustom('wf_knights:' + m.id + '_' + s[0], function () {
        return wftcBuild(s[1], s[2], wftcProps(Math.max(1, Math.max(1, Math.round(s[3] * m.slotDur[s[4]]))), m.fire), wftcRepair(m));
      });
    });
    // one-argument create(ResourceKey): the two-argument overloads are ambiguous to Rhino
    var mat = DH.create(RKEY.create(WFTC_REG.ARMOR_MATERIAL, WFTC_RL.fromNamespaceAndPath('wf_knights', m.id + '_mail')));
    MAIL.forEach(function (p) {
      event.createCustom('wf_knights:' + m.id + '_' + p[0], function () {
        var props = new WFTC_PROPS().durability(m.slotDur[MAIL.indexOf(p)]);
        if (m.fire) props = props.fireResistant();
        return new UNDER(mat, p[1], props);
      });
    });
    event.create(m.id + '_chain_links').texture(m.tex).tag('wf_core:chain_links');
  });
});
