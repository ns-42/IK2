// WarFactions: no reggarfonite (user 2026-12-26: "that's not real ... replace everything that took in its recipes with steel").
// Create: Better Motors' made-up metal; nothing outside that mod uses it. Its motors, alternators, tier upgrades, lava tube and
// heavy connector stay and take the pack's steel (sheets, nuggets, block). Written by content, not by recipe id, so it holds
// when the mod updates. Steel still only comes from the blast furnace: every recipe that MADE reggarfonite goes, and ore, raw
// metal and crushed ore left in old chunks and chests turn into iron, not steel.
// Elsewhere: kubejs/data/warfactions/gtmogs/ore_vein/reggarfonite.json (switched off), create/recipe/crushing/wf_shale.json,
// create_better_motors/loot_table/blocks/*, create_better_motors/neoforge/biome_modifier (off since 12-08).
// Must load after wf_dup_convert.js (it does: alphabetical).
(function () {
  var M = 'create_better_motors:';
  var TO = {
    'create_better_motors:reggarfonite_gem': 'alloyed:steel_ingot',
    'create_better_motors:reggarfonite_nugget': 'alloyed:steel_nugget',
    'create_better_motors:reggarfonite_sheet': 'alloyed:steel_sheet',
    'create_better_motors:reggarfonite_block': 'alloyed:steel_block',
    'create_better_motors:raw_reggarfonite': 'minecraft:raw_iron',
    'create_better_motors:raw_reggarfonite_block': 'minecraft:raw_iron_block',
    'create_better_motors:crushed_raw_reggarfonite': 'create:crushed_raw_iron',
    'create_better_motors:deepslate_reggarfonite_ore': 'minecraft:deepslate_iron_ore'
  };
  var TAG = {
    'c:ingots/reggarfonite': 'c:ingots/steel', 'c:nuggets/reggarfonite': 'c:nuggets/steel',
    'c:plates/reggarfonite': 'c:plates/steel', 'c:storage_blocks/reggarfonite': 'c:storage_blocks/steel',
    'c:raw_materials/reggarfonite': 'c:raw_materials/iron', 'c:ores/reggarfonite': 'c:ores/iron',
    'c:storage_blocks/raw_reggarfonite': 'c:storage_blocks/raw_iron'
  };
  function exists(id) { try { return Item.exists(id); } catch (e) { return false; } }
  function swap(text) {
    Object.keys(TO).forEach(function (from) { text = text.split('"' + from + '"').join('"' + TO[from] + '"'); });
    Object.keys(TAG).forEach(function (from) { text = text.split('"' + from + '"').join('"' + TAG[from] + '"'); });
    return text;
  }

  ServerEvents.recipes(function (event) {
    if (!exists(M + 'reggarfonite_sheet') || !exists('alloyed:steel_sheet')) return;
    var gone = [], change = [];
    event.forEachRecipe({ id: /^create_better_motors:/ }, function (r) {
      var id = String(r.getId()), text;
      if (id.indexOf('reggarfonite') >= 0) { gone.push(id); return; }
      try { text = String(r.json); } catch (e) { return; }
      if (text.indexOf('reggarfonite') < 0) return;
      try {
        var j = JSON.parse(text);
        var out = JSON.stringify(j.result || null) + JSON.stringify(j.results || null);
        if (out.indexOf('reggarfonite') >= 0) gone.push(id); else change.push([id, swap(text)]);
      } catch (e) { console.warn('[wf_no_reggarfonite] ' + id + ': ' + e); }
    });
    gone.forEach(function (id) { event.remove({ id: id }); });
    var done = 0;
    change.forEach(function (c) {
      try {
        var j = JSON.parse(c[1]);
        delete j['neoforge:conditions'];
        event.remove({ id: c[0] });
        event.custom(j).id('warfactions:better_motors/' + c[0].substring(M.length));
        done++;
      } catch (e) { console.warn('[wf_no_reggarfonite] ' + c[0] + ': ' + e); }
    });
    // any other mod's recipe that asks for it
    Object.keys(TO).forEach(function (from) {
      if (!exists(from) || !exists(TO[from])) return;
      try { event.replaceInput({}, { match: from, exact: true }, TO[from]); } catch (e) {}
      // items already in the world: drops, chests and inventories (wf_dup_convert.js reads this list when they turn up)
      WF_DUP_TO[from] = TO[from];
    });
    console.info('[wf_no_reggarfonite] ' + done + ' Better Motors recipes take steel, ' + gone.length + ' recipes that made reggarfonite are gone');
  });

  ServerEvents.tags('item', function (event) {
    Object.keys(TO).forEach(function (from) {
      if (!exists(from) || !exists(TO[from])) return;
      try { event.removeAllTagsFrom(from); } catch (e) { console.warn('[wf_no_reggarfonite] ' + from + ': ' + e); }
      event.add('c:hidden_from_recipe_viewers', from);
      event.add('wf_core:jei_hidden', from);
    });
  });
})();
