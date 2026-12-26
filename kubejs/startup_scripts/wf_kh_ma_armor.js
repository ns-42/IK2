// WarFactions (WF6): Knights & Heraldry armour in the Mystical Agriculture metals
// (inferium, prudentium, tertium, imperium, supremium, awakened supremium).
// 12-14: insanium armour removed (user: Mystical Agradditions has no insanium tools, so no insanium armour either).
// Registered here with Knights & Heraldry's own item classes, exactly like the wf_knights mod does for its metals,
// so they wear, layer and render like every other piece. Textures are the iron pieces recoloured to each metal
// (kubejs/assets/wf_knights, kubejs/assets/knightsheraldry); stats in kubejs/data/wf_knights/definitions.
// 12-26: mail brought down with the weapons (inferium = iron ... supremium above netherite); the plates: server_scripts/wf_ma_armor_stats.js.
// Also: a molten fluid (with bucket) and chain links for each metal. Recipes: server_scripts/wf_kh_casting.js and
// wf_kh_ma_metals.js. Rhino: var only.
var WFMA = {"metals":[{"id":"inferium","mod":"mysticalagriculture","mail":[1,4,4,1],"tough":0.0,"kb":0.0,"ench":12,"fire":false,"temp":900,"tint":8232960,"slotDur":[440,640,600,520]},{"id":"prudentium","mod":"mysticalagriculture","mail":[2,6,5,2],"tough":0.5,"kb":0.0,"ench":14,"fire":false,"temp":1000,"tint":45082,"slotDur":[660,960,900,780]},{"id":"tertium","mod":"mysticalagriculture","mail":[2,7,6,3],"tough":1.0,"kb":0.0,"ench":16,"fire":false,"temp":1100,"tint":14699008,"slotDur":[880,1280,1200,1040]},{"id":"imperium","mod":"mysticalagriculture","mail":[3,8,6,3],"tough":2.0,"kb":0.0,"ench":18,"fire":false,"temp":1200,"tint":35040,"slotDur":[1540,2240,2100,1820]},{"id":"supremium","mod":"mysticalagriculture","mail":[4,9,7,4],"tough":3.0,"kb":0.0,"ench":20,"fire":true,"temp":1300,"tint":14155776,"slotDur":[3080,4480,4200,3640]},{"id":"awakened_supremium","mod":"mysticalagriculture","mail":[4,10,8,4],"tough":3.5,"kb":0.0,"ench":22,"fire":true,"temp":1400,"tint":14712832,"slotDur":[3520,5120,4800,4160]}],"shapes":[["aragonese_sallet","KHAragoneseSalletHelmet",["P",true,"R"],1.355,0],["armet","KHHelmetAttachment",["P",true,"R"],1.0,0],["armet_2","KHHelmetAttachment",["P",true,"R"],1.0,0],["aventail","KHChestplateAttachment",["P","R"],0.3,1],["barbute","KHHelmetAttachment",["P","R"],0.63,0],["bascinet","KHHelmetAttachment",["P","R"],0.63,0],["black_sallet","KHBlackSalletHelmet",["P",true,"R"],1.0,0],["black_sallet_bevor","KHBlackSalletHelmet",["P",true,"R"],1.196,0],["brigandine","KHChestplateAttachment",["P",true,-6265792,"R"],0.65,1],["brigandine_cuisses","KHLeggingsAttachment",["P",true,-6265792,"R"],0.926,2],["brigandine_harness","KHChestplateAttachment",["P",true,-6265792,"R"],0.3,1],["brigandine_spaulders","KHChestplateAttachment",["P",true,-6265792,"R"],0.3,1],["brigandine_spaulders_besagews","KHChestplateAttachment",["P",true,-6265792,"R"],0.3,1],["burgonet","KHHelmetAttachment",["P","R"],0.63,0],["burgonet_falling_buffe","KHHelmetAttachment",["P",true,"R"],1.0,0],["cage","KHCageHelmetAttachment",["P",true,"R"],1.0,0],["close_helm","KHCloseHelmet",["P",true,"R"],1.0,0],["frogmouth","KHHelmetAttachment",["P","R"],2.051,0],["gauntlet","KHChestplateAttachment",["P","R"],0.3,1],["great_armet","KHHelmetAttachment",["P",true,"R"],1.355,0],["great_armet_2","KHHelmetAttachment",["P",true,"R"],1.355,0],["great_bascinet","KHHelmetAttachment",["P",true,"R"],1.355,0],["great_helm","KHGreatHelmetAttachment",["P","R"],1.449,0],["great_helm_2","KHGreatHelmetAttachment",["P","R"],1.449,0],["great_houndskul_bascinet","KHHelmetAttachment",["P",true,"R"],1.355,0],["greaves","KHLeggingsAttachment",["P","R"],0.444,2],["houndskull","KHHelmetAttachment",["P",true,"R"],1.0,0],["kettle_helm","KHHelmetAttachment",["P","R"],0.63,0],["mail_gloves","KHGlove",["P",false,-1,"R",true],0.3,1],["mail_spaulders","KHChestplateAttachment",["P","R"],0.3,1],["mail_spaulders_besagews","KHChestplateAttachment",["P","R"],0.3,1],["maximillian_cuirass","KHChestplateAttachment",["P","R"],1.0,1],["maximillian_helmet","KHHelmetAttachment",["P",true,"R"],1.355,0],["morion","KHMorionHelmet",["P","R"],0.63,0],["nasal_helm","KHHelmetAttachment",["P","R"],0.63,0],["plackart","KHChestplateAttachment",["P","R"],0.662,1],["plate_cuirass","KHChestplateAttachment",["P","R"],1.0,1],["plate_cuisses","KHLeggingsAttachment",["P","R"],1.0,2],["plate_harness","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders_besagews","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders_besagews_rimmed","KHChestplateAttachment",["P","R"],0.3,1],["plate_spaulders_rimmed","KHChestplateAttachment",["P","R"],0.3,1],["sabatons","KHBootsAttachment",["P","R"],1.0,3],["sallet","KHSalletHelmet",["P",true,"R"],1.0,0],["sallet_bevor","KHSalletHelmet",["P",true,"R"],1.196,0],["savoyard","KHSavoyard",["P",true,"R"],1.355,0],["tassets","KHChestplateAttachment",["P","R"],0.338,1],["viking_helm","KHHelmetAttachment",["P","R"],0.63,0],["visored_barbute","KHHelmetAttachment",["P",true,"R"],1.0,0],["visored_bascinet","KHHelmetAttachment",["P",true,"R"],1.0,0],["visored_morion","KHMorionHelmet",["P",true,"R"],1.0,0],["visorless_sallet","KHSalletHelmet",["P","R"],0.63,0],["xiiii_plate_breastplate","KHChestplateAttachment",["P","R"],1.0,1],["xiiii_plate_cuirass","KHChestplateAttachment",["P","R"],1.0,1]]};

