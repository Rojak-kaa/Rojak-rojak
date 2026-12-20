// One row per playable tile row, excluding the surrounding walls.
// Dots are walkable. All other cells are station IDs shared by server and client.
export const floorPlans = {
  // Long pass between the roast line and the drinks counter.
  chickenRice: [
    '.     chicken boardA    oven roastGlaze   counterE boardB charSiew  grill .     . .      .',
    'bin   .       .         .    .            .        .      .         .     .     . .      plates',
    '.     .       .         .    .            .        .      .         .     .     . .      .',
    '.     .       counterB  soy  fragrantRice potA     potB   counterC  mix   .     . guests .',
    '.     .       .         .    .            .        .      .         .     .     . .      .',
    'water .       .         .    .            .        .      .         .     .     . .      serve',
    '.     barley  herbalTea ice  counterF     cups     .      cupReturn sink  dirty . .      .'
  ],
  // Two parallel islands flank the central dining aisle.
  mamak: [
    '.             butter    dough sugar    . . .      .      fragrantRice curry    chicken vegetables .',
    '.             .         .     .        . . .      .      .            .        .       .          boardB',
    'tea           .         .     grill    . . .      .      .            potA     .       .          paprikSauce',
    'condensedMilk .         .     counterB . . .      .      .            counterC .       .          wokSauce',
    'mix           .         .     counterE . . guests .      .            potB     .       .          yellowNoodles',
    'cups          .         .     .        . . .      .      .            .        .       .          sprouts',
    '.             cupReturn sink  dirty    . . serve  plates counterF     boardA   .       bin        .'
  ],
  // Dessert, noodles, fruit and rice each have their own stall.
  hawker: [
    '.     ice    crusher shave    beans     syrup    .   panNoodles mince    stock        potA .    .',
    '.     .      .       .        .         .        .   .          .        .            .    .    broth',
    '.     .      .       .        counterB  .        .   .          potB     counterC     counterF . noodles',
    '.     guests .       .        boardA    counterE .   .          .        .            .    .    prawn',
    '.     .      .       .        .         .        .   .          .        .            .    .    sprouts',
    '.     .      .       .        .         .        .   .          .        .            .    .    .',
    'serve plates mix     dressing pineapple cucumber bin chicken    boardB   fragrantRice soy  sink dirty'
  ],
  // Coffee and toast wings wrap around a central service counter.
  kopitiam: [
    '.   . .             .    .    .         .      .        .      .      .      . .',
    '.   . .             .    .    .         guests .        .      .      .      . .',
    '.   . coffee        .    .    .         .      .        .      .      bread  . .',
    'bin . water         .    .    .         .      .        .      .      kaya   . .',
    '.   . condensedMilk potA cups counterB  serve  counterC plates grill  butter . .',
    '.   . .             .    .    .         .      .        .      .      .      . .',
    '.   . egg           potB .    cupReturn sink   dirty    .      boardA boardB . .'
  ]
}
