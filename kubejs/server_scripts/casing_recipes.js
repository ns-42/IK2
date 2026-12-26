// Simple, standard crafting-table recipes for Shadow Steel Casing and
// Refined Radiance Casing - deliberately NOT using Create's own recipe
// types (sequenced assembly etc.), since KubeJS Create's fluid ingredient
// handling is currently broken against this Create version (confirmed:
// it emits the old "fluid_stack" type, Create 6.0.10 expects
// "neoforge:single" - not something fixable from our side, and no newer
// KubeJS Create build exists yet to fix it).
//
// Uses the real #create:casing tag, so ANY casing (andesite/brass/copper/
// railway, or anything another mod tags into #create:casing later) works
// as the base ingredient, not just one specific type.
//
// PLACE THIS FILE IN: kubejs/server_scripts/casing_recipes.js

ServerEvents.recipes(event => {

  event.shapeless('create:shadow_steel_casing', [
    '#create:casing',
    'creategunpowder:carbon_dust',
  ])

  event.shapeless('create:refined_radiance_casing', [
    '#create:casing',
    'create_more_additions:silver_ingot',
  ])

})
