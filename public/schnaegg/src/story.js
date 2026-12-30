// Die Geschichte: kurze Funksprüche vor und nach wichtigen Levels. Jeder erscheint nur einmal.
// Schlüssel: start (erster Tipp auf «Spielen»), vorN und nachN (Levelindex). fw = Feldweibel Zwick, gen = General Schlarpi.
// titel: Name im Filmarchiv (Dienstbüchlein). bild: Szene aus scenes.js, ort: Einblendung oben links.
export const WHO = {
  fw: { name: 'Feldweibel Zwick', kick: 'Réduit-Funk' },
  gen: { name: 'General Schlarpi', kick: 'Abgehörter Funkspruch' },
};
export const TALKS = {
  start: { titel: 'Einrücken', go: 'Einrücken', lines: [
    { who: 'fw', bild: 'appell', ort: 'Hinterer Garten, 05.30 Uhr. Einer schläft noch.', title: 'Grüezi!', text: 'Die Schnägge sind im Anmarsch und wollen deinen Salat. Die Gartenzwerge beziehen Stellung im Réduit. Kein Schnägg kommt durch.' },
    { who: 'fw', bild: 'rs', ort: 'Hindernisbahn, unter der Wäscheleine', text: 'Ich bin Feldweibel Zwick. Die ersten drei Tage ist Gartezwärg-RS. Danach schiebst du Spalten wie ein alter Hase.' }] },
  vor3: { titel: 'Nachschub!', go: 'Zu Befehl', lines: [
    { who: 'fw', bild: 'nachschub', ort: 'Nachschub ist da. Socken auch.', text: 'RS bestanden! Ab heute ist WK. Die Brennnesseln sind eingetroffen, also Handschuhe an.' },
    { who: 'gen', bild: 'hq', ort: 'Feindliches Hauptquartier, unter dem Rhabarber', text: 'Hier General Schlarpi. Die Zwerge haben jetzt also Unkraut. Mir egal. Wir haben Zeit, wir sind Schnägge.' }] },
  vor8: { titel: 'Die dritte Kompanie', go: 'Auf Posten', lines: [
    { who: 'gen', bild: 'bier', ort: 'Neben dem Gartentisch, kurz nach dem Zapfenstreich', text: 'Wer hat das Bier in den Garten gestellt? Niemand trinkt davon! Das ist ein Befehl! … Wo ist die dritte Kompanie?' }] },
  vor12: { titel: 'Hoher Besuch', go: 'Beet halten', lines: [
    { who: 'gen', bild: 'schatten', ort: 'Hauptquartier, 1. Stock links', text: 'Genug gekrochen. Ich schicke die Königin. Sie mag es nicht, wenn man sie warten lässt.' },
    { who: 'fw', bild: 'lage', ort: 'Kommandoposten Geräteschuppen', text: 'Die Königin persönlich! Bei halber Kraft ruft sie ihr Gefolge. Ruhig bleiben und die mittlere Reihe stark halten.' }] },
  nach12: { titel: 'Schoggi für alle', go: 'Weiter', lines: [
    { who: 'fw', bild: 'schoggi', ort: 'Schrebergarten, Tag des Sieges', text: 'Der Schrebergarten ist gehalten! Heute gibt es Schoggi für alle. Nur die Nachtwache macht mir Sorgen.' },
    { who: 'gen', bild: 'augen', ort: 'Irgendwo im Gebüsch, 23.10 Uhr', text: 'Dann kommen wir eben, wenn ihr schlaft. Wir haben die Augen auf Stielen. Wir sehen alles.' }] },
  vor14: { titel: 'Die Panzertruppe', go: 'Wecken!', lines: [
    { who: 'gen', bild: 'panzer', ort: 'Zufahrt Nachtgarten, Halteverbot', text: 'Meine Panzertruppe ist da. Für die Einfahrt brauchte sie drei Nächte. Das nennt man Überraschungsangriff.' },
    { who: 'fw', bild: 'igel', ort: 'Aushebung, 01.15 Uhr', text: 'An diesem Blech prallt fast alles ab. Der Igel hat sich freiwillig gemeldet. Genau genommen hat er geschlafen und genickt.' }] },
  vor16: { titel: 'Dauerregen', go: 'Stiefel an', lines: [
    { who: 'fw', bild: 'regen', ort: 'Schützengraben, neu mit Seeanstoss', text: 'Die Stellung ist jetzt ein Weiher, und im Boden rumort es. Rutscht eine Spalte von selbst, war das eine Wühlschnecke. Zurückschieben, nicht diskutieren!' }] },
  vor18: { titel: 'Licht aus', go: 'Licht an', lines: [
    { who: 'fw', bild: 'nachtwache', ort: 'Nachtgarten. Die Wache ist hellwach.', text: 'Im Nachtgarten geht eine Laterne nach der anderen aus. Das war kein Wind. Halte Feuerzwerge bereit, die löscht niemand.' }] },
  nach18: { titel: 'Ab in die Höhe', go: 'Weiter', lines: [
    { who: 'gen', bild: 'plan', ort: 'Hauptquartier, Plan C', text: 'Zwei Königinnen weg. Macht nichts. Ab in die Höhe, dort oben wächst der beste Salat der Schweiz.' },
    { who: 'fw', bild: 'marsch', ort: 'Aufstieg zur Alp, noch 5 Minuten (seit 3 Stunden)', text: 'Er will auf die Alp! Bergschuhe schnüren, das Murmeli kennt den Weg.' }] },
  vor20: { titel: 'Rückenwind', go: 'Helm festhalten', lines: [
    { who: 'gen', bild: 'foehn', ort: 'Luftraum über der Alp, unfreiwillig', text: 'Föhn! Zum ersten Mal in unserer Geschichte sind wir schnell! … Halt. Wohin fliegt meine erste Kompanie?' }] },
  vor23: { titel: 'Fondue um Mitternacht', go: 'Laterne an', lines: [
    { who: 'fw', bild: 'fondue', ort: 'Biwak, letzte Nacht vor dem Gipfel', text: 'Morgen kommt die Alpkönigin. Heute gibt es Fondue. Wer sein Brot verliert, hat Nachtwache.' },
    { who: 'gen', bild: 'duft', ort: 'Hinter dem Felsen, Nase im Wind', text: 'Riecht ihr das? Käse! Standhaft bleiben. Zuerst der Salat, dann das Rezept.' }] },
  vor24: { titel: 'Lawinengefahr', go: 'Standhalten', lines: [
    { who: 'fw', bild: 'lawine', ort: 'Alpgarten, 1800 m ü. M.', text: 'Die Alpkönigin löst Lawinen aus. Wenn eine Reihe blinkt, schiebst du alles heraus, und zwar sofort.' }] },
  nach24: { titel: 'Spuren im Berg', go: 'Ins Réduit', lines: [
    { who: 'fw', bild: 'spuren', ort: 'Kommandoposten, streng geheim', text: 'Die Alp ist frei! Aber schau auf die Karte: Die Spuren führen alle in den Berg. Sie wollen ins Réduit, zum letzten Salat.' },
    { who: 'gen', bild: 'tunnel', ort: 'Stollen 1, Tiefe: zwei Suppenlöffel', text: 'Die Königinnen waren nur Ablenkung. Wir graben seit Wochen. Es geht halt langsam.' }] },
  vor25: { titel: 'Tore zu', go: 'Tore zu', lines: [
    { who: 'fw', bild: 'reduit', ort: 'Vor dem Réduit, Koordinaten: geheim', text: 'Willkommen im Réduit! Wird es brenzlig, drückst du oben auf den roten Alarm. Das wirft alle Schnägge zurück, aber nur einmal pro Runde.' }] },
  vor28: { titel: 'Kabelsalat', go: 'Laterne her', lines: [
    { who: 'gen', bild: 'kabel', ort: 'Elektroraum, Kabel 7', text: 'Wir haben das Stromkabel angeknabbert. Es hat nach nichts geschmeckt.' }] },
  vor30: { titel: 'Der General kommt', go: 'Für den Salat', lines: [
    { who: 'gen', bild: 'anmarsch', ort: 'Die Front, Tempo 0,003 km/h', text: 'Wenn man will, dass etwas langsam und richtig gemacht wird, muss man es selbst tun. Ich komme.' },
    { who: 'fw', bild: 'letzter', ort: 'Allerheiligstes, Temperatur 6 Grad', text: 'Das ist er. Hinter uns steht der letzte Salat, weiter zurück geht es nicht. Es war mir eine Ehre.' }] },
  nach30: { titel: 'Rüstabfälle', go: 'Friede', lines: [
    { who: 'gen', bild: 'weiss', ort: 'Réduit, 16.42 Uhr. Waffenruhe.', text: 'Halt! Ich ergebe mich. Sechs Wochen Anmarsch, und jetzt ist meine Mütze kaputt. Darf ich ehrlich sein? Wir hatten einfach Hunger.' },
    { who: 'fw', bild: 'frieden', ort: 'Hinter dem Kompost, Friedensverhandlung', text: 'Hättest du das doch gleich gesagt. Hinter dem Kompost liegen die Rüstabfälle von sechs Jahren. Die könnt ihr haben.' },
    { who: 'gen', bild: 'freude', ort: 'Ebenda, zwei Minuten später', text: 'Rüstabfälle? Feldweibel … das ist das Schönste, was je ein Zwerg zu mir gesagt hat.' }] },
};
// Level, zu dem ein Funkspruch gehört, -1 für den Anfang
export const levelOf = id => (id === 'start' ? -1 : +id.replace(/\D/g, ''));
