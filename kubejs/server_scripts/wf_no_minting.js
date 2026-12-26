// WarFactions: money can't be crafted, pressed or minted. It only comes from loot, trades, quests and jobs.
// 12-23: the money is Create Numismatics now, so the Create Deco coins are ordinary metal coins again (press a nugget,
// melt them back in a smeltery) and are no longer listed here. Only the old cash items stay locked.
(function () {
  var MONEY = ['wf_bakery:cash', 'wf_bakery:cash_block', 'wf_bakery:cash_pallet'];
  var KEEP = ['wf_bakery:cash_block', 'wf_bakery:cash_pallet', 'wf_bakery:cash_from_cash_block', 'wf_bakery:cash_block_from_cash_pallet'];

  ServerEvents.recipes(function (event) {
    var gone = [];
    MONEY.forEach(function (out) {
      try {
        event.forEachRecipe({ output: out }, function (r) {
          var id = String(r.getId());
          if (KEEP.indexOf(id) < 0 && gone.indexOf(id) < 0) gone.push(id);
        });
      } catch (e) { console.warn('[wf_no_minting] ' + out + ': ' + e); }
    });
    gone.forEach(function (id) { event.remove({ id: id }); });
    console.info('[wf_no_minting] removed ' + gone.length + ' money-making recipes: ' + gone.join(', '));
  });
})();
