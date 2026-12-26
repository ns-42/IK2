package wf.handson;

import com.pockyl.handson_fishing.rod.RodData;
import mezz.jei.api.IModPlugin;
import mezz.jei.api.JeiPlugin;
import mezz.jei.api.ingredients.subtypes.ISubtypeInterpreter;
import mezz.jei.api.ingredients.subtypes.UidContext;
import mezz.jei.api.registration.ISubtypeRegistration;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.neoforged.fml.ModList;

/** Hands-On Fishing's rod blanks (wooden, iron, golden, diamond) are one item with a different material: JEI shows each of them. */
@JeiPlugin
public class RodJei implements IModPlugin {
    @Override
    public ResourceLocation getPluginUid() { return ResourceLocation.fromNamespaceAndPath("wf_handson", "rod_blanks"); }

    @Override
    public void registerItemSubtypes(ISubtypeRegistration registration) {
        if (!ModList.get().isLoaded("handson_fishing")) return;
        Item rod = BuiltInRegistries.ITEM.get(ResourceLocation.fromNamespaceAndPath("handson_fishing", "rod"));
        if (rod == net.minecraft.world.item.Items.AIR) return;
        registration.registerSubtypeInterpreter(rod, new Blank());
    }

    static final class Blank implements ISubtypeInterpreter<ItemStack> {
        @Override
        public Object getSubtypeData(ItemStack stack, UidContext context) { return name(stack); }

        @Override
        public String getLegacyStringSubtypeInfo(ItemStack stack, UidContext context) { return name(stack); }

        private static String name(ItemStack stack) {
            try { return RodData.material(stack).modelName(); } catch (LinkageError changed) { return ""; }
        }
    }
}
