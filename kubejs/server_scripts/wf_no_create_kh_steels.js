// WarFactions (WF6): (12-11) gilded and darkened steel were alloyed in the Tinkers smeltery / foundry only (user): every Create
// mixing / compacting recipe that makes either metal (ingot, nugget, block or molten) is removed, whichever script or mod
// added it. Pressing ingots into sheets and the crafting-table ingot/nugget/block conversions stay. Rhino: var only.
ServerEvents.recipes(function (event) {
  // 12-21 (user): darkened steel is now made in a heated mixer with creosote (wf_steel_finishes.js), so while that switch is on
  // this rule leaves darkened steel alone and only keeps Create mixers / compacting from making gilded steel (deployer only).
  var quench = typeof WFSF_QUENCH !== 'undefined' && WFSF_QUENCH;
  var out = quench ? /^kubejs:(flowing_)?(molten_)?gilded_steel(_ingot|_nugget|_block)?$/
    : /^kubejs:(flowing_)?(molten_)?(gilded|darkened)_steel(_ingot|_nugget|_block)?$/;
  ['create:mixing', 'create:compacting'].forEach(function (t) {
    event.remove({ type: t, output: out });
  });
});
