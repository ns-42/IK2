package wf.steelstorage.mixin;

import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.shapes.VoxelShape;
import net.p3pp3rf1y.sophisticatedbackpacks.client.render.ClientBackpackShapeProvider;
import net.p3pp3rf1y.sophisticatedbackpacks.init.ModBlocks;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.steelstorage.WfSteelStorage;

/** The outline of a placed steel backpack is that of the gold one. */
@Mixin(value = ClientBackpackShapeProvider.class, remap = false)
abstract class BackpackShapeMixin {
    @Shadow public abstract VoxelShape getShape(BlockState state);

    @Inject(method = "getShape", at = @At("HEAD"), cancellable = true, remap = false)
    private void wfsteel$shape(BlockState state, CallbackInfoReturnable<VoxelShape> cir) {
        if (state.is(WfSteelStorage.BACKPACK_BLOCK.get())) cir.setReturnValue(getShape(ModBlocks.GOLD_BACKPACK.get().withPropertiesOf(state)));
    }
}
