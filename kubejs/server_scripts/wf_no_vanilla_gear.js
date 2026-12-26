// WarFactions: no vanilla-style armour or swords. Every plain armour piece (helmet/chestplate/leggings/boots that
// draws with the vanilla armour model, not GeckoLib) and every plain *_sword - vanilla's and the metal mods' alike -
// loses its recipes and is hidden from JEI (tag wf_core:jei_hidden). Mods whose gear is the point of the pack are
// left alone. Mobs and old chests can still carry them; they just can't be made.
var WF_GEAR_KEEP_NS = ['fracturepoint', 'zw_equipment', 'modernapparel', 'fashionframework', 'createnuclear', 'wf_bakery',
  'tacz', 'trydeas_meleez', 'lrtactical', 'immersive_ballistic', 'voltaic', 'ballistix', 'butchery'];
// plain metal / material armour sets only - diving gear, jetpacks, costumes and work clothes stay
var WF_GEAR_ARMOR = /^(leather|chainmail|iron|golden|gold|diamond|netherite|turtle|steel|electrum_armor|electrum|brass|copper|zinc|bronze|silver|tin|lead|emerald|obsidian|rose_quartz)_(helmet|chestplate|leggings|boots)$/;

var WF_GEAR_CACHE = null;
function wfVanillaGear() {
  if (WF_GEAR_CACHE) return WF_GEAR_CACHE;
  var out = [];
  try {
    var $Armor = Java.loadClass('net.minecraft.world.item.ArmorItem');
    var $Animal = Java.loadClass('net.minecraft.world.item.AnimalArmorItem');
    var $Sword = Java.loadClass('net.minecraft.world.item.SwordItem');
    var $Reg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
    var $Geo = null;
    try { $Geo = Java.loadClass('software.bernie.geckolib.animatable.GeoItem'); } catch (e) {}
    $Reg.ITEM.forEach(function (item) {
      var id = String($Reg.ITEM.getKey(item));
      var ns = id.split(':')[0], path = id.split(':')[1];
      if (WF_GEAR_KEEP_NS.indexOf(ns) >= 0) return;
      if ($Geo && item instanceof $Geo) return;
      if (item instanceof $Armor && !(item instanceof $Animal) && WF_GEAR_ARMOR.test(path)) out.push(id);
      else if (item instanceof $Sword && /_sword$/.test(path)) out.push(id);
    });
  } catch (err) {
    console.error('[wf_no_vanilla_gear] ' + err);
  }
  console.info('[wf_no_vanilla_gear] ' + out.length + ' items: ' + out.join(' '));
  WF_GEAR_CACHE = out;
  return out;
}

ServerEvents.tags('item', function (event) {
  event.add('wf_core:jei_hidden', wfVanillaGear());
});

ServerEvents.recipes(function (event) {
  // 12-24: Quark's glint-colour rune recipes (quark:smithing_rune) show an enchanted iron chestplate as their sample
  // result, so removing 'everything that makes an iron chestplate' also removed all 18 of them and the rune could
  // not be put in a smithing table. They recolour the glint of any enchanted item and make no armour: left alone.
  wfVanillaGear().forEach(function (id) { event.remove({ output: id, not: { type: 'quark:smithing_rune' } }); });
});
