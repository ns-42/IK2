// WarFactions (IK2) 12-17: Tinkers' Ponder (Chemiofitor, MIT licence, 1.20.1 Forge) ported to PonderJS.
// Scenes, timings and text follow the original mod; structures are its own files in kubejs/assets/kubejs/ponder/tinkers/.
// Rhino: var only, names prefixed tp/$Tp to stay unique across scripts.
var $TpDir = Java.loadClass('net.minecraft.core.Direction');
var $TpPal = Java.loadClass('net.createmod.ponder.api.PonderPalette');
var $TpPoint = Java.loadClass('net.createmod.catnip.math.Pointing');
var $TpFS = Java.loadClass('net.neoforged.neoforge.fluids.FluidStack');
var $TpAct = Java.loadClass('net.neoforged.neoforge.fluids.capability.IFluidHandler$FluidAction');
var $TpCaps = Java.loadClass('net.neoforged.neoforge.capabilities.Capabilities');
var $TpReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $TpRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var $TpStack = Java.loadClass('net.minecraft.world.item.ItemStack');
var $TpProps = Java.loadClass('net.minecraft.world.level.block.state.properties.BlockStateProperties');
var $TpParticles = Java.loadClass('net.minecraft.core.particles.ParticleTypes');
var $TpBlockPos = Java.loadClass('net.minecraft.core.BlockPos');
var $TpTankItem = Java.loadClass('slimeknights.tconstruct.smeltery.item.TankItem');
var $TpCanItem = Java.loadClass('slimeknights.tconstruct.smeltery.item.CopperCanItem');
var $TpMelterBlock = Java.loadClass('slimeknights.tconstruct.smeltery.block.controller.MelterBlock');
var $TpControllerBlock = Java.loadClass('slimeknights.tconstruct.smeltery.block.controller.ControllerBlock');
var $TpCastingBlock = Java.loadClass('slimeknights.tconstruct.smeltery.block.AbstractCastingBlock');
var $TpBE = 'slimeknights.tconstruct.smeltery.block.entity.';
var $TpTankBE = Java.loadClass($TpBE + 'component.TankBlockEntity');
var $TpMelterBE = Java.loadClass($TpBE + 'controller.MelterBlockEntity');
var $TpAlloyerBE = Java.loadClass($TpBE + 'controller.AlloyerBlockEntity');
var $TpTableBE = Java.loadClass($TpBE + 'CastingBlockEntity$Table');
var $TpBasinBE = Java.loadClass($TpBE + 'CastingBlockEntity$Basin');
var $TpFaucetBE = Java.loadClass($TpBE + 'FaucetBlockEntity');
var $TpChannelBE = Java.loadClass($TpBE + 'ChannelBlockEntity');
var $TpCastTankBE = Java.loadClass($TpBE + 'CastingTankBlockEntity');
var $TpProxyBE = Java.loadClass($TpBE + 'ProxyTankBlockEntity');
var $TpDuctBE = Java.loadClass($TpBE + 'component.DuctBlockEntity');
var $TpCannonBE = Java.loadClass($TpBE + 'FluidCannonBlockEntity');

function tpFluid(id) { return $TpReg.FLUID.get($TpRL.parse(id)); }
function tpItem(id) { return new $TpStack($TpReg.ITEM.get($TpRL.parse(id))); }
function tpFluidCap(be) { return be.getLevel().getCapability($TpCaps.FluidHandler.BLOCK, be.getBlockPos(), null); }
function tpItemCap(be) { return be.getLevel().getCapability($TpCaps.ItemHandler.BLOCK, be.getBlockPos(), null); }

