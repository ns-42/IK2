// WarFactions (WF6): the Croupier's trade. MineVegas Casino ships it as a data-driven villager_trade, which only
// loaded while Villagers Reborn was installed. With MCA instead, this script writes the offer directly the first time a
// player talks to a Croupier (and again if WF_CASINO_TRADES_VERSION changes). Paid in Numismatics coins.
// Rhino: var only.
var WF_CASINO_TRADES_VERSION = 1;
var $WfcVillager = Java.loadClass('net.minecraft.world.entity.npc.Villager');
var $WfcItemCost = Java.loadClass('net.minecraft.world.item.trading.ItemCost');
var $WfcMerchantOffer = Java.loadClass('net.minecraft.world.item.trading.MerchantOffer');
var $WfcOptional = Java.loadClass('java.util.Optional');
var $WfcRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
var $WfcRL = Java.loadClass('net.minecraft.resources.ResourceLocation');

// [item wanted, how many, item given, how many, max trades before restock]
var WF_CASINO_SELLS = [
  ['numismatics:bevel', 24, 'roulettecasino:croupier_hiring_card', 1, 64]
];

function wfcStockCroupier(villager) {
  var pd = villager.persistentData;
  if (pd.getInt('wf_casino_trades') === WF_CASINO_TRADES_VERSION && villager.getOffers().size() > 0) return;
  var offers = villager.getOffers();
  offers.clear();
  WF_CASINO_SELLS.forEach(function (t) {
    if (!Item.exists(t[0]) || !Item.exists(t[2])) return;
    offers.add(new $WfcMerchantOffer(new $WfcItemCost($WfcRegistries.ITEM.get($WfcRL.parse(t[0])), t[1]), $WfcOptional.empty(),
      Item.of(t[2], t[3]), 0, t[4], 2, 0.0, 0));
  });
  pd.putInt('wf_casino_trades', WF_CASINO_TRADES_VERSION);
}

ItemEvents.entityInteracted(function (event) {
  var target = event.target, player = event.player;
  if (!player || player.level.isClientSide() || !(target instanceof $WfcVillager)) return;
  try {
    var prof = String($WfcRegistries.VILLAGER_PROFESSION.getKey(target.getVillagerData().getProfession()));
    if (prof === 'roulettecasino:croupier') wfcStockCroupier(target);
  } catch (err) { console.warn('[wf_casino] ' + err); }
});
