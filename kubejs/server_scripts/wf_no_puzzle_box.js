// 2026-12-26 (user: "Remove the Mora Jai box from the game"): Starcatcher's puzzle box is gone.
//  - What was locked in it (rod skins, the old angler's letter) is caught as it is: kubejs/data/starcatcher (fish, treasures).
//  - Its advancements and loot pages are off, the item is hidden, and a box somebody still has turns into what was inside
//    (or a small prize, warfactions:gameplay/old_puzzle_box, if it was an ordinary one) as soon as it is in their pack.
// The rod skins fit the Hands-On rod: click its blank with the template while building it.   Rhino: var only, prefix Wfnb.
var WFNB_BOX = 'starcatcher:mora_jai_box';
var $WfnbTypes = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').DATA_COMPONENT_TYPE;
var $WfnbRL = Java.loadClass('net.minecraft.resources.ResourceLocation');

function wfnbInside(stack) {
  try {
    var type = $WfnbTypes.get($WfnbRL.parse('starcatcher:mora_jai_treasure'));
    var list = type ? stack.get(type) : null;
    if (list && list.size() > 0) { var out = list.get(0).toStack(); if (out && !out.isEmpty()) return out; }
  } catch (err) { console.warn('[wf_no_puzzle_box] ' + err); }
  return null;
}

if (Platform.isLoaded('starcatcher') && Item.exists(WFNB_BOX)) {
  ServerEvents.tags('item', function (event) { event.add('c:hidden_from_recipe_viewers', WFNB_BOX); });
  PlayerEvents.inventoryChanged(function (event) {
    if (!event.item || String(event.item.id) !== WFNB_BOX) return;
    var player = event.player, inv = player.inventory;
    player.server.scheduleInTicks(1, function () {
      for (var i = 0; i < inv.getContainerSize(); i++) {
        var st = inv.getItem(i);
        if (st.isEmpty() || String(st.id) !== WFNB_BOX) continue;
        var got = wfnbInside(st);
        inv.setItem(i, got ? got.copy() : Item.of('minecraft:air'));
        if (!got) player.server.runCommandSilent('loot give ' + player.username + ' loot warfactions:gameplay/old_puzzle_box');
      }
    });
  });
}
