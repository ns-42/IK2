// WarFactions (WF6): Molten Carbon, the smeltery's way of putting carbon into steel (server_scripts/wf_smeltery_alloys.js).
// Rhino: var only.
StartupEvents.registry('fluid', function (event) {
  event.create('molten_carbon')
    .stillTexture('tconstruct:fluid/molten/still').flowingTexture('tconstruct:fluid/molten/flowing')
    .tint(0x2B2622)
    .type(function (t) { t.temperature(900).lightLevel(6).density(2000).viscosity(6000); })
    .tag('c:molten_carbon');
});
