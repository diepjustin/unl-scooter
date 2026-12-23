// Hand-picked places on City Campus. Names must match OpenStreetMap exactly.
// Course names are made up for the game.
// box is north, south, west, east, and only sets where x = 0, y = 0 lies. world, far and edge are in metres from there:
// the ground you can see up close, the city beyond it, and the line the player cannot cross. view is where the title screen's camera circles: x, y, distance.
export const MAP = { id: 'city', name: 'City Campus', file: 'campus-data.js', box: [40.825897, 40.8149, -96.7087, -96.6933], view: 'Broyhill Fountain',
  world: [-60, -190, 1460, 1310], far: [-820, -960, 2220, 2080], near: 45, leave: /Nebraska State Capitol/,
  // The far kerbs of P Street, North 10th Street, Salt Creek Roadway and North Antelope Valley Parkway. Nobody rides past them.
  edge: [[136, 1253], [136, 1130], [128, 1080], [119, 1020], [117, 960], [92, 900], [63, 840], [38, 780], [23, 720], [12, 660], [11, 600], [13, 540], [25, 480], [42, 420], [90, 385], [150, 345], [210, 296], [270, 254],
    [330, 212], [390, 171], [450, 131], [510, 89], [570, 49], [630, 9], [690, -34], [750, -75], [815, -118], [852, -140], [872, -90], [895, -30], [922, 30], [956, 90], [1000, 150], [1047, 210], [1096, 270], [1146, 330], [1216, 390],
    [1288, 450], [1343, 510], [1379, 570], [1399, 630], [1406, 690], [1406, 750], [1398, 810], [1374, 870], [1329, 930], [1287, 990], [1265, 1050], [1260, 1130], [1260, 1253]] };

// [map name, name on the sign, classes]
export const DESTS = [
  ['Avery Hall', 'Avery Hall', ['Intro to Programming', 'Data Structures']],
  ['Burnett Hall', 'Burnett Hall', ['Intro to Psychology', 'Spanish II']],
  ['Andrews Hall', 'Andrews Hall', ['Composition', 'Great Plains Literature']],
  ['Hamilton Hall', 'Hamilton Hall', ['General Chemistry', 'Organic Chemistry Lab']],
  ['Bessey Hall', 'Bessey Hall', ['Dinosaurs and Deep Time', 'Severe Weather']],
  ['Oldfather Hall', 'Oldfather Hall', ['American Government', 'World History']],
  ['Louise Pound Hall', 'Louise Pound Hall', ['Public Speaking', 'Sociology']],
  ['Manter Hall', 'Manter Hall', ['General Biology', 'Genetics']],
  ['Richards Hall', 'Richards Hall', ['Drawing I', 'Sculpture Studio']],
  ['Architecture Hall West', 'Architecture Hall', ['Design Studio', 'History of Architecture']],
  ['Westbrook Music Building', 'Westbrook Music', ['Music Theory', 'Marching Band Section']],
  ['Brace Laboratory', 'Brace Laboratory', ['Physics for Everyone']],
  ['Don Love Memorial Library', 'Love Library', ['Research Methods', 'Study Group']],
  ['Morrill Hall', 'Morrill Hall', ['Museum Studies', 'Fossil Lab']],
  ['Howard L. Hawks Hall', 'Hawks Hall', ['Accounting', 'Marketing']],
  ['Henzlik Hall', 'Henzlik Hall', ['Educational Psychology']],
  ['Carolyn Pope Edwards Hall', 'Edwards Hall', ['Child Development']],
  ['Teachers College Hall', 'Teachers College Hall', ['Foundations of Teaching']],
  ['Military and Naval Science Building', 'Military & Naval Science', ['Leadership Lab']],
  ['Kiewit Hall', 'Kiewit Hall', ['Engineering Design', 'Statics']],
  ['Othmer Hall', 'Othmer Hall', ['Thermodynamics', 'Process Control']],
  ['Nebraska Hall', 'Nebraska Hall', ['Mechanics of Materials']],
  ['Woods Art Building', 'Woods Art Building', ['Ceramics', 'Painting I']],
  ['Temple Building', 'Temple Building', ['Acting I', 'Stagecraft']],
  ['Johnny Carson Center for Emerging Media Arts', 'Carson Center', ['Game Design', 'Virtual Production']],
];

