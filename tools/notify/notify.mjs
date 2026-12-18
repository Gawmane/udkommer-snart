// Dagligt job (GitHub Actions): sender en notifikation den dag, en bog udkommer.
// Kræver FIREBASE_SERVICE_ACCOUNT (gemt som GitHub-hemmelighed). TEST=1 sender en testbesked.
// Loggen er offentlig, så skriv aldrig titler, bruger-id eller telefon-adresser i den.
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { message } from './message.mjs';

const TEST = process.env.TEST === '1';
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Copenhagen' }).format(new Date());
if (!process.env.FIREBASE_SERVICE_ACCOUNT) { console.log('Nøglen FIREBASE_SERVICE_ACCOUNT er ikke sat op endnu.'); process.exit(TEST ? 1 : 0); }
initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = getFirestore(), fcm = getMessaging();

let sent = 0;
for (const user of await db.collection('users').listDocuments()) {
  try {
    const tokens = await user.collection('tokens').listDocuments();
    if (!tokens.length) continue;
    const metaRef = user.collection('meta').doc('notify');
    const meta = (await metaRef.get()).data();
    const done = meta?.date === today ? meta.books : [];      // jobbet kører flere gange: send kun én gang pr. bog
    const books = (await user.collection('books').where('date', '==', today).get()).docs.filter(d => !done.includes(d.id));
    if (!TEST && !books.length) continue;
    const data = TEST ? { title: 'Mit bogoverblik', body: 'Testbesked: notifikationer virker på denne telefon.', tag: 'test' }
      : message(books.map(d => d.data()), today);
    let ok = 0;
    for (const t of tokens) {
      try { await fcm.send({ token: t.id, data, webpush: { headers: { Urgency: 'high', TTL: '86400' } } }); ok++; }
      catch (e) {
        console.warn(`Kunne ikke sende: ${e.code || 'ukendt fejl'}`);
        if (['messaging/registration-token-not-registered', 'messaging/invalid-registration-token'].includes(e.code)) await t.delete();
        else process.exitCode = 1;
      }
    }
    sent += ok;
    if (ok && !TEST) await metaRef.set({ date: today, books: [...done, ...books.map(d => d.id)] });
  } catch (e) { console.error(`Fejl: ${e.code || e.name}`); process.exitCode = 1; }
}
console.log(`${today}: sendte ${sent} besked(er).`);
