// WarFactions (WF6) 2026-12-13: memory. The game keeps every structure template it has ever placed in memory for the
// whole session (/wfmem: 2.37 million template blocks after 20 minutes - Dungeons Arise 1.16M, one Better Ocean
// Monuments template 608k). Every 5 minutes this drops them from the cache; a structure that generates again just
// reloads its template from the mod file (a moment on the worldgen thread). Pieces already being placed keep theirs.
// Rhino: var only.
var WFTC_INTERVAL = 6000;   // ticks (5 minutes)
var WFTC_IDS = null;

ServerEvents.tick(function (event) {
  var server = event.server;
  if (server.tickCount % WFTC_INTERVAL !== 0 || server.tickCount === 0) return;
  try {
    var mgr = server.getStructureManager();
    if (WFTC_IDS === null) {
      WFTC_IDS = [];
      var it = mgr.listTemplates().iterator();
      while (it.hasNext()) WFTC_IDS.push(it.next());
      console.info('[wf_template_cache] ' + WFTC_IDS.length + ' structure templates known');
    }
    for (var i = 0; i < WFTC_IDS.length; i++) mgr.remove(WFTC_IDS[i]);
  } catch (e) {
    console.warn('[wf_template_cache] ' + e);
    WFTC_INTERVAL = 2147483647;   // stop trying if this version doesn't allow it
  }
});
// Leaving the world: the saved ids were wrapped inside a tick call that holds the old world; drop them.
ServerEvents.unloaded(function (event) { WFTC_IDS = null; });
