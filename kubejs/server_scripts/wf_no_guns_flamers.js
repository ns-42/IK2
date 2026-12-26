// WF6: tools and weapons are Tinkers-only. These two slip past wf_tinkers_only_tools (not in the tool tags),
// so remove their recipes and hide them here. Handheld drill/saw and portable drill are kept on purpose.
var WFNG_ITEMS = ['create_sa:flamethrower', 'dndesires:gatling_breaker'];

ServerEvents.tags('item', function (event) {
  WFNG_ITEMS.forEach(function (id) {
    if (!Item.exists(id)) return;
    event.add('warfactions:non_tinkers_tools', id);
    event.add('wf_core:jei_hidden', id);
    event.add('c:hidden_from_recipe_viewers', id);
  });
});

ServerEvents.recipes(function (event) {
  WFNG_ITEMS.forEach(function (id) {
    try { event.remove({ output: id }); } catch (e) { console.warn('[wf_no_guns_flamers] ' + e); }
  });
});
