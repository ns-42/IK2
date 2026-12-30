package wf.handson.mixin;

import net.minecraft.client.Options;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.client.gui.screens.options.OptionsSubScreen;
import net.minecraft.network.chat.Component;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wf.handson.OwnArms;

/** "Your arm at stations", below "All animations" at the top of Hands-On Vanilla's settings. */
@Pseudo
@Mixin(targets = "com.pockyl.handson_vanilla.client.hands.MotionScreen", remap = false)
abstract class ArmSwitchMixin extends OptionsSubScreen {
    private ArmSwitchMixin(Screen parent, Options options, Component title) {
        super(parent, options, title);
    }

    @Inject(method = "addOptions", remap = false, at = @At(value = "INVOKE", ordinal = 0, remap = false,
        target = "Lnet/minecraft/client/gui/components/OptionsList;addSmall([Lnet/minecraft/client/OptionInstance;)V"))
    private void wfhandson$stationArm(CallbackInfo ci) {
        list.addBig(OwnArms.option());
    }
}
