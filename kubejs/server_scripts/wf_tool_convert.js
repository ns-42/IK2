// WarFactions (WF6): Tinkers' Construct makes every tool and weapon, so vanilla ones that still turn up - quest
// rewards, chest loot, mob drops (skeletons' bows), trades, old inventories - become the Tinkers tool of the same
// kind as they reach the player: sword, hand axe, pickaxe, shovel, hoe, longbow, crossbow, head in the matching
// material (wood, stone, rose gold, iron, cobalt, manyullyn), wooden handle; relative wear and enchantments are kept
// (wf_tc_enchant lets Tinkers tools hold them), so an enchanted quest-reward sword stays enchanted. Only plain stacks are swapped (wear, enchantments, repair cost); anything named or
// carrying data (quest items Mebahel puts in chests) is left alone, so quest objectives still find them. Uses wfTcTool() from wf_mob_gear.js. Rhino: var only.
var WFTC_TIER = { wooden: 'tconstruct:wood', stone: 'tconstruct:rock', golden: 'tconstruct:rose_gold', iron: 'tconstruct:iron',
  diamond: 'tconstruct:steel', netherite: 'tconstruct:steel' };   // 12-23 (user): nothing converts to above steel; 12-25 (user): 'you turn diamond to steel too'
var WFTC_KIND = { sword: 'tconstruct:sword', axe: 'tconstruct:hand_axe', pickaxe: 'tconstruct:pickaxe',
  shovel: Platform.isLoaded('tinkers_tools') ? 'tinkers_tools:shovel' : 'tconstruct:mattock',
  hoe: Platform.isLoaded('tinkers_tools') ? 'tinkers_tools:hoe' : 'tconstruct:kama' };
var WFTC_RE = /^minecraft:(wooden|stone|golden|iron|diamond|netherite)_(sword|axe|shovel|pickaxe|hoe)$/;

// only plain tools: nothing on them but wear, enchantments or a repair cost. Anything else (custom data, a name,
// lore - e.g. an item a quest put in a chest and will look for) stays as it is.
var WFTC_PLAIN = { 'minecraft:damage': true, 'minecraft:enchantments': true, 'minecraft:repair_cost': true };
// 2027-01-01 (user: 'whatever script was supposed to be turning vanilla weapons into Tinker's ones is just not working'):
// tools that are part of a structure itself (pedestals, statues, shelves, pots, sacks, some chests) were saved by an older
// version of the game and arrive with their wear as leftover custom data, {Damage:0}. That alone still counts as plain.
// (A crossbow brings Charged and an empty ChargedProjectiles along.)
var WFTC_OLD_WEAR = /^\{(?:Charged:0b,)?(?:ChargedProjectiles:\[\],)?Damage:(\d+)[bsL]?\}$/;
var $WftcReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WftcDC = Java.loadClass('net.minecraft.core.component.DataComponents');
// 2026-12-11: Apotheosis affix items (chest loot, boss drops, boss weapons) are vanilla tools carrying apotheosis:*
// components plus a name/rarity. They're converted too and keep everything Apotheosis put on them.
var WFTC_APOTH_OK = /^(apotheosis:.*|minecraft:(damage|enchantments|repair_cost|custom_name|item_name|lore|rarity|attribute_modifiers))$/;
var WFTC_APOTH_SKIP = /^minecraft:(damage|max_damage|attribute_modifiers|tool|unbreakable|enchantments)$/;
function wftcKey(en) { return String($WftcReg.DATA_COMPONENT_TYPE.getKey(en.getKey())); }
// the leftover wear of an old structure tool, or -1 when the component is anything else
function wftcOldWear(key, en) {
  if (key !== 'minecraft:custom_data' || !en.getValue().isPresent()) return -1;
  var m = WFTC_OLD_WEAR.exec(String(en.getValue().get()));
  return m ? Number(m[1]) : -1;
}
var WFTC_WARNED = {};
function wftcWarnOnce(what, err) {   // failures used to be swallowed without a word
  if (WFTC_WARNED[what]) return;
  WFTC_WARNED[what] = true;
  console.warn('[wf_tool_convert] ' + what + ': ' + err);
}
// copy the components whose id passes keep() as they are, in Java. stack.set() goes through JSON in KubeJS and
// applyComponents() is hidden from scripts; patch() is KubeJS's own name for it.
function wftcCopy(from, to, keep) {
  to.patch(from.getComponentsPatch().forget(function (type) { return !keep(String($WftcReg.DATA_COMPONENT_TYPE.getKey(type))); }));
}
function wftcApoth(stack) {
  try {
    var it = stack.getComponentsPatch().entrySet().iterator(), any = false;
    while (it.hasNext()) {
      var en = it.next(), key = wftcKey(en);
      if (!WFTC_APOTH_OK.test(key) && wftcOldWear(key, en) < 0) return false;
      if (key.indexOf('apotheosis:') === 0) any = true;
    }
    return any;
  } catch (err) { wftcWarnOnce('apotheosis check', err); return false; }
}

