# Taxi Rush (Game ID: G0265)

A 2D top-down racing/vehicle game built with HTML5, CSS3, and vanilla JavaScript.

## Project Structure

- `index.html` — Entry point with an 800x500 HTML5 Canvas
- `style.css` — Responsive layout and styling
- `js/` — Modular game scripts (`main.js`, `game.js`, `player.js`, `levels.js`, `collision.js`, `ui.js`, `audio.js`)
- `assets/` — Game assets (`images/`, `audio/`)

## Controls

- **Arrow Keys** or **WASD** to drive the taxi
- **E** to pick up or drop off a passenger
- **Space** to brake

## Ultimate Taxi Rush

Level 5 is the final challenge: deliver all six passengers before the 180-second
city timer expires. Each fare has a shorter deadline than the last. Avoid rush-hour
traffic and road barriers; collisions cost points and reduce the active fare timer.
Fast, collision-free deliveries earn extra points.

## Level progression

The main menu opens when the game starts, with Play Game, Level Selection,
How to Play, and Settings options. Level 1 is unlocked by default; completing
a level unlocks the next one. Unlock progress, best score, and separate music
and sound-effect mute settings are saved in the browser with `localStorage`.

Audio is generated in the browser and starts after the first menu interaction.
Engine audio responds to taxi speed; pickup, delivery, and collision events
have distinct sound effects.