// --- helpers from the original TinkersPonder / SceneHelper ---
function tpInit(scene, util, size, zoom) {
  scene.configureBasePlate(0, 0, size);
  scene.scaleSceneView(zoom);
  scene.world.showSection(util.select.layer(0), $TpDir.UP);
}
function tpRotate(scene, idle, angle) { scene.rotateCameraY(angle); scene.idle(idle); }
function tpRotateAround(scene, total, angle) {
  var steps = Math.floor(360 / angle), per = Math.floor(total / steps);
  for (var i = 0; i < steps; i++) tpRotate(scene, per, angle);
}
function tpFill(scene, pos, cls, fluid, amt) {
  scene.world.modifyBlockEntity(pos, cls, function (be) { var h = tpFluidCap(be); if (h) h.fill(new $TpFS(fluid, amt), $TpAct.EXECUTE); });
}
function tpDrain(scene, pos, cls, fluid, amt) {
  scene.world.modifyBlockEntity(pos, cls, function (be) {
    var h = tpFluidCap(be); if (!h) return;
    if (fluid) h.drain(new $TpFS(fluid, amt), $TpAct.EXECUTE); else h.drain(amt, $TpAct.EXECUTE);
  });
}
function tpFaucetOn(scene, pos, fluid, amt) { scene.world.modifyBlockEntity(pos, $TpFaucetBE, function (be) { be.onActivationPacket(new $TpFS(fluid, amt), true); }); }
function tpFaucetOff(scene, pos) { scene.world.modifyBlockEntity(pos, $TpFaucetBE, function (be) { be.onActivationPacket($TpFS.EMPTY, false); }); }
function tpSimulateCasting(scene, faucet, table, source, fluid, amt, times, idle, cls) {
  for (var i = 0; i < times; i++) {
    tpFaucetOn(scene, faucet, fluid, amt);
    tpDrain(scene, source, cls, fluid, amt);
    tpFill(scene, table, $TpTableBE, fluid, amt);
    scene.idle(idle);
  }
  tpFaucetOff(scene, faucet);
}
function tpWallLayer(a, b, y, corners) {
  var x0 = Math.min(a.getX(), b.getX()), x1 = Math.max(a.getX(), b.getX());
  var z0 = Math.min(a.getZ(), b.getZ()), z1 = Math.max(a.getZ(), b.getZ());
  var out = [];
  for (var x = corners ? x0 : x0 + 1; x <= (corners ? x1 : x1 - 1); x++) { out.push(new $TpBlockPos(x, y, z0)); out.push(new $TpBlockPos(x, y, z1)); }
  for (var z = z0 + 1; z <= z1 - 1; z++) { out.push(new $TpBlockPos(x0, y, z)); out.push(new $TpBlockPos(x1, y, z)); }
  return out;
}
function tpShowWalls(scene, util, a, b, yFrom, yTo, dir, corners) {
  for (var y = yFrom; y <= yTo; y++) {
    tpWallLayer(a, b, y, corners).forEach(function (p) { scene.world.showSection(util.select.position(p), dir); scene.idle(1); });
  }
}
function tpTankStack(blockId, fluidId, amt) { return $TpTankItem.setTank(tpItem(blockId), new $TpFS(tpFluid(fluidId), amt)); }
function tpChannelCasting(scene, util, faucet, channel, table, basin, fluid) {
  scene.showControls(20, util.vector.centerOf(faucet), 'right').rightClick();
  scene.idle(15);
  tpFaucetOn(scene, faucet, fluid, 30);
  scene.idle(1);
  scene.world.modifyBlockEntity(channel, $TpChannelBE, function (be) {
    be.updateFluidTo(new $TpFS(fluid, 30)); be.setFlow($TpDir.NORTH, true); be.setFlow($TpDir.SOUTH, true);
  });
  var tableFull = false, basinFull = false;
  for (var i = 0; i < 27; i++) {
    if (!tableFull) {
      tpFill(scene, table, $TpTableBE, fluid, 30);
      if (i == 2) { tableFull = true; scene.world.modifyBlockEntity(channel, $TpChannelBE, function (be) { be.setFlow($TpDir.SOUTH, false); }); }
    }
    if (!basinFull) {
      tpFill(scene, basin, $TpBasinBE, fluid, 30);
      if (i == 26) { basinFull = true; scene.world.modifyBlockEntity(channel, $TpChannelBE, function (be) { be.setFlow($TpDir.NORTH, false); }); }
    }
    scene.idle(5);
  }
  tpFaucetOff(scene, faucet);
}
function tpShootCannon(scene, pos, fluid, p1, p2) {
  scene.world.modifyBlockEntity(pos, $TpCannonBE, function (be) {
    be.getTank().setFluid(new $TpFS(fluid, 1500));
    var lvl = be.getLevel(); if (!lvl) return;
    var f = be.getBlockState().getValue($TpProps.FACING);
    var sx = f.getStepX(), sy = f.getStepY(), sz = f.getStepZ(), r = lvl.getRandom();
    var x = pos.getX() + 0.5 + sx * 0.6, y = pos.getY() + 0.5 + sy * 0.6, z = pos.getZ() + 0.5 + sz * 0.6;
    for (var i = 0; i < 15; i++) {
      var ox = sx != 0 ? 0 : (r.nextDouble() - 0.5) * 0.3, oy = sy != 0 ? 0 : (r.nextDouble() - 0.5) * 0.3, oz = sz != 0 ? 0 : (r.nextDouble() - 0.5) * 0.3;
      lvl.addParticle(p1, x + ox, y + oy, z + oz, sx * 0.3 + (r.nextDouble() - 0.5) * 0.1, sy * 0.3 + (r.nextDouble() - 0.5) * 0.1, sz * 0.3 + (r.nextDouble() - 0.5) * 0.1);
    }
    for (var j = 0; j < 8; j++) {
      lvl.addParticle(p2, x + (r.nextDouble() - 0.5) * 0.3, y + (r.nextDouble() - 0.5) * 0.3, z + (r.nextDouble() - 0.5) * 0.3,
        sx * 0.15 + (r.nextDouble() - 0.5) * 0.05, sy * 0.15 + (r.nextDouble() - 0.5) * 0.05, sz * 0.15 + (r.nextDouble() - 0.5) * 0.05);
    }
  });
}
function tpText(scene, dur, text, vec, color, key) {
  var t = vec ? scene.text(dur, text, vec).placeNearTarget() : scene.text(dur, text);
  t.colored(color);
  if (key) t.attachKeyFrame();
  return t;
}

