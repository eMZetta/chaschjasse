// Datenschutz, Lizenzen und Kontakt. Eine Quelle für die App (Einstellungen) und die Webseiten (tools/store-web.mjs).
// Vor der Veröffentlichung ausfüllen, npm run release:check prüft es. web: Adresse, unter der store/out/web liegt, ohne / am Ende
export const CONTACT = { name: 'Michael Zihlmann', mail: 'kontakt@chaschjasse.ch', web: 'https://chaschjasse.ch/schnaegg/info' };
export const STAND = '28. Dezember 2026';

// Stimmt nur, solange das Spiel nichts selbst verschickt. Neue Dienste zuerst hier eintragen, auch in PrivacyInfo.xcprivacy und App Store Connect
export const PRIVACY = [
  ['Kurz gesagt', 'Wir erheben keine Daten. Es gibt keine Werbung, keine Käufe, kein Benutzerkonto bei uns und keine Auswertung deines Verhaltens. Das Spiel funktioniert ohne Internet.'],
  ['Auf deinem Gerät', 'Spielstand, Einstellungen und ein kleines Fehlerprotokoll liegen auf deinem Gerät. Wir haben darauf keinen Zugriff. Sie können Teil deiner Gerätesicherung bei Apple sein.'],
  ['iCloud', 'Bist du auf dem iPhone oder iPad bei iCloud angemeldet, gleicht Apple den Spielstand zwischen deinen Geräten ab. Er liegt in deinem iCloud-Konto, wir sehen ihn nicht.'],
  ['Game Center', 'Die Rangliste ist freiwillig. Erst wenn du sie öffnest, meldet dich das Spiel bei Game Center an und sendet deine Punkte an Apple. Andere sehen dort deinen Game-Center-Namen und deine Punkte. Es gilt die Datenschutzerklärung von Apple.'],
  ['Fehlerbericht', 'Er enthält Fehlermeldungen, deine letzten Schritte im Spiel, die Bildschirmgrösse, die Systemversion und Absturzprotokolle von iOS. Er verlässt dein Gerät nur, wenn du ihn selbst teilst. Schickst du ihn uns, verwenden wir ihn nur für die Fehlersuche und löschen ihn danach.'],
  ['Tagesrapport teilen', 'Das Bild entsteht auf deinem Gerät und geht nur dorthin, wo du es selbst hinschickst.'],
  ['Im Browser', 'Die Web-Version und die Seiten zu Hilfe und Datenschutz liefert der Anbieter Render aus. Er verarbeitet dabei technisch bedingt deine IP-Adresse, den Zeitpunkt, die aufgerufene Datei und Angaben zu Browser und Betriebssystem und kann sie kurzzeitig protokollieren. Wir werten das nicht aus. Der Spielstand bleibt in deinem Browser.'],
  ['Löschen', '«Fortschritt löschen» in den Einstellungen leert den Spielstand auf diesem Gerät und die Kopie in iCloud. Hat ein zweites Gerät noch den alten Stand, bringt es ihn wieder zurück. Das Fehlerprotokoll verschwindet, wenn du die App löschst. Punkte in der Rangliste verwaltest du über Game Center.'],
];
export const LICENSES = [
  ['Schriften', 'Bagel Fat One, © 2022 The Bagel Fat Project Authors. Fredoka, © 2016 The Fredoka Project Authors. Beide unter der SIL Open Font License 1.1.'],
  ['Technik', 'Capacitor, © 2017-present Drifty Co., unter der MIT-Lizenz.'],
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const sections = (list, h = 'h3') => list.map(([t, p]) => `<${h}>${esc(t)}</${h}><p class="hint">${esc(p)}</p>`).join('');
export const contactHtml = (c = CONTACT) => [c.name && esc(c.name), c.mail && `<a href="mailto:${esc(c.mail)}">${esc(c.mail)}</a>`].filter(Boolean).join('<br>');
