// WarFactions (WF6): Mystical Agradditions gives its Tinkers materials a trait - Prosperous (inferium, prudentium,
// tertium, imperium, supremium) and Soul Siphoner (soulium) - but its 1.21 port never registers the two modifiers (its
// compat class is empty), so Tinkers dropped them ("missing modifier mysticalagradditions:prosperous" in the log).
// kubejs/data/mysticalagradditions/tinkering/modifiers/{prosperous,soul_siphoner}.json now define them (no modules, so
// they show on the tool with the mod's own name and description) and this script does what they did:
//   Prosperous     1% chance per level to drop a Prosperity Shard when the tool breaks a block or kills a mob
//   Soul Siphoner  kills fill Soul Jars in your inventory like a Soulium Dagger: 1 soul, +0.5 per extra level
// Tools built before this change get the traits when they're next changed at a station (Tinkers rebuilds the traits then).
// Rhino: var only.
var WFMT = {};
function wfmtJava() {
  if (WFMT.ok !== undefined) return WFMT.ok;
  try {
    var MID = Java.loadClass('slimeknights.tconstruct.library.modifiers.ModifierId');
    WFMT.TS = Java.loadClass('slimeknights.tconstruct.library.tools.nbt.ToolStack');
    WFMT.IMod = Java.loadClass('slimeknights.tconstruct.library.tools.item.IModifiable');
    WFMT.prosperous = MID.tryParse('mysticalagradditions:prosperous');
    WFMT.siphon = MID.tryParse('mysticalagradditions:soul_siphoner');
    WFMT.ok = true;
  } catch (e) { console.warn('[wf_ma_tinkers_traits] Tinkers setup failed: ' + e); WFMT.ok = false; }
  try {
    WFMT.Souls = Java.loadClass('com.blakebr0.mysticalagriculture.registry.MobSoulTypeRegistry');
    WFMT.SoulUtils = Java.loadClass('com.blakebr0.mysticalagriculture.api.util.MobSoulUtils');
    WFMT.Jar = Java.loadClass('com.blakebr0.mysticalagriculture.item.SoulJarItem');
  } catch (e2) { console.warn('[wf_ma_tinkers_traits] soul jars unavailable: ' + e2); }
  return WFMT.ok;
}

function wfmtLevel(stack, id) {
  if (!stack || stack.isEmpty() || !wfmtJava() || !(stack.item instanceof WFMT.IMod)) return 0;
  try { return WFMT.TS.from(stack).getModifiers().getLevel(id); } catch (e) { return 0; }
}

function wfmtShard() { return Item.of('mysticalagriculture:prosperity_shard'); }

BlockEvents.broken(function (event) {
  var p = event.player;
  if (!p || p.level.isClientSide()) return;
  var lv = wfmtLevel(p.getMainHandItem(), WFMT.prosperous);
  if (lv > 0 && Math.random() < 0.01 * lv) {
    try { event.block.popItem(wfmtShard()); } catch (e) { console.warn('[wf_ma_tinkers_traits] ' + e); }
  }
});

EntityEvents.death(function (event) {
  var e = event.entity;
  if (!e || e.level.isClientSide()) return;
  var p = wfGet(event.source, 'Entity', 'actual');
  if (!p || !p.isPlayer()) return;
  var tool = p.getMainHandItem();
  var lp = wfmtLevel(tool, WFMT.prosperous);
  if (lp > 0 && Math.random() < 0.01 * lp) {
    try { e.spawnAtLocation(wfmtShard()); } catch (x) { console.warn('[wf_ma_tinkers_traits] ' + x); }
  }
  var ls = wfmtLevel(tool, WFMT.siphon);
  if (ls <= 0 || !WFMT.Souls) return;
  try {
    var type = WFMT.Souls.getInstance().getMobSoulTypeByEntity(e);
    if (!type || !type.isEnabled()) return;
    var left = 1 + 0.5 * (ls - 1);
    var inv = p.getInventory();
    // jars already holding this soul first, like the dagger
    var jars = [];
    for (var i = 0; i < inv.getContainerSize(); i++) {
      var s = inv.getItem(i);
      if (!s.isEmpty() && s.item instanceof WFMT.Jar && WFMT.SoulUtils.canAddTypeToJar(s, type)) jars.push(s);
    }
    jars.sort(function (a, b) { return (WFMT.SoulUtils.getType(b) ? 1 : 0) - (WFMT.SoulUtils.getType(a) ? 1 : 0); });
    for (var j = 0; j < jars.length && left > 0; j++) left = WFMT.SoulUtils.addSoulsToJar(jars[j], type, left);
  } catch (x2) { console.warn('[wf_ma_tinkers_traits] soul siphon: ' + x2); }
});
