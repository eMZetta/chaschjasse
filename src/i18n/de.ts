// Texte der Website auf Deutsch (Original). fr.ts, it.ts und en.ts haben dieselbe Form (Typ Texte).
// Rechtstexte (Datenschutz, Impressum) und Support stehen in src/inhalte/, nicht hier.
const de = {
  marke: 'Chasch Jasse? Hesch Gäud?!',
  logoName: 'Chasch Jasse? Hesch Gäud?!',

  meta: {
    titel: 'Chasch Jasse? – Schweizer Jass gratis spielen, im Browser und als App',
    beschreibung:
      'Schweizer Jass gratis im Browser, auf iPhone, iPad und Android: Schieber, Coiffeur, Differenzler und viele weitere Varianten gegen den Computer oder online mit Freunden – ohne Werbung und ohne Konto.',
    ogBeschreibung:
      'Schieber, Coiffeur, Differenzler und viele Varianten – gegen den Computer oder online mit Freunden. Gratis, ohne Werbung, ohne Konto.'
  },

  nav: {
    label: 'Hauptnavigation',
    start: 'Start',
    spielen: 'Spielen',
    test: 'Android-Test',
    trailer: 'Medien',
    support: 'Support',
    menue: 'Menü',
    sprache: 'Sprache'
  },

  fuss: {
    seiten: 'Seiten',
    rechtliches: 'Rechtliches',
    datenschutzApp: 'Datenschutz (App und Website)',
    datenschutzWeb: 'Datenschutz (Spiel im Browser)',
    datenschutz: 'Datenschutz',
    impressum: 'Impressum',
    kontakt: 'Kontakt',
    marken:
      'Apple, das Apple-Logo, iPhone, iPad und App Store sind Marken von Apple Inc. Google Play und das Google Play-Logo sind Marken von Google LLC.'
  },

  store: {
    appStore: 'Laden im App Store',
    googlePlay: 'Jetzt bei Google Play',
    playMarke: 'Google Play und das Google Play-Logo sind Marken von Google LLC.'
  },

  sprachvorschlag: {
    text: 'Diese Seite gibt es auch auf Deutsch.',
    wechseln: 'Auf Deutsch lesen',
    schliessen: 'Schliessen'
  },

  start: {
    kicker: 'Der Schweizer Jass',
    einstieg: 'Gegen den Computer, online mit deinen Freunden oder im Abenteuer quer durch die Schweiz.',
    spielen: 'Jetzt spielen',
    spielenZusatz: 'Gratis im Browser · ohne Anmeldung · ohne Werbung',
    vollbild: 'Im ganzen Fenster spielen',
    laden: 'Die Jassstube wird eingerichtet …',
    rahmenTitel: 'Chasch Jasse? – das Spiel',
    desktopUnter: 'Einfach hineinklicken und losjassen. Dein Spielstand bleibt in diesem Browser.',
    handyTitel: 'Aufs Handy holen',
    handyText: 'Code mit der Kamera scannen – die App ist gratis für iPhone, iPad und Android.',
    qrAlt: 'QR-Code zu chaschjasse.ch',
    ios: {
      titel: 'Noch schöner als App',
      text: 'Gratis im App Store: im ganzen Bildschirm, ohne Browserleisten und auch im Flugmodus.'
    },
    android: {
      titel: 'Android-App: jetzt Tester werden',
      text: 'Die App ist im Early Access bei Google Play. Zwei Tipper, dann bist du dabei – gratis und ohne Werbung.'
    },
    merkmaleTitel: 'Das steckt drin',
    merkmale: [
      { icon: '🃏', titel: 'Viele Varianten', text: 'Schieber, Coiffeur, Differenzler, Bieter, Sidi Barrani, Molotow, Quartett und mehr – mit deutschschweizer oder französischen Karten.' },
      { icon: '🏔️', titel: 'Abenteuer «Das grosse Grau»', text: 'Quer durch die Schweiz: Orte besuchen, Leute treffen, Partien gewinnen.' },
      { icon: '🎓', titel: 'Jass-Schule', text: 'Die Regeln Schritt für Schritt lernen, mit Tipps vom Alpöhi.' },
      { icon: '🌐', titel: 'Online-Jass', text: 'Tisch eröffnen, Raumcode teilen, zusammen spielen – oder an einen offenen Tisch sitzen.' },
      { icon: '✈️', titel: 'Auch im Flugmodus', text: 'In der App läuft alles ausser dem Online-Jass direkt auf deinem Gerät.' },
      { icon: '🤝', titel: 'Fair am Tisch', text: 'Kein Chat, nur feste Sprüche. Namensfilter, Melden und Stummschalten schützen vor Ärger.' }
    ],
    regelnLink: 'Unsere Regeln am Tisch',
    bilderTitel: 'Ein Blick in die Jassstube',
    bilder: ['Hauptmenü in der Jassstube', 'Schieber am Jasstisch', 'Abenteuer: Abend auf der Alp', 'Auswahl der Spielarten'],
    trailerTitel: 'Der Trailer',
    trailerText: 'In knapp zwei Minuten: Schweizer Jass gegen den Computer oder online mit Freunden.',
    trailerAlt: 'Trailer zu Chasch Jasse? Hesch Gäud?!',
    personTitel: 'Eine Person, ein Herz für den Jass',
    personText:
      '«Chasch Jasse? Hesch Gäud?!» entsteht in der Schweiz und wird von einer einzelnen Person gepflegt. Keine Werbung, kein Konto, keine versteckten Kosten. Wer mag, gibt im Abspann ein freiwilliges Trinkgeld – freigeschaltet wird damit nichts.',
    personLink: 'Fragen oder Ideen? Schreib mir.',
    fragenTitel: 'Häufige Fragen',
    fragen: [
      { frage: 'Kostet das Spiel etwas?', antwort: 'Nein. Im Browser wie als App: gratis, ohne Werbung und ohne Abo.' },
      { frage: 'Brauche ich ein Konto?', antwort: 'Nein. Du wählst nur einen Spielernamen. Dein Spielstand bleibt auf deinem Gerät bzw. in deinem Browser.' },
      { frage: 'Was ist der Unterschied zwischen Browser und App?', antwort: 'Es ist dasselbe Spiel. Die App läuft im ganzen Bildschirm, ohne Browserleisten und auch ohne Internet.' },
      { frage: 'Kann ich mit Freunden spielen?', antwort: 'Ja, im Online-Jass: Tisch eröffnen und den Raumcode teilen. Freunde spielen im Browser oder in der App mit.' }
    ],
    alleFragen: 'Alle Fragen und Hilfe',
    schlussTitel: 'Zeit für eine Runde?'
  },

  test: {
    titel: 'Jetzt testen',
    metaTitel: 'Android-App testen – Chasch Jasse?',
    metaBeschreibung:
      'Teste die Jass-App «Chasch Jasse? Hesch Gäud?!» auf Android – für iPhone und iPad gibt es sie im App Store, gratis, ohne Werbung, ohne Konto.',
    werbung:
      'Gratis, ohne Werbung und ohne Konto. Schieber, Coiffeur, Differenzler und vieles mehr. Online mit Freunden oder gegen den Computer (ohne Internetverbindung spielbar).',
    computerHinweis: 'Am einfachsten auf dem Handy:',
    computerText: 'Code mit der Kamera scannen und dort weitermachen.',
    qrAlt: 'QR-Code zu chaschjasse.ch/test.html',
    flyer: 'Flyer als PDF (A4)',
    whatsapp: 'Per WhatsApp weitersagen',
    whatsappText:
      '🃏 Jasst du? Die Schweizer Jass-App «Chasch Jasse? Hesch Gäud?!» ist gratis, ohne Werbung und ohne Konto. Für Android suche ich noch Tester – mit zwei Tippern bist du dabei: https://chaschjasse.ch/test.html',
    androidTitel: 'Android',
    iosTitel: 'iPhone und iPad',
    iosEinstieg: 'Die App ist fertig und im App Store – ein Tipper genügt.',
    hilfeTitel: 'Klappt etwas nicht?',
    hilfe: [
      {
        frage: '«Tester werden» zeigt einen Fehler oder die App ist nicht verfügbar.',
        antwort:
          'Meist bist du bei der Gruppe und im Play Store mit verschiedenen Google-Konten angemeldet. Prüfe oben rechts, welches Konto aktiv ist, und wiederhole die Schritte mit demselben Konto.'
      },
      {
        frage: 'Welche Daten sehe ich als Entwickler?',
        antwort:
          'Die E-Mail-Adresse deines Google-Kontos (als Mitglied der Testgruppe) sowie Rückmeldungen, die du selbst sendest. Mehr dazu in der Datenschutzerklärung.'
      }
    ],
    fehler: 'Fehler oder Ideen? Schreib mir an',
    weitersagenTitel: 'Weitersagen',
    weitersagenText: 'Kennst du jemanden mit einem Android-Handy, der gern jasst? Per WhatsApp schicken oder diesen Code scannen lassen:'
  },

  assistent: {
    einstieg: 'Zwei Tipper bei Google, dann bist du dabei.',
    schritt1Titel: 'Testgruppe beitreten',
    schritt1Text: 'Bei Google «Gruppe beitreten» tippen, dann hierher zurück. Du bekommst keine Mails.',
    schritt1Knopf: 'Gruppe beitreten',
    schritt2Titel: 'App installieren',
    schritt2Text: '«Tester werden» tippen, dann «Bei Google Play herunterladen».',
    weiter: 'Schon in der Gruppe? Weiter zu Schritt 2',
    zurueck: 'Zurück zu Schritt 1',
    warum: 'Warum zwei Schritte? Solange die App im Early Access ist, lässt Google nur Mitglieder der Testgruppe zu.',
    fertigTitel: 'Merci, du bist dabei!',
    fertigText: 'Ist die App noch nicht installiert, im Play Store «Installieren» tippen. Taucht sie nicht auf, ein paar Minuten warten.',
    fertigKnopf: 'App im Play Store öffnen',
    fertigMehr: 'Bitte die App 14 Tage lang nicht löschen und ab und zu eine Partie spielen. Updates kommen automatisch.',
    offenEinstieg: 'Ein Tipper, dann bist du dabei.',
    hilfe: 'Hilfe und Fragen zum Test'
  },

  einladung: {
    titel: 'Einladung',
    metaTitel: 'Einladung zum Online-Jass – Chasch Jasse?',
    metaBeschreibung: 'Jemand wartet am Jasstisch auf dich: mit dem Raumcode im Browser oder in der App mitspielen.',
    einstieg: 'Jemand wartet am Jasstisch auf dich. 🃏',
    codeTitel: 'Dein Raumcode',
    kopieren: 'Code kopieren',
    kopiert: 'Kopiert ✓',
    browserTitel: 'Sofort mitspielen',
    browserText: 'Direkt im Browser, ohne Installation und ohne Konto.',
    browserKnopf: 'Im Browser mitspielen',
    appTitel: 'Lieber mit der App?',
    schritt1Titel: 'App laden',
    schritt1Text: 'Für iPhone und iPad im App Store, für Android als Test bei Google Play. Gratis, ohne Werbung, ohne Konto.',
    androidLink: 'Android: so geht’s',
    schritt2Titel: 'Online-Jass öffnen',
    schritt2Text: 'Im Hauptmenü der App auf «Online-Jass» tippen, dann auf «Raum beitreten».',
    schritt3Titel: 'Code eingeben und mitspielen',
    schritt3Text: 'Gib den Raumcode ein (oder füge ihn ein) – und schon sitzt du am Tisch.',
    zusatz: 'Du musst kein Konto anlegen und keinen echten Namen verwenden. Mehr zu Online-Jass und Datenschutz in der',
    zusatzLink: 'Datenschutzerklärung'
  },

  seiten: {
    support: { titel: 'Support', metaTitel: 'Support und Hilfe – Chasch Jasse?', beschreibung: 'Hilfe, häufige Fragen und Kontakt zur Jass-App «Chasch Jasse? Hesch Gäud?!».' },
    datenschutz: { titel: 'Datenschutz', metaTitel: 'Datenschutzerklärung der App und der Website – Chasch Jasse?', beschreibung: 'Datenschutzerklärung der App «Chasch Jasse? Hesch Gäud?!»: kein Konto, keine Werbung, kein Tracking.' },
    datenschutzWeb: { titel: 'Datenschutz Web', metaTitel: 'Datenschutz Spiel im Browser – Chasch Jasse?', beschreibung: 'Datenschutzerklärung für das Spiel im Browser auf chaschjasse.ch.' },
    impressum: { titel: 'Impressum', metaTitel: 'Impressum – Chasch Jasse?', beschreibung: 'Impressum von chaschjasse.ch.' },
    trailer: { titel: 'Medien', metaTitel: 'Trailer und Medien – Chasch Jasse?', beschreibung: 'Der Trailer und Berichte über «Chasch Jasse? Hesch Gäud?!» – Schweizer Jass gegen den Computer oder online mit Freunden.' }
  },

  medien: { titel: 'In den Medien', sprache: 'auf {sprache}' },

  rechtHinweis: ''
}

export default de
export type Texte = typeof de
