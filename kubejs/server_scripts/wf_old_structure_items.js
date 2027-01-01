// WarFactions (WF6), 2027-01-01 (user: 'Yep' to repairing them): Integrated Villages' buildings were saved with items from
// an older version of the game, so their enchanted books and potions keep what they are in leftover custom data
// ({StoredEnchantments:[...]}, {Potion:"..."}) that the game no longer reads: a book without an enchantment, an
// "uncraftable" potion where a water bottle should be. They get their real contents back when a player takes one, logs in
// with one or opens a chest holding one. Only items carrying nothing but that one leftover are touched.
// (Old tools: wf_tool_convert.js.) Rhino: var only, prefix WFOI.
var WFOI_BOOK = /^\{StoredEnchantments:\[((?:\{id:"[a-z0-9_.:\/-]+",lvl:\d+[bsL]?\},?)+)\]\}$/;
var WFOI_POTION = /^\{Potion:"([a-z0-9_.:\/-]+)"\}$/;
var WFOI_KIND = { 'minecraft:enchanted_book': 'book', 'minecraft:potion': 'potion', 'minecraft:splash_potion': 'potion',
  'minecraft:lingering_potion': 'potion', 'minecraft:tipped_arrow': 'potion' };
var $WfoiReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var WFOI_WARNED = {};
function wfoiWarnOnce(what, err) {
  if (WFOI_WARNED[what]) return;
  WFOI_WARNED[what] = true;
  console.warn('[wf_old_structure_items] ' + what + ': ' + err);
}

// the repaired stack, or null when there is nothing to repair
function wfoiRepair(stack) {
  if (!stack || stack.isEmpty()) return null;
  var id = String(stack.id), kind = WFOI_KIND[id];
  if (!kind) return null;
  var old = null;
  try {
    var patch = stack.getComponentsPatch();
    if (patch.size() !== 1) return null;
    var en = patch.entrySet().iterator().next();
    if (String($WfoiReg.DATA_COMPONENT_TYPE.getKey(en.getKey())) !== 'minecraft:custom_data' || !en.getValue().isPresent()) return null;
    old = String(en.getValue().get());
    var spec = null, m;
    if (kind === 'potion') {
      m = WFOI_POTION.exec(old);
      if (m) spec = id + '[minecraft:potion_contents={potion:"' + m[1] + '"}]';
    } else {
      m = WFOI_BOOK.exec(old);
      if (m) {
        var levels = [], re = /id:"([^"]+)",lvl:(\d+)/g, e;
        while ((e = re.exec(m[1])) !== null) levels.push('"' + e[1] + '":' + e[2]);
        spec = id + '[minecraft:stored_enchantments={levels:{' + levels.join(',') + '}}]';
      }
    }
    if (!spec) return null;
    var out = Item.of(spec, stack.count);
    return out && !out.isEmpty() && out.getComponentsPatch().size() > 0 ? out : null;
  } catch (err) { wfoiWarnOnce(id + ' ' + old, err); return null; }
}

function wfoiContainer(inv) {
  for (var i = 0; i < inv.containerSize; i++) {
    var fixed = wfoiRepair(inv.getItem(i));
    if (fixed) inv.setItem(i, fixed);
  }
}
PlayerEvents.loggedIn(function (event) { try { wfoiContainer(event.player.inventory); } catch (err) { wfoiWarnOnce('login', err); } });
// event.slot is a menu slot, not an inventory index: scan the inventory instead (see wf_tool_convert.js)
PlayerEvents.inventoryChanged(function (event) {
  if (!wfoiRepair(event.item)) return;
  try { wfoiContainer(event.player.inventory); } catch (err) { wfoiWarnOnce('inventory', err); }
});
PlayerEvents.chestOpened(function (event) {
  try { if (event.inventory) wfoiContainer(event.inventory); } catch (err) { wfoiWarnOnce('chest', err); }
});
