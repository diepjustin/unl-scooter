// On Wheels: the people you share the paths with, and what they remember.
(function (SC) {
  'use strict';

  // say: when you hit them. help: if you stop. The next day they text you `later` if you stopped or `sorry` if you called out,
  // and `board` is a campus post if you did neither. kept, meh, lost: how the week ends for them, in that order.
  // snow: what changes on Friday, when it has snowed. echo: one more word, two days on. on: the campus they belong to, or neither if you could meet them anywhere.
  const CAST = [
    { id: 'maya', on: 'city', name: 'Maya', who: 'Music major', prop: 'violin', look: { shirt: '#2f4a6d', hair: '#1a1614', skin: '#a86f45', bag: '#20242a' },
      say: 'Ow, my wrist. No, no. I’ve got an audition in an hour.',
      help: 'You pick up all fourteen pages of sheet music and find the last one under a bench.',
      later: 'Hand was stiff but I played. They let me sit down for it. Thanks for finding page 14.',
      sorry: 'I heard you say sorry. I didn’t hear you stop. I listen for a living.',
      board: 'To the scooter that hit a girl with a violin case: she couldn’t finish her audition. You didn’t even slow down.',
      kept: 'Maya got in, last chair. She says last chair has the best view.', meh: 'Maya played with a cold pack on. She does a good impression of your sorry.', lost: 'Maya did not get a chair. She tries again in the spring.',
      echo: { help: 'The list is up. I’m the last name on it. I am ON it.' } },
    { id: 'walt', name: 'Walt', who: 'Grounds crew, 31 years', prop: '', look: { shirt: '#d9902f', hair: '#b9b4aa', skin: '#f0c9a4', bag: '' },
      say: 'Whoa, hey! I’m sixty-one, kid. I don’t bounce.',
      help: 'Walt lets you help him up, then makes you replant six tulip bulbs. You do it badly. He laughs.',
      later: 'This is Walt. Got your number off your roommate. Hip is fine. Your tulips are crooked.',
      sorry: 'Heard your sorry. Didn’t catch the rest. You were in Kansas by then.',
      board: 'Our coworker Walt is off work this week with a sore hip. If you ride a scooter on campus, slow down near the beds.',
      kept: 'Six crooked tulips come up in April. Walt will not let anyone fix them.', meh: 'Walt replanted the bed himself. He says hi to your scooter, not to you.', lost: 'Walt retired in December, a year before he meant to.',
      snow: { help: 'Walt lets you help him up, then hands you the shovel. You clear one square of sidewalk, badly. He laughs.', kept: 'Walt saves you a shovel now. He calls yours the crooked one.', meh: 'Walt shoveled around you all winter. He never quite looked up.' },
      echo: { help: 'Checked on your tulips. Still crooked. Cold won’t bother them. Come see them in April.', leave: 'Walt is back, half days. He would like it known that the flower bed was flat before the scooter, and he has pictures.' } },
    { id: 'okafor', name: 'Dr. Okafor', who: 'Professor', prop: '', look: { shirt: '#6b4a7a', hair: '#1a1614', skin: '#5a3521', bag: '#8a5a2b' },
      say: 'My midterms! All forty of them. I’d just put them in order.',
      help: 'You chase midterms across the lawn. One of them is yours. Neither of you mentions the grade.',
      later: 'All 40 accounted for. See you in class. Leave earlier. Dr. O.',
      sorry: 'Apology received, at some distance. I’m missing one page 3. Dr. O.',
      board: 'Class notice from Dr. Okafor: three midterms were lost when a scooter struck me this week. Those students will need to retake it.',
      kept: 'Dr. Okafor tells the midterm story every term. You come off well in it.', meh: 'Dr. Okafor found page 3 in a hedge, in November.', lost: 'Three people you never met retook a midterm because of you.' },
    { id: 'joon', name: 'Joon', who: 'Law student with a white cane', prop: 'cane', look: { shirt: '#33383d', hair: '#1a1614', skin: '#f0c9a4', bag: '#5a6b3b' },
      say: 'I never heard you coming. Do you have a bell? And where’s my cane?',
      help: 'You put the cane back in his hand. He asks what your bell sounds like, so you ring it. “Good,” he says. “Do that.”',
      later: 'Heard a bell behind me today and stepped left. If that was you, it works.',
      sorry: 'Next time, try the bell before the sorry. I can do something with a bell.',
      board: 'A rider snapped my cane this week and left. I got home by counting steps. Please ring your bell. Joon',
      kept: 'Joon knows your bell now, and says hi when he hears it.', meh: 'Joon knows your voice now. He steps well back from it.', lost: 'Joon waited nine days for a new cane.',
      echo: { help: 'Three bells behind me today. Either it’s catching on or you ride in circles.', leave: 'Still without my cane. I know the way to four classes and one sandwich. Everything else is a guess. Joon' } },
    { id: 'tess', on: 'city', name: 'Tess', who: 'Tour guide, in the middle of a tour', prop: '', look: { shirt: '#c8202f', hair: '#c99a4b', skin: '#f0c9a4', bag: '' },
      say: 'Ow! Okay. Everybody, this is why we look both ways.',
      help: 'You hold her clipboard while she stands. A dad on the tour asks if this happens a lot. Tess says, “Yes.”',
      later: 'Two families from that tour enrolled anyway. One mom asked about “the polite one on the scooter.”',
      sorry: 'A kid on my tour asked where you were going so fast. I said class. He looked worried.',
      board: 'Tours are down to one guide for a few days. The other one has her knee on ice. Thanks, scooters.',
      kept: 'Tess added you to the tour. You are the part about looking both ways.', meh: 'Tess tells tours that the scooters here say sorry. It gets a laugh, mostly.', lost: 'Tess finished the semester at the front desk.',
      echo: { leave: 'Tours are back to two guides. Tess is walking forward for now, so please bear with her.' } },
    { id: 'luis', on: 'city', name: 'Luis', who: 'Engineering student', prop: 'box', look: { shirt: '#5a6b3b', hair: '#2b1d16', skin: '#d9a273', bag: '#33383d' },
      say: 'The box! That’s my senior project. Did you see a spring come out?',
      help: 'You find the spring in the grass. He looks at it, then at you, and starts breathing again.',
      later: 'It walked!! Four steps and then it fell over, but it WALKED. Spring held.',
      sorry: 'Found the spring. Two hours, on my knees, with a magnet. Just so you know.',
      board: 'Lost near the scene of a scooter crash: one steel spring, 11 mm. It’s my senior project. Reward.',
      snow: { help: 'You find the spring in the snow, by hand. He looks at it, then at you, and starts breathing again.' },
      kept: 'The robot takes nine steps at the showcase. Luis points at you in the crowd.', meh: 'The robot walks, a little to the left. Luis calls that your side.', lost: 'Luis presented a slideshow of a robot.',
      echo: { help: 'SIX steps. It walked into a wall but that’s the wall’s problem.', leave: 'Still looking for the 11 mm spring. A pen spring doesn’t work. I have now tried nine pens.' } },
    { id: 'grace', name: 'Grace', who: 'First-year, on the phone', prop: '', look: { shirt: '#f3ead8', hair: '#7a3320', skin: '#d9a273', bag: '#c8202f' },
      say: 'Mom, hang on. Somebody just hit me. No, I’m okay. I think I’m okay.',
      help: 'You wait until she is off the phone. Her mom asks to talk to you. You talk to her mom.',
      later: 'My mom wants to know if you got to class. I said I’d ask. Did you?',
      sorry: 'My mom heard the sorry over the phone. She says you sounded tired and you should eat something.',
      board: 'My daughter was hit by a scooter in her first semester there. I was on the phone. I heard it leave.',
      kept: 'Grace waves whenever you pass. So does her mom, on parents weekend.', meh: 'Grace made it to class. Her mom still asks how you are doing.', lost: 'Grace takes the long way around now, by the street.',
      echo: { help: 'My mom has a follow-up question. It’s about your helmet.' } },
    { id: 'devon', name: 'Devon', who: 'Junior, on his way to class', prop: '', look: { shirt: '#8fb3bf', hair: '#1a1614', skin: '#7a4a2c', bag: '#2f4a6d' },
      say: 'Ah, my knee. I just got off crutches this morning, man.',
      help: 'You walk Devon to the steps and wait while he tests the knee. It holds. You both exhale.',
      later: 'PT says the knee is good. She also says to tell you to get a slower scooter.',
      sorry: 'Knee held up. I yelled “you’re good” but you were long gone. I basically told a tree.',
      board: 'Whoever hit the guy in the knee brace: he’s back on crutches. He had been off them for four hours.',
      kept: 'Devon runs the stadium steps in May.', meh: 'Devon runs the stadium steps in May. He does them twice, out of spite.', lost: 'Devon got two more weeks of crutches. He counted.' },
    { id: 'nell', name: 'Nell', who: 'Night custodian, heading home', prop: '', look: { shirt: '#4b6b6a', hair: '#432c1d', skin: '#e2b48e', bag: '#26272a' },
      say: 'I’m all right. Just go, would you? My bus leaves in four minutes.',
      help: 'You insist on helping. The bus pulls out. You and Nell watch it all the way down the street.',
      later: 'I know you meant well. But when somebody says go, go. The next bus was forty minutes.',
      sorry: 'Sorry was plenty. I made the bus. Knee is purple, but I like purple.',
      board: 'Somebody knocked down our night custodian and kept riding. She had mopped your stairs an hour before.',
      kept: 'Nell nods at you at the bus stop. She checks the time first.', meh: 'Nell made her bus. She says you two are square.', lost: 'Nell asked to be moved to a building with no bike racks.' },
    { id: 'hector', name: 'Hector', who: 'Dining hall baker', prop: 'box', look: { shirt: '#cfccc3', hair: '#17120f', skin: '#c68f63', bag: '' },
      say: 'I’m okay, I’m okay. Oh, man. The rolls. Those were for lunch.',
      help: 'Forty rolls. The five-second rule covers about six of them. Hector counts out loud.',
      later: 'Lunch was short on bread. I blamed the birds. You owe the birds.',
      sorry: 'I yelled back “it’s okay.” It wasn’t okay. There were forty rolls.',
      board: 'Dining is out of rolls today. A scooter hit the baker and kept going. Please be nice to Hector about it.',
      kept: 'Hector gives you the corner piece. He has never said why.', meh: 'Hector gives you the small scoop. You have noticed.', lost: 'Hector goes the long way now, behind the loading dock.',
      echo: { help: 'Cinnamon rolls tomorrow. I’m taking the long way over, so don’t get any ideas.', leave: 'Rolls are back at dinner. Hector carried them over at five in the morning so there would be nobody out.' } },
    { id: 'opal', name: 'Opal', who: 'Visiting from Kearney', prop: '', look: { shirt: '#7a5d78', hair: '#e6e2d8', skin: '#98643f', bag: '#8a5f3a' },
      say: 'Oh, goodness. I was only looking for my grandson’s building.',
      help: 'You walk her to the right door. It was meant to be a surprise. Her grandson is certainly surprised.',
      later: 'Home in Kearney now. The bruise is shaped like Iowa. My grandson put it on the internet.',
      sorry: 'I believe you were sorry. I still had to ask somebody else where his building was.',
      board: 'My grandmother drove in from Kearney to surprise me and a scooter knocked her down. She still brought the pie.',
      kept: 'Opal mails you a pie. She wants the tin back, and not empty.', meh: 'Opal found the right door. It took her four more people.', lost: 'Opal has him come home to Kearney for visits now.' },
    { id: 'jonah', name: 'Jonah', who: 'Sophomore, not looking up', prop: '', look: { shirt: '#c79a4a', hair: '#8a4326', skin: '#f2d0b5', bag: '#2a3347' },
      say: 'Dude! Okay, I was on my phone. But you still hit me.',
      help: 'You go over it like two referees. He was on his phone. You were on a scooter. Nobody overturns anything.',
      later: 'i showed my roommates the spot. verdict is 60 40. not saying who has the 60',
      sorry: 'we both said sorry at the same time so technically nobody heard either one',
      board: 'Got hit by a scooter. Ok, I was on my phone. But I’d have stuck around, and I was the one on the ground.',
      kept: 'Jonah looks up at crossings now. Then he looks back down.', meh: 'Jonah still says 60 40. It moves when he is annoyed.', lost: 'Jonah tells it as 100 to nothing now.',
      echo: { help: 'new evidence. my phone says i was also walking uphill. 55 45' } },
    { id: 'ines', name: 'Ines', who: 'Works in the payroll office', prop: '', look: { shirt: '#8fa6bd', hair: '#2a1c14', skin: '#d3a078', bag: '' },
      say: 'Ow, that’s hot! Oh no. That one was my boss’s coffee.',
      help: 'You find napkins. She blots her sleeve, then hands you one. You did not know you were wearing some.',
      later: 'My boss never noticed. I don’t think he likes coffee. I’ve been bringing it for four years.',
      sorry: 'Pretty sure you said sorry to the coffee. I was a little to the left.',
      board: 'To the scooter outside our office: the stain is the size of a dinner plate, and I had to give a talk in it.',
      kept: 'Ines buys three coffees now. The third one is insurance.', meh: 'Ines got the stain out. She kept the receipt.', lost: 'Ines drinks the office coffee now. It is not good.' },
    { id: 'renee', name: 'Renee', who: 'Here to see her son', prop: 'box', look: { shirt: '#56604a', hair: '#17120f', skin: '#7e4f31', bag: '' },
      say: 'I’m fine. Is the microwave okay? And please don’t tell my son.',
      help: 'You carry the microwave up three flights. The elevator was working. Neither of you brings it up.',
      later: 'It hums now. My son says that’s new. I said, is it?',
      sorry: 'I called out “you’re fine, honey.” I say that to everybody. You were not fine, honey.',
      board: 'My mom got knocked down by a scooter while carrying MY microwave. She told me she tripped. She doesn’t trip.',
      kept: 'Renee sent cookies to your room. The tin says “movers.”', meh: 'The microwave hums. Renee says it always did.', lost: 'Renee drops things at the curb now, and stays in the car.' },
    { id: 'denise', name: 'Denise', who: 'Bus driver', prop: '', look: { shirt: '#26324a', hair: '#a5a19a', skin: '#663d26', bag: '' },
      say: 'Really? I get one ten-minute break, and you hit me on it.',
      help: 'She will not sit down. She sits all day. So you both stand there and look at the bus.',
      later: 'I saw you coming and I opened the door early. Don’t get used to it.',
      sorry: 'Sorry is fine. I also have a horn, if you want to know how I feel.',
      board: 'The bus ran late because a scooter hit the driver on her break. She drove the rest of the day with one good elbow.',
      kept: 'Denise holds the bus four extra seconds for you. She counts them.', meh: 'Denise honks when she sees you. It could mean anything.', lost: 'Denise takes her breaks in the bus now, with the door shut.' },
    { id: 'yusuf', on: 'city', name: 'Yusuf', who: 'Math grad student', prop: '', look: { shirt: '#6f7276', hair: '#17120f', skin: '#c68f63', bag: '#59614c' },
      say: 'Ow. Wait, don’t talk. I was this close to the end of a proof.',
      help: 'He has to say the proof out loud before it goes. You nod for as long as it takes. It takes a while.',
      later: 'The proof was wrong. I found the hole while I iced my elbow. So, thank you, I think.',
      sorry: 'You said sorry right at the last step. I now have a proof that ends in “sorry.”',
      board: 'Lost: one index card with most of a proof on it. A scooter and I had a disagreement. The scooter left first.',
      kept: 'You are in a footnote. “The author thanks a passing scooter.”', meh: 'Yusuf finished the proof. The word sorry is still in the draft.', lost: 'Yusuf got it back in March, in the shower.' },
    { id: 'carol', on: 'city', name: 'Carol', who: 'Class of 1979', prop: '', look: { shirt: '#8e1626', hair: '#d8d3c8', skin: '#ecc4a2', bag: '#8f1d2b' },
      say: 'Oof! That was my good knee. I only had the one.',
      help: 'She shows you where she used to lock her bike. It is a building now. You both look at the building.',
      later: 'Told my husband. He wants to meet you at the tailgate Saturday. He’s harmless. Bring chips.',
      sorry: 'In 1979 we also said sorry over our shoulders. It didn’t work then.',
      board: 'Came back to see campus after all these years and a scooter knocked me flat. We used to say hello. Carol, class of 79',
      kept: 'Carol keeps a folding chair for you at the tailgate. It is the wobbly one.', meh: 'Carol went to the game. She sat down very carefully.', lost: 'Carol watched the game at home. She says parking was easy.' },
    { id: 'josie', on: 'east', name: 'Josie', who: 'Animal science junior', prop: '', look: { shirt: '#a98f72', hair: '#bd9558', skin: '#f2d0b5', bag: '' },
      say: 'Ow! A steer already stepped on me this morning. Now you?',
      help: 'You help her up. She says sorry about the barn smell. You say sorry about the scooter. It is a good trade for you.',
      later: 'The steer says hi. I have his foot on one boot and your tire on the other. Matching set.',
      sorry: 'Heard you holler sorry. That’s more than the steer did.',
      board: 'A scooter hit a girl coming off the early barn shift and never stopped. The cattle have better manners.',
      kept: 'Josie named a calf after you. It runs into things.', meh: 'Josie ranks you just ahead of the steer.', lost: 'Josie cuts behind the barns now. It adds nine minutes.',
      echo: { help: 'The steer stepped on somebody else. You’re back in third.', leave: 'The girl with the boots is fine, thanks for asking. Nobody did. Josie' } },
    { id: 'arturo', on: 'east', name: 'Arturo', who: 'Greenhouse tech', prop: 'box', look: { shirt: '#6f8478', hair: '#a5a19a', skin: '#b07a50', bag: '' },
      say: 'My peppers! I’ve been growing those for nine weeks.',
      help: 'You repot eleven peppers on the sidewalk by hand. Arturo tells you which one was the troublemaker.',
      later: 'Ten of eleven are standing. Number six is leaning, but six always leaned.',
      sorry: 'I accept. The peppers are still talking it over.',
      board: 'A scooter went through a tray of pepper seedlings and kept going. If there’s potting soil in your wheels, it was you.',
      kept: 'Arturo leaves a pepper plant at your door. It is number six.', meh: 'Eight of eleven lived. Arturo put them where you ride past.', lost: 'Arturo started over in January, from seed.',
      snow: { help: 'You zip eleven peppers into your coat and run them inside. Arturo tells you which one was the troublemaker.' },
      echo: { help: 'Six has a flower. Nobody saw that coming, and six isn’t saying anything.', leave: 'Three of the peppers made it. They’re in the window by the sidewalk, if you’d like to look at them.' } },
    { id: 'lorraine', on: 'east', name: 'Lorraine', who: 'Retired teacher', prop: '', look: { shirt: '#8a5a66', hair: '#cfccc4', skin: '#e2b48e', bag: '#7a5d78' },
      say: 'Oh! Don’t let the quilt touch the ground, please. I’ll be all right.',
      help: 'You hold one corner up off the ground until she is standing. She makes you show her your hands first.',
      later: 'One dirty mark, bottom corner. I stitched a little scooter over it. You can hardly tell.',
      sorry: 'I taught seventh grade for thirty years. I know a sorry that’s on its way out the door.',
      board: 'A scooter rode over a hand-sewn quilt on East Campus. It took eleven months. There’s a tire track through the barn.',
      kept: 'The quilt took third. There is a very small scooter in one corner.', meh: 'Lorraine left the mark on the quilt. She sewed the date under it.', lost: 'Lorraine spent the winter unpicking one square.',
      echo: { help: 'It’s entered in the show. If a judge asks, the scooter was always there.' } },
    { id: 'pilar', on: 'east', name: 'Pilar', who: 'Dental student', prop: 'box', look: { shirt: '#4d6f8c', hair: '#432c1d', skin: '#d3a078', bag: '#6f7276' },
      say: 'Don’t move! There are teeth everywhere. Plaster ones. For class.',
      help: 'You find 31 teeth in the grass. She counts again. The last one is in the cuff of your pants.',
      later: 'All 32 turned in. I lost a point for a grass stain on a molar.',
      sorry: 'You said sorry, and then you rode over a canine. I heard it go.',
      board: 'Lost on East Campus: one plaster molar, upper left. A scooter was involved. It doesn’t bite.',
      snow: { help: 'White teeth, white snow. You find 31 of them by feel. The last one is in the cuff of your pants.' },
      kept: 'Pilar offers to look at your teeth every time she sees you.', meh: 'Pilar carved a new canine. It is better than the first one.', lost: 'Pilar turned in 29 teeth. You need 32.' },
  ];
  // How they dress. form runs from 0, a man's build, to 1, a woman's.
  const WEAR = {
    maya: { form: 0.8 }, walt: { form: 0.1 }, okafor: { form: 0.8 }, joon: { form: 0.15 }, tess: { form: 0.85 }, luis: { form: 0.1 }, grace: { form: 0.85 }, devon: { form: 0.15, mouth: 1 },
    nell: { form: 0.8, hair: 'bun', top: 'zip', legs: 'chino' }, hector: { form: 0.15, hair: 'crop', hat: 'cap', cap: '#e6e2d8', top: 'tee', mouth: 4 }, opal: { form: 0.9, hair: 'curly', glasses: 'glasses', top: 'open', tall: 0.94 }, jonah: { form: 0.1, hair: 'messy', top: 'hoodie', mouth: 1 },
    ines: { form: 0.85, hair: 'bob', top: 'button', legs: 'chino' }, renee: { form: 0.85, hair: 'braid', top: 'sweat', legs: 'jeans' }, denise: { form: 0.8, hair: 'afro', top: 'zip', legs: 'chino', glasses: 'shades' }, yusuf: { form: 0.1, hair: 'messy', glasses: 'glasses', top: 'sweat', mouth: 5 },
    carol: { form: 0.85, hair: 'bob', top: 'sweat', legs: 'jeans' }, josie: { form: 0.85, hair: 'pony', hat: 'cap', cap: '#4d5142', top: 'long', legs: 'jeans' }, arturo: { form: 0.1, hair: 'crop', top: 'button', legs: 'jeans', mouth: 4 }, lorraine: { form: 0.9, hair: 'curly', glasses: 'glasses', top: 'open' }, pilar: { form: 0.85, hair: 'long', top: 'long' },
  };
  for (const c of CAST) c.look.traits = WEAR[c.id];
  const BY = Object.fromEntries(CAST.map((c) => [c.id, c]));
  SC.CAST = BY;

  // Strangers you went past with less than three feet to spare. One of them speaks up each week.
  const NEAR = [
    { from: 'Simone', first: 'I push the campus mail cart. Eli gave me your number. You missed my cart by an inch. I’d like more than an inch.', again: 'An inch and a half today. I suppose that’s progress.', better: 'You went all the way around me today. I nearly dropped a package.' },
    { from: 'Ben', first: 'I was the one with the stroller. My daughter says your scooter goes whoosh. I say it goes whoosh too close.', again: 'She has started saying whoosh at the toaster.', better: 'She waved at you, and you had room to wave back. That’s about the right amount.' },
    { from: 'Eli', first: 'Nadia from my lab says a scooter went by so close it turned her page. She wasn’t done with the page.', again: 'Nadia says it happened again. She’s just going to read faster.', better: 'Nadia finished her chapter today. She turned every page herself. I’m only passing it on.' },
    { on: 'city', from: 'Preston', first: 'I was the guy with the sousaphone. I’m five feet wide with it on and you still found a gap.', again: 'You went by and it hummed. A low B flat.', better: 'The sousaphone thanks you for the room. So does Preston.' },
    { on: 'east', from: 'Kit', first: 'You got the top scoop off my ice cream. Not the cone. Just the scoop. I have to respect it, but no.', again: 'I eat it indoors now.', better: 'Walked the whole way with two scoops today. Both arrived.' },
    { on: 'east', from: 'Harold', first: 'I walk over every morning to look at one bur oak. Today I mostly looked at you.', again: 'The oak and I’ve moved our visit back an hour.', better: 'Saw you swing wide. The oak dropped an acorn, if that means anything to you.' },
  ];
  // The residence hall group chat, Monday to Friday. It mostly talks about the weather.
  const FLOOR = [
    ['It’s 74 out. In October. Nobody put your coat away, that’s what it wants.', 'Somebody has carved a pumpkin in the second floor shower. No questions. Please just rinse.', 'Wind is out of the south at 30. Hold on to your hat and your smaller friends.'],
    ['Whoever has a scooter charging in the hallway, we have all tripped on it. All of us.', 'Free squash in the lounge. Somebody’s uncle has a garden and no limits.', 'Still warm. The geese aren’t leaving. The geese know something.'],
    ['Rain all day. There are nine umbrellas in the lost and found. Take one. Take four.', 'The lobby floor is wet. The sign that says so is also wet. It fell over.', 'It smells like rain and dog in the stairwell. We don’t have a dog.'],
    [],
    ['Snow. It was 74 on Monday. We live here on purpose.', 'There’s a snowman by the bike racks. It’s wearing a helmet, so it’s ahead of some of you.', 'Snow. One person is outside in shorts. There’s always one.'],
  ];
  FLOOR.city = { 1: 'There’s already an RV in the stadium lot. The game is Saturday. It is Tuesday.' };
  FLOOR.east = { 0: 'They’re cutting the test plots today. If your eyes itch, that’s soybeans.', 4: 'Snow, and there’s a line for ice cream anyway. I’m in it.' };

  // Picks from a list so that the choice holds all week, even after a save, and differs from week to week.
  SC.weekly = function (g, key, list) {
    const r = g.results[0] || (g.plan && g.plan[0]) || {}; let h = 2166136261;
    for (const c of `${g.home ?? ''}|${r.label}|${r.course}|${key}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return list[(h >>> 0) % list.length];
  };
  const campus = (g) => g?.world?.map.id || 'city', local = (g, list) => list.filter((c) => !c.on || c.on === campus(g));
  // What the stranger says after the first class of the day: a complaint, another one, or thanks once you give more room.
  SC.nearMiss = function (g, list) {
    const who = SC.weekly(g, 'near', local(g, list)), told = new Set(); let out = '';
    for (let d = 0; d <= g.day; d++) {
      const r = g.results[d * 2]; out = ''; if (!r || d === 3) continue;
      if (r.calls > 1) out = told.has('first') ? 'again' : 'first'; else if (!r.calls && told.has('first')) out = 'better';
      if (told.has(out)) out = ''; else told.add(out);
    }
    return out ? [who.from, who[out]] : null;
  };
  SC.floorChat = (g) => { const own = FLOOR[campus(g)]?.[g.day], list = own ? [own, own, ...FLOOR[g.day]] : FLOOR[g.day]; return list.length ? ['Floor chat', SC.weekly(g, `floor${g.day}`, list)] : null; };
  // What happens next with someone, in the words that suit the weather.
  SC.telling = (g, c, how) => c[g.conditions().sky]?.[how] || c[how];
  // How many people you rode past too closely. On Thursday's walk it was riders passing you, which is not yours to answer for.
  SC.tooClose = (g) => (g.rules?.close || 0) - (g.style === 'foot' ? 0 : g.results[6]?.calls || 0);
  // Everyone you can still meet. People who belong to this campus come up twice as often, and people from your last week wait their turn.
  const met = new Set();
  SC.meet = function (pool, hits, rand, g, who) {
    let left = local(g, pool).filter((c) => !hits.some((h) => h.id === c.id)); const all = left, fresh = left.filter((c) => !met.has(c.id));
    if (fresh.length) left = fresh; else left.forEach((c) => met.delete(c.id));
    if (who && all.length) left = SC.couldBe(who, left, all, [...g.traffic.peds, ...g.traffic.riders]);
    left = [...left, ...left.filter((c) => c.on)]; if (!left.length) return null;
    const c = left[(rand() * left.length) | 0]; met.add(c.id); return c;
  };
  // Who has something to say this morning: yesterday's people, then anyone who did not fit the day before, then an echo from two days back.
  // Thursday has room for one, so that what Eli has to say stays on the screen.
  SC.heard = function (g, order, room = 3) {
    const by = (d) => order.flatMap((how) => g.hits.filter((h) => h.day === d && h.how === how)), y = by(g.day - 1), old = by(g.day - 2), cap = g.day === 3 ? 1 : room, was = g.day === 4 ? 1 : room;
    const out = [...y.slice(0, cap).map((h) => [h, false]), ...old.slice(was).map((h) => [h, false])].slice(0, cap + 1);
    if (out.length < 2) out.push(...old.slice(0, was).filter((h) => BY[h.id]?.echo?.[h.how] || SC.RIDERS?.[h.id]?.echo?.[h.how]).slice(0, 1).map((h) => [h, true]));
    return out;
  };

  SC.CHOICES = [
    { how: 'help', secs: 7, label: 'Stop and help', cost: 'About 7 seconds' },
    { how: 'sorry', secs: 1.5, label: 'Say sorry and go', cost: 'A second or two' },
    { how: 'leave', secs: 0, label: 'Ride off', cost: 'No time at all' },
  ];
  // What you shout over your shoulder, and what people call out as you go by.
  const SHOUTS = ['“Sorry! Sorry, I’m so late!”', '“Sorry! You okay? Great! Sorry!”', '“Oh no. Sorry! I have a class!”', '“So sorry! I have to, sorry!”'];
  // In Free Roam there is no class to be late for.
  const NO_RUSH = ['“Sorry! Sorry, that was my fault!”', '“Sorry! You okay? Great! Sorry!”', '“Oh no. Sorry! I didn’t see you!”', '“So sorry! Are you all right? Sorry!”'];
  SC.shout = (c, g) => { const list = g?.style === 'roam' ? NO_RUSH : SHOUTS; return list[(c.id.length + c.id.charCodeAt(0)) % list.length]; };
  const BARKS = {
    close: ['Too close. Leave three feet.', '“My elbow!” Leave three feet.', '“I have soup here.” Three feet, please.', '“That was my ear.” Leave three feet.', '“Whoa. Whoa.” Leave three feet.', '“I felt that.” Leave three feet.'],
    brush: ['“Hey, watch it!”', '“Excuse you.”', '“Sorry. Wait, why am I sorry?”', '“I was standing here.”', '“Good morning to you too.”', '“Hello? Shoulder?”'],
    room: ['Good pass', '“Thanks!”', 'Good pass', '“Nice bell.”'],
    rain: '“You splashed me.” Leave three feet.', snow: '“It is ICE out here.” Three feet.',
  }, said = {};
  SC.bark = function (g, type) { const n = said[type] = (said[type] ?? -1) + 1, wet = type === 'close' && n % 4 === 3 && BARKS[g.conditions().sky]; return wet || BARKS[type][n % BARKS[type].length]; };

  SC.nextPerson = (hits, rand, g = SC.game, who) => SC.meet(CAST, hits, rand, g, who);
  const count = (hits, how) => hits.filter((h) => h.how === how).length;
  SC.fled = (hits) => count(hits, 'leave');

  // Eli after the first class of the day, by what you did in it. Monday to Friday, with nothing for Thursday, when you walked together.
  const NOON = {
    help: (h, r) => [r?.helped ? `You were late because you stopped for ${h.name}? Okay. That one doesn’t count.` : `Somebody said you stopped to help ${h.name}. Good. Were you late?`, `Heard about ${h.name}. Heard you got off the scooter, too. The second part got around faster.`, `${h.name} says you stood there in the rain and helped. You must be soaked. Good.`, '', `${h.name}? On the ICE? And you stopped. Okay. Good.`],
    leave: (h) => [`Did you hear someone got hit by ${h.place}? They just left. Who does that?`, `Somebody got hit by ${h.place} this morning. The scooter never stopped. People are pretty mad.`, `Hit and run, by ${h.place}. In the RAIN. ${h.name} had to get up out of a puddle.`, '', `${h.name} got knocked down on the ice by ${h.place}. I helped look for a glove. You didn’t see anything, did you?`],
    sorry: (h) => [`${h.name} says somebody yelled sorry and kept going. I said that sounds like you. It was you?`, `I know what your sorry sounds like now. ${h.name} did it for me. It was pretty good.`, `${h.name} says you skidded, said sorry, and skidded away. I can picture it.`, '', `You hit ${h.name} on ice and said sorry from how far away?`],
  };
  const QUIET = [
    ['How is the new scooter?? Walking like a peasant over here.', 'Did you beat me there? I took the shortcut. It’s not a shortcut.'],
    ['It’s packed out. I got clipped twice and I was standing still.', 'I counted scooters on the way over. I stopped at fifty. One of them was in a tree.'],
    ['I’m soaked. You’re probably there already.', 'My shoes make a noise now. Everyone turned around. You’re dry, aren’t you.'],
    [], ['Last one of the week. Go go go.', 'One more. Then nobody has to be anywhere until Monday.'],
  ];

  // When staff are posted, Tuesday to Friday, a different notice each day. By Thursday everyone has heard what happened on Wednesday.
  const NOTICE = ['', 'Staff are at the Pedestrian Priority Zones today. Riders will be asked to get off and walk.', 'Staff are at the Pedestrian Priority Zones today, in the rain. If you ride through, expect to be stopped. Expect them to be damp.', 'Someone was hit in a Pedestrian Priority Zone on Wednesday. Staff are there today. Riders will be stopped.', 'Yes, staff are at the Pedestrian Priority Zones in the snow, too. Please get off and walk. It is also less far to fall.'];
  // The newest message is the one that always shows in full, and that is Eli's.
  SC.eliLast = (out) => [...out.filter(([from]) => from !== 'Eli'), ...out.filter(([from]) => from === 'Eli')];

  // What the phone says before a ride. Each entry is [from, text].
  SC.messages = function (g) {
    const { day, leg, hits } = g, east = campus(g) === 'east', out = [], say = (from, text) => out.push([from, text]), fled = SC.fled(hits);
    if (leg === 1) {
      const last = hits.filter((h) => h.day === day).at(-1), near = SC.nearMiss(g, NEAR);
      if (day === 3) say('Eli', g.rules?.hit ? 'Are you okay? You went DOWN. Put ice on it. I’m not going to say now you know. But now you know.' : 'Made it to class. Thanks for walking me. I looked behind us eleven times. You counted, didn’t you.');
      else say('Eli', last ? NOON[last.how](last, g.results.at(-1))[day] : SC.weekly(g, `quiet${day}`, QUIET[day]));
      if (near) say(...near);
      return out;
    }
    for (const [h, echo] of SC.heard(g, ['leave', 'help', 'sorry'])) { const c = BY[h.id]; say(h.how === 'leave' ? 'Campus board' : h.name, echo ? c.echo[h.how] : h.how === 'leave' ? c.board : h.how === 'help' ? c.later : c.sorry); }
    const quiet = out.length < 2, y = g.results.slice(day * 2 - 2, day * 2);
    if (day === 0) {
      say('Eli', SC.weekly(g, 'new', ['You bought a SCOOTER? I’ve walked this campus for two years like a normal person.', 'There’s a SCOOTER in our room. We talked about a toaster.']));
      say('Eli', `Fine. It’s cool. ${east ? 'On Center Street, from the mall to Arbor Drive,' : 'By the union'} you have to get off and walk it${east ? '' : ', all the way to Hamilton'}. And don’t hit anybody.`);
    } else if (day === 1) {
      if (g.rules?.zone) say('Eli', `You rode it right through ${east ? 'Center Street' : 'the plaza'}, didn’t you. It’s walk only there, 7:30 to 6 on weekdays. I looked it up. I’m that person now.`);
      say('Eli', 'I read the campus wheels policy for you. Three feet when you pass someone. Also electric scooters are streets only?? NOBODY knows this.');
    } else if (day === 2) say('Eli', y.length > 1 && y.every((r) => r.late) ? 'Late to both yesterday? You have a MOTOR. Anyway, it’s raining. I’m cutting past the union. Don’t splash me.' : 'Raining. Cutting past the union. If you see me, don’t splash me.');
    else if (day === 3) {
      say('Eli', `So I got hit yesterday. Scooter, no bell, right on ${east ? 'Center Street' : 'Union Plaza'} where you’re supposed to get off and walk. Wrist is wrapped. They didn’t stop.`);
      if (fled) say('Eli', 'I keep thinking about it. Who hits a person and just keeps going?');
      else if (count(hits, 'help')) say('Eli', 'You’d have stopped. I know because people keep telling me you did.');
      else if (hits.length) say('Eli', `${hits.at(-1).name} says you at least said sorry. I’d have taken a sorry.`);
      else say('Eli', 'You’ve been on that thing all week and hit nobody. So it can be done.');
      say('Eli', `Can you walk with me this morning, and leave the scooter in our room? I get jumpy around them now.${g.meet ? ` I am already out, by ${g.meet}. Meet me there.` : ''}`);
    } else {
      say('Eli', 'It snowed. The paths are ice and everybody is out there anyway. My wrist and I are walking. Ring if you come up behind me.');
      if (fled > 1) say('Eli', 'Somebody on the board says it’s a red scooter that keeps leaving. I said there are a lot of red scooters.');
    }
    const chat = quiet && SC.floorChat(g); if (chat) say(...chat);
    if (g.watched()) say('Campus notice', NOTICE[day]);
    return SC.eliLast(out);
  };

  SC.ending = function (g) {
    const { hits } = g, n = hits.length, fled = SC.fled(hits), helped = count(hits, 'help'), late = g.results.filter((r) => r.late).length, close = SC.tooClose(g), one = hits[0];
    if (!n && late > 4) return { title: 'Late, and nobody hurt', text: `Late to ${late} of ten. Your instructors would call it a bad week. The people you went around would not call it anything.` };
    if (!n && close > 19) return { title: 'You hurt nobody, barely', text: `You hit nobody. You also passed ${close} people close enough to read their phones. Eli calls that luck, and has a wrapped wrist.` };
    if (!n) return { title: 'You hurt nobody', text: 'Five days, ten classes, and everyone you passed got where they were going. Nobody will ever thank you for it. Eli bought you a coffee anyway.' };
    if (fled > 2) return { title: 'A lot of red scooters', text: 'Eli read the campus board out loud on Friday, then looked at your scooter for a while. “There are a lot of red ones,” Eli said, and went to bed.' };
    if (fled && n === 1) return { title: 'Just the one', text: `Nobody knows who hit ${one.name}. On Friday Eli, with the wrapped wrist, asked who does that. You said you did not know.` };
    if (fled > helped) return { title: 'You made good time', text: 'Eli read the campus board out loud on Friday night. All of it. You kept waiting for a good moment to say something, and then Eli went to bed.' };
    if (fled) return { title: 'Some of them know your name', text: 'You stopped when it was easy to. Eli says that is more than most people do, and looks at the wrapped wrist, and changes the subject.' };
    if (helped === n && n === 1) return { title: 'The one time', text: `Eli asked what it was like, hitting ${one.name}. You said quick. Eli said it is quick from the other side, too, and gave you half a sandwich.` };
    if (helped === n) return { title: 'You stopped every time', text: 'Eli never found out who was riding on Wednesday. “It was not you, though,” Eli says. “I would have heard about it. From you.”' };
    if (helped) return { title: 'It depended on the day', text: `You stopped for some and shouted at the rest. ${hits.find((h) => h.how === 'sorry').name} got the shout. Eli asked how you pick. You had not thought of it as picking.` };
    return { title: 'You did say sorry', text: 'Most of them heard it from behind, getting quieter. Eli says the rider on Wednesday did not even do that. It is not quite a compliment.' };
  };
  SC.epilogue = (h) => { const c = BY[h.id], k = h.how === 'help' ? 'kept' : h.how === 'leave' ? 'lost' : 'meh'; return (h.day === 4 && c.snow?.[k]) || c[k]; };
})((globalThis.SC = globalThis.SC || {}));
