package wf.handson;

import io.redspace.ironsspellbooks.api.spells.ISpellContainer;
import io.redspace.ironsspellbooks.api.util.Utils;
import io.redspace.ironsspellbooks.item.InkItem;
import io.redspace.ironsspellbooks.item.Scroll;
import io.redspace.ironsspellbooks.item.SpellBook;
import io.redspace.ironsspellbooks.item.SpellSlotUpgradeItem;
import io.redspace.ironsspellbooks.item.UniqueItem;
import io.redspace.ironsspellbooks.item.curios.AffinityRing;
import io.redspace.ironsspellbooks.registries.ComponentRegistry;
import io.redspace.ironsspellbooks.registries.ItemRegistry;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;

/** What the arcane anvil can use, so the row under it shows no cobblestone. */
final class ArcaneItems {
    static boolean useful(ItemStack stack) {
        if (stack.isEmpty()) return false;
        try {
            Item item = stack.getItem();
            return item instanceof Scroll || item instanceof InkItem || item instanceof SpellBook || item instanceof SpellSlotUpgradeItem
                    || item instanceof UniqueItem || item instanceof AffinityRing || stack.is(ItemRegistry.SHRIVING_STONE.get())
                    || stack.has(ComponentRegistry.UPGRADE_ORB_TYPE.get()) || stack.has(ComponentRegistry.UPGRADE_DATA.get())
                    || ISpellContainer.isSpellContainer(stack) || Utils.canImbue(stack) || Utils.canBeUpgraded(stack);
        } catch (LinkageError | RuntimeException e) {
            return true;
        }
    }
}
