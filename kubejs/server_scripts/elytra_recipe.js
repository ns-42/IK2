// Elytra recipe
// Layout:
//   [netherite_scrap] [phantom_membrane] [netherite_scrap]
//   [netherite_scrap] [diamond]          [netherite_scrap]
//   [netherite_scrap] [   empty   ]      [netherite_scrap]
//
// PLACE THIS FILE IN: kubejs/server_scripts/elytra_recipe.js

(function () {

ServerEvents.recipes(event => {
  event.shaped('minecraft:elytra', [
    'NPN',
    'NDN',
    'N N',
  ], {
    N: 'minecraft:netherite_scrap',
    P: 'minecraft:phantom_membrane',
    D: 'minecraft:diamond',
  })
})

})();
