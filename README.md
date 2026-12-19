# Gopal Halder

My portfolio. A static site with no build step.

- `index.html` has all the words.
- `style.css` has the layout and colours.
- `blocks.js` draws about 7,000 blocks in WebGL and turns them from one shape into the next as you scroll.
- `script.js` runs the timeline walk, the Reel walkthrough and the video.
- `reels/` has the Reels, `shots/` has real screenshots, and `money-check/` is a working tool built with React.
- `assets/face.bin` is my face as blocks: six bytes each for x, y, depth, red, green and blue.

To see it on your computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

Vercel publishes every push to `main`.

Fonts: Jersey 10 and Hanken Grotesk, both under the SIL Open Font License.
