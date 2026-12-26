// WarFactions (WF6): no Tinkers armour or Tinkers shields in the pack (see wf_no_tinkers_armor.js), so modifiers that only go
// on them can never be used - their modifier and salvage recipes are removed so they leave JEI and the tables.
// Kept: modifiers that also fit held tools (the five protections, slurping, zoom; magnetic and lightspeed lose only their
// armour recipes). List generated from TConstruct 3.12.1 recipes whose tool targets are all armour/shield tags.
// 2026-12-13: the Traveler's Shield and Plate Shield are back, so the modifiers that fit them are kept (protections,
// reflecting, boundless, bursting, wetting, dragonborn, knockback resistance, shulking, turtle shell, ricochet, springy, thorns).
var WFNTAM = [
  "ability/aqua_affinity", "ability/bouncy", "ability/crafting_table", "ability/double_jump",
  "ability/frost_walker", "ability/pockets", "ability/reach", "ability/snowdrift",
  "ability/soul_belt", "ability/strength", "ability/tool_belt_1", "ability/tool_belt_2",
  "ability/tool_belt_3", "ability/tool_belt_4", "ability/tool_belt_5", "ability/tool_belt_6",
  "ability/wings", "compat/headlight_10", "compat/headlight_15", "compat/headlight_5",
  "defense/golden", "defense/revitalizing", "salvage/ability/aqua_affinity", "salvage/ability/bouncy",
  "salvage/ability/crafting_table", "salvage/ability/double_jump", "salvage/ability/frost_walker", "salvage/ability/luck_pants",
  "salvage/ability/pockets", "salvage/ability/reach", "salvage/ability/snowdrift", "salvage/ability/soul_belt",
  "salvage/ability/strength", "salvage/ability/tool_belt", "salvage/ability/wings", "salvage/compat/headlight",
  "salvage/defense/golden", "salvage/defense/revitalizing", "salvage/leaping_level_1", "salvage/leaping_level_2",
  "salvage/upgrade/depth_strider", "salvage/upgrade/feather_fall_level_1", "salvage/upgrade/feather_fall_level_3", "salvage/upgrade/feather_falling",
  "salvage/upgrade/item_frame", "salvage/upgrade/long_fall", "salvage/upgrade/minimap", "salvage/upgrade/respiration",
  "salvage/upgrade/shield_strap", "salvage/upgrade/sleeves", "salvage/upgrade/soulspeed", "salvage/upgrade/speedy",
  "salvage/upgrade/step_up", "salvage/upgrade/swift_sneak", "upgrade/depth_strider", "upgrade/feather_fall",
  "upgrade/item_frame", "upgrade/leaping_from_block", "upgrade/leaping_from_crystal", "upgrade/lightspeed_boots_from_block",
  "upgrade/lightspeed_boots_from_dust", "upgrade/long_fall", "upgrade/magnetic_armor", "upgrade/minimap",
  "upgrade/respiration", "upgrade/shield_strap", "upgrade/sleeves", "upgrade/soulspeed",
  "upgrade/speedy_from_block", "upgrade/speedy_from_dust", "upgrade/step_up", "upgrade/swift_sneak",
  "upgrade/workbench"
];
ServerEvents.recipes(function (event) {
  WFNTAM.forEach(function (id) { event.remove({ id: 'tconstruct:tools/modifiers/' + id }); });
});
