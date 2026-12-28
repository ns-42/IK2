package wf.tweaks.animals;

import net.minecraft.core.Holder;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.ai.attributes.Attribute;
import net.minecraft.world.entity.ai.attributes.AttributeInstance;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.entity.EntityJoinLevelEvent;

/**
 * The megalodon comes with the great white's own numbers (80 health, 8 damage). User, 2026-12-28: "raise the health a little bit",
 * "maybe have it do like 10 damage". Set once, when a megalodon first joins a world; the values are saved with the animal.
 */
@EventBusSubscriber(modid = "wf_tweaks")
public final class WfMegalodon {
    public static final double HEALTH = 120.0;
    public static final double DAMAGE = 10.0;
    private static EntityType<?> type;
    private static boolean looked;

    private WfMegalodon() {
    }

    @SubscribeEvent
    public static void join(EntityJoinLevelEvent event) {
        if (event.getLevel().isClientSide()) {
            return;
        }
        if (!looked) {
            looked = true;
            type = BuiltInRegistries.ENTITY_TYPE.getOptional(ResourceLocation.fromNamespaceAndPath("naturalist", "megalodon")).orElse(null);
        }
        if (type == null || event.getEntity().getType() != type || !(event.getEntity() instanceof LivingEntity shark)) {
            return;
        }
        boolean full = shark.getHealth() >= shark.getMaxHealth();
        if (raise(shark, Attributes.MAX_HEALTH, HEALTH) && full) {
            shark.setHealth(shark.getMaxHealth());
        }
        raise(shark, Attributes.ATTACK_DAMAGE, DAMAGE);
    }

    private static boolean raise(LivingEntity e, Holder<Attribute> attribute, double value) {
        AttributeInstance a = e.getAttribute(attribute);
        if (a == null || a.getBaseValue() >= value) {
            return false;
        }
        a.setBaseValue(value);
        return true;
    }
}
