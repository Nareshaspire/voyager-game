# Voyager - 2D HTML5 Canvas Space Game

Voyager is a browser-based 2D arcade game built with HTML5 Canvas and Vanilla JavaScript. The player pilots a spacecraft to connect the stars of the 12 Zodiac constellations against a countdown timer. The project utilizes Firebase Hosting for deployment and Firebase Firestore for a global leaderboard.

## Features
- **Custom Physics Engine:** Spacecraft features momentum, acceleration (boost with Shift), and deceleration (brake with Z) mechanics.
- **12 Procedural Levels:** Progressively faster levels mapping to the real coordinates of the 12 Zodiac constellations.
- **Global Leaderboard:** Integrated with Firebase Firestore using Anonymous Authentication to securely record top 3-initial high scores.
- **Dynamic Audio:** Ambient background music support designed to gracefully handle strict browser autoplay policies.
- **Lightweight Architecture:** Zero build tools or complex frameworks. Pure vanilla JS and Canvas API, utilizing Firebase v8 compat SDKs.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (Canvas API)
- **Backend / Infrastructure:** Firebase (Hosting, Firestore, Anonymous Auth)

## Local Development Setup

1. **Prerequisites:** Ensure you have the [Firebase CLI](https://firebase.google.com/docs/cli) installed (`npm install -g firebase-tools`).
2. **Audio Setup:** Place your preferred background track in `public/assets/` and name it `space-music.mp3`.
3. **Start Local Servers:**
   ```bash
   firebase emulators:start
   ```
4. **Play:** Open `http://localhost:5000` in your web browser. 
*(Note: The local Firestore database emulator will automatically run on port `8080` to handle your local leaderboard data).*

---

## Development Log & Issues Faced

### 1. Browser Audio Autoplay Restrictions
**Issue:** Modern web browsers block audio and video elements from playing automatically on page load to prevent spam. Our background space music was being blocked.
**Solution:** Instead of trying to force autoplay on load, we bound the audio's `play()` method to the `startGame()` function. Because the user must explicitly press the `Enter` key to start the game, the browser recognizes this as a valid user interaction and allows the audio to play. We also wrapped the play promise in a `.catch()` block to gracefully log errors instead of crashing the game script.

### 2. Local Environment vs Production Leaderboard
**Issue:** While developing and testing the game, submitting dummy scores was polluting the live production leaderboard.
**Solution:** We configured the Firebase Local Emulator Suite in `firebase.json`. By running `firebase emulators:start`, the application automatically routes database reads/writes to a temporary local sandbox instance of Firestore, keeping the production data clean.

### 3. Build-Tool Complexity
**Issue:** Setting up Webpack or Vite for a single-page Canvas game felt like overkill and bloated the project.
**Solution:** We utilized the Firebase v8 `compat` SDK libraries directly via the reserved Firebase Hosting URLs (`/__/firebase/...`). This allowed us to keep a pure vanilla HTML/JS stack, drastically simplifying the codebase and deployment process while still giving us full access to Firestore and Auth.
