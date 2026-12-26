// Industrial Knights II, 2026-12-26 (user: "We've got three different Ender Dragon scale items": Quark, Tinkers, Mystical
// Agradditions; Butchery's fourth was already gone). Tinkers' scale is the one that stays. wf_dup_convert.js turns the
// others into it wherever they drop or lie, and in recipes; this file keeps the two uses it cannot reach:
//  - Mystical Agriculture's dragon egg seeds: the crop itself names its material, so the crop is told the new one;
//  - Quark's spare elytra: its recipe knows only Quark's scale. A dragon gave one Quark scale and now gives eight or more
//    Tinkers' ones, so a copy takes eight: still about one elytra a dragon.
// Rhino: var only, prefix WFDS.
var WFDS_SCALE = 'tconstruct:dragon_scale';

try {
  if (Platform.isLoaded('mysticalagradditions') && Item.exists(WFDS_SCALE)) {
    var $WfdsCrops = Java.loadClass('com.blakebr0.mysticalagriculture.registry.CropRegistry');
    var $WfdsLazy = Java.loadClass('com.blakebr0.mysticalagriculture.api.lib.LazyIngredient');
    var $WfdsRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
    var wfdsCrop = $WfdsCrops.getInstance().getCropById($WfdsRL.parse('mysticalagradditions:dragon_egg'));
    if (wfdsCrop) {
      wfdsCrop.setCraftingMaterial($WfdsLazy.item(WFDS_SCALE));
      console.info('[wf_dragon_scale] dragon egg seeds take ' + WFDS_SCALE);
    } else console.warn('[wf_dragon_scale] no dragon egg crop');
  }
} catch (err) { console.warn('[wf_dragon_scale] crop: ' + err); }

ServerEvents.recipes(function (event) {
  if (!Item.exists(WFDS_SCALE)) return;
  // Butchery's scale ingot and smithing template are out of the pack
  ['butchery:dragonscaleingotrecipe', 'butchery:dragonsmithingtemplaterecipe'].forEach(function (id) { event.remove({ id: id }); });
  if (!Platform.isLoaded('quark')) return;
  event.remove({ type: 'quark:elytra_duplication' });
  try {
    event.shapeless('minecraft:elytra', ['minecraft:elytra', WFDS_SCALE, WFDS_SCALE, WFDS_SCALE, WFDS_SCALE, WFDS_SCALE, WFDS_SCALE, WFDS_SCALE, WFDS_SCALE])
      .keepIngredient('minecraft:elytra').id('warfactions:elytra_copy');
  } catch (err) { console.warn('[wf_dragon_scale] elytra: ' + err); }
});
