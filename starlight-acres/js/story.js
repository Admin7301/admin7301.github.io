// All words in the game live here. Speakers: J Juno, P Pip, V Grandma Vega, H the Hush, N narrator.
export const CROPS = [
  { name: 'Glowbean',   grow: 10, pay: 5,  hue: '#5ff0d0' },
  { name: 'Frostberry', grow: 20, pay: 11, hue: '#8fd0ff' },
  { name: 'Cometcorn',  grow: 30, pay: 20, hue: '#ffc14d' },
  { name: 'Zapple',     grow: 45, pay: 34, hue: '#ff6fb8' },
  { name: 'Moonmelon',  grow: 60, pay: 50, hue: '#d9f28a' },
  { name: 'Heartbloom', grow: 90, pay: 80, hue: '#ff8f8a' },
];

export const CHAPTERS = [
  {
    island: 'Home Meadow', title: 'Water the beans', shape: 'the Watering Can', cost: [25, 40, 60],
    arrive: [],
    stars: [
      [['P', 'You lit a star! With a BEAN!'], ['J', 'Pip, look at the grass. The color is coming back!'],
       ['P', 'Um. Juno? What is that dark thing out there? The one with eyes?'], ['J', "It's not doing anything. It's just watching us."]],
      [['P', 'Hold on. My antenna hears something. Beep, beep, old lady beep.'], ['P', "It's one of Grandma's recorders! It's hidden somewhere on this island."]],
      [['J', 'The whole farm lit up!'], ['P', 'The dark thing moved closer. I named it the Hush, because everything goes hush when it shows up.'],
       ['J', "Grandma's next recorder must be on the frozen island."], ['P', 'We can take the Barrow. It is a wheelbarrow with rockets. It is mostly safe.']],
    ],
    tape: [['V', 'Hello, my little sprout. If you found this, the beans worked.'], ['V', 'Starlight is funny stuff. The more you share it, the brighter it gets.'],
           ['V', "Remember that. It'll matter later."], ['P', 'Why would she say LATER? I do not like later.']],
  },
  {
    island: 'Frostglass', title: 'Somebody is freezing', shape: 'the Mitten', cost: [90, 140, 200],
    arrive: [['P', 'Welcome to Frostglass. My knees are frozen, and I do not have knees.'], ['P', 'The plots are iced over. Tap the ice to crack it!'],
             ['J', 'I found new seeds. Frostberries! They taste like a snow day.']],
    stars: [
      [['J', 'Pip, look at the Hush. It\'s shivering.'], ['P', 'Good! I mean, is it good? Why would a monster shiver?']],
      [['P', 'Beep, beep, old lady beep! There is another recorder close by.']],
      [['P', 'One frostberry is missing. I counted twice.'], ['J', 'The Hush took it. It\'s holding it like a night light.'],
       ['P', 'That is either very sweet or very scary.'], ['J', 'Next stop, Ember Ridge. At least it\'s warm there.']],
    ],
    tape: [['V', 'I came out here to catch whoever was taking the starlight.'], ['V', 'I expected a thief. I found somebody freezing.'],
           ['J', 'Somebody? Who?'], ['P', 'The tape ran out. Your grandma is very dramatic.']],
  },
  {
    island: 'Ember Ridge', title: 'The sky throws rocks', shape: 'the Kite', cost: [220, 320, 440],
    arrive: [['P', 'Ember Ridge! Warm, cozy, and rocks fall out of the sky.'], ['P', 'Tap the meteors before they land. They pop into bonus starlight!'],
             ['J', 'So the sky throws prizes at us?'], ['P', 'At very high speed, yes.']],
    stars: [
      [['J', 'That big meteor was heading right for us. The Hush blocked it!'], ['P', 'Maybe it slipped.'], ['J', 'It said "ow," Pip.']],
      [['P', 'Old lady beep! Somewhere near the hot rocks.']],
      [['J', "There's a tiny light inside the Hush. Like a lantern."], ['P', 'Grandma has a lantern. I am choosing not to think about that.'],
       ['J', 'We need the next recorder. Magnet Mesa, here we come.']],
    ],
    tape: [['V', 'It hums at night, you know. The same little tune I used to sing to your mom.'], ['V', 'So I sing it back. It stops shaking when I sing.'],
           ['J', 'Grandma is singing to the HUSH?'], ['P', 'I have so many questions and only one antenna.']],
  },
  {
    island: 'Magnet Mesa', title: 'Hmm', shape: 'the Horseshoe', cost: [450, 600, 800],
    arrive: [['P', 'Magnet Mesa. My antenna is spinning. I feel like a ceiling fan.'], ['P', 'When a storm hits, tap the tower that matches its color. The crops will zoom!'],
             ['J', 'These seeds are buzzing. I think they\'re Zapples.']],
    stars: [
      [['J', "Listen. The Hush is humming. That's Grandma's song!"], ['H', '...hmm?'], ['P', 'It said hmm. Juno. It said HMM.']],
      [['P', 'Old lady beep, and it is LOUD. We must be close to her.']],
      [['P', 'So it never wanted to eat the light.'], ['J', 'It just wanted to be warm. Come on, Pip. One more island.']],
    ],
    tape: [['V', "It isn't a monster, sprout. It's a star that never got lit."], ['V', "Just a baby one. It's been cold its whole life."],
           ['V', "I'm staying with it so it isn't alone. Come find us, and bring something bright."], ['J', "She's not lost. She's BABYSITTING."]],
  },
  {
    island: 'The Quiet Garden', title: 'Good morning, Hush', shape: 'the Heart', cost: [650, 850, 1100],
    arrive: [['H', '...cold.'], ['J', "Hi, Hush. I'm Juno. I brought snacks."], ['P', 'Hello, sir. Or baby. Sir Baby.'],
             ['P', 'It cuddles the plants and they fall asleep. Tap the Hush to tickle it awake!'], ['J', "Let's grow a lot of light and share it."]],
    stars: [
      [['H', '...warm?'], ['J', 'Yes! Warm! That\'s what that is!']],
      [['H', '...friend?'], ['P', 'Oh no. I love it.'], ['P', 'Wait. Old lady beep! And it is not coming from a tape this time.']],
      [['H', 'More friends. Less dark.'], ['J', "It's ready. Let's plant the Heartbloom."]],
    ],
    tape: [['V', 'Is that my sprout? I can hear you from in here!'], ['J', 'Grandma! Are you INSIDE the Hush?'],
           ['V', "It's a very big hug, dear. If I let go, it gets scared."], ['V', "I left you one last seed, the Heartbloom. It's bright enough to light a star."]],
  },
];

