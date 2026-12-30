package wf.handson.tables.mixin;

import com.leclowndu93150.craftingstationjei.menu.CraftingStationMenu;
import java.util.List;
import net.minecraft.client.gui.components.events.GuiEventListener;
import net.minecraft.client.gui.screens.inventory.AbstractContainerScreen;
import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import net.minecraft.world.entity.player.Inventory;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.tables.TableTab;
import wf.handson.tables.Tables;

/** The crafting station's window shows a tab for every table that touches, like the windows of Tinkers' tables. */
@Pseudo
@Mixin(targets = "com.leclowndu93150.craftingstationjei.client.CraftingStationScreen", remap = false)
abstract class StationScreenMixin extends AbstractContainerScreen<CraftingStationMenu> {
    private StationScreenMixin(CraftingStationMenu menu, Inventory inventory, Component title) {
        super(menu, inventory, title);
    }

    @Inject(method = "init", at = @At("TAIL"), remap = false)
    private void wfhandson$tabs(CallbackInfo ci) {
        if (menu.tileEntity == null) return;
        BlockPos here = menu.tileEntity.getBlockPos();
        List<BlockPos> tables = Tables.joined(menu.world, here);
        if (tables.size() < 2) return;
        for (int i = 0; i < tables.size(); i++) {
            addRenderableWidget(new TableTab(leftPos + 4 + i * TableTab.STEP, topPos - 26, menu.world, tables.get(i), tables.get(i).equals(here)));
        }
    }

    /** letting go of the mouse on a tab must not throw away what is held */
    @Inject(method = "hasClickedOutside", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfhandson$onTab(double mouseX, double mouseY, int left, int top, int button, CallbackInfoReturnable<Boolean> cir) {
        for (GuiEventListener child : children()) {
            if (child instanceof TableTab && child.isMouseOver(mouseX, mouseY)) {
                cir.setReturnValue(false);
                return;
            }
        }
    }
}
