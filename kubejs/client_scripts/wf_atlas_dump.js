// WarFactions (WF6) 2026-12-13: memory diagnostics. On joining a world, writes kubejs/exported/wf_atlas.json:
// every texture on the block atlas (and the other atlases) grouped by mod, with pixel totals and the biggest
// single textures. The block atlas is 16384x16384 (the maximum); this shows who fills it, including the textures
// that mods generate at load time (Tinkers material parts) which aren't in any jar. Diagnostic only, remove for release.
// Rhino: var only.
var WF_ATLAS_DUMP = false;   // 12-14: off (done; it ran on every world join). Delete this file for release.
var WFAD_DONE = false;

function wfadAtlas(mc, loc) {
  var atlas = mc.getModelManager().getAtlas(loc);
  var per = {}, big = [], total = 0, n = 0;
  var it = atlas.getTextures().values().iterator();
  while (it.hasNext()) {
    var s = it.next(), c = s.contents();
    var w = Number(c.width()), h = Number(c.height());
    var name = String(c.name()), ns = name.split(':')[0], path = name.split(':')[1] || '';
    // Tinkers generates one texture per material per part: split those out by folder
    var key = ns;
    if (ns === 'tconstruct' || ns === 'tinkers_katanas' || ns === 'wf_tinker_arms') key = ns + ':' + path.split('/').slice(0, 2).join('/');
    var a = w * h; total += a; n++;
    if (!per[key]) per[key] = { sprites: 0, pixels: 0 };
    per[key].sprites++; per[key].pixels += a;
    if (a >= 128 * 128) big.push({ name: name, w: w, h: h });
  }
  var rows = Object.keys(per).map(function (k) { return { mod: k, sprites: per[k].sprites, pixels: per[k].pixels, mb: Math.round(per[k].pixels * 4 * 1.33 / 10485.76) / 100 }; });
  rows.sort(function (x, y) { return y.pixels - x.pixels; });
  big.sort(function (x, y) { return y.w * y.h - x.w * x.h; });
  return { atlas: String(loc), sprites: n, pixels: total, mb_rgba_with_mips: Math.round(total * 4 * 1.33 / 1048576),
    by_mod: rows.slice(0, 120), biggest: big.slice(0, 80) };
}

ClientEvents.loggedIn(function (event) {
  if (!WF_ATLAS_DUMP || WFAD_DONE) return;
  WFAD_DONE = true;
  try {
    var mc = Client;
    var $TA = Java.loadClass('net.minecraft.client.renderer.texture.TextureAtlas');
    var $RL = Java.loadClass('net.minecraft.resources.ResourceLocation');
    var out = { mipmapLevels: Number(mc.options.mipmapLevels().get()), atlases: [] };
    out.atlases.push(wfadAtlas(mc, $TA.LOCATION_BLOCKS));
    ['minecraft:textures/atlas/armor_trims.png', 'minecraft:textures/atlas/particles.png', 'minecraft:textures/atlas/gui.png',
     'minecraft:textures/atlas/chest.png', 'minecraft:textures/atlas/banner_patterns.png'].forEach(function (l) {
      try { out.atlases.push(wfadAtlas(mc, $RL.parse(l))); } catch (e) { }
    });
    JsonIO.write('kubejs/exported/wf_atlas.json', out);
    console.info('[wf_atlas_dump] wrote kubejs/exported/wf_atlas.json (' + out.atlases[0].sprites + ' block sprites)');
  } catch (e) {
    console.warn('[wf_atlas_dump] failed: ' + e);
  }
});
