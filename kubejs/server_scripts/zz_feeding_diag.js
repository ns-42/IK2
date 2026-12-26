// Sophisticated Backpacks' feeding and advanced feeding upgrade recipes never make it into the game:
// something else in the pack ships files at the same ids that replace them. This puts the mod's own
// recipes back when they are missing.
ServerEvents.recipes(event => {
  var have = 0, haveAdv = 0
  event.forEachRecipe({ output: 'sophisticatedbackpacks:feeding_upgrade' }, r => have++)
  event.forEachRecipe({ id: 'sophisticatedbackpacks:advanced_feeding_upgrade' }, r => haveAdv++)
  if (have === 0 || haveAdv === 0) console.info('[wf] restoring Sophisticated Backpacks feeding upgrade recipes (feeding: ' + have + ', advanced: ' + haveAdv + ')')
  if (have === 0) {
    event.shaped('sophisticatedbackpacks:feeding_upgrade', [' C ', 'ABM', ' E '], {
      C: 'minecraft:golden_carrot', A: 'minecraft:golden_apple', B: 'sophisticatedbackpacks:upgrade_base',
      M: 'minecraft:glistering_melon_slice', E: '#c:ender_pearls'
    }).id('warfactions:sophisticatedbackpacks/feeding_upgrade')
  }
  if (haveAdv === 0) {
    try {
      event.custom({
        type: 'sophisticatedcore:upgrade_next_tier', category: 'misc',
        key: { D: { tag: 'c:gems/diamond' }, G: { tag: 'c:ingots/gold' }, R: { tag: 'c:dusts/redstone' }, V: { item: 'sophisticatedbackpacks:feeding_upgrade' } },
        pattern: [' D ', 'GVG', 'RRR'],
        result: { count: 1, id: 'sophisticatedbackpacks:advanced_feeding_upgrade' }
      }).id('warfactions:sophisticatedbackpacks/advanced_feeding_upgrade')
    } catch (e) {
      console.warn('[wf_diag] advanced via upgrade_next_tier failed (' + e + '), using a plain shaped recipe')
      event.shaped('sophisticatedbackpacks:advanced_feeding_upgrade', [' D ', 'GVG', 'RRR'], {
        D: '#c:gems/diamond', G: '#c:ingots/gold', R: '#c:dusts/redstone', V: 'sophisticatedbackpacks:feeding_upgrade'
      }).id('warfactions:sophisticatedbackpacks/advanced_feeding_upgrade')
    }
  }
})
