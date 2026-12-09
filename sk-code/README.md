# SK Code

Make games, stories and animations with blocks, in the browser. Opens **Scratch 3.0** (`.sb3`),
**2.0** (`.sb2`) and **1.4** (`.sb`) projects, and saves as `.sb3`.

Live at **games.civilinitiatives.org/editor/**.

## What it is

SK Code is [TurboWarp](https://github.com/TurboWarp/scratch-gui)'s editor (**GPL-3.0**), which is the Scratch editor
made faster (it compiles projects), with add-ons, custom stage sizes, high-quality pen and an extension gallery.
`patch.py` changes only:

- the app name, icons and web-app manifest
- the default sprite: **SK**, our rabbit, instead of the cat
- adds SK Code's own extensions (`extensions/`) to the Extensions list, trusted like TurboWarp's own

## SK Code's extensions

- **SK Keys** (`extensions/sk-keys.js`): case-sensitive keyboard blocks. Scratch's "when key pressed" treats
  `A` and `a` as one key; SK Keys sees the exact character typed. Blocks: when [A] typed (exact case), when any
  key typed, last key typed, key [A] held?, shift held?, caps lock on?, typed text, clear typed text,
  [A] = [B] (exact case), [T] is capital?, [T] in capitals / small letters.
- **SK Web** (`extensions/sk-web.js`): a website window on the stage. "google.com" works without https://, and
  a bar under the window opens the site in a new tab when it refuses to be shown inside other pages.
- **SK Save** (`extensions/sk-save.js`): values and whole lists kept on the device between visits, under a save
  name per game.
- **SK Touch** (`extensions/sk-touch.js`): every finger on the stage at once (number of fingers, finger N x/y,
  fingers on this sprite).
- **SK Text** (`extensions/sk-text.js`): replace, split, count, search and slice text, exact case.

They only load in SK Code (games.civilinitiatives.org/editor); anywhere else they stop with a message saying so.

"Scratch" and the Scratch Cat are trademarks of the Scratch Foundation, and TurboWarp asks forks to use their own
name, so SK Code has its own name and mascot and says it's based on TurboWarp and Scratch. The full licence is
published with the build (`editor/LICENSE-GPL.txt`), and every page links to this source.

## SK the rabbit

Original artwork, drawn in code in `mascot.py` (rounded shapes, a dark back and white front, orange feet and nose,
in the spirit of Linux's Tux). `python3 mascot.py .` writes `sk.svg`, `sk-blink.svg` and `sk-hop.svg`.

## Building

GitHub Actions (`.github/workflows/sk-code.yml`) builds it on every change to this folder: it fetches
TurboWarp's editor at a pinned commit, runs `patch.py`, builds, and publishes the result to `editor/`.
To take TurboWarp's updates, move `SCRATCH_GUI` in the workflow to a newer commit.
