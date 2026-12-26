// WF6: the Tinkers broad axe fells whole trees.
// Tinkers' own tree AOE only follows the exact block that was hit, only upward, and
// only short straight branches, so big Oh The Trees You'll Grow trees were left half
// standing (Ore Excavation's flood fill worked, which is why holding its key helped).
// One tick after the cut this clears every log still connected to it (diagonals, any
// log type, a few blocks below the cut too), with the tool's own loot context so
// drops and modifiers like autosmelt still apply, and charges 1 durability per log.
// Only trees with natural (non-persistent) leaves count, so builds are safe.
// Crouch to cut a single log.

const WFBA_TOOLS = { 'tconstruct:broad_axe': true }
const WFBA_MAX = 800        // most logs one cut may clear
const WFBA_RADIUS = 16      // horizontal reach from the cut
const WFBA_UP = 64
const WFBA_DOWN = 6
const WFBA_MIN_LEAVES = 4   // natural leaves needed to call it a tree

const WFBA_Block = Java.loadClass('net.minecraft.world.level.block.Block')
const WFBA_BlockTags = Java.loadClass('net.minecraft.tags.BlockTags')
const WFBA_Leaves = Java.loadClass('net.minecraft.world.level.block.LeavesBlock')
const WFBA_ToolStack = Java.loadClass('slimeknights.tconstruct.library.tools.nbt.ToolStack')
const WFBA_Damage = Java.loadClass('slimeknights.tconstruct.library.tools.helper.ToolDamageUtil')
const WFBA_Fake = Java.loadClass('net.neoforged.neoforge.common.util.FakePlayer')

const WFBA_busy = {}

// 12-19: state.is(TagKey) became ambiguous in Rhino (is(TagKey) vs is(HolderSet)) and threw on every break,
// so only Tinkers' own straight-up chop ran. Tags are matched by hand instead. Inside functions: var only
// (Rhino threw 'redeclaration of var' for a const inside the loop).
function wfbaHasTag(state, tag) {
  return state.getTags().anyMatch(t => tag.equals(t))
}

function wfbaIsLog(state) {
  return wfbaHasTag(state, WFBA_BlockTags.LOGS)
}

function wfbaNaturalLeaf(state) {
  if (!wfbaHasTag(state, WFBA_BlockTags.LEAVES)) return false
  if (state.hasProperty(WFBA_Leaves.PERSISTENT)) return !state.getValue(WFBA_Leaves.PERSISTENT)
  return true
}

// 12-19 (user: "it works but its missing pieces"): the tree is now mapped at the moment of the cut, while it is
// still whole. Mapping it a tick later missed every branch above the cut, because Tinkers' own tree chop had
// already taken out the trunk they hung from.
function wfbaScan(level, origin) {
  var ox = origin.x, oy = origin.y, oz = origin.z
  var seen = {}
  var queue = []
  var logs = []
  var leaves = 0
  var key = (x, y, z) => x + ',' + y + ',' + z
  seen[key(ox, oy, oz)] = true
  queue.push(origin)

  while (queue.length > 0 && logs.length < WFBA_MAX) {
    var p = queue.shift()
    for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) for (var dz = -1; dz <= 1; dz++) {
      if (dx == 0 && dy == 0 && dz == 0) continue
      var x = p.x + dx, y = p.y + dy, z = p.z + dz
      if (Math.abs(x - ox) > WFBA_RADIUS || Math.abs(z - oz) > WFBA_RADIUS) continue
      if (y > oy + WFBA_UP || y < oy - WFBA_DOWN) continue
      var k = key(x, y, z)
      if (seen[k]) continue
      seen[k] = true
      var np = p.offset(dx, dy, dz)
      var st = level.getBlockState(np)
      if (wfbaIsLog(st)) {
        logs.push(np)
        queue.push(np)
        if (logs.length >= WFBA_MAX) break
      } else if (wfbaNaturalLeaf(st)) {
        leaves++
      }
    }
  }

  if (logs.length == 0 || leaves < WFBA_MIN_LEAVES) return null
  return logs
}

function wfbaFell(level, player, logs) {
  var stack = player.mainHandItem
  if (!WFBA_TOOLS[String(stack.id)]) return
  var tool = WFBA_ToolStack.from(stack)
  if (tool.isBroken()) return

  // highest logs first so nothing is left floating if the axe breaks mid-tree
  logs.sort((a, b) => b.y - a.y)
  var cut = 0
  for (var li = 0; li < logs.length; li++) {
    var pos = logs[li]
    var st = level.getBlockState(pos)
    if (!wfbaIsLog(st)) continue
    var be = level.getBlockEntity(pos)
    WFBA_Block.dropResources(st, level, pos, be, player, stack)
    level.removeBlock(pos, false)
    if (cut % 4 == 0) level.levelEvent(2001, pos, WFBA_Block.getId(st))
    cut++
  }
  if (cut > 0) {
    player.causeFoodExhaustion(0.005 * cut)
    WFBA_Damage.damageAnimated(tool, cut, player)
  }
}

BlockEvents.broken(event => {
  var player = event.player
  if (!player || player instanceof WFBA_Fake) return
  if (player.isCreative() || player.isShiftKeyDown()) return
  if (!WFBA_TOOLS[String(player.mainHandItem.id)]) return
  var state = event.block.blockState
  if (!wfbaIsLog(state)) return
  var uuid = String(player.uuid)
  if (WFBA_busy[uuid]) return   // Tinkers' own AOE breaks fire this event too
  WFBA_busy[uuid] = true
  var level = event.level
  var origin = event.block.pos.immutable()
  var logs = null
  try { logs = wfbaScan(level, origin) } catch (e) { console.error('[wf_broad_axe_fell] ' + e) }
  if (!logs) { delete WFBA_busy[uuid]; return }
  event.server.scheduleInTicks(1, () => {
    try {
      wfbaFell(level, player, logs)
    } catch (e) {
      console.error('[wf_broad_axe_fell] ' + e)
    } finally {
      delete WFBA_busy[uuid]
    }
  })
})
