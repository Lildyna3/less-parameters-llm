# For You, Mum.

*A little world made entirely of love.*

An interactive birthday experience for a mother: a cinematic welcome, a garden of flowers that bloom into messages, handwritten-style letters, reasons she's special, wishes, and a closing letter with piano music.

It's plain HTML, CSS and JavaScript: no frameworks, no build step, no server, no accounts and no API keys. Fonts and music are included in the folder, so the site doesn't need any outside services.

---

## What's inside

| Chapter | What happens |
|---|---|
| **Welcome** | Florals draw themselves in, her name appears in gold script, and the opening message fades in. *"Open your little surprise ♡"* starts the music and opens the site. |
| **Countdown** | Counts down to her birthday, switches to celebration mode on the day, and shows a warm message after the birthday (it never shows a negative number). |
| **I · A Garden of Love** | Six flowers you can tap. Each one blooms and opens a card of messages. |
| **II · Letters I Haven't Said Out Loud** | Five envelopes. Each one opens and unfolds into a paper letter. You can go from one letter to the next. |
| **III · Reasons You're Special** | *"Give me another reason ♡"* shows 33 reasons, one at a time, in shuffled order. |
| **IV · My Wishes for You** | Eight wish cards that float gently under soft light. |
| **V · The Final Letter** | A full-screen golden scene. The final letter appears line by line while petals fall and the piano plays. |

**Also included:**

- **Music player:** play/pause and mute, top right. Music never starts until she taps a button. It pauses when the tab is hidden.
- **Surprise button:** the gift icon, bottom right. Each tap shows a random loving message.
- **Hidden messages:** seven small twinkling sparkles are hidden around the page. Each one shows a secret message, and finding the last one shows a special message.
- **Progress:** a thin gold line along the top. On larger screens there are also chapter dots on the right. The garden and letters show gentle counts (for example "3 of 6 flowers in bloom").
- **Accessibility:** full keyboard navigation, visible focus rings, focus kept inside open dialogs, Escape closes, screen-reader labels, good contrast, and support for the reduced-motion setting.

---

## Folder structure

```
for-you-mum/
├── index.html              the page
├── css/style.css           all styling and animation
├── js/
│   ├── config.js           ← EVERYTHING PERSONAL LIVES HERE
│   ├── animations.js       petals, light, bursts, SVG flowers, scroll reveals
│   └── main.js             interactions, music, countdown, dialogs
├── assets/
│   ├── audio/piano.mp3     original piano piece (royalty-free, made for this site)
│   ├── fonts/              Cormorant Garamond, Jost, Pinyon Script (self-hosted, OFL)
│   └── images/             favicon + home-screen icon
├── tools/generate-piano.py regenerates the piano track (optional)
└── README.md
```

---

## Personalising it

Open **`js/config.js`** in any text editor (TextEdit, Notepad or VS Code). Everything you can change is in that one file, with notes beside each setting. Save, then refresh the page.

1. **The basics**
   ```js
   mumName:  "Mum",                 // or "Mom", "Mama", "Ammi", "Maman"…
   herName:  "",                    // optional, e.g. "Grace" (shown under her name on the welcome screen)
   fromName: "Your child, always",  // how you sign off, e.g. "Your son, Daniel"
   birthday: "2026-12-18",          // YYYY-MM-DD  ← set the real date
   ```
2. **Messages.** Rewrite the garden messages, letters, reasons, wishes, surprises and hidden messages in your own words. Every message in the file is a placeholder that doesn't claim any specific memory. Adding a real memory ("the summer you taught me to swim…") will mean far more to her than anything written for you.
   - To add another reason, copy a line such as `"You listen — really listen.",` and change the text.
   - To add a paragraph to a letter, add another quoted line inside its `paragraphs: [ … ]` list.
3. **Music.** To use a song that means something to you both, put an `.mp3` file in `assets/audio/` and change `music.src`, for example `"assets/audio/our-song.mp3"`. Only use music you have the right to use.
4. **Optional settings.** The `settings` block switches petals, particles, the progress bar, the surprise button and the hidden messages on or off.