// --- scenes ---
function tpMelterBuilding(scene, util) {
  tpInit(scene, util, 5, 0.9);
  var mid = util.select.fromTo(2, 1, 2, 2, 2, 2), left = util.select.fromTo(1, 1, 2, 1, 2, 2), right = util.select.fromTo(3, 1, 2, 3, 2, 2);
  var melter = util.grid.at(2, 2, 2), heater = melter.below();
  scene.idle(5);
  scene.world.showSection(util.select.position(heater), $TpDir.DOWN);
  scene.idle(5);
  scene.world.showSection(util.select.position(melter), $TpDir.DOWN);
  scene.idle(20);
  scene.overlay.showOutline($TpPal.GREEN, mid, mid, 80);
  scene.idle(25);
  tpText(scene, 40, 'The Melter is your first device as a tinker', util.vector.topOf(melter), $TpPal.GREEN, true);
  scene.idle(25);
  tpText(scene, 40, 'It requires a heater for heat', util.vector.blockSurface(heater, $TpDir.WEST), $TpPal.MEDIUM, false);
  scene.idle(60);
  tpText(scene, 40, 'The Heater needs fuel to work', util.vector.blockSurface(heater, $TpDir.WEST), $TpPal.MEDIUM, true);
  scene.idle(45);
  scene.showControls(20, util.vector.blockSurface(heater, $TpDir.NORTH), 'right').withItem('minecraft:coal');
  scene.world.modifyBlock(heater, function (s) { return s.setValue($TpControllerBlock.ACTIVE, true); }, false);
  scene.idle(40);
  tpText(scene, 40, 'Or you can use fuel tank', util.vector.blockSurface(heater, $TpDir.WEST), $TpPal.GREEN, true);
  scene.idle(25);
  scene.world.destroyBlock(heater);
  scene.idle(5);
  scene.world.setBlock(heater, $TpReg.BLOCK.get($TpRL.parse('tconstruct:seared_fuel_tank')).defaultBlockState(), false);
  scene.idle(30);
  scene.showControls(20, util.vector.blockSurface(heater, $TpDir.NORTH), 'right').rightClick().withItem('minecraft:lava_bucket');
  tpFill(scene, heater, $TpTankBE, tpFluid('minecraft:lava'), 4000);
  tpText(scene, 25, 'Also, don\u2019t forget to add fuel such as Lava', util.vector.blockSurface(heater, $TpDir.WEST), $TpPal.MEDIUM, true);
  scene.idle(60);
  tpText(scene, 20, 'Finally, install the casting parts', util.vector.blockSurface(melter, $TpDir.UP), $TpPal.MEDIUM, true);
  scene.idle(30);
  scene.world.showSection(left, $TpDir.DOWN);
  scene.idle(5);
  scene.world.showSection(right, $TpDir.DOWN);
  scene.idle(40);
  scene.markAsFinished();
}

function tpMelterUsing(scene, util) {
  tpInit(scene, util, 5, 0.9);
  var table = util.grid.at(1, 1, 2), other = util.grid.at(3, 1, 2), melter = util.grid.at(2, 2, 2);
  var gold = tpFluid('tconstruct:molten_gold');
  scene.idle(5);
  scene.world.showSection(util.select.fromTo(other, table.above()), $TpDir.DOWN);
  scene.idle(10);
  tpText(scene, 20, 'Melting to get molten material', util.vector.blockSurface(melter, $TpDir.UP), $TpPal.MEDIUM, true);
  scene.idle(30);
  var ore = scene.world.createItemEntity(melter.above().getCenter(), util.vector.of(0, 0.1, 0), tpItem('minecraft:raw_gold'));
  scene.idle(10);
  scene.world.modifyEntity(ore, function (e) { e.discard(); });
  scene.world.modifyBlockEntity(melter, $TpMelterBE, function (be) { var h = tpItemCap(be); if (h) h.insertItem(0, tpItem('minecraft:raw_gold'), false); });
  scene.world.modifyBlock(melter, function (s) { return s.setValue($TpMelterBlock.ACTIVE, true); }, false);
  scene.idle(10);
  tpText(scene, 20, 'Waiting to melt', util.vector.blockSurface(melter, $TpDir.NORTH), $TpPal.MEDIUM, true);
  scene.idle(80);
  scene.world.modifyBlockEntity(melter, $TpMelterBE, function (be) { var h = tpItemCap(be); if (h) h.extractItem(0, 1, false); });
  tpFill(scene, melter, $TpMelterBE, gold, 120);
  scene.world.modifyBlock(melter, function (s) { return s.setValue($TpMelterBlock.ACTIVE, false); }, false);
  scene.idle(20);
  tpText(scene, 35, 'Right Click faucet to cast', util.vector.blockSurface(table.above(), $TpDir.EAST), $TpPal.MEDIUM, true);
  scene.idle(55);
  scene.showControls(20, util.vector.blockSurface(table.above(), $TpDir.EAST), 'right').rightClick();
  tpSimulateCasting(scene, table.above(), table, melter, gold, 30, 4, 5, $TpMelterBE);
  scene.idle(50);
  scene.world.modifyBlockEntity(table, $TpTableBE, function (be) { be.setItem(1, $TpStack.EMPTY); });
  scene.idle(60);
  scene.markAsFinished();
}

