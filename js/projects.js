/* Portfolio projects (from assets-raw/<category>/<project>/notes.txt).
   Paths are relative to website/. Featured order comes from assets-raw/home-featured.txt.
   media/<id>.mp4 is the film for computers, <id>-s.mp4 for phones, <id>-peek.mp4 the short silent preview, <id>.webp the still:
   light copies made by _scratch/films.sh, so nobody needs Figma, Rive or After Effects to see them.
   what, why, how: the story shown beside the film. Blinkit and AutoPay tell theirs on their own pages. */
window.PROJECTS = [
  {
    id: 'blinkit-christmas', cat: 'motion', featured: 1,
    title: 'Blinkit Christmas: The Delivery Partner Is Santa',
    line: 'A festive motion and illustration concept for a quick-commerce app.',
    tools: ['Figma', 'Lottie'], format: 'App concept',
    still: 'media/blinkit-christmas.webp',
    peek: 'media/blinkit-christmas-peek.mp4',
    link: 'blinkit-christmas/index.html',
    note: 'Unofficial concept. Not made for or with Blinkit.'
  },
  {
    id: 'chatgpt-ad', cat: 'motion', featured: 3,
    title: 'ChatGPT: Concept Launch Ad',
    line: 'An Apple-keynote-style launch film told only through kinetic type, glass UI and light.',
    tools: ['After Effects'], format: '35 s · 16:9',
    still: 'media/chatgpt-ad.webp',
    video: 'media/chatgpt-ad.mp4', small: 'media/chatgpt-ad-s.mp4', peek: 'media/chatgpt-ad-peek.mp4',
    note: 'Concept / spec ad. Not affiliated with OpenAI.',
    what: 'An Apple-keynote-style product launch film for ChatGPT, told only through kinetic type, glass UI and light. It opens on “We are in the age of AI.”',
    why: 'I wanted to show I can do premium product launch motion: calm, confident, lots of negative space, one idea per moment.',
    how: ['Wrote a creative brief first: the look, the scene list, the motion rules',
          'Built one precomp per scene in After Effects, with shapes that morph instead of hard cuts',
          'Glass panels, soft glows, a horizon-light logo reveal, and motion blur on everything']
  },
  {
    id: 'spiderman-login', cat: 'interactivity', featured: 4,
    title: 'Spidey Sign-In: Interactive Login',
    line: 'A login screen where a chibi Spider-Man reacts instantly to everything you type.',
    tools: ['Rive', 'State machine'], format: 'Interactive',
    still: 'media/spiderman-login.webp',
    video: 'media/spiderman-login.mp4', small: 'media/spiderman-login-s.mp4', peek: 'media/spiderman-login-peek.mp4',
    note: 'Fan art, a personal project.',
    what: 'A login screen where a chibi Spider-Man reacts to everything you do: he reads a book while your password is hidden, peeks when you show it, and shakes his head at a wrong one.',
    why: 'Logins are boring. I wanted to show how much personality and delight a tiny everyday moment can have, and that the reaction can be instant.',
    how: ['Storyboarded the beats and six expressions first',
          'Built the character, the animations and the state machine in Rive',
          'Put real, invisible text fields over the drawn ones, so it works with a keyboard like a real form']
  },
  {
    id: 'autopay', cat: 'ui-ux', featured: 2,
    title: 'AutoPay, Made Clear: UI/UX Case Study',
    line: 'Making UPI AutoPay easy to see, understand and stop in a payment app.',
    tools: ['Figma', 'UX research'], format: 'Case study',
    screens: ['autopay/images/screen-home.webp',
              'autopay/images/screen-autopay-page.webp',
              'autopay/images/screen-stop-sheet.webp'],   // left, middle, right: move gently, no video
    link: 'autopay/index.html'
  },
  {
    id: 'cheffest', cat: 'motion',
    title: 'Cheffest: Toy World Brand Film',
    line: 'A food delivery story rebuilt as a hyper-real miniature toy world.',
    tools: ['After Effects', '3D assets'], format: '15 s · 16:9',
    still: 'media/cheffest.webp',
    video: 'media/cheffest.mp4', small: 'media/cheffest-s.mp4', peek: 'media/cheffest-peek.mp4',
    what: 'A 15-second film for a food delivery app: a phone rises, “Order Now” gets tapped, food pops in, a scooter rides through town, and dinner is handed over.',
    why: 'I first made it as a flat 2D illustration. I rebuilt the same story as a miniature toy world to push the look further.',
    how: ['Kept the original story beats and re-timed them to exactly 15 seconds',
          'Styled every object as a collectible toy: matte plastic, clay, chunky shapes',
          'Lit it like a tabletop miniature, then animated and composited it in After Effects']
  },
  {
    id: 'dot-key', cat: 'motion',
    title: 'Dot & Key SPF 50+: Find Your Sun',
    line: 'A bright, juicy vertical product film built for Reels and Stories.',
    tools: ['After Effects', '3D renders'], format: '15 s · 9:16',
    still: 'media/dot-key.webp',
    video: 'media/dot-key.mp4', small: 'media/dot-key-s.mp4', peek: 'media/dot-key-peek.mp4',
    note: 'Concept ad, not an official Dot & Key campaign.',
    what: 'A 15-second vertical product film for the Dot & Key sunscreen range.',
    why: 'To show beauty-brand motion for social: bright, juicy, fast, and built for a phone screen.',
    how: ['Wrote a build spec and a scene-by-scene plan, 8 scenes in all',
          'One After Effects master comp with a precomp per scene and timed markers',
          'A flavour wall for the variants, built from a single template',
          'Photoreal bottle renders, fruit and cream textures, and a colour grade'],
    tall: true
  },
  {
    id: 'penguin-toggle', cat: 'interactivity',
    title: 'Penguin Day/Night Toggle',
    line: 'A toggle switch with a penguin who gets sleepy at night and wakes up by day.',
    tools: ['Rive', 'State machine'], format: 'Interactive',
    still: 'media/penguin-toggle.webp',
    video: 'media/penguin-toggle.mp4', small: 'media/penguin-toggle-s.mp4', peek: 'media/penguin-toggle-peek.mp4',
    what: 'A day and night toggle switch with a penguin who reacts when you flip it.',
    why: 'A practice project to understand how Rive works: state machines, the timeline, and how one toggle can control a whole character.',
    how: ['Drew the penguin and the toggle in Rive',
          'Made two animations on the timeline, Day and Night',
          'Connected them with a state machine: flip to night and the penguin gets sleepy, flip to day and it wakes up']
  },
  {
    id: 'learnova', cat: 'ui-ux',
    title: 'Learnova: App Onboarding',
    line: 'Friendly onboarding for an exam-prep app, with hand-drawn illustrations.',
    tools: ['Figma', 'Illustration'], format: 'Mobile app',
    still: 'media/learnova.webp',
    video: 'media/learnova.mp4', small: 'media/learnova-s.mp4', peek: 'media/learnova-peek.mp4',
    what: 'Onboarding for a learning app for students preparing for exams like JEE, NEET, UPSC and school boards: a splash screen, then three illustrated slides.',
    why: 'The first few seconds decide whether a student stays. I wanted it to feel friendly, calm and motivating, not like a boring tutorial.',
    how: ['Drew every illustration in Figma with the pen tool',
          'Gave the characters big bodies and small heads, so the app has its own personality',
          'A soft colour for each slide, a handwritten-style headline and simple black buttons',
          'Prototyped the whole flow in Figma: Next, Back, Skip and progress dots'],
    tall: true
  },
  {
    id: 'hero-xoom', cat: 'playground', soon: true,
    title: 'Hero Xoom: Every Ride Knows HER Story',
    line: "A Women's Day illustration campaign. In progress.",
    tools: ['Figma', 'Illustration'], format: 'Coming soon'
  }
];

window.CATEGORIES = [
  { id: 'featured',      label: 'featured',      blurb: 'A few favourites to start with: motion, interaction and UI.' },
  { id: 'motion',        label: 'motion',        blurb: 'Launch films and brand ads, built frame by frame in After Effects.' },
  { id: 'interactivity', label: 'interactivity', blurb: 'Characters and UI that react to you, built with Rive state machines.' },
  { id: 'ui-ux',         label: 'ui / ux',       blurb: 'App flows designed and prototyped in Figma.' },
  { id: 'playground',    label: 'playground',    blurb: 'Illustration and experiments, the fun side projects.' }
];
