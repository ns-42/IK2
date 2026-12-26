// WarFactions (WF6): no Tinkers' Construct armour (2026-12-13: its two shields and the shield core are allowed again) - Knights & Heraldry armour (cast in the smeltery) replaces it.
// The items themselves are removed by Item Obliterator (config/item_obliterator.json5); this drops every recipe that
// makes them, including the casts for armour plating and maille.
var WFNTA = ["helmet_plating_cast", "chestplate_plating_cast", "leggings_plating_cast", "boots_plating_cast", "maille_cast", "helmet_plating_sand_cast", "chestplate_plating_sand_cast", "leggings_plating_sand_cast", "boots_plating_sand_cast", "maille_sand_cast", "helmet_plating_red_sand_cast", "chestplate_plating_red_sand_cast", "leggings_plating_red_sand_cast", "boots_plating_red_sand_cast", "maille_red_sand_cast", "travelers_helmet", "travelers_chestplate", "travelers_leggings", "travelers_boots", "plate_helmet", "plate_chestplate", "plate_leggings", "plate_boots", "slime_helmet", "slimy_chestplate", "slime_leggings", "slime_boots", "helmet_plating", "chestplate_plating", "leggings_plating", "boots_plating", "helmet_plating_dummy", "chestplate_plating_dummy", "leggings_plating_dummy", "boots_plating_dummy", "maille"];
ServerEvents.recipes(function (event) {
  WFNTA.forEach(function (id) { event.remove({ output: 'tconstruct:' + id }); });
});