// Selleck is left out: it no longer houses students regularly.
export const HOMES = [
  ['Harper Residence Hall', 'Harper Hall'],
  ['Schramm Residence Hall', 'Schramm Hall'],
  ['Smith Residence Hall', 'Smith Hall'],
  ['The Village', 'The Village'],
  ['Eastside Suites', 'Eastside Suites'],
  ['Knoll Residence Hall', 'Knoll Hall'],
  ['Abel Residence Hall', 'Abel Hall'],
  ['Sandoz Residence Hall', 'Sandoz Hall'],
  ['The Courtyards', 'The Courtyards'],
  ['University Suites', 'University Suites'],
  ['Kauffman Academic Residential Center', 'Kauffman Center'],
];

// Storeys for tall or well-known buildings, so the skyline reads right. Approximate.
export const LEVELS = {
  'Oldfather Hall': 9, 'Hamilton Hall': 8, 'Abel Residence Hall': 9, 'Sandoz Residence Hall': 8,
  'Memorial Stadium': 7, 'Don Love Memorial Library': 5, 'Kiewit Hall': 6, 'Nebraska Hall': 5,
  'Manter Hall': 5, 'Burnett Hall': 4, 'Bessey Hall': 4, 'Andrews Hall': 4, 'Morrill Hall': 4,
  'Avery Hall': 4, 'Nebraska Union': 4, 'Howard L. Hawks Hall': 4, 'Othmer Hall': 4,
};

// Pale stone or concrete; everything else is brick.
export const STONE = new Set(['Sheldon Museum of Art', 'Memorial Stadium', 'Lied Center for Performing Arts', 'Oldfather Hall', 'Westbrook Music Building', 'Kimball Recital Hall', 'Woods Art Building', 'Hamilton Hall', 'Kiewit Hall', 'Scott Engineering Center', 'Hawks Championship Center', 'Osborne Legacy Center', 'Campus Recreation Building', 'Cook Pavilion', 'Nebraska State Historical Society Building']);

// Pedestrian Priority Zones on City Campus, from UNL's mobility policy (bf.unl.edu/policies/mobility-policy).
// The policy names them without a map, so these boxes are our reading of it, fitted to the mapped paths.
// [kind, x0, y0, x1, y1] in world metres.
export const ZONES = [
  ['plaza', 638, 826, 738, 874],
  ['corridor', 372, 840, 638, 855],
];

// [map name, how it is drawn, label]
export const LANDMARKS = [
  ['Mueller Tower', 'tower', 'Mueller Tower'],
  ['Archie', 'mammoth', 'Archie'],
  ['Torn Notebook', 'notebook', 'Torn Notebook'],
  ['Broyhill Fountain', 'fountain', 'Broyhill Fountain'],
  ['Old Glory', 'sculpture', 'Old Glory'],
  ['Greenpoint', 'sculpture', 'Greenpoint'],
  ['Breach', 'sculpture', 'Breach'],
  ['Shift', 'sculpture', 'Shift'],
  ['Fallen Dreamer', 'sculpture', 'Fallen Dreamer'],
  ['Balanced/Unbalanced Wheels #2', 'sculpture', 'Balanced/Unbalanced Wheels'],
  ['Prismatic Flake Geometric', 'sculpture', 'Prismatic Flake'],
  ['Tau Beta Pi - Sigma Tau Pyramid', 'sculpture', 'Tau Beta Pi Pyramid'],
];
export const EXTRA = [], MARKS = [], ROADS = /(?!)/;
export const LABELS = [['Memorial Stadium', 'Memorial Stadium'], ['Nebraska Union', 'Nebraska Union'], ['Selleck Hall', 'Selleck Hall'], ['Harper Residence Hall', 'Harper Hall'], ['Eastside Suites', 'Eastside Suites'], ['Lied Center for Performing Arts', 'Lied Center']];