function tpAlloyer(scene, util) {
  tpInit(scene, util, 5, 0.9);
  var tank = util.grid.at(2, 1, 2), alloyer = util.grid.at(2, 2, 2), east = alloyer.east(), west = alloyer.west();
  var core = util.select.fromTo(tank, alloyer);
  scene.idle(5);
  scene.world.showSection(core, $TpDir.NORTH);
  scene.idle(20);
  scene.overlay.showOutline($TpPal.GREEN, core, core, 130);
  tpText(scene, 35, 'The Alloyer is very similar to The Melter', util.vector.topOf(alloyer), $TpPal.GREEN, true);
  scene.idle(45);
  tpText(scene, 35, 'This is a specialized device for making alloys', util.vector.topOf(alloyer), $TpPal.GREEN, true);
  scene.idle(95);
  scene.world.showSection(util.select.position(east), $TpDir.NORTH);
  scene.world.showSection(util.select.position(west), $TpDir.NORTH);
  var sides = util.select.fromTo(east, west);
  scene.idle(35);
  scene.overlay.showOutline($TpPal.GREEN, sides, sides, 50);
  tpText(scene, 35, 'Place containers on sides of Alloyer', util.vector.topOf(alloyer), $TpPal.GREEN, true);
  scene.idle(70);
  tpText(scene, 25, 'Add fuel with proper temperature', util.vector.blockSurface(tank, $TpDir.NORTH), $TpPal.GREEN, true);
  scene.idle(30);
  scene.showControls(20, util.vector.blockSurface(tank, $TpDir.NORTH), 'right').rightClick().withItem('tconstruct:blazing_blood_bucket');
  tpFill(scene, tank, $TpTankBE, tpFluid('tconstruct:blazing_blood'), 4000);
  scene.idle(5);
  var many = tpFluid('tconstruct:molten_manyullyn');
  for (var i = 0; i < 12; i++) {
    tpDrain(scene, east, $TpTankBE, null, 270);
    tpDrain(scene, west, $TpTankBE, null, 90);
    tpFill(scene, alloyer, $TpAlloyerBE, many, 360);
    scene.idle(5);
  }
  scene.idle(25);
  scene.addLazyKeyframe();
  tpText(scene, 35, 'Then it will automatically make alloys', util.vector.topOf(alloyer), $TpPal.GREEN, false);
  scene.idle(105);
  scene.markAsFinished();
}

function tpHeater(scene, util) {
  tpInit(scene, util, 5, 0.9);
  var heater = util.grid.at(2, 1, 2), east = heater.above().east(), west = heater.above().west();
  var row = util.select.fromTo(west.below(), east);
  scene.idle(5);
  scene.world.showSection(util.select.position(heater), $TpDir.NORTH);
  scene.idle(15);
  tpText(scene, 35, 'The Heater can burn solid fuel to provide a temperature of 800\u2103', util.vector.topOf(heater), $TpPal.GREEN, true);
  scene.idle(60);
  scene.world.destroyBlock(heater);
  scene.idle(15);
  scene.world.showSection(row, $TpDir.NORTH);
  scene.idle(20);
  scene.addLazyKeyframe();
  scene.showControls(20, util.vector.blockSurface(east.below(), $TpDir.NORTH), 'right').withItem('minecraft:coal');
  scene.showControls(20, util.vector.blockSurface(west.below(), $TpDir.NORTH), 'right').withItem('minecraft:coal');
  scene.idle(60);
  scene.markAsFinished();
}

function tpCasting(scene, util) {
  tpInit(scene, util, 5, 0.9);
  var t1 = util.grid.at(2, 1, 1), tableS = util.grid.at(3, 1, 3), tableW = util.grid.at(1, 1, 3), basinE = util.grid.at(3, 1, 1), basinW = util.grid.at(1, 1, 1);
  var drain = util.grid.at(2, 2, 2), iron = tpFluid('tconstruct:molten_iron');
  scene.idle(5);
  scene.world.showSection(util.select.fromTo(t1, drain), $TpDir.NORTH);
  scene.idle(40);
  scene.addLazyKeyframe();
  scene.showControls(20, util.vector.centerOf(t1.above()), 'right').rightClick();
  scene.idle(5);
  for (var i = 0; i < 4; i++) { tpFaucetOn(scene, t1.above(), iron, 30); tpFill(scene, t1, $TpTableBE, iron, 30); scene.idle(5); }
  scene.idle(10);
  tpFaucetOff(scene, t1.above());
  scene.idle(60);
  scene.world.destroyBlock(t1);
  scene.world.destroyBlock(t1.above());
  scene.idle(15);
  scene.world.showSection(util.select.fromTo(tableS.above(), basinW), $TpDir.NORTH);
  scene.idle(5);
  tpRotate(scene, 15, 90);
  scene.idle(15);
  scene.addLazyKeyframe();
  tpChannelCasting(scene, util, drain.east(), drain.east().below(), tableS, basinE, iron);
  scene.idle(200);
  scene.addLazyKeyframe();
  tpRotate(scene, 15, -180);
  scene.idle(15);
  tpText(scene, 240, 'Scorched casting containers must be used with casts', null, $TpPal.MEDIUM, true);
  scene.idle(45);
  scene.showControls(20, util.vector.topOf(tableW), 'right').withItem('tconstruct:ingot_cast').rightClick();
  scene.showControls(20, util.vector.topOf(basinW), 'right').withItem('tconstruct:gold_platform').rightClick();
  scene.world.modifyBlockEntity(tableW, $TpTableBE, function (be) { be.setItem(0, tpItem('tconstruct:ingot_cast')); });
  scene.world.modifyBlock(tableW, function (s) { return s.setValue($TpCastingBlock.HAS_ITEM, true); }, false);
  scene.world.modifyBlockEntity(basinW, $TpBasinBE, function (be) { be.setItem(0, tpItem('tconstruct:gold_platform')); });
  scene.world.modifyBlock(basinW, function (s) { return s.setValue($TpCastingBlock.HAS_ITEM, true); }, false);
  scene.idle(45);
  tpChannelCasting(scene, util, drain.west(), drain.west().below(), tableW, basinW, iron);
  scene.idle(200);
  scene.addLazyKeyframe();
  scene.idle(60);
  scene.markAsFinished();
}

