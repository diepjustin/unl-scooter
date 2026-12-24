// The strangers on the paths. Everybody is somebody in particular: what they study or do decides what they wear, their build and their
// name go together, and what they say when you hit them suits who they are. The people of the story are in story.js and story-foot.js.
(function (SC) {
  'use strict';
  const pick = (r, a) => a[(r() * a.length) | 0], odds = (r, list) => { let v = r() * list.reduce((n, q) => n + q[1], 0); for (const [c, n] of list) if ((v -= n) < 0) return c; return list[0][0]; };
  const RED = '#8e1626', BLACK = '#222326', DENIM = ['#5b7698', '#33445f', '#8aa0b8', '#4d5a6a'];
  // Common first names, for women and for men, by age. Nobody shares a name with somebody from the story.
  const NAMES = {
    f: ['Emma', 'Olivia', 'Lauren', 'Samantha', 'Elizabeth', 'Madison', 'Chloe', 'Natalie', 'Allison', 'Haley', 'Julia', 'Sophia', 'Brooke', 'Kayla', 'Claire', 'Lily', 'Erin', 'Jenna', 'Paige', 'Kelsey', 'Rebecca', 'Victoria', 'Amanda', 'Abby', 'Ashley', 'Stephanie', 'Christina', 'Danielle', 'Heather', 'Melissa', 'Laura', 'Mia', 'Ava', 'Isabella', 'Zoe', 'Leah', 'Caroline', 'Audrey', 'Kate', 'Jenny'],
    m: ['Jake', 'Ryan', 'Matt', 'Josh', 'Nick', 'Zach', 'Daniel', 'David', 'Mike', 'Jack', 'Luke', 'Ethan', 'Noah', 'Logan', 'Connor', 'Evan', 'Sean', 'Brian', 'Eric', 'Aaron', 'Jason', 'Cody', 'Austin', 'Trevor', 'Will', 'Owen', 'Caleb', 'Nathan', 'Dylan', 'Mason', 'Isaac', 'Carlos', 'Anthony', 'Jose', 'Henry', 'James', 'Peter', 'Robert', 'Travis', 'Derek'],
    of: ['Linda', 'Barbara', 'Donna', 'Deborah', 'Sharon', 'Cindy', 'Pam', 'Kathy', 'Janet', 'Judy', 'Mary', 'Patricia', 'Peggy', 'Brenda', 'Teresa', 'Cheryl', 'Joyce', 'Betty', 'Ruth', 'Gloria'],
    om: ['Bob', 'Steve', 'Mark', 'Tom', 'Gary', 'Larry', 'Dave', 'Rick', 'Bill', 'Ron', 'Ken', 'Paul', 'Greg', 'Doug', 'Jerry', 'Dennis', 'Roger', 'Don', 'Jeff', 'Keith'],
    last: ['Smith', 'Davis', 'Wilson', 'Anderson', 'Taylor', 'Moore', 'Martin', 'Thompson', 'White', 'Clark', 'Lewis', 'Walker', 'Hall', 'Young', 'King', 'Wright', 'Hill', 'Baker', 'Nelson', 'Carter'],
  };
  const CUTS = { f: [['long', 8], ['pony', 6], ['bob', 5], ['bun', 4], ['curly', 4], ['braid', 3], ['afro', 1.5], ['wrap', 1.6]], m: [['crop', 10], ['messy', 8], ['curly', 3.5], ['afro', 1.6]] };

  // n: how common they are on City Campus and on East Campus. women: how many of them are. old: how many have grey hair. {he}, {him} and {his} turn into the right word.
  // wear: what is fixed about their clothes; people.js fills in the rest. say: what they say, what happens if you stop to help, and, for some lines, only whom they suit.
  const TYPES = {
    plain: { n: [15, 12], women: 0.5, who: ['Sophomore, between classes', 'First-year, slightly lost', 'Junior, undeclared', 'Transfer student', 'Senior, almost done', 'Business major'], wear: () => ({}), say: [
      ['Ow! I had the whole sidewalk. How did you find me?', 'You help {him} up. {He} looks at the sidewalk. It really is very wide.'],
      ['I’m okay! I think. Did anybody see that?', 'Four people saw it. You tell {him} nobody did.'],
      ['Seriously? This is my good elbow.', '{He} tries the elbow. It still bends the right way, and only that way.'],
      ['I was having such a normal day.', 'You find {his} water bottle in a bush. It was open. So is the bush, now.']] },
    runner: { n: [6, 4], women: 0.55, who: ['Runs cross country', 'Training for a half marathon', 'On the way to practice', 'Club soccer'], wear: (r, f) => ({ top: 'tee', legs: f && r() < 0.5 ? 'slim' : 'shorts', shirt: pick(r, ['#d9e04a', '#3fa7a0', '#e8743b', '#d8587e', '#4c86c6', '#eceae4']), print: 9, hair: f ? pick(r, ['pony', 'braid', 'bun']) : 'crop', hat: r() < 0.3 ? 'cap' : 'none', bag: '', shoes: pick(r, ['#e8743b', '#eceae4', '#4c86c6']), pants: BLACK, girth: -0.05, belly: 0, glasses: 'none', bottle: true, holds: '', phones: r() < 0.4 }), say: [
      ['My ankle! No, wait. It’s fine. Give me a second to be mad.', '{He} walks it off in a circle. You walk the circle too, for support.'],
      ['I run nine miles a day and this is how I go down?', 'You offer a hand. {He} is up before you finish offering.'],
      ['Did that count as a personal best? I left the ground.', '{He} checks {his} watch. It has recorded a very short flight.']] },
    team: { n: [5, 3], women: 0.45, who: ['On the rowing team', 'Throws the javelin', 'Plays volleyball', 'On the wrestling team', 'On the swim team'], wear: (r, f) => ({ top: pick(r, ['hoodie', 'zip', 'tee']), legs: pick(r, ['slim', 'shorts', 'wide']), shirt: pick(r, [RED, BLACK, '#8b8e92']), print: 7, hair: f ? pick(r, ['pony', 'braid', 'bun']) : pick(r, ['crop', 'crop', 'messy']), hat: 'none', tall: f ? 1.03 + r() * 0.04 : 1.07 + r() * 0.05, girth: f ? 0.03 : 0.13, belly: 0, bag: 'sling', glasses: 'none', pants: BLACK }), say: [
      ['Huh. I barely felt that. Are YOU okay?', 'You came to help {him}, and {he} helps you. {He} also straightens your handlebar by hand.'],
      ['Coach will ask what happened, and I’ll have to say “scooter.”', 'You practice a better story together. By the end there is a truck in it.']] },
    books: { n: [8, 6], women: 0.5, who: ['History major', 'Reads while walking', 'Honors student', 'English major', 'Studying for the LSAT'], wear: (r, f) => ({ top: pick(r, ['open', 'button', 'sweat']), legs: pick(r, f ? ['skirt', 'chino', 'jeans'] : ['chino', 'jeans']), shirt: pick(r, ['#6a4a3a', '#4b6b6a', '#7a5d78', '#a98f72', '#2d374b', '#59614c']), glasses: 'glasses', hat: 'none', bag: r() < 0.5 ? 'tote' : 'pack', shoes: pick(r, ['#5a3f2c', BLACK]), habit: 'straps' }), say: [
      ['My place! I lost my place!', 'You find the page. {He} reads the paragraph out loud, to be sure. It is a long paragraph.'],
      ['Careful with the book. It’s from the library. It’s from 1911.', 'The book is fine. {He} checks it before {he} checks {his} knees.'],
      ['I had three color-coded piles of notes. Had.', 'You sort them back into piles. {He} says your green is really more of a teal.']] },
    art: { n: [7, 2], women: 0.6, who: ['Art major', 'Theatre major', 'Ceramics, second year', 'Studying graphic design', 'Fashion design student'], wear: (r, f) => ({ top: pick(r, ['sweat', 'long', 'open', 'tee']), legs: 'wide', shirt: pick(r, ['#c79a2e', '#2f7f7c', '#8a5a9c', '#c9622f', '#d9a7b0', '#4f6b55']), print: pick(r, [1, 15, 0, 8]), inner: pick(r, ['#efe6d6', '#c9622f', '#2f4a6d']), hair: f ? pick(r, ['bob', 'curly', 'bun']) : pick(r, ['curly', 'messy']), dye: r() < 0.3 ? pick(r, ['#b8456a', '#3f7f8c', '#c9622f']) : '', hat: r() < 0.4 ? 'beanie' : 'none', cap: pick(r, ['#c79a2e', '#7a3a2e', '#2f4a6d']), pants: pick(r, ['#3b3f36', '#6b5a48', '#26272a', '#8a7a62']), bag: 'tote', boots: true }), say: [
      ['Is it bleeding? Is it a good color?', 'It is not bleeding. {He} seems a little let down.'],
      ['That was a bowl. It was going to be a bowl.', 'You pick up eleven pieces of bowl. {He} says it is better now, and means it.', /Ceramics|Art/],
      ['Hold on. Don’t move. The light on this is incredible.', '{He} takes one photo of your front wheel, then lets you help.']] },
    night: { n: [5, 3], women: 0.5, who: ['Film student', 'Plays bass in two bands', 'College radio DJ', 'Philosophy major'], wear: (r, f) => ({ top: f && r() < 0.35 ? 'dress' : pick(r, ['hoodie', 'tee', 'long']), legs: 'slim', shirt: pick(r, ['#1b1c1e', '#1b1c1e', '#3a2a40', '#4a1d26']), print: pick(r, [0, 9, 1]), inner: '#8b8e92', pants: '#1f2023', dye: r() < 0.65 ? pick(r, ['#5b3f8c', '#2f7a5a', '#a3283c', '#2f5f9a', '#d8d4c8']) : '#17120f', hair: f ? pick(r, ['bob', 'long', 'braid']) : pick(r, ['messy', 'curly']), hat: 'none', shoes: '#1b1c1e', boots: true, phones: true, glasses: r() < 0.3 ? 'shades' : 'none' }), say: [
      ['Finally. Something happened.', 'You offer {him} a hand. {He} takes it like {he} is being asked to dance at a funeral.'],
      ['I didn’t hear you. This is a very loud song about silence.', '{He} plays you the song while you look for the other earbud. It is mostly silence.']] },
    sleepy: { n: [7, 4], women: 0.5, who: ['Awake since four', 'Slept through two alarms', 'Coming back from an all-nighter', 'Has an 8 a.m. class. It is not 8 a.m.'], wear: (r, f) => ({ top: 'hoodie', legs: pick(r, ['wide', 'shorts', 'slim']), shirt: pick(r, ['#9fa1a2', '#cfccc3', '#5a2730', '#4a5a78', '#7d8a78']), pants: pick(r, ['#6f7276', '#5a4a6a', '#4a5a78', '#a3888c']), hair: f ? 'bun' : 'messy', hat: 'none', bag: r() < 0.5 ? 'pack' : '', holds: 'cup', shoes: '#c9b99c', print: 0, phones: false }), say: [
      ['Is it Tuesday? Please say it isn’t Tuesday.', 'You tell {him} what day it is. This turns out to be the worst part.'],
      ['My coffee. You can hit me again, but not the coffee.', 'There is one sip left. {He} drinks it right there on the ground, looking at you.'],
      ['Five more minutes.', '{He} is comfortable down there. You wait. It takes about seven seconds.']] },
    suit: { n: [5, 2], women: 0.5, who: ['On the way to an interview', 'Dressed for the career fair', 'Student senator', 'Intern at the Capitol'], wear: (r, f) => ({ top: 'open', legs: f && r() < 0.5 ? 'skirt' : 'chino', shirt: pick(r, ['#26324a', '#33353a', '#4a4d52', '#3a2d3a']), inner: '#e8e6de', pants: pick(r, ['#26324a', '#2c2e33']), hair: f ? pick(r, ['bun', 'bob', 'long']) : 'crop', hat: 'none', shoes: '#26201c', bag: r() < 0.6 ? 'sling' : 'tote', glasses: r() < 0.3 ? 'glasses' : 'none', phones: false, holds: '', mouth: f ? undefined : 0, boots: false }), say: [
      ['I have to be impressive in ten minutes. Tell me the truth. How do I look?', 'You brush the grass off {his} back. You miss some. You decide not to say so.'],
      ['Those were twenty copies of my resume.', 'You catch nineteen. Somewhere a squirrel knows where {he} went to high school.'],
      ['Do I have a grass stain? This is a rental.', 'You turn {his} sleeve so it does not show. {He} practices holding {his} arm that way.']] },
    code: { n: [7, 3], women: 0.35, who: ['Computer science major', 'Actuarial science major', 'Building an app', 'Works the help desk'], wear: (r) => ({ top: pick(r, ['hoodie', 'tee', 'zip']), legs: 'jeans', shirt: pick(r, ['#2f4a6d', '#3a3c41', '#2f6a45', '#6f7276']), print: pick(r, [3, 9, 0]), inner: pick(r, ['#7fd08a', '#e8e6de', '#e8c94a']), glasses: r() < 0.6 ? 'glasses' : 'none', bag: 'pack', phones: r() < 0.5, hat: 'none' }), say: [
      ['Is the laptop okay? Check the laptop. I’ll be here.', 'It turns on. {He} breathes out. The thing {he} was stuck on still does not work, so nothing is broken.'],
      ['Did you see me and not stop, or stop and not see me? It matters.', 'You go through it step by step. The bug was you.']] },
    lab: { n: [5, 6], women: 0.6, who: ['Nursing student', 'Dental hygiene student', 'On the way from clinicals', 'Pre-med'], wear: (r, f) => ({ top: 'tee', legs: 'wide', shirt: '#3f8f9a', pants: '#3f8f9a', print: 11, hair: f ? pick(r, ['bun', 'pony', 'braid', 'wrap']) : 'crop', hat: 'none', bag: 'pack', shoes: '#eceae4', holds: r() < 0.4 ? 'flask' : '', glasses: r() < 0.25 ? 'glasses' : 'none' }), say: [
      ['Okay. Name, year, and what day is it? No, I’m asking me.', '{He} gets all three right. {He} checks your pupils too, since you are there.'],
      ['I know the name of every bone that hurts right now.', '{He} lists them while you hold {his} bag. There are four. You nod at each one.']] },
    farm: { n: [2, 16], women: 0.45, who: ['Animal science major', 'Agronomy student', 'Range management', 'Here from the family farm', 'Judges livestock'], wear: (r, f) => ({ top: 'button', legs: 'jeans', shirt: pick(r, ['#8a2f2f', '#3f5f7f', '#5f6f45', '#b89a62']), print: 2, inner: pick(r, ['#e6e2d8', '#26324a']), hat: r() < 0.75 ? 'cap' : 'none', cap: pick(r, ['#3f5a33', '#e6e2d8', '#8b7a5c', '#26324a']), hair: f ? pick(r, ['pony', 'braid', 'long']) : 'crop', pants: pick(r, DENIM), boots: true, shoes: '#6b4a30', bag: r() < 0.4 ? 'pack' : '', glasses: 'none', phones: false }), say: [
      ['I’ve been kicked by a horse. This was more annoying.', 'You help {him} up. {He} tells you about the horse. You come off slightly better than the horse.'],
      ['Well, shoot. That was the clean pair.', '{He} looks at the grass on {his} knee and tells you what kind it is.']] },
    game: { n: [8, 3], women: 0.45, old: 0.4, who: ['Here for the game', 'Season ticket holder', 'Tailgating since six', 'Marching band parent'], wear: (r, f) => ({ top: pick(r, ['tee', 'sweat', 'hoodie']), legs: pick(r, ['jeans', 'shorts']), shirt: pick(r, [RED, '#a01f2c', '#cfccc3']), print: pick(r, [7, 3]), hat: r() < 0.6 ? 'cap' : 'none', cap: pick(r, [RED, '#e6e2d8']), glasses: r() < 0.6 ? 'shades' : 'none', bag: '', belly: r() < 0.5 ? 0.25 * r() : 0, holds: r() < 0.5 ? 'cup' : '' }), say: [
      ['Flag! That’s a flag! Did anybody see that?', '{He} calls it a personal foul. You are given fifteen yards and a handshake.'],
      ['I’ve sat in the same seat for years and never been hit once.', 'You help {him} up. {He} tells you who to watch on third down.']] },
    dorm: { n: [5, 3], women: 0.6, who: ['Moving a friend in', 'Resident assistant', 'Selling cookies for the choir', 'Handing out flyers'], wear: (r) => ({ shirt: pick(r, ['#e8743b', '#3f9a6a', '#4c86c6', '#d8587e', '#e0b83a']), top: pick(r, ['tee', 'long']), print: 3, inner: '#f4f2ec', legs: pick(r, ['jeans', 'shorts']), bag: '', phones: false, holds: '' }), carry: 'box', say: [
      ['The box! Is it rattling? It wasn’t rattling before.', 'You shake it together. It rattles. {He} says that is probably fine and writes FRAGILE on it.', /Moving|Resident/],
      ['I’ve asked nine people to stop and talk to me. You’re the first.', 'You help {him} up and leave with a flyer. You are now, it seems, in a club.', /Selling|Handing/]] },
    music: { n: [4, 0], women: 0.5, who: ['Music education major', 'Second chair in the orchestra', 'Plays in the pit orchestra'], wear: (r, f) => ({ top: pick(r, ['long', 'button']), legs: f && r() < 0.4 ? 'skirt' : 'slim', shirt: pick(r, ['#26272a', '#3a2d3a', '#2d374b']), print: 0, pants: BLACK, hair: f ? pick(r, ['bun', 'long', 'braid']) : pick(r, ['curly', 'crop']), hat: 'none', shoes: '#1f1d1b', bag: '', phones: false }), carry: 'violin', say: [
      ['Not the violin. Tell me it’s not the violin.', 'It is only the case. {He} plays one note to be sure. A person by the bike racks claps.'],
      ['That was an A flat. When you hit me. I’m just saying.', 'You hum it back while {he} gets up. You are a little sharp.']] },
    office: { n: [7, 6], women: 0.6, old: 0.35, mid: 1, who: ['Works in the registrar’s office', 'Academic advisor', 'Runs the parking office', 'Works at the library desk', 'Payroll, second floor'], wear: (r, f) => ({ top: pick(r, ['button', 'long', 'open']), legs: f && r() < 0.35 ? 'skirt' : 'chino', shirt: pick(r, ['#8fa6bd', '#b8918c', '#cfccc3', '#6f8478', '#7a5d78', '#c9b06a']), print: 11, hair: f ? pick(r, ['bob', 'bun', 'curly', 'long']) : 'crop', hat: 'none', bag: r() < 0.4 ? 'tote' : '', shoes: '#3a2f28', girth: 0.05, holds: r() < 0.4 ? 'cup' : '', phones: false }), say: [
      ['I have a form for this. I wish I were joking.', '{He} fills it in from memory. Under “cause” {he} writes you.'],
      ['Eleven steps from my door. I counted them this morning. Eleven.', 'You walk {him} the eleven steps. {He} counts.'],
      ['I’m on my lunch. This is my whole lunch now.', 'You find the sandwich. {He} looks at it, then at you, and eats it anyway.']] },
    prof: { n: [5, 5], women: 0.45, old: 0.7, mid: 1, title: 1, who: ['Teaches chemistry', 'Teaches statistics', 'Teaches English', 'Teaches geology', 'Department chair'], wear: (r, f) => ({ top: 'open', legs: 'chino', shirt: pick(r, ['#6a5a48', '#4d5142', '#5a4a5a', '#3f4a5a']), inner: pick(r, ['#e2ddd0', '#b7c4cf']), glasses: 'glasses', hair: f ? pick(r, ['bob', 'curly', 'bun']) : pick(r, ['crop', 'messy']), hat: 'none', bag: 'sling', shoes: '#4a3526', mouth: f ? undefined : pick(r, [5, 6, 0]), phones: false }), say: [
      ['I assign reading about momentum. I did not expect a demonstration.', '{He} helps you work out how fast you were going. It is not a flattering number.'],
      ['Are you in my ten-thirty? You are, aren’t you.', 'You are not. {He} does not believe you, and tells you what the reading is.']] },
    crew: { n: [4, 5], women: 0.25, old: 0.25, mid: 1, who: ['Grounds crew', 'Fixes the sprinklers', 'Campus electrician', 'Paints the crosswalks'], wear: (r, f) => ({ top: r() < 0.6 ? 'long' : 'tee', legs: 'jeans', shirt: '#7a8a2a', print: 10, hat: 'cap', cap: pick(r, ['#26324a', '#8b7a5c', '#26272a']), hair: f ? 'pony' : 'crop', bag: '', boots: true, shoes: '#6b4a30', pants: '#4d5a6a', girth: 0.09, glasses: 'none', phones: false, holds: '' }), say: [
      ['The vest is bright yellow. What else do you want from me?', 'You help {him} up. {He} points at the vest again, in case you missed it.'],
      ['I just seeded that. You landed me on the part I just seeded.', '{He} hands you the rake. You do one square yard. {He} does it over.', /Grounds|sprinklers/]] },
    visit: { n: [6, 6], women: 0.55, old: 0.75, mid: 1, who: ['Visiting a daughter', 'Visiting a son', 'Class of 1988', 'Here with a campus map', 'Retired, walks every day'], wear: (r, f) => ({ top: pick(r, ['zip', 'sweat', 'button']), legs: pick(r, ['jeans', 'chino']), shirt: pick(r, ['#5f7f8c', '#8a5a66', '#a98f72', '#4d6f8c', '#6f8478', RED]), hair: f ? pick(r, ['bob', 'curly']) : 'crop', hat: !f && r() < 0.5 ? 'cap' : 'none', bag: f ? 'tote' : '', shoes: '#eceae4', girth: 0.09, belly: r() * 0.25, glasses: r() < 0.5 ? 'glasses' : 'none', phones: false }), say: [
      ['In my day they were bicycles. They hurt about the same.', 'You help {him} up. {He} asks what a scooter costs. {He} is quiet for a while.'],
      ['Which building is this? I was going to ask you before you hit me.', 'You turn {his} map the right way up. {He} is going the other way.', /Visiting|map|19/],
      ['Don’t tell the kids. They’ll want me to carry a phone.', 'You both agree it never happened. {He} winks, and winces.']] },
  };
  // Somebody’s parent, or somebody who was here long ago, looks it and has a name to match.
  const ELDER = /parent|a daughter|a son|19\d\d|Retired|Season/, LIST = Object.entries(TYPES), turn = (s, f) => s.replace(/\{(he|him|his)\}/gi, (_, w) => { const q = (f ? { he: 'she', him: 'her', his: 'her' } : { he: 'he', him: 'him', his: 'his' })[w.toLowerCase()]; return w[0] === 'H' ? q[0].toUpperCase() + q.slice(1) : q; });
  SC.FOLK = TYPES;

  // Who somebody is and how they dress. east: which campus. friend: whoever they walk with; friends often have the same things on their mind.
  SC.makeFolk = function (r, { east = false, friend = '' } = {}) {
    const type = friend && TYPES[friend] && r() < 0.4 ? friend : odds(r, LIST.map(([id, t]) => [id, t.n[east ? 1 : 0]])), t = TYPES[type], f = r() < t.women, who = (r() * t.who.length) | 0, elder = ELDER.test(t.who[who]), old = r() < (elder ? 0.6 : t.old || 0.004), fits = t.say.map((q, i) => i).filter((i) => !t.say[i][2] || t.say[i][2].test(t.who[who])), say = pick(r, fits), wear = t.wear(r, f);
    if (t.carry); else if (r() < 0.013) wear.aid = 'white'; else if (old && r() < 0.25) wear.aid = 'stick';
    for (const k of Object.keys(wear)) if (wear[k] === undefined) delete wear[k];
    return { type, sex: f ? 'f' : 'm', elder, form: f ? 0.76 + r() * 0.2 : 0.03 + r() * 0.17, old, mid: !!t.mid, who, say, hair: odds(r, CUTS[f ? 'f' : 'm']), ...wear };
  };
  SC.carries = (traits) => TYPES[traits.type]?.carry || '';

  // The stranger in front of you, once you have to talk to them. They keep the same name for as long as they are about.
  let count = 0;
  SC.stranger = function (o, hits, rand) {
    if (o.self) return o.self; const q = o.traits?.type ? o.traits : SC.makeFolk(rand), t = TYPES[q.type], f = q.sex === 'f', taken = new Set([...Object.values(SC.CAST), ...Object.values(SC.RIDERS)].map((c) => c.name).concat('Eli', hits.slice(-30).map((h) => h.name)));
    const list = NAMES[(q.old || q.elder || (q.mid && q.who % 2) ? 'o' : '') + (f ? 'f' : 'm')], from = (all) => { const left = all.filter((n) => !taken.has(n)); return pick(rand, left.length ? left : all); }, name = t.title ? `Dr. ${pick(rand, NAMES.last.filter((n) => !taken.has(`Dr. ${n}`)))}` : from(list), [say, help] = t.say[q.say];
    return (o.self = { id: `${String.fromCharCode(97 + ((rand() * 26) | 0))}${++count}`, stranger: true, name, who: t.who[q.who], prop: o.carry || '', look: { traits: q }, say: turn(say, f), help: turn(help, f) });
  };
})((globalThis.SC = globalThis.SC || {}));
