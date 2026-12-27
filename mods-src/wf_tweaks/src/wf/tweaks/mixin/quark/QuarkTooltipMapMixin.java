package wf.tweaks.mixin.quark;

import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.quark.WfStackMap;

/**
 * Quark gives every item stack its own new HashMap the moment the stack is made. The map is only for Quark's attribute
 * tooltips, and Quark replaces it with a fresh one each time a tooltip is built. The pack holds millions of stacks,
 * so that was about 300 MB of empty maps. A new stack now ends up with one shared empty map; tooltips work as before.
 */
@Mixin(value = ItemStack.class, priority = 1500)
public abstract class QuarkTooltipMapMixin {
    @Inject(method = "<init>(Lnet/minecraft/world/level/ItemLike;ILnet/minecraft/core/component/PatchedDataComponentMap;)V",
        at = @At("RETURN"), require = 0)
    private void wf$shareEmptyMap(CallbackInfo ci) {
        WfStackMap.share((ItemStack) (Object) this);
    }
}
