// The Tinkers throwing axe swung at bare-hand speed (4 swings a second): Tinkers treats it as ammunition, so unlike its
// real weapons it never tells the game an attack speed (an attack_speed in its tool definition is ignored).
// User, 2026-12-25: "way too fast" / "Put it at like the dagger's speed." The dagger's own speed is 2.0 = 4.0 - 2.0.
// Only the melee swing: the throw has its own fixed half-second pause and never looks at this number.
// Set on the item itself, so axes already made follow too. Rhino: var only.
var WFTX_AXE = 'tconstruct:throwing_axe';
ItemEvents.modification(function (event) {
  if (!Platform.isLoaded('tconstruct')) return;
  try {
    event.modify(WFTX_AXE, function (item) {
      item.setAttackSpeed(-2.0);
    });
    console.info('[wf] throwing axe swings at dagger speed');
  } catch (e) {
    console.warn('[wf] throwing axe speed not set: ' + e);
  }
});
