// Industrial Knights II (WF6) - 2026-12-24 economy + loot audit.
// Two kinds of chest still handed out a vanilla sword, because the swap in wf_loot_cleanup.js / wf_tool_convert.js
// only touches "plain" stacks (nothing on them but wear, enchantments, repair cost) and these carry more:
//  - Iron's Spells 'n Spellbooks chests (catacombs coffin / wall loot, battleground burial loot, generic magic
//    treasure): iron / diamond / netherite swords imbued with a random spell (irons_spellbooks:randomize_spell).
//  - YUNG's Better Strongholds chests/cmd_yung: a diamond sword named "YUNG's Better Sword", enchanted at level 30.
// Pack rules: tools and weapons are Tinkers-only and there are no diamond tools. So in those tables the sword becomes
// the Tinkers sword of the same tier as everywhere else (iron -> iron, diamond -> iron, netherite -> steel; see
// WFTC_TIER in wf_tool_convert.js) and keeps its enchantments. The imbued spell and the custom name are dropped.
// Uses wftcConvert() from wf_tool_convert.js. Rhino: var only.
var WFLN_TABLES = /^(irons_spellbooks:chests\/.*|betterstrongholds:chests\/cmd_yung)$/;
var WFLN_IDS = ['minecraft:iron_sword', 'minecraft:golden_sword', 'minecraft:diamond_sword', 'minecraft:netherite_sword'];
var $WflnDC = Java.loadClass('net.minecraft.core.component.DataComponents');

function wflnConvert(stack) {
  try {
    if (!stack || stack.isEmpty() || typeof wftcConvert !== 'function') return stack;
    // a clean copy of the same vanilla sword that carries only the enchantments, so wftcConvert() accepts it
    var plain = Item.of(String(stack.id));
    try {
      var ench = stack.get($WflnDC.ENCHANTMENTS);
      if (ench && !ench.isEmpty()) plain.set($WflnDC.ENCHANTMENTS, ench);
    } catch (err) {}
    var out = wftcConvert(plain);
    return out || stack;
  } catch (err) { return stack; }
}

LootJS.modifiers(function (event) {
  try {
    var mod = event.addTableModifier(WFLN_TABLES);
    WFLN_IDS.forEach(function (id) {
      try { mod.modifyLoot(id, function (stack) { return wflnConvert(stack); }); }
      catch (err) { console.warn('[wf_loot_named_tools] ' + id + ': ' + err); }
    });
    console.info('[wf_loot_named_tools] imbued / named vanilla swords in Iron\'s Spells and cmd_yung chests become Tinkers swords');
  } catch (err) { console.warn('[wf_loot_named_tools] ' + err); }
});
