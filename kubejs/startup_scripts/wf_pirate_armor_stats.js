// WarFactions (WF6): Let's Forge Pirates and Zombie World (workwear) armour at leather values (user): helmet 1, chest 3, legs 2, boots 1 armour, no
// toughness or knockback resistance. 12-25 (user): pirate, corsair and sailor tiers 2 and 3 a bit above that: 2/4/3/1 and
// 2/5/4/2 (sets of 7, 10 and 13; gambeson is 8, mail 15). Done on NeoForge's ItemAttributeModifierEvent, so every stack (old
// ones too) and the tooltip follow. Recipes: server_scripts/wf_pirate_armor_recipes.js. Rhino: var only.
var $WfpArmor = Java.loadClass('net.minecraft.world.item.ArmorItem');
var $WfpAttrs = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
var $WfpMod = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
var $WfpOp = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');
var $WfpGroup = Java.loadClass('net.minecraft.world.entity.EquipmentSlotGroup');
var $WfpRL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var $WfpReg = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var WFP_LEATHER = { HEAD: 1, CHEST: 3, LEGS: 2, FEET: 1 };
var WFP_TIER2 = { HEAD: 2, CHEST: 4, LEGS: 3, FEET: 1 };
var WFP_TIER3 = { HEAD: 2, CHEST: 5, LEGS: 4, FEET: 2 };
var WFP_WARNED = false;
NativeEvents.onEvent('net.neoforged.neoforge.event.ItemAttributeModifierEvent', function (event) {
  try {
    var stack = event.getItemStack(), item = stack.getItem();
    if (!(item instanceof $WfpArmor)) return;
    var key = $WfpReg.ITEM.getKey(item);
    var ns = String(key.getNamespace()), path = String(key.getPath());
    if (ns !== 'lfpirates' && ns !== 'zw_equipment') return;
    var slot = item.getEquipmentSlot();
    var table = WFP_LEATHER;
    if (ns === 'lfpirates' && path.indexOf('_tier_2_') > 0) table = WFP_TIER2;
    if (ns === 'lfpirates' && path.indexOf('_tier_3_') > 0) table = WFP_TIER3;
    var pts = table[String(slot.name())];
    if (pts === undefined) return;
    event.removeAllModifiersFor($WfpAttrs.ARMOR);
    event.removeAllModifiersFor($WfpAttrs.ARMOR_TOUGHNESS);
    event.removeAllModifiersFor($WfpAttrs.KNOCKBACK_RESISTANCE);
    event.addModifier($WfpAttrs.ARMOR,
      new $WfpMod($WfpRL.fromNamespaceAndPath('warfactions', ns + '_leather_' + String(slot.name()).toLowerCase()), pts, $WfpOp.ADD_VALUE),
      $WfpGroup.bySlot(slot));
  } catch (err) { if (!WFP_WARNED) { WFP_WARNED = true; console.warn('[wf_pirate_armor_stats] ' + err); } }
});
