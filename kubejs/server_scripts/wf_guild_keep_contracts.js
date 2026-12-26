// WarFactions (WF6), 2026-12-22: a taken board contract keeps its rank when you die.
// The jar wf_guild_hooks notes the rank of every contract you take (or "merchant" for a delivery off a Merchants' Board)
// in the player's NeoForge data as wf_cdiff/<contract id>. NeoForge drops that data on death, so after dying a hard
// contract paid the points of Mebahel's own (lower) roll, and a delivery paid adventurer points instead of
// Merchants' Guild rank. This carries the notes over to the new player object. Rhino: var only, prefix wfkc.
PlayerEvents.cloned(function (event) {
  try {
    var from = event.oldPlayer.getForgePersistentData(), to = event.player.getForgePersistentData();
    if (!from || !to) return;
    var keys = [];
    from.getAllKeys().forEach(function (k) { if (String(k).indexOf('wf_cdiff/') === 0) keys.push(String(k)); });
    for (var i = 0; i < keys.length; i++) if (!to.contains(keys[i])) to.putString(keys[i], from.getString(keys[i]));
  } catch (err) { console.warn('[wf_guild_keep_contracts] ' + err); }
});
