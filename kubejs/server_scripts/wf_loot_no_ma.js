// Industrial Knights II, 2026-12-18: Mystical Agriculture stuff stays out of loot (user: "mystical ag stuff should not be in
// loot unless the mod puts it there itself"; supremium tools turned up in loot).
//  - every loot table that isn't Mystical Agriculture's / Agradditions' own drops their items
//  - Tinkers tools and tool parts that roll with a Mystical Agradditions material (supremium, imperium ...) get iron
//    instead (head) and wood (handle); anything else made of it is dropped
//  (no chest-open cleanup: it would also eat MA items players store in their own chests; the world is being regenerated)
// Uses wfTcTool() (wf_mob_gear.js). Rhino: var only, prefix WFNM.
var $WfnmIMat = Java.loadClass('slimeknights.tconstruct.library.tools.part.IMaterialItem');
var $WfnmMatId = Java.loadClass('slimeknights.tconstruct.library.materials.definition.MaterialId');
var WFNM_NS = /^(mysticalagriculture|mysticalagradditions):/;

function wfnmMaMaterial(stack) {
  try { return String(stack.getComponentsPatch()).indexOf('mysticalagradditions:') >= 0; } catch (err) { return false; }
}
// null = leave alone, Item.empty = drop, other = replacement
function wfnmFix(stack) {
  try {
    if (!stack || stack.isEmpty()) return null;
    var id = String(stack.id);
    if (WFNM_NS.test(id)) return Item.empty;
    if (id.indexOf('tconstruct') < 0 && !stack.hasTag('tconstruct:modifiable') && !(stack.item instanceof $WfnmIMat)) return null;
    if (!wfnmMaMaterial(stack)) return null;
    if (stack.item instanceof $WfnmIMat) {
      var p = stack.item.withMaterial(new $WfnmMatId('tconstruct:iron'));
      return p && !p.isEmpty() ? p : Item.empty;
    }
    var t = typeof wfTcTool === 'function' ? wfTcTool(id, 'tconstruct:iron', 'tconstruct:wood') : null;
    return t || Item.empty;
  } catch (err) { return null; }
}

LootJS.modifiers(function (event) {
  try {
    var mod = event.addTableModifier(/^(?!mysticalagriculture:|mysticalagradditions:).*/);
    mod.removeLoot('@mysticalagriculture');
    mod.removeLoot('@mysticalagradditions');
    mod.modifyLoot('#tconstruct:modifiable', function (stack) { var f = wfnmFix(stack); return f === null ? stack : f; });
    console.info('[wf_loot_no_ma] Mystical Agriculture items kept out of other loot');
  } catch (err) { console.warn('[wf_loot_no_ma] ' + err); }
});
