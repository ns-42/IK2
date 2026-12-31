package wf.handson.tables.mixin;

import java.util.List;
import net.minecraft.client.Minecraft;
import net.minecraft.core.BlockPos;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.entity.BlockEntity;
import org.apache.commons.lang3.tuple.Pair;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import slimeknights.tconstruct.tables.client.inventory.BaseTabbedScreen;
import slimeknights.tconstruct.tables.menu.TabbedContainerMenu;
import wf.handson.tables.HandsTabs;

/**
 * The crafting station's tab in a Tinkers' window leads to the station worked by hand; 12-31 (user: "there's no chest tabs
 * in the part builder and the other Tinker's station ... you can't get out of the Tinker's station to the chest"): the
 * chests beside the tables have a tab there too.
 */
@Pseudo
@Mixin(targets = "slimeknights.tconstruct.tables.client.inventory.widget.TinkerTabsWidget", remap = false)
abstract class TinkerTabsMixin {
    @Shadow(remap = false) @Final private BaseTabbedScreen<?, ?> parent;

    @Shadow(remap = false)
    private void selectTabForPos(BlockPos pos) {
    }

    @Inject(method = "collectTabs", at = @At("RETURN"), remap = false)
    private static void wfhandson$stores(Minecraft minecraft, TabbedContainerMenu<?> menu, CallbackInfoReturnable<List<Pair<ItemStack, BlockPos>>> cir) {
        HandsTabs.addStores(cir.getReturnValue());
    }

    @Inject(method = "onNewTabSelection", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfhandson$byHand(BlockPos pos, CallbackInfo ci) {
        BlockEntity here = parent.getTileEntity();
        if (HandsTabs.back(pos)) {
            ci.cancel();
        } else if (here != null && HandsTabs.toStore(here.getBlockPos(), pos)) {
            selectTabForPos(here.getBlockPos()); // the window's own tab stays the chosen one, so the chest's can be clicked again
            ci.cancel();
        }
    }
}
