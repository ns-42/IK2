// WarFactions (WF6): Ice and Fire is in the pack for its creatures only. Its weapons, armour, tools,
// staffs, wands, tridents, bows and arrows lose their recipes, are hidden in JEI and never roll in
// loot (chests, dragon hoards, mob drops). The creatures and what they drop (scales, bones, blood, hearts, skulls,
// fangs, feathers, troll leather, chitin, dragonsteel ingots) stay as materials and trophies. The blindfold and
// earplugs stay too: they are the counters to gorgons and sirens. Creature-part armour stays (WFIAF_KEEP).
// Rhino: var only.
var WFIAF_GEAR = new RegExp('^(' + [
  'armor_(copper|silver)_metal_', '(copper|silver)_(axe|hoe|pickaxe|shovel|sword)$',
  'dragonbone_(arrow|axe|bow|hoe|pickaxe|shovel|sword)', 'dragonsteel_[a-z]+_(axe|boots|chestplate|helmet|hoe|leggings|pickaxe|shovel|sword)$',
  'dragon_(boots|chestplate|helmet|leggings)$',
  'deathworm_(gauntlet_|red_|white_|yellow_)', '[a-z]+_troll_leather_(boots|chestplate|helmet|leggings)$', 'troll_weapon_',
  'sea_serpent_(arrow|boots|chestplate|helmet|leggings)$', 'sheep_(boots|chestplate|helmet|leggings)$', 'tide_trident',
  'amphithere_(arrow|macuahuitl)$', 'hippogryph_sword$', 'hippocampus_slapper$', 'stymphalian_(arrow|bird_dagger)$',
  'hydra_arrow$', 'dread_(knight_sword|queen_staff|queen_sword|sword)$', 'ghost_sword$', 'lich_staff$',
  'cockatrice_scepter$', 'pixie_wand$', 'fishing_spear$', 'legendary_weapon'
].join('|') + ')');
// 2026-12-09 user: armour made from the creatures comes back (dragon scale in every colour, deathworm chitin, troll
// leather, sea serpent scale, the sheep disguise). Still gone: the copper/silver metal armour and dragonsteel.
var WFIAF_KEEP = new RegExp('^(blindfold|earplugs|' + [
  'armor_(amethyst|black|blue|bronze|copper|electric|gray|green|red|sapphire|silver|white)', 'deathworm_(red|white|yellow)',
  '(forest|frost|mountain)_troll_leather', 'tide_[a-z]+', 'sheep'
].map(function (p) { return p + '_(boots|chestplate|helmet|leggings)'; }).join('|') + ')$');

// 2026-12-25 user: "Any armor for like animals and stuff should be kept": dragon armour and hippogryph armour (for tamed
// ones) are back, with their recipes, in JEI and in loot. Nothing an animal wears belongs on this list.
var WFIAF_MOUNT = new RegExp('^(dragonarmor_[a-z_]+|[a-z]+_hippogryph_armor)$');

var WFIAF_CACHE = null;
var WFIAF_EMPTY = Java.loadClass('net.minecraft.world.item.ItemStack').EMPTY;
function wfiafItems() {
  if (WFIAF_CACHE) return WFIAF_CACHE;
  var out = [];
  if (!Platform.isLoaded('iceandfire')) { WFIAF_CACHE = out; return out; }
  try {
    var $Reg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
    var $Armor = Java.loadClass('net.minecraft.world.item.ArmorItem');
    var $Tiered = Java.loadClass('net.minecraft.world.item.TieredItem');
    var $Proj = Java.loadClass('net.minecraft.world.item.ProjectileWeaponItem');
    var $Shield = Java.loadClass('net.minecraft.world.item.ShieldItem');
    var $Trident = Java.loadClass('net.minecraft.world.item.TridentItem');
    var $Arrow = Java.loadClass('net.minecraft.world.item.ArrowItem');
    $Reg.ITEM.forEach(function (item) {
      var id = String($Reg.ITEM.getKey(item));
      if (id.indexOf('iceandfire:') !== 0) return;
      var path = id.substring(11);
      if (WFIAF_KEEP.test(path) || WFIAF_MOUNT.test(path)) return;
      if (WFIAF_GEAR.test(path) || item instanceof $Armor || item instanceof $Tiered || item instanceof $Proj ||
          item instanceof $Shield || item instanceof $Trident || item instanceof $Arrow) out.push(id);
    });
  } catch (err) {
    console.error('[wf_iaf_creatures_only] ' + err);
  }
  console.info('[wf_iaf_creatures_only] ' + out.length + ' gear items: ' + out.join(' '));
  WFIAF_CACHE = out;
  return out;
}

ServerEvents.tags('item', function (event) {
  var ids = wfiafItems();
  if (!ids.length) return;
  event.add('wf_core:jei_hidden', ids);
  event.add('c:hidden_from_recipe_viewers', ids);
});

ServerEvents.recipes(function (event) {
  wfiafItems().forEach(function (id) {
    try { event.remove({ output: id }); } catch (e) {}
  });
});

LootJS.modifiers(function (event) {
  var ids = wfiafItems();
  if (!ids.length) return;
  var mod = event.addTableModifier(/.*/);
  ids.forEach(function (id) { try { mod.removeLoot(id); } catch (err) {} });
  console.info('[wf_iaf_creatures_only] ' + ids.length + ' Ice and Fire gear items kept out of loot');
});

// structure chests filled before this script existed (dragon hoards, mausoleums, cyclops caves)
PlayerEvents.chestOpened(function (event) {
  var inv, ids = wfiafItems();
  if (!ids.length) return;
  try { inv = event.inventory; } catch (err) { return; }
  if (!inv) return;
  try {
    for (var i = 0; i < inv.containerSize; i++) {
      var s = inv.getItem(i);
      if (!s || s.isEmpty()) continue;
      var id = String(s.id);
      if (id.indexOf('iceandfire:') === 0 && ids.indexOf(id) >= 0) inv.setItem(i, WFIAF_EMPTY);
    }
  } catch (err) {}
});
