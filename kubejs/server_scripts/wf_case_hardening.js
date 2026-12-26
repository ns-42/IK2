// Industrial Knights II, 2026-12-26 (user: more uses for butchery stuff and steel). Case hardening the old way: iron packed in
// bone and hoof turns into the same carbon-packed iron that two coals make, and a vanilla blast furnace makes blister steel of it.
// The tag warfactions:case_hardening lists what counts. The coal recipes of Creative Engineering stay.
ServerEvents.recipes(function (event) {
  if (!Platform.isLoaded('creativeengineering')) return;
  event.custom({
    type: 'create:compacting',
    ingredients: [
      { tag: 'c:ingots/iron' },
      { tag: 'warfactions:case_hardening' }, { tag: 'warfactions:case_hardening' }, { tag: 'warfactions:case_hardening' }
    ],
    results: [{ id: 'creativeengineering:carbon_packed_iron' }]
  }).id('warfactions:case_hardening/carbon_packed_iron');
});
