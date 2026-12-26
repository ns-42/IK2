// WarFactions (WF6): straggler gear. Starcatcher is the pack's fishing, Knights & Heraldry its armour and Tinkers its
// tools, so these lose their recipes and are hidden in JEI (existing items still work, loot can still drop them):
//  - every fishing rod that isn't Starcatcher's (Tinkers, other mods). The vanilla rod stays: Starcatcher crafts its
//    first rod, hook and bobber from it
//  - Mystical Agriculture / Mystical Agradditions armour, tools, sickles, scythes, bows and crossbows (their K&H armour
//    in the same materials, from wf_knights, stays)
//  - 12-14: Aether / Deep Aether armour and gloves (user: Knights & Heraldry is the pack's armour). Deep Aether's Wind
//    Shield (an accessory that blocks one hit) and every other Aether accessory stay.
//  - 12-14: the craftable Aether / Deep Aether tool sets (skyroot, holystone, zanite, gravitite, skyjade, stratus);
//    their materials are Tinkers materials instead. Dungeon-loot weapons (valkyrie, flaming, vampire, holy, lightning,
//    storm, blade of luck, phoenix bow, hammers, candy cane) and darts stay.
//  - 12-15: the hidden Aether gear also carries warfactions:aether_gear_gone, which wf_loot_cleanup.js keeps out of loot
//    (user saw Aether gloves in dungeon chests).
// Rhino: var only.
var WFS_FISH_KEEP = ['starcatcher', 'minecraft', 'handson_fishing'];   // 12-26: Hands-On Fishing's rod blank is the pack's rod now
var WFS_MA = ['mysticalagriculture', 'mysticalagradditions'];
var WFS_AETHER = ['aether', 'deep_aether'];
var WFS_AETHER_KEEP = { 'deep_aether:wind_shield': true };
var WFS_AETHER_TOOLS = /^(skyroot|holystone|zanite|gravitite|skyjade|stratus)_(pickaxe|axe|shovel|hoe|sword)$/;

var WFS_CACHE = null, WFS_AETHER_GONE = [];
function wfsItems() {
  if (WFS_CACHE) return WFS_CACHE;
  var out = [];
  try {
    var $Reg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
    var $Rod = Java.loadClass('net.minecraft.world.item.FishingRodItem');
    var $Armor = Java.loadClass('net.minecraft.world.item.ArmorItem');
    var $Tiered = Java.loadClass('net.minecraft.world.item.TieredItem');
    var $Proj = Java.loadClass('net.minecraft.world.item.ProjectileWeaponItem');
    var $Shield = Java.loadClass('net.minecraft.world.item.ShieldItem');
    $Reg.ITEM.forEach(function (item) {
      var id = String($Reg.ITEM.getKey(item));
      var ns = id.split(':')[0], path = id.split(':')[1];
      var rod = item instanceof $Rod || /fishing_rod$/.test(path);
      if (rod && WFS_FISH_KEEP.indexOf(ns) < 0) { out.push(id); return; }
      if (WFS_AETHER.indexOf(ns) >= 0 && !WFS_AETHER_KEEP[id] && (item instanceof $Armor || /_gloves$/.test(path) || WFS_AETHER_TOOLS.test(path))) { out.push(id); WFS_AETHER_GONE.push(id); return; }
      if (/soulium_dagger$/.test(path)) return;   // Mystical Agriculture's soul-collecting daggers are progression, not gear
      if (WFS_MA.indexOf(ns) >= 0 && (item instanceof $Armor || item instanceof $Tiered || item instanceof $Proj || item instanceof $Shield ||
          /_(sickle|scythe|staff|paxel|bow|crossbow)$/.test(path))) out.push(id);
    });
  } catch (err) {
    console.error('[wf_no_straggler_gear] ' + err);
  }
  console.info('[wf_no_straggler_gear] ' + out.length + ' items: ' + out.join(' '));
  WFS_CACHE = out;
  return out;
}

ServerEvents.tags('item', function (event) {
  var ids = wfsItems();
  if (!ids.length) return;
  event.add('wf_core:jei_hidden', ids);
  event.add('c:hidden_from_recipe_viewers', ids);
  if (WFS_AETHER_GONE.length) event.add('warfactions:aether_gear_gone', WFS_AETHER_GONE);
});

ServerEvents.recipes(function (event) {
  wfsItems().forEach(function (id) { try { event.remove({ output: id }); } catch (e) {} });
});