// Stone pieces (a joke set): every plate shape cut from stone on a stonecutter. Next to no protection or
// durability and very heavy (server_scripts/wf_stone_armor.js slows the wearer); their real use is as the master
// to pour gold over for that piece's cast.
var WFMA_STONE = [["aragonese_sallet","KHAragoneseSalletHelmet",["P",true,"R"]],["armet","KHHelmetAttachment",["P",true,"R"]],["armet_2","KHHelmetAttachment",["P",true,"R"]],["barbute","KHHelmetAttachment",["P","R"]],["bascinet","KHHelmetAttachment",["P","R"]],["black_sallet","KHBlackSalletHelmet",["P",true,"R"]],["black_sallet_bevor","KHBlackSalletHelmet",["P",true,"R"]],["brigandine","KHChestplateAttachment",["P",true,-6265792,"R"]],["brigandine_cuisses","KHLeggingsAttachment",["P",true,-6265792,"R"]],["brigandine_harness","KHChestplateAttachment",["P",true,-6265792,"R"]],["brigandine_spaulders","KHChestplateAttachment",["P",true,-6265792,"R"]],["brigandine_spaulders_besagews","KHChestplateAttachment",["P",true,-6265792,"R"]],["burgonet","KHHelmetAttachment",["P","R"]],["burgonet_falling_buffe","KHHelmetAttachment",["P",true,"R"]],["cage","KHCageHelmetAttachment",["P",true,"R"]],["close_helm","KHCloseHelmet",["P",true,"R"]],["frogmouth","KHHelmetAttachment",["P","R"]],["gauntlet","KHChestplateAttachment",["P","R"]],["great_armet","KHHelmetAttachment",["P",true,"R"]],["great_armet_2","KHHelmetAttachment",["P",true,"R"]],["great_bascinet","KHHelmetAttachment",["P",true,"R"]],["great_helm","KHGreatHelmetAttachment",["P","R"]],["great_helm_2","KHGreatHelmetAttachment",["P","R"]],["great_houndskul_bascinet","KHHelmetAttachment",["P",true,"R"]],["greaves","KHLeggingsAttachment",["P","R"]],["houndskull","KHHelmetAttachment",["P",true,"R"]],["kettle_helm","KHHelmetAttachment",["P","R"]],["maximillian_cuirass","KHChestplateAttachment",["P","R"]],["maximillian_helmet","KHHelmetAttachment",["P",true,"R"]],["morion","KHMorionHelmet",["P","R"]],["nasal_helm","KHHelmetAttachment",["P","R"]],["plackart","KHChestplateAttachment",["P","R"]],["plate_cuirass","KHChestplateAttachment",["P","R"]],["plate_cuisses","KHLeggingsAttachment",["P","R"]],["plate_harness","KHChestplateAttachment",["P","R"]],["plate_spaulders","KHChestplateAttachment",["P","R"]],["plate_spaulders_besagews","KHChestplateAttachment",["P","R"]],["plate_spaulders_besagews_rimmed","KHChestplateAttachment",["P","R"]],["plate_spaulders_rimmed","KHChestplateAttachment",["P","R"]],["sabatons","KHBootsAttachment",["P","R"]],["sallet","KHSalletHelmet",["P",true,"R"]],["sallet_bevor","KHSalletHelmet",["P",true,"R"]],["savoyard","KHSavoyard",["P",true,"R"]],["tassets","KHChestplateAttachment",["P","R"]],["viking_helm","KHHelmetAttachment",["P","R"]],["visored_barbute","KHHelmetAttachment",["P",true,"R"]],["visored_bascinet","KHHelmetAttachment",["P",true,"R"]],["visored_morion","KHMorionHelmet",["P",true,"R"]],["visorless_sallet","KHSalletHelmet",["P","R"]],["xiiii_plate_breastplate","KHChestplateAttachment",["P","R"]],["xiiii_plate_cuirass","KHChestplateAttachment",["P","R"]]];

