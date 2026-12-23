// Hand-picked places on East Campus. Same shape as places.mjs; names must match OpenStreetMap exactly.
// Course names are made up for the game.
export const MAP = { id: 'east', name: 'East Campus', file: 'east-data.js', box: [40.8347, 40.8273, -96.6742, -96.6588], view: [446, 440, 25],
  world: [0, -350, 1790, 830], far: [-700, -1100, 2540, 1560], near: 40, leave: /(?!)/,
  // The far kerbs of Holdrege Street, North 33rd Street, Huntington Avenue and North 48th Street.
  edge: [[108, 749], [108, -300], [1732, -300], [1732, 749]] };

export const DESTS = [
  ['Agricultural Hall', 'Agricultural Hall', ['Leadership in Agriculture', 'Ag Policy']],
  ['Filley Hall', 'Filley Hall', ['Food Chemistry', 'Farm Management']],
  ['Food Industry Complex', 'Food Industry Complex', ['Food Processing Lab', 'Dairy Science']],
  ['Agricultural Communications Building', 'Ag Communications', ['Science Writing']],
  ['Dinsdale Family Learning Commons', 'Dinsdale Commons', ['Study Group', 'Research Methods']],
  ['Entomology Hall', 'Entomology Hall', ['Insect Biology', 'Forensic Entomology']],
  ['Gwendolyn A. Newkirk Human Sciences Building', 'Newkirk Human Sciences', ['Textile Design', 'Child Development']],
  ['Ruth Leverton Hall', 'Leverton Hall', ['Human Nutrition', 'Dietetics Lab']],
  ['Chase Hall', 'Chase Hall', ['Irrigation Engineering', 'Machine Design']],
  ['Forestry Hall', 'Forestry Hall', ['Tree Biology', 'Urban Forestry']],
  ['Keim Hall', 'Keim Hall', ['Crop Science', 'Soils']],
  ['Plant Science Hall', 'Plant Science Hall', ['Plant Pathology', 'Horticulture']],
  ['Kiesselbach Crops Research Laboratory', 'Kiesselbach Lab', ['Weed Science']],
  ['Mussehl Hall', 'Mussehl Hall', ['Poultry Science']],
  ['Loeffel Meat Laboratory', 'Loeffel Meat Lab', ['Meat Science']],
  ['Animal Science Complex', 'Animal Science', ['Animal Nutrition', 'Livestock Judging']],
  ['Splinter Laboratories', 'Splinter Labs', ['Tractor Power', 'Welding']],
  ['Hardin Hall - School of Natural Resources', 'Hardin Hall', ['Climate and Weather', 'Water Resources']],
  ['Veterinary Medicine & Biomedical Sciences Hall', 'Vet Med Hall', ['Animal Anatomy', 'Microbiology']],
  ['McCollum Hall', 'McCollum Hall', ['Intro to Law', 'Moot Court']],
  ['Barkley Memorial Center', 'Barkley Center', ['Speech and Hearing', 'Sign Language I']],
];

// Massengale is the only residence hall on East Campus.
export const HOMES = [
  ['Massengale Residential Center', 'Massengale Hall'],
];

export const LEVELS = {
  'Hardin Hall - School of Natural Resources': 2, 'Massengale Residential Center': 4, 'Nebraska East Union': 3, 'Agricultural Hall': 3, 'Filley Hall': 3,
  'Food Industry Complex': 3, 'Dinsdale Family Learning Commons': 3, 'College of Dentistry': 3, 'McCollum Hall': 3, 'Animal Science Complex': 3, 'Plant Science Hall': 4,
};
export const STONE = new Set();
// Taller parts of a building that the map draws as one outline: [name, height, footprint].
export const EXTRA = [['Hardin Hall tower', 35, [[206, 655], [222, 655], [222, 693], [206, 693]]]];
// Campus streets mapped as service roads, but driven and lined like streets.
export const ROADS = /^(East Campus Loop (North|South)|Fair Street|North 38th Street)$/;

// The policy's words: "Center Street from Arbor Drive to the East Campus Mall/Entomology Hall".
export const ZONES = [['plaza', 461, 461, 631, 476]];

export const LANDMARKS = [];
// Landmarks placed by map position, in metres: [how it is drawn, label, x, y].
export const MARKS = [
  ['flag', 'Flagpole', 445, 424], ['porch', 'Perin Porch', 490, 692], ['tractor', 'Tractor Test Track', 200, 262],
  ['dish', 'Satellite dishes', 255, 366], ['dish', '', 238, 358], ['dish', '', 223, 364], ['dish', '', 262, 350], ['dish', '', 224, 350], ['dish', '', 250, 350],
];
export const LABELS = [['Nebraska East Union', 'East Union'], ['Massengale Residential Center', 'Massengale Hall'], ['College of Dentistry', 'Dentistry'], ['Nebraska Public Media', 'Nebraska Public Media'], ['Larsen Tractor Museum', 'Larsen Tractor Museum']];
