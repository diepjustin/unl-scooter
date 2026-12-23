// On Foot, the week runs the other way round: Eli is the one with the new scooter, and these are the people who hit you.
(function (SC) {
  'use strict';
  // say: when they hit you. talk, report, wave: what happens then. next: what your phone says the day after. end: how it turns out.
  // echo: one more word, two days on. on: the campus they belong to, or neither if you could meet them anywhere.
  const CAST = [
    { id: 'priya', on: 'city', kind: 'scooter', name: 'Priya', who: 'Nursing student, just off a shift', look: { shirt: '#8fb3bf', hair: '#1a1614', skin: '#a86f45', bag: '#33383d' }, say: 'Oh no, I’m so sorry. Did you hit your head? Look at me for a second.',
      talk: 'She checks your pupils with her phone light. You tell her how fast it felt from down here. She stops talking.', report: 'She spells her name for the form. She spells it twice, to be sure.', wave: 'She is already apologizing to the next person.',
      next: { talk: 'I walked it through the plaza today. It takes ninety seconds. I timed it.', report: 'I signed myself up for a riding class. It’s on Saturday, at seven. Fair.', wave: 'Second person down on the same corner this week. Same scooter. A nurse saw it. She was on it.' },
      end: { talk: 'Priya walks her scooter through the plaza now, and glares at people who do not.', report: 'Priya took the class. She teaches it now, at seven, on Saturdays.', wave: 'Priya hit one more person before Thanksgiving. She sold the scooter.' } },
    { id: 'cole', kind: 'scooter', name: 'Cole', who: 'Late, one earbud in', look: { shirt: '#c8202f', hair: '#c99a4b', skin: '#f0c9a4', bag: '#2f4a6d' }, say: 'My bad, my bad! I didn’t see you. You kind of came out of nowhere.',
      talk: 'You point back at the path. It is wide and flat, and you were in the middle. He looks at it for a while.', report: '“Seriously?” he says. Then he sits down on the curb and waits with you.', wave: '“Legend,” he says, and he is gone.',
      next: { talk: 'its cole from the path. took the earbud out. there are so many birds here??', report: 'cole here. got a talk about it. leaving the scooter home for a week. i have calves now', wave: 'Heads up, there’s a guy on a scooter with one earbud in. He got my roommate too.' },
      echo: { talk: 'cole again. do you know what the loud one is. it’s on the wires. it is SO loud' },
      end: { talk: 'Cole says “on your left” to everyone, including people on benches.', report: 'Cole mostly leaves the scooter home. He will show you his calves.', wave: 'Cole never took the earbud out.' } },
    { id: 'marguerite', kind: 'scooter', name: 'Dr. Lindqvist', who: 'Professor, new to scooters', look: { shirt: '#6b4a7a', hair: '#d8d3c8', skin: '#f0c9a4', bag: '#8a5a2b' }, say: 'Oh, I’m so sorry! I went for the brake and got the throttle. Are you hurt?',
      talk: 'You show her which one is the brake. She practices on an empty stretch of path until it is automatic.', report: 'She asks that it say “operator error”. She insists on it.', wave: 'She nods, gets back on, and presses the wrong lever.',
      next: { talk: 'Dear student, I have labeled the brake. Regards, Prof. Lindqvist', report: 'Dear student, I told my lecture what I did to you. 200 people were very quiet. Prof. Lindqvist', wave: 'Class notice: Prof. Lindqvist is out this week. She is fine. The hedge is not.' },
      echo: { wave: 'This is Walt, from grounds. Whoever drove a scooter into my hedge, I would like it back the way it was.' },
      end: { talk: 'Dr. Lindqvist has not hit anything since. The label is still on the brake.', report: 'Dr. Lindqvist opens every term with the day she hit a student.', wave: 'Dr. Lindqvist takes the bus. So does the label maker.' } },
    { id: 'nate', kind: 'scooter', name: 'Nate', who: 'Resident assistant, on his way home', look: { shirt: '#8b8e92', hair: '#17120f', skin: '#7e4f31', bag: '#c8202f' }, say: 'Are you okay? I’m so sorry. I checked on the pizza first. I don’t know why.',
      talk: 'You tell him all of it. He nods like an RA and asks how that made you feel. You had just told him that.', report: 'He already has a form with him. He is an RA. He has every form.', wave: 'You get a slice out of it. It is still warm.',
      next: { talk: 'I used you at the floor meeting. No names. I said “a member of our path community.”', report: 'I wrote myself up. Then I had to have a meeting with myself. It went okay.', wave: 'Pizza in the lounge at eight. Topic: carrying pizza on a scooter. Ask Nate how it went.' },
      echo: { wave: 'Pizza in the lounge again. Nate walked it over this time. It’s cold. He would like that noted.' },
      end: { talk: 'Nate has a slideshow about scooters. You are slide four.', report: 'Nate carries pizza on foot now. It arrives colder and flatter.', wave: 'Nate says he owes you a whole pizza. You had a slice.' } },
    { id: 'gwen', kind: 'scooter', name: 'Gwen', who: 'Somebody’s mom, on a rented scooter', look: { shirt: '#26324a', hair: '#93683c', skin: '#ecc4a2', bag: '#8a5f3a' }, say: 'Oh my gosh, are you all right? My daughter said these were easy. Honey, stop filming.',
      talk: 'You tell her it hurt. She makes her daughter put the phone down, asks your name, and uses it from then on.', report: 'Her daughter is still filming. It makes very good evidence.', wave: 'She waves back. That is how she finds the bench.',
      next: { talk: 'Home in Grand Island now. I hit the mailbox with the car. I thought of you.', report: 'My daughter says I have a record now. She has told both sets of grandparents.', wave: 'Video of somebody’s mom meeting a bench on a rented scooter. 4,000 views. The bench is fine.' },
      end: { talk: 'Gwen sends you a card in December. The dog signed it.', report: 'Gwen visits on foot now. Her daughter still films it.', wave: 'Gwen bought a scooter. Her street has been told.' } },
    { id: 'tamsin', on: 'east', kind: 'scooter', name: 'Tamsin', who: 'Food science student', look: { shirt: '#cfccc3', hair: '#8a4326', skin: '#f2d0b5', bag: '#5f7f8c' }, say: 'Oh no, are you okay? Sorry, I’ve got ice cream in here and I was rushing.',
      talk: 'You talk and it melts. She writes down how long it took to melt. She writes down what you said, under that.', report: 'She fills in the flavor, too. There is no line for flavor.', wave: 'You keep a cold sleeve and a sample cup.',
      snow: { talk: 'You talk, and in this cold nothing melts. She writes that down. She writes down what you said, under it.' },
      next: { talk: 'I walk the samples over now. They get there softer. People like softer. Huh.', report: 'They asked what I’d been carrying, and then the whole office came out to help.', wave: 'Free ice cream on the sidewalk by the food science building. No bowl. A scooter was in a hurry.' },
      end: { talk: 'Tamsin named a test batch after you. It has some give to it.', report: 'Tamsin pushes a cooler on a cart now. People follow it.', wave: 'Tamsin dropped the next batch too. Same corner.' } },
    { id: 'ray', kind: 'bike', name: 'Ray', who: 'Bike courier', look: { shirt: '#d9902f', hair: '#2b1d16', skin: '#7a4a2c', bag: '#c8202f' }, say: 'You okay? I’m sorry, man. I’m four orders behind and this soup’s getting cold.',
      talk: 'You talk for a minute. The soup is cold. He gives it to you. “It was already late,” he says.', report: 'He spells his name before you ask. He has done this before.', wave: 'He lifts a hand without looking back.',
      next: { talk: 'Ray, from the bike. I told the app I’m done with ten-minute orders. They said ok?? You could just say that??', report: 'I got a warning. One more and I’m off the app. I’ll slow down.', wave: 'Did anybody see the crash by the bike racks? Food everywhere. He left the bag.' },
      end: { talk: 'Ray waves you across at every crossing. He still owes you one hot soup.', report: 'Ray kept the job, and rides in the street.', wave: 'Ray lost a whole lasagna in November, going around someone.' } },
    { id: 'sam', kind: 'bike', name: 'Sam', who: 'Triathlon club', look: { shirt: '#33383d', hair: '#8a5a2b', skin: '#d9a273', bag: '' }, say: 'I yelled left! Didn’t you hear me? Sorry. Are you okay?',
      talk: 'You tell him “left” from behind sounds like an order to go left. He has never once thought about that.', report: 'He says the club has a rule about this. He wrote the rule.', wave: 'He checks his watch before he checks on you.',
      next: { talk: 'We changed the club call to “passing on your left”. It’s longer. We’re out of breath.', report: 'The club benched me for a race. I voted for it.', wave: 'Tri club practice moved to the streets after “an incident”. Second one this month.' },
      end: { talk: 'The whole club says “passing on your left” now. All nineteen of them. It is a lot.', report: 'Sam missed one race and won the next. He mentions both.', wave: 'Sam has a very good time on that path. He rides it alone.' } },
    { id: 'hana', kind: 'bike', name: 'Hana', who: 'First-year, bike two sizes too big', look: { shirt: '#f3ead8', hair: '#1a1614', skin: '#f0c9a4', bag: '#5a6b3b' }, say: 'I’m so sorry! It’s my brother’s bike, and I can’t work the brakes!',
      talk: 'You hold the bike while she lowers the seat. Her feet touch the ground for the first time all semester.', report: 'You both look for the right box. You decide it can say “equipment”.', wave: 'She wobbles off with one shoe untied.',
      next: { talk: 'It’s Hana! Bike shop fixed the brakes for free. They said whoever lowered the seat did a good job.', report: 'My brother wants his bike back anyway, so I got one my size. I can see over it!', wave: 'Found: one shoe, near a bent bike. Owner is ok. Please come get your shoe.' },
      echo: { talk: 'Hana again. I rang the bell at a squirrel and it moved. I have so much power.' },
      end: { talk: 'Hana rides everywhere, slowly, ringing the bell at squirrels.', report: 'Hana still signals every turn, including the ones indoors.', wave: 'Hana walks now. She says it is fine.' } },
    { id: 'omar', kind: 'bike', name: 'Omar', who: 'Grad student and dad', look: { shirt: '#4b6b6a', hair: '#2a1c14', skin: '#b07a50', bag: '' }, say: 'Are you hurt? I’m so sorry. I just dropped off my daughter and I was rushing.',
      talk: 'You tell him what it felt like. He asks you to go slower. He will have to tell all of it again at pickup.', report: 'He gives his name, and then, from habit, his daughter’s teacher’s.', wave: 'He waves back, and stands there a second longer.',
      next: { talk: 'I told my daughter. She yells “person” at every person now. We leave at seven to make it by nine.', report: 'My daughter told the whole preschool I’m on a list. I’ve stopped correcting her.', wave: 'Found where a bike hit somebody: one small dinosaur mitten. It’s much too small for the rider.' },
      echo: { wave: 'The dinosaur mitten is home. She says thank you. She has now lost the other one.' },
      end: { talk: '“PERSON,” says a small voice behind you, and a bike slows down.', report: 'Omar put a flag on the bike. His daughter picked it. It is huge.', wave: 'Omar gives you the entire path now, and most of the grass.' } },
    { id: 'bea', on: 'city', kind: 'bike', name: 'Bea', who: 'Painting major', look: { shirt: '#222326', hair: '#a5a19a', skin: '#d3a078', bag: '' }, say: 'Sorry! The wind got my canvas and I couldn’t steer. Oh no, there it goes.',
      talk: 'You catch the canvas and carry it to the studio like a couch. You tell her about your hip on the way.', report: 'She draws the diagram for the form. It has shading.', wave: 'She takes off after the canvas. It has a good lead.',
      next: { talk: 'The canvas has a dent in it from landing in a hedge. I’m leaving it. It’s the best part.', report: 'They kept my drawing of the crash. It’s up on their wall. It’s my first show.', wave: 'There’s a painting in a tree near the bike racks. If it’s yours, it’s upside down. We think.' },
      end: { talk: 'The painting is called “Pedestrian”. It sold, dent and all.', report: 'Bea walks her canvases over, and checks a flag first.', wave: 'The painting is still in the tree. People have started to like it.' } },
    { id: 'marcus', on: 'east', kind: 'bike', name: 'Marcus', who: 'Soil judging team', look: { shirt: '#56604a', hair: '#17120f', skin: '#663d26', bag: '#8b7a5c' }, say: 'Sorry! I was looking at the ground. That’s kind of my whole thing.',
      talk: 'You tell him where it hurts. He tells you what you landed on: silt loam, well drained. It does help a little.', report: 'He writes under “surface conditions” for quite a while.', wave: 'He pats the ground where you fell, and goes.',
      snow: { talk: 'You tell him where it hurts. He tells you what is under the snow: silt loam, well drained. It does not help.' },
      next: { talk: 'I ride with my head up now. I have no idea what I’ve been riding over. It’s awful.', report: 'They said my “surface conditions” ran two pages long. I said I’d left some out.', wave: 'Muddy bike tracks all through the East Union. Whoever you are, that’s good topsoil. Come get it.' },
      echo: { talk: 'I compromised. I get off and walk, and then I look at the ground.' },
      end: { talk: 'The team took second. Marcus sent you a jar of dirt. It is labeled.', report: 'Marcus slows down for people now, and for good topsoil.', wave: 'Marcus is still looking at the ground. You moved over this time.' } },
    { id: 'dot', kind: 'skates', name: 'Dot', who: 'Roller derby player', look: { shirt: '#b5121f', hair: '#7a3320', skin: '#d9a273', bag: '' }, say: 'Sorry, that was all me. Good fall, though. Can you stand?',
      talk: 'She teaches you to fall. You say you did not sign up to learn that. She laughs, and then she stops laughing.', report: '“Put me down as a repeat,” she says. “It is only honest.”', wave: 'She salutes and pushes off backward.',
      next: { talk: 'DOT. Practicing at the rink from now on. Come to a bout. You can sit down the whole time.', report: 'DOT. I got a talking-to. I’ve been talked to by scarier people. But ok.', wave: 'Whoever is skating backward past the library: you took out a tuba.' },
      echo: { wave: 'Tuba update: it plays, but only the one note. Skater, if you’re reading this, you know the note.' },
      end: { talk: 'You went to a bout. Dot pointed at you before the first whistle. You are not sure why you cheered.', report: 'Dot skates at the rink and walks to class like anybody.', wave: 'The tuba player sent Dot a bill.' } },
    { id: 'theo', kind: 'skates', name: 'Theo', who: 'Skater, filming himself', look: { shirt: '#5a6b3b', hair: '#4a2f1d', skin: '#a86f45', bag: '' }, say: 'Oh, man, sorry! Are you okay? I think I got that on video.',
      talk: 'You watch the clip together. From the side it looks a lot worse. He deletes it before you ask.', report: 'He sends them the video himself.', wave: 'You are in the background of something for a week.',
      next: { talk: 'theo. new video is me waiting for people to walk past. 4 hours. its weirdly popular', report: 'theo. so the video counted as evidence. against me. which, yeah', wave: 'New post from @theorolls: “people on campus CAN’T handle me.” You’re in it. So is your sandwich.' },
      end: { talk: 'Theo films at the skate park. You are thanked in the credits.', report: 'Theo’s apology video did better than all his other ones.', wave: 'Theo’s next video is mostly Theo looking for his phone in a bush.' } },
    { id: 'bev', kind: 'skates', name: 'Bev', who: 'Retired, laps campus every morning', look: { shirt: '#c79a2e', hair: '#e6e2d8', skin: '#f0c9a4', bag: '' }, say: 'Oh, honey, I’m so sorry. Forty years on skates, and I’ve never hit anybody.',
      talk: 'She buys you a coffee. She remembers when there were no scooters, and says people complained about her.', report: 'She writes the report herself, in pen, in capital letters.', wave: 'She stands there a long time after you go.',
      next: { talk: 'Bev here. I start at six now, before you kids are up. It’s just me and the rabbits. You should see it.', report: 'BEV HERE. THEY THANKED ME FOR MY HONESTY. I ASKED FOR A FINE.', wave: 'Has anyone seen the lady who skates in the mornings? She hasn’t been out since it happened.' },
      echo: { report: 'BEV AGAIN. STILL NO FINE. I HAVE WRITTEN TO THEM.', wave: 'The skating lady was out today. She was walking. She said it’s slower but you meet dogs.' },
      end: { talk: 'You went out at six once. She was right about the rabbits.', report: 'Bev framed the letter.', wave: 'Bev walks her laps now. She knows every dog.' } },
    { id: 'paulette', kind: 'skates', name: 'Paulette', who: 'Office assistant, on her lunch hour', look: { shirt: '#5a2730', hair: '#17120f', skin: '#4d2e1e', bag: '' }, say: 'Oh, I am sorry. Are you all right? Please don’t mention this to the dean.',
      talk: 'You tell her. She takes notes out of habit, and reads them back to you. They are completely accurate.', report: 'She fixes a typo on the form, then signs it in all three places.', wave: 'She fixes her blazer and rolls off to a one o’clock.',
      next: { talk: 'Following up on our talk yesterday: you were right on all four points. I have started on point one. Paulette', report: 'Per the attached, I was at fault. I have copied myself so that I am aware. Paulette', wave: 'Lost near the path: one blazer button. There was a small skating matter. No need to reply.' },
      echo: { talk: 'Quick update on points two through four: done. Point four was hard to do in skates. Paulette' },
      end: { talk: 'Paulette skates at walking speed now. She calls it a rolling meeting.', report: 'Paulette’s form is the one they show people as an example.', wave: 'Paulette told the dean in the end. The dean asked about the skates.' } },
    { id: 'juno', on: 'city', kind: 'skates', name: 'Juno', who: 'Theatre major, dressed as a ghost', look: { shirt: '#e6e6e2', hair: '#26272a', skin: '#e2b48e', bag: '' }, say: 'Alas! Sorry, I’m still in character. Are you okay? That looked like it hurt.',
      talk: 'You say what you have to say to a ghost, who looks at the floor. Two people stop to watch. One of them claps.', report: '“Under ‘describe the other party’,” Juno says, “just put ghost.”', wave: 'The ghost bows. On skates that takes a while.',
      next: { talk: 'Director says I finally sound sorry in act one. I told her I’d been working on it.', report: 'They asked if I was wearing a helmet. I was wearing a crown. They wrote down “no.”', wave: 'There’s a ghost on rollerblades by the theatre. It’s not haunting anyone on purpose.' },
      end: { talk: 'Juno walks to rehearsal, slowly, the way a ghost should.', report: 'Juno got a white helmet. The crown is glued to the top.', wave: 'Juno skated into the wings on opening night. The wings were a wall.' } },
    { id: 'ruthie', on: 'east', kind: 'skates', name: 'Ruthie', who: 'First time on skates', look: { shirt: '#c79a4a', hair: '#6b4629', skin: '#c68f63', bag: '' }, say: 'Sorry! I don’t know how to stop! Can I just hold on to you for a second?',
      talk: 'You tell her, while she holds your sleeve. Then the two of you work out how to get her to the grass.', report: 'You fill it in. She holds on to the clipboard, and to you.', wave: 'You let go. She does not leave so much as begin.',
      next: { talk: 'I learned to stop! You drag the one foot. I stopped for a squirrel. It didn’t thank me either.', report: 'They were very nice about it. They walked me home. I was still wearing the skates.', wave: 'To whoever is rolling around the parking lot holding on to cars: are you okay? Do you need a hand?' },
      end: { talk: 'Ruthie can stop now. She will show you. She will show anybody.', report: 'Ruthie gave the skates back and kept the knee pads.', wave: 'Ruthie was last seen passing a bus. She was waving.' } },
  ];
  // How they dress. form runs from 0, a man's build, to 1, a woman's.
  const WEAR = {
    priya: { form: 0.85 }, cole: { form: 0.1, mouth: 1 }, marguerite: { form: 0.85 }, ray: { form: 0.15 }, sam: { form: 0.1 }, hana: { form: 0.85 }, dot: { form: 0.8 }, theo: { form: 0.15 }, bev: { form: 0.85 },
    nate: { form: 0.1, hair: 'afro', top: 'hoodie', legs: 'jeans', mouth: 1 }, gwen: { form: 0.85, hair: 'bob', glasses: 'shades', top: 'zip', legs: 'jeans' }, tamsin: { form: 0.85, hair: 'braid', top: 'button', legs: 'chino' }, omar: { form: 0.1, hair: 'crop', hat: 'helmet', top: 'zip', mouth: 5 },
    bea: { form: 0.8, hair: 'bun', top: 'long', legs: 'wide' }, marcus: { form: 0.1, hair: 'crop', hat: 'helmet', top: 'long', legs: 'jeans' }, paulette: { form: 0.85, hair: 'bun', top: 'open', legs: 'slim' }, juno: { form: 0.5, hair: 'curly', top: 'long', legs: 'wide', pants: '#e6e6e2' }, ruthie: { form: 0.85, hair: 'pony', hat: 'helmet', top: 'sweat', legs: 'slim' },
  };
  for (const c of CAST) c.look.traits = WEAR[c.id];
  const BY = Object.fromEntries(CAST.map((c) => [c.id, c]));
  SC.RIDERS = BY;
  // Riders who went past within three feet. One of them turns out to know Eli.
  const NEAR = [
    { from: 'Tobias', first: 'Eli gave me your number. I was the bike this morning. I thought that was plenty of room. Eli has a tape measure.', again: 'That was closer, wasn’t it. I heard you say a word.', better: 'I went around you on the grass today. I’d like credit for the grass.' },
    { from: 'Wren', first: 'I was the one on rollerblades. Your sleeve went in my mouth. So that was too close. It’s a nice jacket.', again: 'You jumped, so I jumped. I don’t think that helped either of us.', better: 'Lots of room today. I didn’t taste anything.' },
    { from: 'Eli', first: 'Guy in my lab says he “threaded the needle” this morning. I asked what the needle was. It was you.', again: 'Lab guy did it again. I’ve moved his chair. He doesn’t know why his day feels off.', better: 'Lab guy waited behind you for a whole block today. He says he learned things about your backpack.' },
    { on: 'city', from: 'Philippa', first: 'I’m the one with the cello on my back. On a bike it’s wider than I think. You found that out before I did.', again: 'It swung. I felt it swing. I’m looking into straps.', better: 'New straps. The cello and I passed you like a normal person.' },
    { on: 'east', from: 'Dale', first: 'Bike, bucket on the handlebar. That was me. I leaned left and the bucket went right. The bucket says sorry.', again: 'Two buckets today. I thought they would balance.', better: 'Left the bucket at the barn. You didn’t even turn your head when I went by.' },
  ];

  SC.FOOT_CHOICES = [
    { how: 'talk', secs: 7, label: 'Tell them what that felt like', cost: 'About 7 seconds' },
    { how: 'report', secs: 4, label: 'Take their name and report it', cost: 'About 4 seconds' },
    { how: 'wave', secs: 1, label: 'Wave it off', cost: 'A second' },
  ];
  SC.nextRider = (hits, kind, rand, g = SC.game, who) => SC.meet(CAST.filter((c) => c.kind === kind), hits, rand, g, who);
  const count = (hits, how) => hits.filter((h) => h.how === how).length;

  // Eli after the first class of the day. By Thursday Eli has done it too, so the jokes run out on Wednesday.
  const NOON = {
    talk: (n) => [`You TALKED to ${n}? I’d have died. What did you even say?`, `You talked to ${n} for how long? In the middle of the path? Were you making a scene? Were they?`, `${n} told somebody about you. You just say it to their face. I couldn’t do that. I don’t think I could.`, '', `I heard you and ${n} talked. In the snow. I used to think that was a strange thing to do.`],
    report: (n) => [`You reported ${n}? Remind me not to run you over.`, `You filled out a form about ${n}? No, good. I’m only asking. What do they do with the form?`, `Did you write up ${n}? What goes on that? Do they ask if the person stopped?`, '', `You wrote up ${n}. Okay. Is there a pile of blank ones somewhere? No reason. There’s a reason.`],
    wave: (n) => [`${n} says you were super chill about it. Were you chill about it?`, `${n} says you said “no worries.” You had one worry. It was on wheels.`, `So ${n} hit you and you said it was fine. And it was. Right? People are mostly fine.`, '', `You told ${n} it was fine? You’re limping. I can see you from here.`],
  };
  const QUIET = [
    ['Made it in two minutes flat. Where are YOU?', 'I got here so early the door was locked. Nobody told me about this part.'],
    ['I passed you by the bike racks. I waved. You jumped.', 'I tried the sidewalk, the street and the grass. The grass has opinions.'],
    ['Don’t ask me about this morning. Just get to class.', 'Are you inside? Good. Stay inside. I’ll tell you later. Maybe not today.'],
    [], ['Last one. I left early. I’m walking. Don’t make it weird.', 'Last one. I walked. It took nine minutes. I had a whole thought.'],
  ];

  // Staff are posted the day after you report someone, with a different notice each day.
  const NOTICE = ['', 'Thank you for the report. Staff are at the Pedestrian Priority Zones today. Riders will be asked to get off and walk.', 'Somebody does read the forms. Staff are at the Pedestrian Priority Zones today, in the rain, asking riders to walk.', 'Someone was hit in a Pedestrian Priority Zone on Wednesday. Staff are there today. If you saw it, please tell us.', 'Staff are at the Pedestrian Priority Zones in the snow today. If you are on foot, carry on. You are doing it right.'];

  SC.footMessages = function (g) {
    const { day, leg, hits } = g, east = g.world.map.id === 'east', zone = east ? 'Center Street' : 'the plaza by the union', out = [], say = (from, text) => out.push([from, text]);
    if (leg === 1) {
      const last = hits.filter((h) => h.day === day).at(-1), near = SC.nearMiss(g, NEAR);
      if (day === 3) say('Eli', (g.rules?.hit || 0) > hits.length ? 'Are you okay? That rider went right into you. So that’s what it looks like from here.' : 'Thanks for walking with me. I hadn’t walked it in a week. It’s so much louder down here.');
      else say('Eli', last ? NOON[last.how](last.name)[day] : day === 1 && g.rules?.dodged > 4 ? 'Somebody filmed you dodging a bike. You look like a cat on a counter. It’s very good.' : SC.weekly(g, `quiet${day}`, QUIET[day]));
      if (near) say(...near);
      return out;
    }
    for (const [h, echo] of SC.heard(g, ['report', 'talk', 'wave'])) say(h.how === 'wave' ? 'Campus board' : h.name, (echo ? BY[h.id].echo : BY[h.id].next)[h.how]);
    const quiet = out.length < 2;
    if (day === 0) {
      say('Eli', SC.weekly(g, 'new', ['I BOUGHT A SCOOTER. Goodbye forever, walking.', 'Don’t be mad about the thing in our room. It folds. It’s a SCOOTER.']));
      say('Eli', `You can have my old bus pass. Watch your back out there, everybody has wheels this year. They’re supposed to get off and walk at ${zone}, so you’re safe there. Mostly.`);
    } else if (day === 1) say('Eli', 'So apparently you’re supposed to give people three feet when you pass. I’ve been giving, like, a vibe.');
    else if (day === 2) say('Eli', 'It’s raining and I am NOT walking. If you hear a bell, that’s me. If you don’t, that’s also me. The bell fell off.');
    else if (day === 3) {
      say('Eli', `I hit somebody yesterday. At ${zone}. They went down and I just kept going. I don’t know why I kept going.`);
      say('Eli', count(hits, 'talk') ? 'You talk to the people who hit you. I keep thinking about that.' : count(hits, 'wave') ? 'You always say it’s fine. Is it fine?' : count(hits, 'report') ? 'You’d have written me up. I’d have had to spell my name.' : 'I went past you all week and I never hit you, and I thought that meant I was good at it.');
      say('Eli', `Can I walk with you this morning? I left the scooter home.${g.meet ? ` I am by ${g.meet}. Meet me there.` : ''}`);
    } else {
      say('Eli', 'I found them, the person I hit. I said it was me. They have a boot on one foot. They said okay. It took them a while to say okay. Walk careful, it snowed. Bikes can’t stop on this.');
    }
    const chat = quiet && SC.floorChat(g); if (chat) say(...chat);
    if (g.meet && day !== 3) say('Campus bus', `This stop: ${g.meet}. It’s a walk from here.`);
    if (g.watched()) say('Campus notice', NOTICE[day]);
    return SC.eliLast(out);
  };
  SC.footEnding = function (g) {
    const { hits } = g, n = hits.length, talk = count(hits, 'talk'), filed = count(hits, 'report'), waved = count(hits, 'wave'), late = g.results.filter((r) => r.late).length;
    if (!n && late > 4) return { title: 'Not a scratch, not on time', text: `Late to ${late} of ten, and nobody laid a wheel on you. Eli says you cross a sidewalk like someone defusing it.` };
    if (!n && g.rules?.hit) return { title: 'Just the one bruise', text: 'One bad moment, on Thursday, with Eli right there. Eli has asked about your elbow four times. You have a feeling it is not only about your elbow.' };
    if (!n) return { title: 'Nobody laid a wheel on you', text: 'Five days, ten classes, and not one bruise. Eli says you walk like someone in a spy movie. You hear bells in your sleep.' };
    if (waved > talk + filed) return { title: 'It was fine', text: 'You said so every time. On Friday Eli asked if it really was, and waited, and you noticed you were rubbing your elbow.' };
    if (talk && filed && waved) return { title: 'It depended on the day', text: 'You told some, wrote up some, and let some go. Eli asked how you decide. You said it depends how late you are. Eli did not laugh.' };
    if (talk >= filed) return { title: 'They know your face now', text: `You were sore, and you stopped to say so. ${hits.find((h) => h.how === 'talk').name} looks for you at crossings now. Eli does too, and has not said why.` };
    return { title: 'It is on the record', text: 'Somebody has to fill out the form. Eli filled one out too, on Friday, and under “name of rider” wrote Eli.' };
  };
  SC.footEpilogue = (h) => BY[h.id].end[h.how];
})((globalThis.SC = globalThis.SC || {}));
