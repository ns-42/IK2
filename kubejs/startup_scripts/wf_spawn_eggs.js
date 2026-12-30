// The creative menu and JEI show the spawn eggs of the animals this pack uses, and only those.
//
// Where two mods bring the same animal the pack keeps one (config/wf_animal_pairs.properties and
// data/warfactions/neoforge/biome_modifier/one_*.json). Wild Threefold Compat hides items by a fixed list of its own that
// does not match those choices: it hides the eggs of animals we keep, and does not know the ones we took out.
// JEI lists what is in the creative tabs, so this is done there. KubeJS runs after that mod's own removal.
// Changes count from the next start of the game.

// animals that were taken out: no egg in any tab
var WFSE_HIDE = [
  'naturalist:elephant_spawn_egg', 'naturalist:catfish_spawn_egg', 'naturalist:blobfish_spawn_egg', 'naturalist:tiger_spawn_egg',
  'naturalist:rhino_spawn_egg', 'naturalist:ray_spawn_egg', 'naturalist:great_white_shark_spawn_egg',
  'hybrid_aquatic:blobfish_spawn_egg', 'hybrid_aquatic:anglerfish_spawn_egg', 'hybrid_aquatic:piranha_spawn_egg',
  'hybrid_aquatic:starfish_spawn_egg', 'hybrid_aquatic:giant_isopod_spawn_egg', 'hybrid_aquatic:comb_jelly_spawn_egg',
  'hybrid_aquatic:giant_squid_spawn_egg', 'hybrid_aquatic:hammerhead_shark_spawn_egg', 'hybrid_aquatic:frilled_shark_spawn_egg',
  'hybrid_aquatic:orca_spawn_egg', 'hybrid_aquatic:flying_fish_spawn_egg', 'hybrid_aquatic:lobster_spawn_egg',
  'hybrid_aquatic:otter_spawn_egg'
];

// animals we keep whose things that mod hides: [item, the item it stands behind]
var WFSE_SHOW = {
  'alexsmobs:alexsmobs': [
    ['alexsmobs:spawn_egg_elephant', 'alexsmobs:spawn_egg_shoebill'],
    ['alexsmobs:spawn_egg_blobfish', 'alexsmobs:spawn_egg_raccoon'],
    ['alexsmobs:spawn_egg_catfish', 'alexsmobs:spawn_egg_devils_hole_pupfish'],
    ['alexsmobs:cooked_catfish', 'alexsmobs:raw_catfish'],
    ['alexsmobs:blobfish', ''],
    ['alexsmobs:blobfish_bucket', 'alexsmobs:blobfish']
  ],
  'naturalist:item_group': [
    ['naturalist:bear_spawn_egg', ''],
    ['naturalist:alligator_spawn_egg', ''],
    ['naturalist:komodo_dragon_spawn_egg', ''],
    ['naturalist:alligator_egg', '']
  ]
};

function wfseShow(e, id, behind) {
  try { e.remove(id); } catch (err) {} // adding an item twice stops the whole tab from being built
  if (behind) {
    try { e.addAfter(behind, [id]); return true; } catch (err) {}
  }
  try { e.add([id]); return true; } catch (err) {
    console.warn('[wf_spawn_eggs] could not show ' + id + ': ' + err);
    return false;
  }
}

function wfseTab(tab) {
  StartupEvents.modifyCreativeTab(tab, function (e) {
    for (var i = 0; i < WFSE_HIDE.length; i++) {
      try { e.remove(WFSE_HIDE[i]); } catch (err) {}
    }
    var show = WFSE_SHOW[tab] || [];
    var n = 0;
    for (var k = 0; k < show.length; k++) {
      if (wfseShow(e, show[k][0], show[k][1])) n++;
    }
    console.info('[wf_spawn_eggs] ' + tab + ': ' + n + ' of ' + show.length + ' shown again');
  });
}

wfseTab('alexsmobs:alexsmobs');
wfseTab('naturalist:item_group');
wfseTab('hybrid_aquatic:spawn_eggs');
wfseTab('hybrid_aquatic:items');
wfseTab('minecraft:spawn_eggs');
