// WarFactions (WF6): goblin hunts on the quest board. The board's goblin contracts (kubejs/data/mebahelrpgrquest/
// quest_board_contracts: a hunt group and an elite contract, both sent to the goblin ruins) spawn plain Easy NPC orcs;
// this turns each one into a proper goblin in place (same entity, so the board keeps tracking it): the goblin preset's
// skin, name and AI, then wf_goblins.js's outfit (size, stats, junk gear). Roles: "Warchief" -> chieftain,
// "Bonecaller" -> shaman, the rest cutters (60%), archers (30%) or shamans (10%). An elite keeps the board's name and
// keeps its higher health. Uses WFGB_SNBT / wfgbOutfit from wf_goblins.js. Rhino: var only.
var $WgcCTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
var $WgcParser = Java.loadClass('net.minecraft.nbt.TagParser');
var $WgcAttr = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
var WGC_LOGGED = 0;

function wgcIsBoardTarget(e) {
  try { return typeof e['mebahelrpgrquest$isQuestThreatTarget'] === 'function' && e['mebahelrpgrquest$isQuestThreatTarget'](); }
  catch (err) { return false; }
}

function wgcRole(e) {
  var name = '';
  try { if (e.hasCustomName()) name = String(e.getCustomName().getString()); } catch (err) { }
  if (name.indexOf('Warchief') >= 0) return 'goblin_chieftain';
  if (name.indexOf('Bonecaller') >= 0) return 'goblin_shaman';
  var r = Math.random();
  return r < 0.6 ? 'goblin_cutter' : r < 0.9 ? 'goblin_archer' : 'goblin_shaman';
}

function wgcConvert(e) {
  if (typeof WFGB_SNBT === 'undefined' || typeof wfgbOutfit !== 'function') return;
  if (!e.isAlive() || String(e.persistentData.getString('wf_goblin'))) return;
  if (!wgcIsBoardTarget(e)) return;
  var role = wgcRole(e);
  var keepName = e.hasCustomName() ? e.getCustomName() : null;
  var boardHp = e.getMaxHealth();
  var tag = e.saveWithoutId(new $WgcCTag());
  var data = $WgcParser.parseTag(WFGB_SNBT[role]);
  data.remove('id');
  data.remove('PersistenceRequired');   // the board made it persistent: keep that
  if (keepName) data.remove('CustomName');
  tag.merge(data);
  e.load(tag);
  wfgbOutfit(e, role, Math.floor(Math.random() * 2000000000));
  e.persistentData.putBoolean('wf_gob_contract', true);
  try { e.setPersistenceRequired(); } catch (err) { }
  if (typeof WFGB !== 'undefined') WFGB[wfUuid(e)] = e;
  if (keepName) e.setCustomName(keepName);
  if (boardHp > e.getMaxHealth()) {                 // an elite keeps the board's health
    try { e.getAttribute($WgcAttr.MAX_HEALTH).setBaseValue(boardHp); e.setHealth(boardHp); } catch (err) { }
  }
  if (WGC_LOGGED++ < 10) console.info('[wf_goblin_contracts] board goblin -> ' + role + ' at ' + Math.floor(e.x) + ' ' + Math.floor(e.y) + ' ' + Math.floor(e.z));
}

EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (e.level.isClientSide() || String(e.type) !== 'easy_npc:orc') return;
  if (String(e.persistentData.getString('wf_goblin'))) return;
  // the board tags its target before adding it, but give it a tick in case
  e.server.scheduleInTicks(1, function () {
    try { wgcConvert(e); } catch (err) { console.warn('[wf_goblin_contracts] ' + err); }
  });
});
