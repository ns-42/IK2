// WarFactions 3: spider and enderman loot on the undead.
//
// Stands in for the configurableextramobdrops mod (not installed in this pack - WF2 only ever had an
// empty config folder for it left behind). Same idea, done in LootJS so it lives with the rest of the pack.
//
// Zombies and skeletons have been crawling around the same caves as the spiders and the endermen, so they
// come up carrying the same odds and ends. Added on top of the normal drops; nothing is removed.

(function () {

const ZOMBIES   = ['minecraft:zombie', 'minecraft:husk', 'minecraft:drowned', 'minecraft:zombie_villager', 'minecraft:zombified_piglin']
const SKELETONS = ['minecraft:skeleton', 'minecraft:stray', 'minecraft:bogged', 'minecraft:wither_skeleton']
const UNDEAD    = ZOMBIES.concat(SKELETONS)

LootJS.modifiers(event => {
  // ---- spider leftovers: webbing and eyes ----
  event.addEntityModifier(UNDEAD).randomChance(0.28).pool(pool => {
    pool.rolls(1)
    pool.addEntry(LootEntry.of('minecraft:string').setCount([1, 2]).withWeight(60))
    pool.addEntry(LootEntry.of('minecraft:spider_eye').setCount([1, 1]).withWeight(25))
    pool.addEntry(LootEntry.empty().withWeight(15))
  })

  // ---- enderman leftovers: pearls, player kills only so pearl farms stay honest ----
  event.addEntityModifier(UNDEAD).killedByPlayer().randomChance(0.07).pool(pool => {
    pool.rolls(1)
    pool.addEntry(LootEntry.of('minecraft:ender_pearl').setCount([1, 1]))
  })

  // skeletons rattle around with a bit more webbing than the zombies do
  event.addEntityModifier(SKELETONS).randomChance(0.12).pool(pool => {
    pool.rolls(1)
    pool.addEntry(LootEntry.of('minecraft:string').setCount([1, 2]))
  })

  // ---- phantom membrane: endermen fairly often, the undead now and then ----
  event.addEntityModifier('minecraft:enderman').randomChance(0.15).pool(pool => {
    pool.rolls(1)
    pool.addEntry(LootEntry.of('minecraft:phantom_membrane').setCount([1, 1]))
  })
  event.addEntityModifier(UNDEAD).randomChance(0.025).pool(pool => {
    pool.rolls(1)
    pool.addEntry(LootEntry.of('minecraft:phantom_membrane').setCount([1, 1]))
  })
})

})()
