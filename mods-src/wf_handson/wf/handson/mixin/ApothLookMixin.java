package wf.handson.mixin;

import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wf.handson.WfHandson;

/** Hands-On leaves a table with other textures to its own window; Apothic Enchanting's two are worked like the plain one. */
@Pseudo
@Mixin(targets = "com.pockyl.handson_vanilla.client.BlockMaterial", remap = false)
abstract class ApothLookMixin {
    @Inject(method = "sameLook", at = @At("HEAD"), cancellable = true, remap = false)
    private static void wfhandson$tables(BlockState other, BlockState like, CallbackInfoReturnable<Boolean> cir) {
        if (like.is(Blocks.ENCHANTING_TABLE) && WfHandson.apothTable(other)) cir.setReturnValue(true);
    }
}