function tpSandCasting(scene, util) {
  tpInit(scene, util, 5, 0.9);
  var table = util.grid.at(2, 1, 1), top = util.grid.at(2, 2, 2), iron = tpFluid('tconstruct:molten_iron');
  scene.idle(5);
  scene.world.showSection(util.select.fromTo(table, top), $TpDir.NORTH);
  scene.idle(15);
  tpText(scene, 55, 'Sand Cast can only be used once', util.vector.topOf(table), $TpPal.GREEN, true);
  scene.idle(60);
  tpText(scene, 35, 'Right Click with item to make shape', util.vector.topOf(table), $TpPal.GREEN, false);
  scene.idle(55);
  scene.showControls(20, util.vector.topOf(table), 'down').rightClick().withItem('minecraft:brick');
  scene.idle(5);
  scene.world.modifyBlockEntity(table, $TpTableBE, function (be) { be.setItem(0, tpItem('tconstruct:ingot_sand_cast')); be.setItem(1, tpItem('minecraft:brick')); });
  scene.idle(25);
  scene.showControls(20, util.vector.topOf(table), 'down').rightClick();
  scene.idle(5);
  scene.world.modifyBlockEntity(table, $TpTableBE, function (be) { be.setItem(1, $TpStack.EMPTY); });
  scene.idle(25);
  scene.addLazyKeyframe();
  scene.showControls(20, util.vector.centerOf(table.above()), 'right').rightClick();
  scene.idle(5);
  tpFaucetOn(scene, table.above(), iron, 30);
  scene.idle(5);
  for (var i = 0; i < 3; i++) { tpFill(scene, table, $TpTableBE, iron, 30); scene.idle(5); }
  tpFaucetOff(scene, table.above());
  scene.idle(60);
  scene.markAsFinished();
}

function tpTank(scene, util) {
  tpInit(scene, util, 5, 0.9);
  var gauge = util.grid.at(2, 1, 1), tank = util.grid.at(2, 1, 3), proxy = util.grid.at(1, 1, 2), castTank = util.grid.at(3, 1, 2);
  var full = function () { return tpTankStack('tconstruct:seared_ingot_tank', 'tconstruct:molten_iron', 4000); };
  scene.idle(10);
  scene.world.showSection(util.select.layer(1), $TpDir.NORTH);
  scene.idle(15);
  tpText(scene, 45, "Tinker's fluid containers roughly divided into 4 categories", null, $TpPal.MEDIUM, false);
  scene.idle(55);
  scene.overlay.showOutline($TpPal.GREEN, gauge, util.select.position(gauge), 50);
  tpText(scene, 55, 'Gauge: holds 48 ingots of fluid, retains liquid when broken', util.vector.topOf(gauge), $TpPal.GREEN, true);
  scene.idle(60);
  tpRotate(scene, 35, 180);
  scene.overlay.showOutline($TpPal.GREEN, tank, util.select.position(tank), 50);
  tpText(scene, 55, 'Tank: holds 48 ingots of fluid, retains liquid when broken', util.vector.topOf(tank), $TpPal.GREEN, true);
  scene.idle(60);
  tpRotate(scene, 35, -90);
  scene.overlay.showOutline($TpPal.GREEN, castTank, util.select.position(castTank), 50);
  tpText(scene, 55, 'Casting Tank: interacts with items, retains liquid when broken', util.vector.topOf(castTank), $TpPal.GREEN, true);
  scene.idle(75);
  scene.world.modifyBlockEntity(castTank, $TpCastTankBE, function (be) { be.getTank().setFluid(new $TpFS(tpFluid('tconstruct:molten_iron'), 4000)); });
  scene.idle(30);
  scene.showControls(20, util.vector.topOf(castTank), 'down').withItem('tconstruct:seared_ingot_tank').rightClick();
  scene.world.modifyBlockEntity(castTank, $TpCastTankBE, function (be) { be.getTank().setFluid($TpFS.EMPTY); be.setItem(1, full()); });
  scene.idle(30);
  tpRotate(scene, 35, 180);
  scene.overlay.showOutline($TpPal.GREEN, proxy, util.select.position(proxy), 50);
  tpText(scene, 55, 'Proxy Tank: interacts with items, agents item inside', util.vector.topOf(proxy), $TpPal.GREEN, true);
  scene.idle(75);
  scene.showControls(20, util.vector.topOf(proxy), 'down').withItem('tconstruct:seared_ingot_tank').rightClick();
  scene.world.modifyBlockEntity(proxy, $TpProxyBE, function (be) { be.getItemTank().setStack(full()); });
  scene.idle(60);
  scene.markAsFinished();
}

