package wf.handson.tables.mixin;

import net.minecraft.world.inventory.Slot;
import net.minecraft.world.item.ItemStack;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/**
 * A chest slot beside the crafting station that holds more than a stack (limited barrels, stack upgrades): on the client,
 * which goes by the server's list of the contents, it had no room for what was just taken out of it, so what the recipe
 * book put back stayed in the hand there while the server took it. It has at least the room it was seen to fill.
 */
@Pseudo
@Mixin(targets = "com.leclowndu93150.craftingstationjei.menu.CraftingStationMenu$SideContainerSlot", remap = false)
abstract class SideRoomMixin {
    @Unique
    private int wfhandson$most;

    @Inject(method = "remove", at = @At("HEAD"), remap = false)
    private void wfhandson$seen(int amount, CallbackInfoReturnable<ItemStack> cir) {
        wfhandson$most = Math.max(wfhandson$most, ((Slot) (Object) this).getItem().getCount());
    }

    @Redirect(method = "safeInsert(Lnet/minecraft/world/item/ItemStack;I)Lnet/minecraft/world/item/ItemStack;", remap = false,
        at = @At(value = "INVOKE", ordinal = 1, target = "Lnet/minecraft/world/item/ItemStack;getMaxStackSize()I", remap = false))
    private int wfhandson$room(ItemStack there) {
        return Math.max(there.getMaxStackSize(), wfhandson$most);
    }
}
