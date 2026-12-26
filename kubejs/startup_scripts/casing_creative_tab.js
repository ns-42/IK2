// Shadow Steel Casing and Refined Radiance Casing were never added to any
// creative tab by Create (they were originally creative-only items with no
// real recipe, so the author likely never bothered). That means they're
// also missing from JEI's/creative's SEARCH STACKS - confirmed by: they
// don't appear in creative search, they don't appear in JEI's search bar,
// but they DO work fine when reached indirectly (via a recipe that uses
// them, which bypasses the search index entirely).
//
// Adding them to Create's own main tab (create:base) fixes both the
// display and the search index in one step, since modifyCreativeTab adds
// to a tab's search stacks by default.
//
// PLACE THIS FILE IN: kubejs/startup_scripts/casing_creative_tab.js

StartupEvents.modifyCreativeTab('create:base', event => {
  event.addAfter('create:andesite_casing', 'create:shadow_steel_casing')
  event.addAfter('create:shadow_steel_casing', 'create:refined_radiance_casing')
})
