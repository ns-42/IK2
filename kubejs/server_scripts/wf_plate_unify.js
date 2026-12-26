// WarFactions: one zinc sheet and one andesite sheet - Create Deco's.
// Create Encased, Create Crafts & Additions and Create Fishery Industry each add their own copies.
// Their pressing recipes are removed, anything else that used or made them now uses Create Deco's,
// and they lose all their tags (the items themselves are hidden by Item Obliterator).
const WF_DUP_PLATES = {
  'createcasing:zinc_sheet': 'createdeco:zinc_sheet',
  'createaddition:zinc_sheet': 'createdeco:zinc_sheet',
  'createfisheryindustry:zinc_sheet': 'createdeco:zinc_sheet',
  'createcasing:andesite_sheet': 'createdeco:andesite_sheet'
}

ServerEvents.tags('item', event => {
  Object.keys(WF_DUP_PLATES).forEach(id => event.removeAllTagsFrom(id))
  event.add('c:plates/zinc', 'createdeco:zinc_sheet')
  event.add('c:plates/andesite_alloy', 'createdeco:andesite_sheet')
})

ServerEvents.recipes(event => {
  ;[
    'createcasing:pressing/zinc',
    'createcasing:pressing/andesite_alloy',
    'createaddition:pressing/zinc_ingot',
    'createfisheryindustry:pressing/zinc_plate'
  ].forEach(id => event.remove({ id: id }))

  Object.keys(WF_DUP_PLATES).forEach(from => {
    const to = WF_DUP_PLATES[from]
    event.replaceInput({ input: from }, from, to)
    event.replaceOutput({ output: from }, from, to)
  })
})
