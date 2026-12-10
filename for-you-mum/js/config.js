/* =============================================================================
   FOR YOU, MUM. — PERSONALISATION FILE
   -----------------------------------------------------------------------------
   This is the only file you need to edit.

   • Change any text between the quotation marks.
   • Keep the commas and brackets exactly where they are.
   • To start a new paragraph inside a letter, add another line to its
     "paragraphs" list.
   • If a line contains an apostrophe, the text is wrapped in double quotes
     "like this, it's fine" — keep it that way, or write \' inside single quotes.

   After saving, refresh the page in your browser to see your changes.
   ========================================================================== */

window.MUM_CONFIG = {

  /* ---------------------------------------------------------------------------
     1. THE BASICS
     ------------------------------------------------------------------------ */

  // What you call her. Shown on the welcome screen and throughout.
  mumName: "Mum",

  // Optional: her first name, shown softly beneath "Mum" on the welcome screen.
  // Leave as "" to hide it.
  herName: "",

  // How you'd like to sign off. e.g. "Your son, Daniel" or "Your daughter, Amara".
  fromName: "Your child, always",

  // Her birthday in YYYY-MM-DD format (the birthday you are celebrating).
  //  • Before this date → a gentle countdown is shown.
  //  • On this date     → the site switches to celebration mode.
  //  • After this date  → a warm celebration message (never a negative count).
  birthday: "2026-12-18",

  // Optional: her age on this birthday. Leave as null to never mention age.
  age: null,

  /* ---------------------------------------------------------------------------
     2. MUSIC
     ------------------------------------------------------------------------ */
  music: {
    // Path to the background music. An original piano piece is included.
    // To use your own song, drop an .mp3 into assets/audio/ and change this.
    src: "assets/audio/piano.mp3",
    title: "A little piano for you",
    volume: 0.55            // 0 = silent, 1 = full volume
  },

  /* ---------------------------------------------------------------------------
     3. THE WELCOME
     ------------------------------------------------------------------------ */
  welcome: {
    eyebrow: "A little world made entirely of love",
    greeting: "Happy Birthday",
    message: [
      "Before the world celebrates you today, I want you to know that someone is endlessly grateful that you’re in their world.",
      "That someone is me."
    ],
    button: "Open your little surprise ♡"
  },

  /* ---------------------------------------------------------------------------
     4. A GARDEN OF LOVE — six flowers, each holding a few messages.
     ------------------------------------------------------------------------ */
  garden: {
    title: "A Garden of Love",
    intro: "Every flower here is holding something I wanted to tell you. Tap one and let it bloom.",
    flowers: [
      {
        title: "Thank you for everything",
        colour: "rose",
        messages: [
          "Thank you for every early morning and every late night you gave without ever asking for anything back.",
          "Thank you for the meals, the reminders, the hugs and the hundred small things that quietly held my life together.",
          "Thank you for believing in me before I knew how to believe in myself.",
          "Thank you for being there — not just on the big days, but on all the ordinary ones too."
        ]
      },
      {
        title: "Things I admire about you",
        colour: "gold",
        messages: [
          "The way you keep going, even on the days when it would be easier to stop.",
          "How you can walk into a room and make it feel calmer, warmer and safer.",
          "Your quiet strength. You rarely make a show of it, but I see it.",
          "The grace you carry yourself with, and the kindness you give to people who can’t always give it back."
        ]
      },
      {
        title: "Things I don’t say enough",
        colour: "blush",
        messages: [
          "I’m proud of you. Truly.",
          "You were right about more things than I ever admitted at the time.",
          "I notice everything you do, even when I forget to say thank you.",
          "I love you — and I should say it far more often than I do."
        ]
      },
      {
        title: "Lessons you’ve taught me",
        colour: "lilac",
        messages: [
          "That kindness costs nothing and is worth everything.",
          "That you can be gentle and strong at the same time.",
          "That family is something you show up for, again and again.",
          "That it’s okay to fall, as long as you get back up — and that someone will always be there to help."
        ]
      },
      {
        title: "Why I’ll always be grateful for you",
        colour: "peach",
        messages: [
          "Because so much of who I am began with you.",
          "Because you gave me a place to come home to, wherever I am.",
          "Because your love has never had conditions.",
          "Because when I think about the person I want to become, I think about you."
        ]
      },
      {
        title: "My favourite things about you",
        colour: "ivory",
        messages: [
          "Your laugh — the real one, when something truly catches you.",
          "The way you always seem to know when something is wrong.",
          "Your hugs. Nothing else quite compares.",
          "That you are, without trying, completely and wonderfully yourself."
        ]
      }
    ]
  },

  /* ---------------------------------------------------------------------------
     5. LETTERS I HAVEN'T SAID OUT LOUD
     ------------------------------------------------------------------------ */
  letters: {
    title: "Letters I Haven’t Said Out Loud",
    intro: "Some things are easier to write than to say. These are for you, whenever you’d like to read them.",
    items: [
      {
        title: "The Woman Behind My Strength",
        greeting: "Dear Mum,",
        paragraphs: [
          "People sometimes tell me I’m strong. I always smile, because I know exactly where it comes from.",
          "I learned it from watching you. From the way you handled hard days without letting them harden you. From the way you kept caring for everyone, even when you were tired. You never sat me down and taught me how to be strong — you just lived it, every day, and I was paying attention.",
          "So whenever I manage to be brave, or patient, or to keep going when I want to give up, a little part of that belongs to you.",
          "Thank you for showing me how."
        ],
        signoff: "With love,"
      },
      {
        title: "My First Home",
        greeting: "Dear Mum,",
        paragraphs: [
          "Before I ever had an address, I had you. You were my first home.",
          "Home was your voice, your arms, your patience. It was knowing that whatever happened out there, there was somewhere — someone — I could always come back to.",
          "I’ve been to new places and met new people, and I’ve slowly built a life of my own. But no matter where I am, part of me still feels most at home when I’m with you.",
          "I hope you know that you made a place in the world feel safe for me. That’s one of the greatest gifts anyone has ever given me."
        ],
        signoff: "Always coming home to you,"
      },
      {
        title: "Thank You for Choosing Me",
        greeting: "Dear Mum,",
        paragraphs: [
          "Being a mother isn’t something you do once. It’s something you choose every single day — on the easy days, the busy days, and the days when I didn’t make it easy at all.",
          "And every day, you chose me. You chose to listen, to forgive, to try again, to love me through the moments I didn’t deserve it.",
          "I don’t think I understood how much of a choice that was until I grew older. I understand a little better now.",
          "Thank you for choosing me, over and over again. I’ll spend my life trying to choose you back."
        ],
        signoff: "Gratefully yours,"
      },
      {
        title: "Things I Hope You Never Forget",
        greeting: "Dear Mum,",
        paragraphs: [
          "I hope you never forget that you are loved — not for what you do, but simply for who you are.",
          "I hope you never forget that the sacrifices you made, the big ones and the small invisible ones, did not go unnoticed.",
          "I hope you never forget that it’s okay to rest. That you deserve to be looked after too.",
          "And I hope you never forget that whatever happens, wherever life takes us, you will always have me in your corner."
        ],
        signoff: "Please remember,"
      },
      {
        title: "If I Could Give You One Thing",
        greeting: "Dear Mum,",
        paragraphs: [
          "I’ve thought about this more than you might expect. If I could give you just one thing, what would it be?",
          "It wouldn’t be something you can wrap. I think I’d give you the chance to see yourself the way I see you, just for a moment.",
          "You’d see someone who is kind without being asked to be. Someone who is stronger than she realises. Someone who has made more of a difference to the people around her than she will ever know.",
          "If you could see that, even for a moment, I think you’d finally understand why I’m so grateful that you’re my mum."
        ],
        signoff: "With all my heart,"
      }
    ]
  },

  /* ---------------------------------------------------------------------------
     6. REASONS YOU'RE SPECIAL — one appears with each tap. Add as many as you like.
     ------------------------------------------------------------------------ */
  reasons: {
    title: "Reasons You’re Special",
    intro: "I could never fit them all on one page, so here they are, one at a time.",
    button: "Give me another reason ♡",
    items: [
      "You are kind in a way that never asks for credit.",
      "You make people feel welcome without even trying.",
      "Your patience has carried me through more than you know.",
      "You are stronger than you give yourself credit for.",
      "You always find a way, even when there doesn’t seem to be one.",
      "You love with your whole heart, every single time.",
      "Your advice has a way of making sense years later.",
      "You make ordinary days feel warm.",
      "You never gave up on me.",
      "You listen — really listen.",
      "Your hugs fix things that words can’t.",
      "You put others first so naturally that most people don’t notice. I do.",
      "You have taught me more by example than any lesson ever could.",
      "You forgive generously.",
      "You stay calm when everyone else is falling apart.",
      "Your laugh is one of my favourite sounds in the world.",
      "You give people second chances, and third ones too.",
      "You make the people around you braver.",
      "You carry so much, and you still make room for everyone else.",
      "You believed in me before I gave you any reason to.",
      "You are honest with me, even when it would be easier not to be.",
      "Your love feels like home.",
      "You make the world gentler just by being in it.",
      "You show up. Always.",
      "You find beauty in small things, and you taught me to look for it too.",
      "You are wiser than you think you are.",
      "You never stop caring, even from far away.",
      "You turn a house into a home.",
      "You have a heart that has room for everyone.",
      "You’ve shaped who I am in the best possible ways.",
      "You make me want to be a better person.",
      "Because there is only one of you, and I got you.",
      "Because being your child is one of the luckiest things that has ever happened to me."
    ]
  },

  /* ---------------------------------------------------------------------------
     7. MY WISHES FOR YOU
     icon options: sun, heart-pulse, leaf, camera, star, smile, heart, cake
     ------------------------------------------------------------------------ */
  wishes: {
    title: "My Wishes for You",
    intro: "If wishes were gifts, these are the ones I would wrap for you.",
    items: [
      { icon: "sun",         title: "Happiness",              text: "I wish you days that feel light, and mornings you look forward to." },
      { icon: "heart-pulse", title: "Good Health",            text: "I wish you strength in your body and comfort in your rest, for many years to come." },
      { icon: "leaf",        title: "Peace of Mind",          text: "I wish you quiet moments where nothing needs fixing and nothing needs carrying." },
      { icon: "camera",      title: "More Beautiful Memories", text: "I wish you so many more moments worth remembering — and I hope I’m in lots of them." },
      { icon: "star",        title: "Fulfilled Dreams",       text: "I wish you every dream you put aside for others, finally coming back around to you." },
      { icon: "smile",       title: "Laughter",               text: "I wish you the kind of laughter that leaves you breathless and happy." },
      { icon: "heart",       title: "Love",                   text: "I wish you love that returns to you as freely as you have always given it." },
      { icon: "cake",        title: "Many More Birthdays",    text: "I wish you so many more birthdays — and I want to celebrate every single one with you." }
    ]
  },

  /* ---------------------------------------------------------------------------
     8. THE FINAL LETTER — each line appears gently, one after another.
     ------------------------------------------------------------------------ */
  finalLetter: {
    button: "Read my final letter ♡",
    lines: [
      "One day, I’ll hopefully be able to give you even a fraction of the happiness you’ve given me.",
      "Until then, I hope you never forget how much you mean to me.",
      "You are more than my mother. You are one of the greatest blessings of my life."
    ],
    closing: "Happy Birthday, Mum.",
    love: "I love you. Always.",
    signature: "Made with all my love, just for you. ♡"
  },

  /* ---------------------------------------------------------------------------
     9. SURPRISE BUTTON — the little gift button in the corner.
     ------------------------------------------------------------------------ */
  surprises: [
    "Just a reminder: you are deeply, deeply loved.",
    "If nobody has told you today — you’re doing an amazing job.",
    "I hope you smile at least a hundred times today.",
    "You deserve every good thing coming your way.",
    "Somewhere right now, I am thinking about how lucky I am.",
    "Today is about you. Please let yourself enjoy it.",
    "You are the kind of person the world needs more of.",
    "Of all the people in this world, I’m grateful that I get to call you Mum.",
    "You make everything better. Even this website.",
    "Take a deep breath. You are appreciated more than you know."
  ],

  /* ---------------------------------------------------------------------------
     10. HIDDEN MESSAGES — little sparkles hidden around the page.
     There are 7 hiding places. Each shows one of these.
     ------------------------------------------------------------------------ */
  hiddenMessages: [
    "You found one! Just like you always find a way to make me smile.",
    "Psst… you’re my favourite person.",
    "Every flower in this garden was planted thinking of you.",
    "You’ve always been better at finding things than me. Some things never change.",
    "Thank you for every time you said “I’m fine” so I wouldn’t worry. I noticed.",
    "If I could, I’d give you a day off from worrying — forever.",
    "You found them all. Of course you did. ♡"
  ],

  /* ---------------------------------------------------------------------------
     11. BIRTHDAY COUNTDOWN WORDING
     ------------------------------------------------------------------------ */
  countdown: {
    before: "Until your birthday",
    today: "Today is your day. Happy Birthday, Mum ♡",
    todayNote: "It’s your birthday today — let the celebrating begin ♡",
    after: "Your birthday has come and gone — but you are celebrated every single day."
  },

  /* ---------------------------------------------------------------------------
     12. OPTIONAL SETTINGS
     ------------------------------------------------------------------------ */
  settings: {
    petals: true,            // floating petals in the background
    particles: true,         // soft golden light particles
    showProgress: true,      // the small progress indicator
    showSurpriseButton: true,
    showHiddenMessages: true
  }
};
