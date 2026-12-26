// Registers alloyed's steel and bronze casings (and Create Propulsion's platinum casing) as full Create Encased casing sets —
// the same block family the railway casing gets (encased shafts/cogs/pipes incl. wooden & metal
// variants, gearboxes, chain drives, chain conveyor, gearshift, clutches, mixer, depot,
// deployer, fan, slicer, PSI, harvester, saw, drill, plough, roller, press). The encased regular press is
// named "Steel-/Bronze-Cased Mechanical Press" so it isn't confused with the WF Steel Press.
// Models/textures for every block live in kubejs/assets/createcasing (CE doesn't generate them for KJS sets).
const EncasedPartials = Java.loadClass('fr.iglee42.createcasing.registries.EncasedPartialModels')
const RL = Java.loadClass('net.minecraft.resources.ResourceLocation')

CEncasedEvents.registerSets(event => {
  const CASING = {
    steel: 'alloyed:steel_casing',
    bronze: 'alloyed:bronze_casing',
    platinum: 'createpropulsion:platinum_casing'
  }
  Object.keys(CASING).forEach(name => {
    const casing = CASING[name]
    const guard = EncasedPartials.block(RL.parse('createcasing:chain_conveyor/' + name + '/guard'))
    const wheel = EncasedPartials.block(RL.parse('createcasing:chain_conveyor/' + name + '/wheel'))
    const shaft = EncasedPartials.block(RL.parse('createcasing:chain_conveyor/' + name + '/shaft'))

    const set = event.createCasing(name)
      .existingCasing(casing)
      .ctSprite(() => SpriteShifts.omni(casing))
      // simple transmissions
      .shaft()
      .cogwheel(
        () => SpriteShifts.vertical('createcasing:encased_cogwheel/' + name),
        () => SpriteShifts.horizontal('createcasing:encased_cogwheel/' + name))
      .largeCogwheel()
      .encasedCustomShaft()
      .encasedCustomCogwheel()
      .encasedCustomLargeCogwheel()
      // belts: handled by alloyed itself (render fix lives in wf_core)
      // complex transmissions
      .gearbox()
      .chainDrive()
      .chainGearshift()
      .configurableGearbox()
      .chainConveyor(() => guard, () => wheel, () => shaft)
      .gearshift()
      .clutch()
      .autoClutch()
      // processing
      .mixer('createcasing:mixer/' + name + '/head')
      .depot()
      .deployer()
      .encasedFan()
      .slicer()
      // contraption blocks
      .portableStorageInterface()
      .harvester()
      .saw()
      .drill('createcasing:mechanical_drill/' + name + '/head')
      .plough()
      .roller('createcasing:mechanical_roller/' + name + '/frame')
      // fluids
      .fluidPipe()
      .encasedCustomPipe()
    set.press()
  })
})
