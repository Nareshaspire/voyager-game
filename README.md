# Voyager - 2D HTML5 Canvas Space Game

![Gameplay Video](./agy-sandbox.webm)

**[🎮 Play the Game Live Here!](https://agy-sandbox-53a6a.web.app)**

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

---

## How to build Voyager

The entire course was designed to walk you through the build process for Voyager. But previously, we paused to unpack new information and dissect our decisions. We acted like tour guides.

In this document, on the other hand, we provide straight-to-the-point instructions. We don't introduce concepts or explain our reasoning. We just give you the steps for building the game.

**Note:** In these instructions, we skip the hello worlds and focus on the game. So, we simply use `voyager` as the name for our working folder and Firebase project, instead of `agy-sandbox`.

### Phase 1: Set up in Antigravity

First, you need to set up your development environment in Antigravity.

1. Download(opens in a new tab) and install Antigravity on your computer, if you have not already.
2. Open Antigravity. 
3. Sign-in with Google. Acknowledge the terms of service.
4. Select a theme.
5. Check the box for the Firebase Plugin.
6. Press Open Folder and create a new folder: `/voyager`.

### Phase 2: Enable services with Firebase

Next, we need to enable online hosting, a database, and anonymous authentication with Firebase.

1. Open the Firebase console(opens in a new tab) in your browser. Sign up for a trial if you are a new user.
2. Create a new project called voyager. 
3. In the left navigation pane, under Database & Storage, select Firestore.
4. Click Create database. Accept the default edition, database ID, and location. Choose test mode. Then click Create. 
5. Navigate to Security > Authentication. Click Get started.
6. On the Sign-in method tab, under Native providers, select Anonymous. Toggle Enable, then click Save.
7. Navigate to Settings > General. Scroll down to Your apps and select the Web option. Enter Voyager as the name. Select Register app > Continue to console.
8. Install Firebase CLI(opens in a new tab), if you have not done so already.
9. In your terminal, navigate to the new `/voyager` folder.
10. Run the initialize command: `firebase init`
11. Select Firestore and Hosting (but not App Hosting).
12. Select Use an existing project.
13. Return to the Firebase console in your browser. 
14. Use the navigation pane to go to: Settings > General. The project ID displays on that tab. Copy and paste this into your terminal.
15. Answer `n` to configuring as a single-page web app and setting up automatic build and deploy with GitHub.
16. Deploy the default Firebase Hosting code to your voyager project by running the command: `firebase deploy`
17. Navigate to the Hosting URL to verify that you can deploy using Firebase.

### Phase 3: Orchestrate agents to build the game

Now, you can orchestrate development agents in Antigravity to develop, test, and troubleshoot Voyager. Finally, you will deploy the game using Firebase.

1. In your terminal, navigate to your Downloads folder.
2. Run this command to download a zipfile, which contains the SKILL.md and prompts, from a secure Cloud Storage bucket: 
   ```bash
   curl -O https://storage.googleapis.com/cloud-training/T-LWGA-B/build-voyager.zip
   ```
   *If copy-pasting the entire command fails, try typing out `curl -O` in your terminal, then copy-pasting the URL.*
3. Unzip the package: 
   ```bash
   unzip build-voyager.zip
   ```
4. Navigate back to your `/voyager` project folder. 
5. Delete the default Firebase Hosting homepage: 
   ```bash
   rm public/index.html
   ```
6. Create a new folder for the SKILL.md file:
   ```bash
   mkdir -p .agents/skills/orchestration 
   ```
7. Place the SKILL.md file:
   ```bash
   cd
   cp Downloads/build-voyager/SKILL.md voyager/.agents/skills/orchestration/SKILL.md
   ```
8. Open voyager in Antigravity. Switch to the Agent Manager view. 
9. Use the prompt in `~/Downloads/resources/agent-a-prompt.md` to prompt Agent A. 
10. Use the prompt in `~/Downloads/resources/agent-b-prompt.md` to prompt Agent B.
11. Supervise the agents until they report they have finished their work.
12. Go to Settings > Customizations > Add MCP and add the DevTools MCP server.
13. Use the prompt in `~/Downloads/resources/agent-c-prompt.md` to prompt Agent C.
14. Supervise the agent until it has validated the game and deployed it using Firebase.

After successfully completing these steps, you will have your own functional instance of Voyager. Play it, change it, share it with your friends, and please use the Send feedback button at the top of this page to let us know what was helpful and what needs improvement.