var WFMA_RL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var WFMA_REG = Java.loadClass('net.minecraft.core.registries.Registries');
var WFMA_TAG = Java.loadClass('net.minecraft.tags.TagKey');
var WFMA_ING = Java.loadClass('net.minecraft.world.item.crafting.Ingredient');
var WFMA_PROPS = Java.loadClass('net.minecraft.world.item.Item$Properties');

// KubeJS's own Ingredient.of('#tag'): a lazy tag ingredient (vanilla Ingredient.of(TagKey) is ambiguous to Rhino)
function wfmaRepair(m) { return Ingredient.of('#c:ingots/' + m); }
function wfmaProps(dur, fire) {
  var p = new WFMA_PROPS().stacksTo(1).durability(dur);
  return fire ? p.fireResistant() : p;
}
function wfmaBuild(cls, args, props, repair) {
  var K = Java.loadClass('banduty.knightsheraldry.items.armor.attachment.' + cls);
  var a = args.map(function (x) { return x === 'P' ? props : (x === 'R' ? repair : x); });
  if (a.length === 2) return new K(a[0], a[1]);
  if (a.length === 3) return new K(a[0], a[1], a[2]);
  if (a.length === 4) return new K(a[0], a[1], a[2], a[3]);
  // KHGlove: the 5-argument form (props, overlay, colour, repair, destroysOnQuench) is the only one of its length,
  // so Rhino can't confuse it the way it did (props, repair, true) with (props, int, repair)
  return new K(a[0], a[1], a[2], a[3], a[4]);
}

StartupEvents.registry('armor_material', function (event) {
  WFMA.metals.forEach(function (m) {
    event.create('wf_knights:' + m.id + '_mail')
      .defense({ HELMET: m.mail[0], CHESTPLATE: m.mail[1], LEGGINGS: m.mail[2], BOOTS: m.mail[3], BODY: m.mail[1] })
      .enchantmentValue(m.ench).toughness(m.tough).knockbackResistance(m.kb)
      .repairIngredient(function () { return wfmaRepair(m.id); });
  });
});

StartupEvents.registry('item', function (event) {
  var DH = Java.loadClass('net.neoforged.neoforge.registries.DeferredHolder');
  var RKEY = Java.loadClass('net.minecraft.resources.ResourceKey');
  var TYPE = Java.loadClass('net.minecraft.world.item.ArmorItem$Type');
  var UNDER = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.SCUnderArmor');
  var MAIL = [['mail_coif', TYPE.HELMET], ['hauberk', TYPE.CHESTPLATE], ['mail_breeches', TYPE.LEGGINGS], ['mail_boots', TYPE.BOOTS]];
  WFMA.metals.forEach(function (m) {
    WFMA.shapes.forEach(function (s) {
      event.createCustom('wf_knights:' + m.id + '_' + s[0], function () {
        return wfmaBuild(s[1], s[2], wfmaProps(Math.max(1, Math.round(s[3] * m.slotDur[s[4]])), m.fire), wfmaRepair(m.id));
      });
    });
    // one-argument create(ResourceKey): the two-argument overloads are ambiguous to Rhino
    var mat = DH.create(RKEY.create(WFMA_REG.ARMOR_MATERIAL, WFMA_RL.fromNamespaceAndPath('wf_knights', m.id + '_mail')));
    MAIL.forEach(function (p) {
      event.createCustom('wf_knights:' + m.id + '_' + p[0], function () {
        var props = new WFMA_PROPS().durability(m.slotDur[MAIL.indexOf(p)]);
        if (m.fire) props = props.fireResistant();
        return new UNDER(mat, p[1], props);
      });
    });
    event.create(m.id + '_chain_links').texture('tconstruct:item/tool/parts/maille').color(0, m.tint).tag('wf_core:chain_links');
  });
});

StartupEvents.registry('item', function (event) {
  WFMA_STONE.forEach(function (s) {
    event.createCustom('wf_knights:stone_' + s[0], function () {
      var repair = Ingredient.of('#c:cobblestones');
      return wfmaBuild(s[1], s[2], wfmaProps(8, false), repair);
    });
  });
});

StartupEvents.registry('fluid', function (event) {
  WFMA.metals.forEach(function (m) {
    event.create('molten_' + m.id).stillTexture('tconstruct:fluid/molten/still').flowingTexture('tconstruct:fluid/molten/flowing')
      .tint(m.tint).type(function (t) { t.temperature(m.temp).lightLevel(12).density(2000).viscosity(6000); })
      .tag('c:molten_' + m.id);
  });
});