function tpCannon(scene, util) {
  tpInit(scene, util, 5, 0.9);
  var lavaC = util.grid.at(1, 1, 2), waterC = util.grid.at(3, 1, 2);
  scene.idle(15);
  scene.world.showSection(util.select.fromTo(waterC, waterC.above()), $TpDir.NORTH);
  scene.world.showSection(util.select.fromTo(lavaC, lavaC.above()), $TpDir.NORTH);
  scene.idle(30);
  scene.world.modifyBlockEntity(lavaC, $TpCannonBE, function (be) { be.getTank().setFluid(new $TpFS(tpFluid('minecraft:lava'), 2000)); });
  scene.world.modifyBlockEntity(waterC, $TpCannonBE, function (be) { be.getTank().setFluid(new $TpFS(tpFluid('minecraft:water'), 2000)); });
  scene.idle(20);
  tpText(scene, 55, 'Fluid Cannon can shoot fluid and different fluids have different effects', null, $TpPal.BLUE, true);
  scene.idle(60);
  tpText(scene, 35, "Check the Tinker's Guide for specific fluid effects", null, $TpPal.BLUE, true);
  scene.idle(15);
  scene.world.modifyBlock(lavaC.above(), function (s) { return s.setValue($TpProps.POWERED, true); }, false);
  scene.world.modifyBlock(waterC.above(), function (s) { return s.setValue($TpProps.POWERED, true); }, false);
  scene.idle(10);
  scene.effects.indicateRedstone(lavaC.above());
  scene.effects.indicateRedstone(waterC.above());
  scene.idle(15);
  tpShootCannon(scene, lavaC, tpFluid('minecraft:lava'), $TpParticles.LAVA, $TpParticles.SMOKE);
  tpShootCannon(scene, waterC, tpFluid('minecraft:water'), $TpParticles.SPLASH, $TpParticles.CLOUD);
  scene.idle(50);
  scene.markAsFinished();
}

function tpSmelteryBuilding(scene, util) {
  tpInit(scene, util, 9, 0.6);
  var center = util.grid.at(4, 1, 4), ctrl = util.grid.at(4, 2, 2);
  var floor = util.select.fromTo(5, 1, 3, 3, 1, 5), shell = util.select.fromTo(6, 1, 2, 2, 2, 6), front = util.select.fromTo(5, 2, 2, 3, 2, 2);
  var tankSel = util.select.position(5, 2, 2), ctrlSel = util.select.position(4, 2, 2), drainSel = util.select.position(3, 2, 2);
  scene.idle(5);
  scene.world.showSection(floor, $TpDir.DOWN);
  scene.idle(20);
  scene.overlay.showOutline($TpPal.GREEN, floor, floor, 100);
  tpText(scene, 35, 'The bottom of the Smeltery is a rectangle composed of seared blocks', util.vector.topOf(center), $TpPal.GREEN, true);
  scene.idle(50);
  tpText(scene, 35, 'The maximum size of a rectangle is 14x14 blocks', util.vector.topOf(center), $TpPal.GREEN, false);
  scene.idle(100);
  scene.world.showSection(front, $TpDir.SOUTH);
  scene.idle(20);
  scene.overlay.showOutline($TpPal.BLUE, ctrlSel, ctrlSel, 30);
  tpText(scene, 35, 'You need to place a controller outside the second layer', util.vector.topOf(ctrl), $TpPal.BLUE, true);
  scene.idle(40);
  scene.overlay.showOutline($TpPal.BLUE, tankSel, tankSel, 30);
  tpText(scene, 35, 'You need to place at least one tank for fuel', util.vector.topOf(ctrl.east()), $TpPal.BLUE, true);
  scene.idle(40);
  scene.overlay.showOutline($TpPal.BLUE, drainSel, drainSel, 30);
  tpText(scene, 35, 'To cast, you need to place a drain', util.vector.topOf(ctrl.west()), $TpPal.BLUE, true);
  scene.idle(60);
  [[2, 2, 3], [2, 2, 4], [2, 2, 5], [3, 2, 6], [4, 2, 6], [5, 2, 6], [6, 2, 5], [6, 2, 4], [6, 2, 3]].forEach(function (p) {
    scene.world.showSection(util.select.position(util.grid.at(p[0], p[1], p[2])), $TpDir.DOWN); scene.idle(1);
  });
  scene.idle(20);
  tpText(scene, 35, 'The second layer should be closed', util.vector.topOf(util.grid.at(4, 2, 6)), $TpPal.GREEN, false);
  scene.idle(45);
  scene.overlay.showOutline($TpPal.GREEN, shell, shell, 40);
  tpText(scene, 45, 'Forming an open-top hollow cuboid', util.vector.topOf(center.above()), $TpPal.GREEN, true);
  scene.idle(60);
  tpRotateAround(scene, 60, 90);
  scene.idle(30);
  var a = util.grid.at(2, 1, 2), b = util.grid.at(3, 1, 1);
  scene.world.showSection(util.select.position(a.above()), $TpDir.EAST);
  scene.world.showSection(util.select.position(b.above()), $TpDir.SOUTH);
  scene.idle(10);
  scene.world.showSection(util.select.position(a), $TpDir.DOWN);
  scene.world.showSection(util.select.position(b), $TpDir.DOWN);
  scene.idle(40);
  tpText(scene, 100, 'The outer wall can be extended upwards by up to 63 blocks', null, $TpPal.GREEN, true);
  scene.idle(10);
  tpShowWalls(scene, util, util.grid.at(2, 0, 2), util.grid.at(6, 0, 6), 3, 9, $TpDir.DOWN, false);
  scene.idle(30);
  tpText(scene, 30, 'Don\u2019t forget to add fuel such as Lava', util.vector.blockSurface(ctrl.east(), $TpDir.NORTH), $TpPal.MEDIUM, true);
  scene.idle(45);
  scene.showControls(20, util.vector.blockSurface(ctrl.east(), $TpDir.NORTH), 'right').rightClick().withItem('minecraft:lava_bucket');
  tpFill(scene, ctrl.east(), $TpTankBE, tpFluid('minecraft:lava'), 4000);
  scene.idle(60);
  scene.markAsFinished();
}