function wftcPlain(stack) {
  try {
    var it = stack.getComponentsPatch().entrySet().iterator();
    while (it.hasNext()) {
      var en = it.next(), key = wftcKey(en);
      if (!WFTC_PLAIN[key] && wftcOldWear(key, en) < 0) return false;
    }
    return true;
  } catch (err) { wftcWarnOnce('plain check', err); return false; }
}

// boss = true (wf_apoth_boss_tools.js): bosses keep an above-steel equal for diamond / netherite
var WFTC_BOSS_TIER = { diamond: 'tconstruct:cobalt', netherite: 'tconstruct:hepatizon' };
function wftcConvert(stack, boss) {
  try {
    if (!stack || stack.isEmpty() || typeof wfTcTool !== 'function') return null;
    var id = String(stack.id), out = null;
    if (id !== 'minecraft:bow' && id !== 'minecraft:crossbow' && !WFTC_RE.test(id)) return null;
    var apoth = false;
    if (!wftcPlain(stack)) { if (!wftcApoth(stack)) return null; apoth = true; }
    if (id === 'minecraft:bow') out = wfTcTool('tconstruct:longbow', 'tconstruct:wood', 'tconstruct:wood');
    else if (id === 'minecraft:crossbow') out = wfTcTool('tconstruct:crossbow', 'tconstruct:wood', 'tconstruct:wood');
    else {
      var m = WFTC_RE.exec(id);
      if (!m) return null;
      out = wfTcTool(WFTC_KIND[m[2]], (boss === true && WFTC_BOSS_TIER[m[1]]) || WFTC_TIER[m[1]], 'tconstruct:wood');
    }
    if (!out) return null;
    try {
      wftcCopy(stack, out, function (key) { return key === 'minecraft:enchantments'; });
    } catch (err) { wftcWarnOnce('enchantments', err); }
    if (apoth) {
      stack.getComponentsPatch().entrySet().forEach(function (en) {
        var key = wftcKey(en);
        if (WFTC_APOTH_SKIP.test(key) || !en.getValue().isPresent() || wftcOldWear(key, en) >= 0) return;
        try { wfSetComp(out, en.getKey(), en.getValue().get()); } catch (err) {}
      });
    }
    try {
      var worn = stack.damageValue;
      stack.getComponentsPatch().entrySet().forEach(function (en) { worn = Math.max(worn, wftcOldWear(wftcKey(en), en)); });
      if (stack.maxDamage > 0 && out.maxDamage > 0 && worn > 0)
        out.setDamageValue(Math.min(out.maxDamage - 1, Math.floor(worn / stack.maxDamage * out.maxDamage)));
    } catch (err) { wftcWarnOnce('wear', err); }
    return out;
  } catch (err) { wftcWarnOnce('convert', err); return null; }
}

function wftcInventory(player) {
  var inv = player.inventory;
  for (var i = 0; i < inv.containerSize; i++) {
    var conv = wftcConvert(inv.getItem(i));
    if (conv) inv.setItem(i, conv);
  }
}
PlayerEvents.loggedIn(function (event) { wftcInventory(event.player); });
// event.slot is the inventory *menu* slot (hotbar = 36-44), not the Inventory index (hotbar = 0-8, 36-39 = armour).
// 2026-12-13: writing to it put the converted tool in the boots slot (deleting the boots) and left the vanilla tool
// in the hotbar. Convert in place by scanning the player's own inventory instead (same fix as wf_dup_convert.js).
PlayerEvents.inventoryChanged(function (event) {
  if (!wftcConvert(event.item)) return;
  try { wftcInventory(event.player); } catch (err) { wftcWarnOnce('inventory', err); }
});
// pre-filled structure containers: converted the moment someone opens them
PlayerEvents.chestOpened(function (event) {
  var inv;
  try { inv = event.inventory; } catch (err) { return; }
  if (!inv) return;
  try {
    for (var i = 0; i < inv.containerSize; i++) {
      var conv = wftcConvert(inv.getItem(i));
      if (conv) inv.setItem(i, conv);
    }
  } catch (err) { wftcWarnOnce('container', err); }
});
