// WarFactions: Productive Bees' bee nest helmet is a bee nest + diamond helmet, but diamond helmets can't be made here
// (wf_no_vanilla_gear.js). Same cost without the helmet: five diamonds round a bee nest.
ServerEvents.recipes(function (event) {
  event.remove({ id: 'productivebees:bee_nest_helmet' });
  event.shaped('productivebees:bee_nest_diamond_helmet', [
    'DDD',
    'DND'
  ], {
    D: 'minecraft:diamond',
    N: 'minecraft:bee_nest'
  }).id('wf_core:bee_nest_diamond_helmet');
});
