package wf.handson.mixin;

import com.pockyl.diegesis.impl.client.ClientStation;
import net.minecraft.world.entity.player.Inventory;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.CauldronRows;

/**
 * Hands-On Alchemy 1.1.0 (Vitral, MIT) lays out its own item rows at Iron's cauldron, but was made for an older Diegesis: its hook on
 * update() lacks the new row count, so Mixin drops all three hooks. The same three, for Diegesis beta.32.
 */
@Mixin(targets = "com.pockyl.diegesis.impl.client.focus.HotbarLayout", remap = false)
abstract class CauldronRowsMixin {
    @Inject(method = "update(Lcom/pockyl/diegesis/impl/client/ClientStation;Lnet/minecraft/world/entity/player/Inventory;IZ)V", at = @At("RETURN"), require = 0)
    private static void wf_handson$rows(ClientStation station, Inventory inventory, int rows, boolean keepEmpty, CallbackInfo ci) {
        CauldronRows.after();
    }

    @Inject(method = "center", at = @At("HEAD"), cancellable = true, require = 0)
    private static void wf_handson$center(ClientStation station, Inventory inventory, int slot, CallbackInfoReturnable<int[]> cir) {
        int[] at = CauldronRows.center(slot);
        if (at != null) cir.setReturnValue(at);
    }

    @Inject(method = "contains", at = @At("HEAD"), cancellable = true, require = 0)
    private static void wf_handson$contains(ClientStation station, Inventory inventory, double x, double y, CallbackInfoReturnable<Boolean> cir) {
        if (CauldronRows.onRows(x, y)) cir.setReturnValue(true);
    }
}
