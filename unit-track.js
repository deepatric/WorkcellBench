// The 12 s A02 edit is one continuous cycle from the first 54 s of the recording.
// The full frame contains the main view and both wrist cameras, all on one clock.
const noseShots=[
 {at:0, pin:0, name:'Pick', camera:'Left wrist', rect:[1152,0,576,432]},
 {at:2.6, pin:2, name:'Position', camera:'Left wrist', rect:[1152,0,576,432]},
 {at:5, pin:1, name:'Print', camera:'Pad detail', rect:[456,522,238,178]},
 {at:7.12, pin:1, name:'Retract', camera:'Pad detail', rect:[456,522,238,178]},
 {at:8.1, pin:3, name:'Transfer', camera:'Right wrist', rect:[1152,432,576,432]},
 {at:10.5, pin:3, name:'Release', camera:'Right wrist', rect:[1152,432,576,432]},
 {at:11, pin:3, name:'Delivered', camera:'Output bin', rect:[764,318,236,177]}
]
const noseStations=[
 [[.263,.565],[.554,.455],[.077,.80],[.769,.60]],
 [[.266,.568],[.501,.605],[.471,.814],[.783,.593]],
 [[.255,.591],[.5,.592],[.471,.816],[.791,.648]]
]
