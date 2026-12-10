# For You, Mum.

*A little world made entirely of love.*

This is a personal birthday experience for one person, designed first for her iPhone. Typography, letters and small, quiet interactions carry the emotion. It uses no photographs at all and is complete without them.

It's plain HTML, CSS and JavaScript: no frameworks, no build step, no server, no accounts and no API keys. The whole site is about 1.6 MB, and almost all of that is the optional piano music.

---

## The experience

| | What happens |
|---|---|
| **Opening** | A full-screen title: *Happy Birthday, Mum.* The words rise into place, then your opening message appears. *"Open your little surprise ♡"* starts the experience. A **Play music** switch beside it lets her choose whether music plays. |
| **For You, Mum.** | A quiet title page with a single line drawing of a heart. |
| **The sentence** | *"Of all the people in this world, I'm grateful that I get to call you Mum."* lights up word by word as she scrolls. |
| **Chapter One · Things I want you to know** | Six cards in a row that she swipes through sideways. Tapping a card opens a sheet that slides up from the bottom (like on iPhone). It shows the messages one at a time each time she taps *Continue*. She can close it by pulling it down. |
| **Chapter Two · Letters** | Five letters shown as small books on a shelf. Each one opens in a reader inspired by Apple Books, with a gold drop cap, a reading-progress line and an **Aa** menu for text size and page colour (White, Ivory or Night). At the end, *Up next* goes to the next letter. |
| **Chapter Three · Reasons** | A stack of cards inspired by Apple Journal. She swipes the top card away, or taps *"Give me another reason ♡"*. There are 33 reasons in a shuffled order. |
| **Chapter Four · Wishes** | Eight wish cards. Tapping one "sends" it to her, and it fills with warm gold light. |
| **Chapter Five · The Final Letter** | A full-screen dedication in soft golden light. Your words appear one line at a time, ending with *Happy Birthday, Mum.* in gold. |

**Throughout the site:**

- **Glass controls at the top:** play/pause, mute, and a gift button that shows a random loving message.
- **A floating chapter bar at the bottom**, like an iPhone tab bar. It slides away while she reads and comes back when she scrolls up. A thin gold progress line runs along the top.
- **Seven hidden sparkles.** Each one shows a secret message as a notification-style banner.
- **iPhone details:** safe-area spacing for the notch and home indicator, 44-point tap targets, the system San Francisco and New York fonts, no sideways scrolling, and the page can be added to the Home Screen.
- **Accessibility:** works fully with a keyboard, keeps focus inside open dialogs, Escape closes, screen-reader labels, strong contrast, and respects *Reduce Motion*. With Reduce Motion on, everything appears without animation.

**Music** never plays until she taps the opening button, and only if the *Play music* switch is on. It pauses when she leaves the tab, and she can pause or mute it at any time.

---

## Folder structure

```
for-you-mum/
├── index.html              the page
├── css/style.css           all styling
├── js/
│   ├── config.js           ← EVERYTHING PERSONAL LIVES HERE
│   ├── animations.js       small motion helpers (reveals, sentence, swipe, sheet drag)
│   └── main.js             interactions, music, reader, dialogs
├── assets/
│   ├── audio/piano.mp3     original, royalty-free piano piece
│   ├── fonts/              empty: the site uses the iPhone's own fonts
│   └── images/             favicon and Home Screen icon
├── tools/generate-piano.py regenerates the piano track (optional)
└── README.md
```

---

## Personalising it

Open **`js/config.js`** in any text editor. Everything you can change is in that one file, with notes beside each setting. Save the file, then refresh the page.

```js
mumName:  "Mum",                 // or "Mom", "Mama", "Ammi", "Maman"…
herName:  "",                    // optional first name, shown softly on the opening screen
fromName: "Your child, always",  // how you sign off, e.g. "Your son, Daniel"
```

| Section in `config.js` | What it controls |
|---|---|
| `welcome` | The opening message, button text and the sentence that lights up as she scrolls (`statement`) |
| `notes` | The six cards in Chapter One. Each has a `title`, an `icon` (hands, star, quote, compass, home or heart) and its `messages` |
| `letters` | The five letters: `title`, `cover` tint (blush, champagne, ivory, sand or rose), `greeting`, `paragraphs` and `signoff` |
| `reasons` | The list of reasons. Add as many as you like |
| `wishes` | The eight wish cards and their icons |
| `finalLetter` | The final dedication, line by line |
| `surprises` | Messages behind the gift button |
| `hiddenMessages` | The seven secret messages |
| `music` | The music file, its volume, and whether the *Play music* switch starts on or off |
| `settings` | Turn the chapter bar, gift button or hidden messages on or off |

The included messages are sincere placeholders that don't claim any specific memory. Replacing a few with real moments will make it far more personal. Keep each comma and quotation mark in place. If the page goes blank after an edit, a comma or quote mark is usually missing.

**Your own music:** put an `.mp3` in `assets/audio/` and set `music.src`, for example `"assets/audio/our-song.mp3"`. Only use music you have the right to use.

---

## Testing

```bash
cd for-you-mum
python3 -m http.server 8000     # or: npx serve .
```

Open **http://localhost:8000**. To preview it on a computer as it will look on an iPhone, open Chrome DevTools (F12) → device toolbar (Ctrl/Cmd + Shift + M) → *iPhone 14 Pro*.

**Before you send it:**
- [ ] Her name and your sign-off are right in `config.js`.
- [ ] Open the surprise with the music switch on, then try play/pause and mute.
- [ ] Open every card and letter, try **Aa** in the reader, swipe through a few reasons, and tap the wishes.
- [ ] Try the gift button, find a hidden sparkle, and read the final letter to the end.
- [ ] On a real iPhone (after deploying): turn the silent switch off to hear the music. Also try *Settings → Accessibility → Motion → Reduce Motion*.

---

## Free deployment (HTTPS link)

**Cloudflare Pages (easiest):** go to dash.cloudflare.com → *Workers & Pages* → *Create* → *Pages* → **Upload assets**. Drag in the *contents* of `for-you-mum/` and deploy. You'll get a link like `https://for-you-mum.pages.dev`.

**GitHub Pages:** create a new (public) repository, upload the *contents* of this folder so `index.html` is at the top level, then go to *Settings → Pages* and choose branch `main`, folder `/ (root)`. You'll get a link like `https://<username>.github.io/<repo>/`.

**From this repository:** in Cloudflare Pages choose *Connect to Git*, leave the build command empty, and set the output directory to `for-you-mum`.

**Netlify Drop:** drag the folder onto app.netlify.com/drop.

All of these give you a shareable HTTPS link. The page asks search engines not to list it, but anyone with the link can open it. On her iPhone she can tap **Share → Add to Home Screen** to keep it like an app.

---

## Technical notes

- **No images needed:** the illustrations are small inline line drawings, the glow comes from CSS gradients, and the fonts are the device's own. Nothing heavy is downloaded except the music, which loads only after she opens the surprise.
- **Motion:** there is no canvas and there are no particles. Motion is limited to fades, rises and sheet movements using CSS transitions, plus one scroll listener throttled to the screen's frame rate.
- **Audio on iPhone:** iOS ignores web volume changes, so the controls are play/pause and mute.
- **Remembered settings:** the reader's text size and page colour, and the music switch, are saved on her device (localStorage).
- **Browsers:** iOS Safari 15.4 and newer, and current Chrome, Edge and Firefox.
- This is a personal project. It is inspired by the feel of Apple's design, but it is not affiliated with Apple and uses none of Apple's logos or branding.

Made with all my love, just for you. ♡