function tpSmelteryUsing(scene, util) {
  tpInit(scene, util, 9, 0.6);
  var ctrl = util.grid.at(4, 2, 2), chute = util.grid.at(2, 2, 3), duct = util.grid.at(2, 2, 4), drain = util.grid.at(2, 2, 5);
  var gold = tpFluid('tconstruct:molten_gold'), iron = tpFluid('tconstruct:molten_iron');
  scene.idle(5);
  scene.world.showSection(util.select.fromTo(2, 1, 2, 6, 4, 6), $TpDir.NORTH);
  scene.idle(30);
  tpText(scene, 30, 'Right Click to open the GUI of the Smeltery', util.vector.blockSurface(ctrl, $TpDir.NORTH), $TpPal.MEDIUM, false);
  scene.idle(45);
  tpText(scene, 30, 'You can put items in the GUI to start melting', util.vector.blockSurface(ctrl, $TpDir.NORTH), $TpPal.MEDIUM, true);
  scene.idle(45);
  tpText(scene, 45, 'And next, some functional blocks are introduced', null, $TpPal.MEDIUM, false);
  scene.idle(15);
  tpRotate(scene, 30, -90);
  var chuteSel = util.select.position(chute), ductSel = util.select.position(duct), drainSel = util.select.position(drain);
  scene.overlay.showOutline($TpPal.GREEN, chuteSel, chuteSel, 30);
  scene.idle(5);
  tpText(scene, 45, 'The Chute can input and output items to and from the Smeltery', util.vector.blockSurface(chute, $TpDir.WEST), $TpPal.GREEN, true);
  scene.idle(80);
  scene.world.showSection(util.select.position(chute.west()), $TpDir.NORTH);
  scene.idle(15);
  var ore = scene.world.createItemEntity(chute.west().above().getCenter(), util.vector.of(0, 0.1, 0), tpItem('minecraft:raw_gold'));
  scene.idle(10);
  scene.world.modifyEntity(ore, function (e) { e.discard(); });
  scene.idle(30);
  scene.overlay.showOutline($TpPal.GREEN, drainSel, util.select.position(drain).add(ductSel), 30);
  scene.idle(5);
  tpText(scene, 45, 'The Drain and Duct can input and output fluids to and from the Smeltery', util.vector.blockSurface(duct, $TpDir.WEST), $TpPal.GREEN, true);
  scene.idle(80);
  scene.overlay.showOutline($TpPal.GREEN, ductSel, ductSel, 30);
  scene.idle(5);
  tpText(scene, 45, 'The Duct has a GUI with a slot that can filter fluids', util.vector.blockSurface(duct, $TpDir.WEST), $TpPal.GREEN, true);
  scene.idle(60);
  tpText(scene, 45, 'Try putting in a Can of Molten Gold', util.vector.blockSurface(duct, $TpDir.WEST), $TpPal.GREEN, false);
  scene.idle(60);
  var can = $TpCanItem.setFluid(tpItem('tconstruct:copper_can'), new $TpFS(gold, 90));
  scene.showControls(20, util.vector.blockSurface(duct, $TpDir.WEST), 'right').withItem(can.copy());
  scene.world.modifyBlockEntity(duct, $TpDuctBE, function (be) { be.getItemHandler().setStack(can.copy()); });
  scene.idle(35);
  scene.world.showSection(util.select.position(duct.west()), $TpDir.NORTH);
  scene.world.showSection(util.select.position(duct.west().below()), $TpDir.NORTH);
  scene.world.showSection(util.select.position(drain.west()), $TpDir.NORTH);
  scene.world.showSection(util.select.position(drain.west().below()), $TpDir.NORTH);
  scene.idle(35);
  scene.addLazyKeyframe();
  scene.showControls(20, util.vector.blockSurface(drain.west(), $TpDir.SOUTH), 'left').rightClick();
  scene.showControls(20, util.vector.blockSurface(duct.west(), $TpDir.NORTH), 'right').rightClick();
  scene.idle(5);
  for (var i = 0; i < 4; i++) {
    tpFaucetOn(scene, drain.west(), iron, 30);
    tpFaucetOn(scene, duct.west(), gold, 30);
    tpFill(scene, drain.west().below(), $TpTableBE, iron, 30);
    tpFill(scene, duct.west().below(), $TpTableBE, gold, 30);
    scene.idle(5);
  }
  scene.idle(10);
  tpFaucetOff(scene, drain.west());
  tpFaucetOff(scene, duct.west());
  scene.idle(40);
  scene.world.modifyBlockEntity(drain.west().below(), $TpTableBE, function (be) { be.setItem(1, tpItem('minecraft:iron_bars')); });
  scene.world.modifyBlockEntity(duct.west().below(), $TpTableBE, function (be) { be.setItem(1, tpItem('tconstruct:gold_bars')); });
  scene.idle(60);
  scene.markAsFinished();
}

