// WarFactions (WF6): villagers no longer hand out Mebahel quests or rumours (board contracts only).
// config/mebahelrpgrquest/mebahelrpgrquest_config.json sets villagerQuestChance / villagerRumorChance to 0, which stops
// new rolls, but villagers that rolled a quest earlier keep it (and the "!" over their head). This clears any quest or
// rumour a villager still carries as it loads into the world, and marks its roll as done so it never rolls again.
// Rhino: var only.
var WFNVQ_CLEARED = 0;

function wfnvqClear(e) {
  try {
    if (typeof e['mebahelrpgrquest$hasQuest'] !== 'function') return;
    var had = false;
    if (e['mebahelrpgrquest$hasQuest']()) { e['mebahelrpgrquest$setQuestId'](null); e['mebahelrpgrquest$setQuestClaimed'](false); had = true; }
    if (e['mebahelrpgrquest$hasRumor']()) { e['mebahelrpgrquest$setRumor'](null, null); had = true; }
    if (!e['mebahelrpgrquest$isQuestRollDone']()) e['mebahelrpgrquest$setQuestRollDone'](true);
    if (had && WFNVQ_CLEARED++ < 20) console.info('[wf_no_villager_quests] cleared a villager quest/rumour at ' + Math.floor(e.x) + ' ' + Math.floor(e.y) + ' ' + Math.floor(e.z));
  } catch (err) {
    if (WFNVQ_CLEARED >= 0) { console.warn('[wf_no_villager_quests] ' + err); WFNVQ_CLEARED = -1000000; }
  }
}

EntityEvents.spawned(function (event) {
  var e = event.entity;
  if (!e || e.level.isClientSide() || e.isPlayer()) return;   // players carry the interface too but not its quest methods
  if (typeof e['mebahelrpgrquest$hasQuest'] !== 'function') return;
  wfnvqClear(e);
});
