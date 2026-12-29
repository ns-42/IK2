package wf.tweaks.mixin.pipes;

import com.simibubi.create.content.decoration.encasing.EncasingRegistry;
import java.util.List;
import net.minecraft.world.level.block.Block;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.tweaks.pipes.Deco;
import wf.tweaks.pipes.WfCatwalkPipes;

/**
 * The other way round: a placed pipe clicked with a catwalk or support. Create's pipe asks this list which casings fit it;
 * Deco only entered its catwalks and supports for the copper pipe, so they are added for the other pipes here.
 */
@Mixin(value = EncasingRegistry.class, remap = false)
public abstract class EncasingVariantsMixin {
    @Inject(method = "getVariants", at = @At("RETURN"), cancellable = true, remap = false, require = 0)
    private static void wf$decoCasings(Block block, CallbackInfoReturnable<List<Block>> cir) {
        try {
            if (!WfCatwalkPipes.deco() || !WfCatwalkPipes.isOther(block)) return;
            List<Block> own = cir.getReturnValue();
            List<Block> all = Deco.withDecoCasings(own == null ? List.of() : own);
            if (all != own) cir.setReturnValue(all);
        } catch (Throwable ignored) {
        }
    }
}