function tpSmelteryMini(scene, util) {
  tpInit(scene, util, 7, 0.75);
  scene.idle(5);
  scene.world.showSection(util.select.layers(1, 2), $TpDir.UP);
  scene.idle(25);
  tpRotateAround(scene, 100, 90);
  scene.idle(60);
  scene.markAsFinished();
}

function tpFoundry(scene, util) {
  tpInit(scene, util, 9, 0.6);
  var center = util.grid.at(4, 1, 4);
  var top = util.select.fromTo(2, 2, 2, 6, 2, 6), bottom = util.select.fromTo(2, 1, 2, 6, 1, 6);
  var body = top.copy().add(bottom), side = util.select.fromTo(1, 1, 4, 1, 2, 5);
  scene.idle(5);
  scene.world.showSection(body, $TpDir.DOWN);
  scene.idle(20);
  scene.overlay.showOutline($TpPal.GREEN, body, body, 130);
  tpText(scene, 35, 'The Foundry is very similar to The Smeltery', util.vector.topOf(center.above()), $TpPal.GREEN, true);
  scene.idle(45);
  tpText(scene, 35, 'But it uses scorched blocks and its edges must be filled', util.vector.topOf(center.above()), $TpPal.GREEN, true);
  scene.idle(60);
  tpRotateAround(scene, 60, 90);
  scene.idle(20);
  tpText(scene, 100, 'The outer wall can also be extended upwards by up to 63 blocks', null, $TpPal.GREEN, true);
  scene.idle(10);
  tpShowWalls(scene, util, util.grid.at(2, 0, 2), util.grid.at(6, 0, 6), 3, 9, $TpDir.DOWN, true);
  scene.idle(20);
  scene.addLazyKeyframe();
  scene.world.showSection(side, $TpDir.NORTH);
  scene.idle(30);
  tpText(scene, 100, "The Foundry has unique features:\nIt will produce some by-products when smelting\nAnd it can't be used to make alloys", null, $TpPal.MEDIUM, false);
  scene.idle(180);
  scene.markAsFinished();
}

function tpS(name) { return 'kubejs:tinkers/' + name; }

Ponder.registry(function (event) {
  event.create('tconstruct:seared_melter')
    .scene('tinkers_melter_building', 'Building the Melter', tpS('melter_building'), tpMelterBuilding)
    .scene('tinkers_melter_using', 'Melting and Casting', tpS('melter_using'), tpMelterUsing);
  event.create('tconstruct:scorched_alloyer')
    .scene('tinkers_alloyer_building', 'Building the Alloyer', tpS('alloyer_building'), tpAlloyer);
  event.create('tconstruct:seared_heater')
    .scene('tinkers_heater_using', 'Use the Heater', tpS('heater_using'), tpHeater);
  event.create(['tconstruct:seared_table', 'tconstruct:seared_basin', 'tconstruct:scorched_table', 'tconstruct:scorched_basin',
                'tconstruct:seared_faucet', 'tconstruct:scorched_faucet', 'tconstruct:seared_channel', 'tconstruct:scorched_channel'])
    .scene('tinkers_casting', 'Casting', tpS('casting'), tpCasting);
  event.create(['tconstruct:blank_sand_cast', 'tconstruct:blank_red_sand_cast'])
    .scene('tinkers_sand_casting', 'Use Sand Cast', tpS('sand_casting'), tpSandCasting);
  event.create(['tconstruct:smeltery_controller', 'tconstruct:seared_drain', 'tconstruct:seared_duct', 'tconstruct:seared_chute'])
    .scene('tinkers_smeltery_building', 'Build the Smeltery', tpS('smeltery_building'), tpSmelteryBuilding)
    .scene('tinkers_smeltery_using', 'Use the Smeltery', tpS('smeltery_using'), tpSmelteryUsing)
    .scene('tinkers_smeltery_mini', 'Mini Smeltery', tpS('smeltery_mini'), tpSmelteryMini);
  event.create(['tconstruct:foundry_controller', 'tconstruct:scorched_drain', 'tconstruct:scorched_duct', 'tconstruct:scorched_chute'])
    .scene('tinkers_foundry_building', 'Building the Foundry', tpS('foundry_building'), tpFoundry);
  event.create(['tconstruct:seared_casting_tank', 'tconstruct:scorched_proxy_tank'])
    .scene('tinkers_tank', 'Use Fluid Containers', tpS('tank'), tpTank);
  event.create(['tconstruct:seared_fluid_cannon', 'tconstruct:scorched_fluid_cannon'])
    .scene('tinkers_fluid_cannon', 'Using Fluid Cannons', tpS('fluid_cannon'), tpCannon);
});

Ponder.tags(function (event) {
  event.createTag('kubejs:tinkers_smeltery', 'tconstruct:smeltery_controller', 'Smeltery', "Tinkers' components used for smelting and casting",
    ['tconstruct:seared_melter', 'tconstruct:scorched_alloyer', 'tconstruct:seared_heater', 'tconstruct:smeltery_controller',
     'tconstruct:foundry_controller', 'tconstruct:seared_table', 'tconstruct:scorched_table', 'tconstruct:seared_basin',
     'tconstruct:scorched_basin', 'tconstruct:copper_can', 'tconstruct:seared_casting_tank', 'tconstruct:scorched_proxy_tank']);
});
