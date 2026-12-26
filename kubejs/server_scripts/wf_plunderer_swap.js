// WarFactions (WF6): Supplementaries' plunderer (galleon crews, and anything Integrated Villages / other structures place
// that uses it) keeps the plain illager model, because MCA Outlaws only re-skins the vanilla illagers. Swap every
// plunderer for a pillager as it enters the world - same spot, same gear, same name - so it shows up as an MCA outlaw.
// Runs for freshly generated ones and for ones already saved in loaded chunks. Rhino: var only.
var WFPL_OUTFITS = ['pirate_tier_1', 'pirate_tier_2', 'pirate_tier_3', 'corsair_tier_1', 'corsair_tier_2', 'deckhand',
  'sailor_red_tier_1', 'sailor_blue_tier_1', 'sailor_gray_tier_1', 'sailor_red_tier_2', 'sailor_blue_tier_2'];
var WFPL_SLOTS = ['mainhand', 'offhand', 'head', 'chest', 'legs', 'feet'];
EntityEvents.spawned('supplementaries:plunderer', function (event) {
  var e = event.entity;
  try {
    if (e.level.isClientSide()) return;
    var lvl = e.level;
    // swords and axes work too: wf_tweaks gives pillagers a melee goal when they hold anything but a crossbow
    var held = e.getItemBySlot('mainhand');
    var p = lvl.createEntity('minecraft:pillager');
    if (!p) return;
    // 12-19: getYRot()/getXRot() aren't visible to Rhino on this entity (every swap failed); the public fields are
    wfMoveTo(p, e.getX(), e.getY(), e.getZ(), e.yRotO, e.xRotO);
    WFPL_SLOTS.forEach(function (s) {
      try {
        var st = e.getItemBySlot(s);
        if (st && !st.isEmpty()) p.setItemSlot(s, st.copy());
      } catch (err) { }
    });
    if (!held || held.isEmpty()) p.setItemSlot('mainhand', Item.of('minecraft:crossbow'));
    // somewhat rarely (about 1 in 16) a flintlock on the belt (off hand): the AI can't fire it, it's loot
    if (Math.random() < 0.06 && Item.exists('irons_artifice:flintlock')) {
      p.setItemSlot('offhand', Item.of('irons_artifice:flintlock'));
      try { p.setDropChance('offhand', 1.0); } catch (err) { }
    }
    // Let's Forge Pirates outfit (the plunderer's own armour, if any, is replaced): one matching set per crew member
    try {
      var set = WFPL_OUTFITS[Math.floor(Math.random() * WFPL_OUTFITS.length)];
      var parts = { head: 'helmet', chest: 'chestplate', legs: 'leggings', feet: 'boots' };
      Object.keys(parts).forEach(function (s) {
        var id = 'lfpirates:' + set + '_' + parts[s];
        if (Item.exists(id)) { p.setItemSlot(s, Item.of(id)); try { p.setDropChance(s, 0.04); } catch (err) { } }
      });
    } catch (err) { }
    if (e.isPersistenceRequired()) p.setPersistenceRequired();
    if (e.hasCustomName()) p.setCustomName(e.getCustomName());
    p.persistentData.putBoolean('wf_from_plunderer', true);
    event.cancel();
    // add it a tick later: adding an entity from inside the join event (chunk loading) is unsafe
    e.server.scheduleInTicks(1, function () {
      try { lvl.addFreshEntity(p); } catch (err) { console.warn('[wf_plunderer_swap] add: ' + err); }
    });
  } catch (err) { console.warn('[wf_plunderer_swap] ' + err); }
});
