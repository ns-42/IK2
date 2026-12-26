// Industrial Knights II, 2026-12-22 (user): only diamond dust melts into molten diamond, and only the steel press makes it.
//  - dust = createaddition:diamond_grit (named Diamond Dust), 1 dust = 100 mB = one diamond; the melting recipe is Tinkers' own
//    (tconstruct:smeltery/melting/diamond/dust). Tinkers' 25 other recipes and the crushing wheel recipe are switched off in
//    kubejs/data. This script catches the same kind of recipe from any other mod, and writes what it found to the log.
//  - kept: Knights & Heraldry diamond pieces and chain links (warfactions:kh_cast/...), which are cast from molten diamond
//  - kubejs:diamond_sheet is hidden (config/item_obliterator.json5 takes it out of the world)
// Rhino: var only, prefix WFDD.
var WFDD_TYPES = ['tconstruct:melting', 'tconstruct:ore_melting', 'tconstruct:damagable_melting'];
var WFDD_KEEP = /^(tconstruct:smeltery\/melting\/diamond\/dust$|warfactions:kh_cast\/)/;
var WFDD_FLUID = 'tconstruct:molten_diamond';

ServerEvents.recipes(function (event) {
  var gone = [];
  WFDD_TYPES.forEach(function (type) {
    try {
      event.forEachRecipe({ type: type }, function (r) {
        var id, res;
        try { id = String(r.getId()); res = JSON.parse(String(r.json)).result; } catch (e) { return; }
        if (!res || (res.fluid !== WFDD_FLUID && res.id !== WFDD_FLUID && res.tag !== WFDD_FLUID)) return;
        if (!WFDD_KEEP.test(id) && gone.indexOf(id) < 0) gone.push(id);
      });
    } catch (err) { console.warn('[wf_diamond_dust] ' + type + ': ' + err); }
  });
  // the dust itself: only the steel press recipe may make it
  try {
    event.forEachRecipe({ output: 'createaddition:diamond_grit' }, function (r) {
      var id = String(r.getId());
      if (id !== 'warfactions:pressing/diamond_sheet' && gone.indexOf(id) < 0) gone.push(id);
    });
  } catch (err) { console.warn('[wf_diamond_dust] dust: ' + err); }
  gone.forEach(function (id) { event.remove({ id: id }); });
  console.info('[wf_diamond_dust] other molten diamond / diamond dust recipes removed: ' + (gone.length ? gone.join(', ') : 'none'));
});

ServerEvents.tags('item', function (event) {
  event.add('wf_core:jei_hidden', 'kubejs:diamond_sheet');
  event.add('c:hidden_from_recipe_viewers', 'kubejs:diamond_sheet');
});