export const INTRO = [
  ['N', 'Far past the last planet, there is a farm that grows starlight.'],
  ['N', 'Grandma Vega ran it for fifty years. Tonight, she left it to you.'],
];
export const INTRO2 = [
  ['N', 'And tonight, the stars started going out.'],
  ['P', 'Juno! You\'re here! I have been screaming very quietly for an hour.'],
  ['J', "Pip? Where's Grandma?"],
  ['P', 'Gone! She left a note. It says, "Back soon. Water the beans."'],
  ['J', 'The stars are going out, and she left a note about BEANS?'],
  ['P', 'To be fair, they are very good beans.'],
];
export const HEART = [
  [['H', '...scared.'], ['J', "Me too. I'll stay right here."]],
  [['P', 'I will also be here. Behind you. But here.']],
  [['V', 'Almost there, little one. Almost morning.']],
];
export const FINALE1 = [['H', '...oh.'], ['H', 'Oh! WARM!']];
export const FINALE2 = [
  ['V', "There's my sprout."], ['J', 'Grandma! You said BACK SOON!'], ['V', 'And here I am. How are the beans?'],
  ['P', 'She asked about the beans. I am leaking oil. These are happy leaks.'],
  ['N', 'The little star kept its name. Every morning it comes up over Starlight Acres, and everybody says the same thing.'],
  ['J', 'Good morning, Hush.'],
];
export const SPEAKER = { J: 'Juno', P: 'Pip', V: 'Grandma Vega', H: 'The Hush', N: '' };
