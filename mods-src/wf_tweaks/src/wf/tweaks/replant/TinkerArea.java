package wf.tweaks.replant;

import java.util.Set;
import net.minecraft.core.BlockPos;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.context.UseOnContext;
import net.minecraft.world.level.block.state.BlockState;
import slimeknights.tconstruct.library.tools.definition.module.ToolHooks;
import slimeknights.tconstruct.library.tools.definition.module.aoe.AreaOfEffectIterator;
import slimeknights.tconstruct.library.tools.helper.ToolDamageUtil;
import slimeknights.tconstruct.library.tools.item.IModifiable;
import slimeknights.tconstruct.library.tools.nbt.ToolStack;

/** The area of a Tinkers' tool: a scythe's, or one made larger with "expanded". */
final class TinkerArea {
    private TinkerArea() {
    }

    static void add(ItemStack stack, UseOnContext use, BlockState state, Set<BlockPos> to) {
        if (!(stack.getItem() instanceof IModifiable)) return;
        ToolStack tool = ToolStack.from(stack);
        if (tool.isBroken()) {
            to.clear();
            return;
        }
        for (BlockPos pos : tool.getHook(ToolHooks.AOE_ITERATOR).getBlocks(tool, use, state, AreaOfEffectIterator.AOEMatchType.TRANSFORM)) to.add(pos.immutable());
    }

    static boolean broken(ItemStack stack) {
        return stack.getItem() instanceof IModifiable && ToolDamageUtil.isBroken(stack);
    }
}
