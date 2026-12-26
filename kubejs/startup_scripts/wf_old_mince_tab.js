// Butchery's own beef / lamb mince are retired (Farmer's Delight's Minced Meat replaces them,
// see server_scripts/wf_meat.js): keep them out of Butchery's creative tabs.
var WF_OLD_MINCE = ['butchery:raw_beef_mince', 'butchery:cooked_beef_mince', 'butchery:raw_lamb_mince', 'butchery:cooked_lamb_mince'];
['butchery:butchery', 'butchery:butchery_food', 'butchery:butchery_items', 'butchery:butchery_blocks', 'butchery:item_group'].forEach(function (tab) {
  try {
    StartupEvents.modifyCreativeTab(tab, function (e) {
      WF_OLD_MINCE.forEach(function (id) { try { e.remove(id); } catch (err) {} });
    });
  } catch (err) {}
});
