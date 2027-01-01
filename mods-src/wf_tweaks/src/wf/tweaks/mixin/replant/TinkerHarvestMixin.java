package wf.tweaks.mixin.replant;

import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.properties.IntegerProperty;
import net.minecraft.world.level.block.state.properties.Property;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.Vec3;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

/**
 * Tinkers' own harvest destroyed a ripe plant when no seed was among its drops (tomatoes on ropes, bushes that are picked).
 * Plants that can be picked are picked, the others start again from small.
 */
@Pseudo
@Mixin(targets = "slimeknights.tconstruct.tools.modules.interaction.HarvestModule", remap = false)
public abstract class TinkerHarvestMixin {
    @Inject(method = "harvestCrop", at = @At("HEAD"), cancellable = true, require = 0, remap = false)
    private static void wf$pick(ItemStack stack, ServerLevel world, BlockState state, BlockPos pos, Player player, CallbackInfoReturnable<Boolean> cir) {
        if (player != null && state.useWithoutItem(world, player, new BlockHitResult(Vec3.atCenterOf(pos), Direction.UP, pos, false)).consumesAction()) cir.setReturnValue(true);
    }

    @Redirect(method = "harvestCrop", at = @At(value = "INVOKE", target = "Lnet/minecraft/server/level/ServerLevel;destroyBlock(Lnet/minecraft/core/BlockPos;Z)Z", remap = false), require = 0, remap = false)
    private static boolean wf$again(ServerLevel world, BlockPos pos, boolean drop, ItemStack stack, ServerLevel same, BlockState state, BlockPos at, Player player) {
        for (Property<?> property : state.getProperties()) {
            if (property instanceof IntegerProperty age && property.getName().equals("age")) {
                int first = age.getPossibleValues().stream().mapToInt(Integer::intValue).min().orElse(0);
                world.levelEvent(2001, pos, Block.getId(state));
                return world.setBlockAndUpdate(pos, state.setValue(age, first));
            }
        }
        return world.destroyBlock(pos, drop);
    }
}
