# TIES QLUB

Landing page and member app for TIES QLUB, the new name for BaseCamp. Plain HTML, CSS and JavaScript, with no build step.

## Run it

```bash
python3 tools/serve.py 5181 .
```

Run it from this folder. Then open http://localhost:5181/ (landing page) and http://localhost:5181/app.html (member app).

`tools/serve.py` is a small static server that answers HTTP Range requests. Safari needs those to play `<video>`, and `python3 -m http.server` does not send them.

## Pages

- `index.html` is the landing page: a white page with a plain top bar, where each section is a rounded colour panel with a looping illustration:
  - hero (tangerine): a student leaning on a desk globe that turns;
  - "What it is" (cream): four colour tiles;
  - "Inside" (navy): four rooms (webinars, courses, events, fun), each with its own loop;
  - "Grow" (white, with the teal illustration): five steps that open one at a time;
  - "Proof" (red), "Try it" (beige, with the starter tasks) and the closing call to action (mustard).
  - Every bright section is followed by a white or light beige one, so the page alternates bright and calm: "What it is" (cream), "Grow" (white), "Try it" (beige) and the footer (white).
- `app.html` is the member app. It has Home, Courses, Learning Paths, Study Plans, Wishlist, Assignments, Practice Tests, Notes, Certificates, Webinars, Events, Fun and Settings. Each page wears the colour of its illustration: the banner, the active menu item and the phone tab bar. Everything is saved in the browser's localStorage (`qlub-app`). All names in it are sample data.

## Art and motion

The eight illustrations were generated in Higgsfield in a flat, mid-century editorial style (solid colour, long hard shadows, grain). Each one has a light, looping motion made with HyperFrames:

| Loop | Used on | Motion |
|---|---|---|
| `hero` | landing hero, app Home and Settings | the globe turns |
| `course` | Courses room, Courses, Assignments | the books float |
| `web` | Webinars room, Webinars, Practice tests | sound waves from the headphones, steam from the mug, live reactions rising |
| `event` | Events room, Events | the lanterns sway, the candles glow, confetti falls |
| `fun` | Fun room, Fun, Wishlist | the paper plane loops |
| `grow` | Grow section, Learning paths | water pours from the can, a leaf sways |
| `cert` | Proof section, Certificates | sparkles around the trophy |
| `notes` | Try it section, Notes, Study plans | the sticky notes bob, the lamp glows |

- `art/<name>.mp4` is the loop (H.264, muted, seamless) and `art/<name>.webp` is its first frame, used as the poster.
- `js/loops.js` plays a loop only while it is on screen and pauses it otherwise. With reduced motion turned on, only the poster shows. Loops added later (the app's views) are picked up automatically.
- The HyperFrames source (`qlub-loops/`) is kept outside this repository. To change a loop:
  1. edit its scene in `qlub-loops/compositions/` (or regenerate all scenes with `pipeline/build_loops.py`);
  2. render the whole reel from `qlub-loops/`:
     ```bash
     npx hyperframes render --quality delivery -o renders/all.mp4
     ```
  3. cut it into the web loops and posters:
     ```bash
     python3 pipeline/export_web.py renders/all.mp4 <path to this repo>/art
     ```
- `qlub-loops/pipeline/` also keeps the original generated illustrations (`source/`), the cut-out props and clean plates (`cut/`), and the scripts that made them: `cutprops.py` (cuts props off a flat background), `globe_prep.py` (unwraps the hero globe into a spinning texture) and `demono.py` (paints out stray marks).

## Pip the squirrel (`js/squirrel.js`)

Pip lives on every page. She only ever sits on perches: tabs (the app's sidebar, filter chips and phone tab bar), icons (feature icons, step numbers, list and course icons, the streak badge, date tiles), the globe in the hero art, and anything marked `data-perch`. She:

- glides in and lands on the globe;
- hops to the perch nearest the pointer when it rests, and stays put if nothing is close;
- potters to a nearby perch when you are idle, and waits for scrolling to stop before moving;
- naps when the page is quiet, and shows love when tapped.

To use her on new elements:

- `data-perch="fx,fy"` makes an element somewhere she can land (0–1 inside its box). The `SPOTS` list at the top of the script holds the built-in tabs and icons.
- When the user finishes a task, she celebrates on:
  ```js
  window.dispatchEvent(new CustomEvent('qlub:done', { detail: { el } }))
  ```

Script API: `window.Pip.celebrate(el)`, `love()`, `say(text)`, `flyTo(target)`, `visit(el)`.

## Fonts

Headings use Newsreader, an editorial serif, at medium weight; body text uses Inter. Both load from Google Fonts, so there are no font files to install. The look is deliberately quiet: white page, hairline edges, no outlines or offset shadows, and rounded colour panels that carry the art.

## Day and night

Both pages have a sun/moon button in the top bar that switches between day and night. The choice is saved in the browser (`localStorage` key `qlub-theme`); with no saved choice the site follows the device's light or dark setting.

- `js/theme.js` loads in `<head>` so the right mode is set before the page paints, and puts `data-night` on `<html>` when night is on.
- `css/base.css` holds the surface tokens (`--surface`, `--chipbg`, `--hoverbg`, `--side`, `--navbg`, `--btn`, …) and `css/night.css` swaps them for dark values.
- The bright colour panels (orange, mustard, teal and so on) stay the same at night, so their text and chips keep their day colours.
