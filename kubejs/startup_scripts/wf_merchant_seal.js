// WarFactions (WF6): the Merchants' Guild seal, handed over with the buy-in (server_scripts/wf_guild_fees.js).
// A keepsake and the quest book's proof of membership; the membership itself is stored on the player.
StartupEvents.registry('item', function (event) {
  event.create('merchant_seal').displayName("Merchants' Guild Seal").maxStackSize(1).rarity('uncommon')
    .tooltip(Text.gray('A brass seal on a ribbon. Opens the request boards, Contractors and Markets.'));
});
