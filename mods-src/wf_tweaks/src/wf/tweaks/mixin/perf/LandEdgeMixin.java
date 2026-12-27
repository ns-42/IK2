package wf.tweaks.mixin.perf;

import net.minecraft.network.protocol.game.ClientboundMoveVehiclePacket;
import net.minecraft.network.protocol.game.ServerboundMovePlayerPacket;
import net.minecraft.network.protocol.game.ServerboundMoveVehiclePacket;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.server.network.ServerGamePacketListenerImpl;
import net.minecraft.world.entity.Entity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.tweaks.perf.WfLandEdge;

@Mixin(value = ServerGamePacketListenerImpl.class, priority = 900)
public abstract class LandEdgeMixin {
    @Shadow
    public ServerPlayer player;

    @Shadow
    public abstract void teleport(double x, double y, double z, float yaw, float pitch);

    @Inject(method = "handleMovePlayer", cancellable = true, require = 0,
        at = @At(value = "INVOKE", target = "Lnet/minecraft/server/level/ServerPlayer;isFallFlying()Z", ordinal = 0))
    private void wf$waitForLand(ServerboundMovePlayerPacket packet, CallbackInfo ci) {
        ServerPlayer p = this.player;
        if (packet.hasPosition() && WfLandEdge.hold(p.serverLevel(), p, packet.getX(p.getX()), packet.getZ(p.getZ()))) {
            this.teleport(p.getX(), p.getY(), p.getZ(), packet.getYRot(p.getYRot()), packet.getXRot(p.getXRot()));
            ci.cancel();
        }
    }

    @Inject(method = "handleMoveVehicle", cancellable = true, require = 0,
        at = @At(value = "INVOKE", target = "Lnet/minecraft/world/entity/Entity;getDeltaMovement()Lnet/minecraft/world/phys/Vec3;", ordinal = 0))
    private void wf$vehicleWaitsForLand(ServerboundMoveVehiclePacket packet, CallbackInfo ci) {
        ServerPlayer p = this.player;
        Entity v = p.getRootVehicle();
        if (v != p && WfLandEdge.hold(p.serverLevel(), v, packet.getX(), packet.getZ())) {
            p.connection.send(new ClientboundMoveVehiclePacket(v));
            ci.cancel();
        }
    }
}
