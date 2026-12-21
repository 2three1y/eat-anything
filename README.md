# Eat Anything

Eat anything. Zero filter. Type it, eat it.

A tiny, dependency-free static webpage. Type anything (hotdog, car battery, uranium 235, rosey's cat food) and eat it. The button label and shake follow what you type, and each bite plays procedurally generated crunch, gulp, and burp sounds via the Web Audio API.

## Features

- Dynamic button: "Eat it" by default, "Eat [input]" as you type
- Shake intensity scales with input length
- Web Audio API sound effects (no audio files)
- Bite animation and reaction text (aria-live)
- Flavor review log and Things Eaten counter, saved in localStorage
- Keyboard friendly, respects prefers-reduced-motion

## Run it

No build step. Open `index.html` in a browser, or serve the folder with any static server.

## License

MIT. See LICENSE.
