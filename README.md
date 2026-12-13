# Lugnut Lane

A little 3D garage game for phones: fix cars in your bays, hire a crew, race your friends and grow your shop.

Play it in a phone browser, or add it to your home screen so it opens full screen with no browser bars. The game shows an **Add to home screen** button in the top corner: on Android it installs in one tap, and on iPhone it shows where to tap (Share, then Add to Home Screen). The button goes away once the game runs from the home screen.

**Cash runs** (Race & Games) let you race as often as you like for coins: no fuel and no entry fee, and a win pays 60% of that race's normal purse. Customers wait at the curb in their cars with no pop-up bubbles; tap a car to start its job. The friends list only shows players who picked a name and played in the last 3 weeks.

Customers park in the lot on the right side of the shop. Tap a car to see what they want, then pick **Do it yourself** or **Assign worker**; the bay door rolls up and the car drives in. Tap any area (bays, car storage, reception, parking, front yard) to zoom to it, and tap again or press **Overview** to zoom back out. Custom work (custom orders, custom convoys, custom specialists) opens at level 5, and build work (build convoys, racers and hiring specialists) at level 8. Job applicants walk in about once an hour.

## Credits

- Workers: [Mini Characters](https://kenney.nl/assets/mini-characters) by Kenney (kenney.nl), CC0 1.0 (public domain), including their walk, idle, work and cheer animations. Files in `chars/`.
- Cars: [Car Kit](https://kenney.nl/assets/car-kit) by Kenney (kenney.nl), CC0 1.0 (public domain). Files in `cars/`.
- Arcade machines: [Mini Arcade](https://kenney.nl/assets/mini-arcade) by Kenney (kenney.nl), CC0 1.0 (public domain). Files in `arcade/`.
- Reception furniture: [Furniture Kit](https://kenney.nl/assets/furniture-kit) by Kenney (kenney.nl), CC0 1.0 (public domain). Files in `furn/`.
- Zone map: US state shapes from [us-atlas](https://github.com/topojson/us-atlas) by Mike Bostock (ISC license), made from US Census Bureau boundary files (public domain). Simplified, in `usmap.js`.
- Job effects: [Particle Pack](https://kenney.nl/assets/particle-pack) by Kenney (kenney.nl), CC0 1.0 (public domain), tinted and resized. Files in `fx/`.

## Your save

The game saves in the browser on each device. To move a save, open Menu, then **Back up or move my save**, copy the code, and paste it on the other device. A home-screen copy on iPhone keeps its own save apart from Safari, so move your save in with the code once.

## Online play (Firebase)

Online play (live races, visiting garages, gifts, convoys, leaderboards) uses a free Firebase project. The settings are in `firebase-config.js`. Set it to `null` and the game runs on its own.

One-time setup in the Firebase console for the project:

1. **Build > Authentication > Get started > Sign-in method:** turn on **Anonymous**.
2. **Build > Firestore Database > Create database:** pick a location near you and start in **production mode**.
3. **Firestore Database > Rules:** replace everything with the contents of `firestore.rules` from this repo, then **Publish**.

That's it. Each player picks a name the first time online play starts.

With online play on, each player keeps their own shop. Your garage card (level, bays and which are working, decor, show cars) updates for your friends a few seconds after you change something, and theirs update for you. If you're visiting a friend's garage when they change it, you see the change right away. Your own save also keeps an online copy, and the save code under Menu still works as a backup.

## How much it uses

The game writes your garage card only when it changes, your online save copy at most every 15 seconds, and a "still here" note every 30 seconds. During a live race each player sends about 3 updates a second. Four friends playing a couple of hours a day stay well inside Firebase's free daily limits.

## Files

- `index.html`, `game.js`, `data.js`, `race.js`, `style.css`: the game
- `net-shim.js`: connects the game to Firebase
- `pwa.js`: the Add to home screen button and its guide
- `firebase-config.js`: your Firebase project settings
- `firestore.rules`: who can read and write what
- `cars/`, `chars/`, `furn/`, `arcade/`: 3D models