**Tips:** keep each comma and bracket where it is. If the page goes blank after an edit, a comma or quote mark is usually missing. In Chrome, right-click → *Inspect* → *Console* shows the line with the problem.

---

## Testing it on your computer

Browsers limit some features when you open a file directly, so use a tiny local server. Any **one** of these works:

```bash
cd for-you-mum
python3 -m http.server 8000      # macOS / Linux (Python is usually installed)
# or
npx serve .                      # if you have Node.js
```

Then open **http://localhost:8000**.

**Check-list before sending it to her:**
- [ ] Her name, your sign-off and the **birthday date** are right in `config.js`.
- [ ] Tap "Open your little surprise ♡". The music starts, and play/pause and mute both work.
- [ ] Tap every flower and every letter, and press "Give me another reason ♡" a few times.
- [ ] Open the gift button, find a hidden sparkle, and read the final letter all the way to the end.
- [ ] To preview **birthday mode**, temporarily set `birthday` to today's date. To preview the after-birthday message, use a date in the past.
- [ ] On a phone: after deploying (below), open the link on an iPhone with the ring/silent switch **off** so the music can be heard.

To preview phone layouts on a computer: in Chrome, open DevTools (F12) → toggle the device toolbar (Ctrl/Cmd + Shift + M) → choose *iPhone 14 Pro*.

---

## Free deployment (HTTPS link)

The site is a plain folder of files, so free static hosts work. Pick one:

### Option A: Cloudflare Pages, drag and drop (easiest, about 2 minutes)
1. Make a free account at **pages.cloudflare.com**.
2. *Workers & Pages* → *Create* → *Pages* → **Upload assets**.
3. Name the project (for example `for-you-mum`) and drag the **contents of the `for-you-mum` folder** into the upload area.
4. Click *Deploy*. You'll get a link like `https://for-you-mum.pages.dev`.
5. To update later, open the project → *Create new deployment* → upload again.

### Option B: GitHub Pages
1. Create a new GitHub repository (it can be private only on paid plans, so a **public** repo is simplest), for example `for-you-mum`.
2. Upload the **contents** of this folder to the repository root, so that `index.html` is at the top level. You can use the web interface: *Add file → Upload files*.
3. Open *Settings → Pages* → *Build and deployment* → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → *Save*.
4. After a minute your link appears: `https://<your-username>.github.io/for-you-mum/`.

> If you'd rather keep this folder inside a bigger repository, Cloudflare Pages can connect to the repo instead: set **Build command** to *(none)* and **Build output directory** to `for-you-mum`.

### Option C: Netlify Drop
Go to **app.netlify.com/drop** and drag the `for-you-mum` folder onto the page.

All of these give you a shareable **HTTPS** link. The page includes `noindex` so search engines won't list it, but anyone with the link can open it.

**Sending it:** send her the link in a message. When she opens it on her iPhone she can tap *Share → Add to Home Screen* to keep it as an app-like icon.

---

## Technical notes

- **Performance:** one `<canvas>` draws all the petals and light using pre-rendered sprites. Pixel density is capped, the number of particles depends on screen size, and animation pauses when the tab is hidden. The flowers are drawn in code as SVG, so there are no image downloads. The whole site is about 1.8 MB, most of which is the music, and the music only loads when she opens the surprise.
- **Audio on iPhone:** iOS only lets music start after a tap and ignores volume changes, so the player uses play/pause and mute. The music starts when she taps the opening button.
- **Reduced motion:** if her device asks for less motion, the floating petals, sway and drifting light are turned off, and the text appears without the long fades.
- **Browser support:** current Safari (iOS 15.4+), Chrome, Edge and Firefox.
- **Credits:** the fonts are Cormorant Garamond, Jost and Pinyon Script (SIL Open Font License). The piano music was composed and synthesised for this project by `tools/generate-piano.py`, so it is royalty-free.

Made with all my love, just for you. ♡
