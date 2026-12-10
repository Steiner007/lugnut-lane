/* Online play settings for Lugnut Lane.
   Set this to null and the game runs on its own, with saves kept in this browser.
   To turn on online play with friends, replace null with the config Firebase gives you
   (Project settings > Your apps > Web app > Config). It looks like this:

window.LUGNUT_FIREBASE = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abc123"
};

   These values are not passwords: Firebase web configs are meant to sit in the page.
   The security rules in firestore.rules are what keep each player's data safe. */
window.LUGNUT_FIREBASE = {
  apiKey: "AIzaSyAiGp8z1vH8Ou-ICsseaJy0JWquOz72XxM",
  authDomain: "lugnut-lane.firebaseapp.com",
  projectId: "lugnut-lane",
  storageBucket: "lugnut-lane.firebasestorage.app",
  messagingSenderId: "268541699148",
  appId: "1:268541699148:web:5d8a581705e644c49bc0e9"
};
