// WarFactions (WF6): stone Knights & Heraldry pieces are a joke set - you can wear them, but every stone piece on
// your armour slows you down (10% each, at most 55%: slow, not crawling). They protect next to nothing and break fast;
// their use is as the master for a gold cast (wf_kh_casting.js). Rhino: var only.
var WFS_MOD_ID = 'warfactions:stone_armor_slow';
var WFS_SLOTS = ['head', 'chest', 'legs', 'feet'];
var WFS_UNDER = null;

function wfsStonePieces(player) {
  var n = 0;
  if (WFS_UNDER === null) {
    try { WFS_UNDER = Java.loadClass('banduty.stoneycore.items.custom.armor.underarmor.SCUnderArmor'); } catch (e) { WFS_UNDER = false; }
  }
  WFS_SLOTS.forEach(function (slot) {
    var stack = player.getItemBySlot(slot);
    if (stack.isEmpty()) return;
    if (String(stack.id).indexOf('wf_knights:stone_') === 0) n++;
    if (!WFS_UNDER) return;
    try {
      WFS_UNDER.getArmorAttachments(stack).forEach(function (a) {
        if (String(a.id).indexOf('wf_knights:stone_') === 0) n++;
      });
    } catch (e) {}
  });
  return n;
}

PlayerEvents.tick(function (event) {
  var player = event.player;
  if (player.tickCount % 20 !== 0) return;
  var n = wfsStonePieces(player);
  var amount = -Math.min(0.55, n * 0.10);
  if (n === player.persistentData.getInt('wf_stone_pieces')) return;
  player.persistentData.putInt('wf_stone_pieces', n);
  try { player.removeAttribute('minecraft:generic.movement_speed', WFS_MOD_ID); } catch (e) {}
  if (n > 0) {
    try { player.modifyAttribute('minecraft:generic.movement_speed', WFS_MOD_ID, amount, 'add_multiplied_total'); }
    catch (e) { console.warn('[wf_stone_armor] ' + e); }
  }
});

// re-check after logging in or respawning (the modifier may not have survived)
PlayerEvents.loggedIn(function (event) { event.player.persistentData.putInt('wf_stone_pieces', -1); });
PlayerEvents.respawned(function (event) { event.player.persistentData.putInt('wf_stone_pieces', -1); });
