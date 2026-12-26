// Alloyed registers its Farmer's Delight steel knife as a compat item outside its creative tab, and
// JEI only lists items that sit in some creative tab - so the knife existed, had recipes, and could
// not be found. Put it in Alloyed's own tab next to the steel ingot.
StartupEvents.modifyCreativeTab('alloyed:main_group', event => {
  event.add('alloyed:steel_knife')
})
