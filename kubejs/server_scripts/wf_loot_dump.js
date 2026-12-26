// WarFactions (WF6): one-off dump for the loot pass. When a world loads, writes every loot table except block drops
// (chests, mobs, fishing, archaeology, gifts...) as JSON to kubejs/exported/wf_loot_dump.json. Read-only.
// Set WF_LOOT_DUMP = false (or delete this file) once the dump exists. Rhino: var only.
var WF_LOOT_DUMP = false;   // done 2026-12-09: kubejs/exported/wf_loot_dump.json exists

ServerEvents.loaded(function (event) {
  if (!WF_LOOT_DUMP) return;
  try {
    var $Regs = Java.loadClass('net.minecraft.core.registries.Registries');
    var $RK = Java.loadClass('net.minecraft.resources.ResourceKey');
    var $LT = Java.loadClass('net.minecraft.world.level.storage.loot.LootTable');
    var $JsonOps = Java.loadClass('com.mojang.serialization.JsonOps');
    var server = event.server;
    var rr = server.reloadableRegistries();
    var ops = server.registryAccess().createSerializationContext($JsonOps.INSTANCE);
    var out = {}, n = 0, bad = 0;
    var it = rr.getKeys($Regs.LOOT_TABLE).iterator();
    while (it.hasNext()) {
      var rl = it.next(), id = String(rl);
      if (id.split(':')[1].indexOf('blocks/') === 0) continue;
      try {
        var table = rr.getLootTable($RK.create($Regs.LOOT_TABLE, rl));
        var res = $LT.DIRECT_CODEC.encodeStart(ops, table).result();
        if (res.isPresent()) { out[id] = JSON.parse(String(res.get().toString())); n++; } else bad++;
      } catch (e) { bad++; }
    }
    JsonIO.write('kubejs/exported/wf_loot_dump.json', { tables: out });
    console.info('[wf_loot_dump] wrote ' + n + ' loot tables (' + bad + ' could not be read)');
  } catch (err) {
    console.error('[wf_loot_dump] ' + err);
  }
});
