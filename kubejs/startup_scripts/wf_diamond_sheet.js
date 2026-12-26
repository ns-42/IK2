// WarFactions: the steel press (wf_core:steel_press) works a diamond into diamond dust in three strikes
// (data/warfactions/recipe/pressing/diamond_sheet.json: the file keeps its old name, wf_core shows that recipe id in JEI).
// 12-22 (user): diamond sheets are gone; the dust is createaddition:diamond_grit, renamed Diamond Dust in its language file.
//  - diamond_sheet stays registered only so old worlds load; Item Obliterator and wf_diamond_dust.js hide it
//  - incomplete_diamond_sheet is the half-worked diamond between strikes. Its id is written into wf_core (only the steel
//    press may strike it), so it keeps the id and gets a new name and picture
StartupEvents.registry('item', event => {
  event.create('diamond_sheet').displayName('Diamond Sheet')
  event.create('incomplete_diamond_sheet').displayName('Incomplete Diamond Dust')
})
