// Firebase-projektets offentlige web-konfiguration. Det er ikke en hemmelighed.
// Adgangen til bøgerne styres af reglerne i firestore.rules.
export const firebaseConfig = {
  apiKey: "AIzaSyBoJThJQgfFi5a9seB09m43kdyQMMSQj3M",
  authDomain: "udkommer-snart.firebaseapp.com",
  projectId: "udkommer-snart",
  storageBucket: "udkommer-snart.firebasestorage.app",
  messagingSenderId: "828961500570",
  appId: "1:828961500570:web:df257216986e3bfb891e23"
};

// Offentlig nøgle til notifikationer (Firebase → Projektindstillinger → Cloud Messaging → Web Push-certifikater).
// Tom = notifikationer er ikke sat op endnu, og knappen er skjult i appen.
export const vapidKey = "";
