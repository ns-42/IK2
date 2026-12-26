// WF-metal kitchen/combat knives in the Farmer's Delight style.
StartupEvents.registry('item', event => {
  event.create('bronze_knife', 'sword')
    .parentModel('minecraft:item/handheld').texture('kubejs:item/bronze_knife').tier('iron')
    .displayName('Bronze Knife')
    .attackDamageBaseline(0.5).speedBaseline(-2.0)
    .modifyTier(t => { t.uses = 455 })
})
