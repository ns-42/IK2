// WarFactions (WF6): skin hats no longer poke through helmets with 3D Skin Layers.
// 3D Skin Layers draws its own 3D version of the skin's hat layer and only skips it for the five vanilla mob heads
// (its SkinLayersModBase.hideHeadLayers set). wf_t3d's hat hide only switches off the flat vanilla hat part, so with
// a Knights & Heraldry helmet (or any helmet) the 3D hat was still drawn and clipped through it. This adds every item
// worn in the head slot (helmets of every mod, carved pumpkin, masks, hoods) to that set the first time you join a
// world (client scripts load before modded items are registered).
// Client only. Rhino: var only.
var WFH_DONE = false;
function wfhSetup() {
  if (WFH_DONE || !Platform.isLoaded('skinlayers3d')) return;
  WFH_DONE = true;
  try {
    var $WfhBase = Java.loadClass('dev.tr7zw.skinlayers.SkinLayersModBase');
    var $WfhReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
    var $WfhEquipable = Java.loadClass('net.minecraft.world.item.Equipable');
    var $WfhArmor = Java.loadClass('net.minecraft.world.item.ArmorItem');
    var $WfhStack = Java.loadClass('net.minecraft.world.item.ItemStack');
    var $WfhSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
    var wfhSet = $WfhBase.hideHeadLayers, wfhN = 0;
    $WfhReg.ITEM.forEach(function (item) {
      try {
        var head = false;
        if (item instanceof $WfhArmor) head = String(item.getEquipmentSlot()) === 'HEAD';
        else {
          var q = $WfhEquipable.get(new $WfhStack(item));
          head = q != null && String(q.getEquipmentSlot()) === 'HEAD';
        }
        if (head && wfhSet.add(item)) wfhN++;
      } catch (e) { }
    });
    console.info('[wf_hat_skinlayers] 3D hat hidden under ' + wfhN + ' head items');
  } catch (err) {
    console.warn('[wf_hat_skinlayers] ' + err);
  }
}

ClientEvents.loggedIn(function (event) { wfhSetup(); });
