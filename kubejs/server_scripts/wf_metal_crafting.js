// WarFactions 3: every pack metal can be packed and unpacked in a plain crafting grid.
//
// Some of these metals only ever existed as a Create mixing output, or had the block and the ingot
// registered by two different mods with nothing joining them up. Rather than add recipes blindly and
// end up with two identical ones fighting over the grid, each is added only if nothing already
// produces that item - so if a mod update adds its own, this quietly stops adding ours.

const WF_METALS = [
  { ingot: 'kubejs:darkened_steel_ingot', nugget: 'kubejs:darkened_steel_nugget', block: 'kubejs:darkened_steel_block' },
  { ingot: 'kubejs:gilded_steel_ingot',   nugget: 'kubejs:gilded_steel_nugget',   block: 'kubejs:gilded_steel_block' },
  { ingot: 'create_more_additions:silver_ingot',   nugget: 'create_more_additions:silver_nugget',   block: 'create_more_additions:silver_block' },
  { ingot: 'createaddition:electrum_ingot',        nugget: 'createaddition:electrum_nugget',        block: 'createaddition:electrum_block' },
  { ingot: 'alloyed:bronze_ingot',                 nugget: 'alloyed:bronze_nugget',                 block: 'alloyed:bronze_block' },
  { ingot: 'alloyed:steel_ingot',                  nugget: 'alloyed:steel_nugget',                  block: 'alloyed:steel_block' },
  { ingot: 'create:zinc_ingot',                    nugget: 'create:zinc_nugget',                    block: 'create:zinc_block' },
  { ingot: 'create:brass_ingot',                   nugget: 'create:brass_nugget',                   block: 'create:brass_block' }
];

ServerEvents.recipes(event => {
  const made = {};

  function countRecipes(out) {
    if (out.indexOf('kubejs:') === 0) return 0; // WF6: our own metals; the smeltery recipes in wf_kh_casting.js would otherwise count
    if (made[out] !== undefined) return made[out];
    let n = 0;
    try { event.forEachRecipe({ output: out }, () => { n++ }) } catch (err) {}
    made[out] = n;
    return n
  }
  function pack(out, from, id) {
    if (countRecipes(out) > 0) return;
    event.shaped(Item.of(out), ['AAA', 'AAA', 'AAA'], { A: from }).id(id)
  }
  function unpack(out, count, from, id) {
    if (countRecipes(out) > 0) return;
    event.shapeless(Item.of(out, count), [from]).id(id)
  }

  WF_METALS.filter(m => Platform.isLoaded(m.ingot.split(':')[0])).forEach(m => {
    const slug = m.ingot.split(':')[1].replace('_ingot', '');
    pack(m.block, m.ingot, 'warfactions:metal/' + slug + '_block');
    pack(m.ingot, m.nugget, 'warfactions:metal/' + slug + '_ingot_from_nuggets');
    unpack(m.ingot, 9, m.block, 'warfactions:metal/' + slug + '_ingot_from_block');
    unpack(m.nugget, 9, m.ingot, 'warfactions:metal/' + slug + '_nugget');
  })
});
