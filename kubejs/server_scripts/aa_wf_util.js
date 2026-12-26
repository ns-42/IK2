// WarFactions (WF6): small shared helpers for the pack's scripts (loaded first, "aa_" sorts ahead of "wf_").
// They exist because a few plain Java calls fail under this KubeJS/Rhino in some contexts (seen in logs/kubejs):
//  - level.getGameTime()  -> "Cannot find function getGameTime in object ServerLevel"
//  - mcaVillager.getUUID() -> "Cannot find function getUUID in object VillagerEntityMCA"
//  - entity.level() inside NativeEvents -> "property level ... is not a function, it is object"
//  - stack.set(type, value) for mod components -> KubeJS tries to turn the value into JSON ("Unsure how to convert")
// Each helper tries the direct call first and falls back, so it is safe wherever it's used. Rhino: var only.
var $WfuUUID = Java.loadClass('java.util.UUID');
var $WfuPatch = Java.loadClass('net.minecraft.core.component.DataComponentPatch');
var $WfuTyped = Java.loadClass('net.minecraft.core.component.TypedDataComponent');
var $WfuJsonOps = Java.loadClass('com.mojang.serialization.JsonOps');

// a no-arg Java accessor that this Rhino may expose as a property instead (level.players, vec.x)
function wfCall(o, name) {
  var v = o[name];
  return typeof v === 'function' ? o[name]() : v;
}

// a getter that this Rhino sometimes hides behind a bean property: wfGet(src, 'Entity') tries src.getEntity(),
// src.entity, then any extra property names given (KubeJS's own names, e.g. 'actual')
function wfGet(o, name) {
  if (o == null) return null;
  try { return o['get' + name](); } catch (x) { }
  var low = name.charAt(0).toLowerCase() + name.substring(1);
  try { var v = o[low]; if (v !== undefined && typeof v !== 'function') return v; } catch (x) { }
  for (var i = 2; i < arguments.length; i++) {
    try { var w = o[arguments[i]]; if (w !== undefined && typeof w !== 'function') return w; } catch (x) { }
  }
  return null;
}

function wfLevel(e) {
  try { var l = e.level; if (l != null && typeof l !== 'function') return l; } catch (x) { }
  try { return e.level(); } catch (x) { }
  try { return e.getLevel(); } catch (x) { }
  return null;
}

function wfGameTime(level) {
  try { return Number(level.getGameTime()); } catch (x) { }
  try { var t = level.gameTime; if (t != null && typeof t !== 'function') return Number(t); } catch (x) { }
  try { return Number(level.getLevelData().getGameTime()); } catch (x) { }
  try { return Number(level.levelData.gameTime); } catch (x) { }
  try { return Number(level.getServer().getTickCount()); } catch (x) { }
  return 0;
}

// the entity's UUID as a Java UUID (for Java APIs that take one)
function wfUuidObj(e) {
  try { return e.getUUID(); } catch (x) { }
  try { var u = e.uuid; if (u != null && typeof u !== 'function') return u; } catch (x) { }
  try { return $WfuUUID.fromString(String(e.getStringUUID())); } catch (x) { }
  try { return $WfuUUID.fromString(String(e.stringUUID)); } catch (x) { }
  return null;
}

// the entity's UUID as a JS string (for map keys); falls back to the entity id for this session
function wfUuid(e) {
  var u = wfUuidObj(e);
  if (u != null) return String(u);
  try { return 'id' + e.getId(); } catch (x) { return 'id?'; }
}

// place an entity (yaw/pitch are floats, which this Rhino sometimes won't match on moveTo)
function wfMoveTo(e, x, y, z, yaw, pitch) {
  x = Number(x); y = Number(y); z = Number(z); yaw = Number(yaw || 0); pitch = Number(pitch || 0);
  try { e.moveTo(x, y, z, yaw, pitch); return; } catch (err) { }
  try { e.moveTo(x, y, z); } catch (err) { try { e.setPos(x, y, z); } catch (err2) { } }
  try { e.setYRot(yaw); } catch (err) { }
  try { e.setYHeadRot(yaw); } catch (err) { }
}

// put a data component on a stack without KubeJS converting the value. KubeJS's own stack.set() turns the value
// into JSON first and can't do that for mod records (StoneyCore's UnderArmorContents), so this tries, in order:
// a typed patch, the value as a plain JS object (under-armor attachments), the component's codec to JSON, plain set.
var WFU_SET_WARNED = {};
function wfuWarnOnce(key, err) {
  if (WFU_SET_WARNED[key]) return;
  WFU_SET_WARNED[key] = true;
  console.warn('[aa_wf_util] set component (' + key + '): ' + err);
}
var $WfuKits = null;
try { $WfuKits = Java.loadClass('wf.tweaks.village.WfKits'); } catch (x) { }
// village gear handed to an MCA villager is lent: without MCA's own mark it piles up in his pockets and drops when he dies
function wfLend(stack) {
  try { if ($WfuKits && stack && !stack.isEmpty()) $WfuKits.lend(stack); } catch (x) { wfuWarnOnce('lend', x); }
  return stack;
}
function wfSetComp(stack, type, value) {
  if ($WfuKits) { try { if ($WfuKits.set(stack, type, value)) return true; } catch (x) { wfuWarnOnce('direct', x); } }
  try {
    var pb = $WfuPatch.builder();
    pb.set($WfuTyped.createUnchecked(type, value));
    stack.applyComponents(pb.build());
    return true;
  } catch (x) { wfuWarnOnce('typed', x); }
  try {
    if (value && value.getAttachments) {
      var list = [];
      value.getAttachments().forEach(function (a) {
        if (a && !a.isEmpty()) list.push({ id: String(a.id), count: Number(a.count) });
      });
      stack.set(type, { attachments: list });
      return true;
    }
  } catch (x) { wfuWarnOnce('attachments', x); }
  try {
    var ops = $WfuJsonOps.INSTANCE;
    try { ops = Utils.server.registryAccess().createSerializationContext($WfuJsonOps.INSTANCE); } catch (x2) { }
    var json = type.codec().encodeStart(ops, value).getOrThrow();
    stack.set(type, json);
    return true;
  } catch (x) { wfuWarnOnce('codec', x); }
  try { stack.set(type, value); return true; } catch (x) { wfuWarnOnce('plain', x); }
  return false;
}

// true only when the chunk at block x, z is fully generated and loaded; never waits. Use this before reading blocks, heights or
// biomes from a script: a script that waits for a chunk can freeze the game for good (2026-12-25).
function wfReady(level, x, z) {
  try { return !!level.getChunkSource().getChunkNow(Math.floor(x) >> 4, Math.floor(z) >> 4); } catch (x1) { return false; }
}
// the same for every chunk within r blocks
function wfReadyAround(level, x, z, r) {
  for (var cx = Math.floor(x - r) >> 4; cx <= Math.floor(x + r) >> 4; cx++)
    for (var cz = Math.floor(z - r) >> 4; cz <= Math.floor(z + r) >> 4; cz++)
      if (!wfReady(level, cx * 16, cz * 16)) return false;
  return true;
}
