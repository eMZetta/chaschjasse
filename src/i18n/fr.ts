// Texte de la Website en français romand (tutoiement, comme dans l’app). Forme : voir de.ts.
import type { Texte } from './de'

const fr: Texte = {
  marke: 'Chasch Jasse? Hesch Gäud?!',
  logoName: 'Tu sais jasser ? T’as du fric ?!',

  meta: {
    titel: 'Chasch Jasse? – Jass suisse gratuit, dans le navigateur et en app',
    beschreibung:
      'Le jass suisse gratuit dans le navigateur, sur iPhone, iPad et Android : chibre, coiffeur, estimation et bien d’autres variantes contre l’ordinateur ou en ligne avec tes amis – sans publicité et sans compte.',
    ogBeschreibung:
      'Chibre, coiffeur, estimation et beaucoup d’autres variantes – contre l’ordinateur ou en ligne avec tes amis. Gratuit, sans publicité, sans compte.'
  },

  nav: {
    label: 'Navigation principale',
    start: 'Accueil',
    spielen: 'Jouer',
    test: 'Test Android',
    trailer: 'Médias',
    support: 'Aide',
    menue: 'Menu',
    sprache: 'Langue'
  },

  fuss: {
    seiten: 'Pages',
    rechtliches: 'Informations légales',
    datenschutzApp: 'Confidentialité (app et site)',
    datenschutzWeb: 'Confidentialité (jeu dans le navigateur)',
    datenschutz: 'Confidentialité',
    impressum: 'Mentions légales',
    kontakt: 'Contact',
    marken:
      'Apple, le logo Apple, iPhone, iPad et App Store sont des marques d’Apple Inc. Google Play et le logo Google Play sont des marques de Google LLC.'
  },

  store: {
    appStore: 'Télécharger dans l’App Store',
    googlePlay: 'Disponible sur Google Play',
    playMarke: 'Google Play et le logo Google Play sont des marques de Google LLC.'
  },

  sprachvorschlag: {
    text: 'Cette page existe aussi en français.',
    wechseln: 'Lire en français',
    schliessen: 'Fermer'
  },

  start: {
    kicker: 'Le jass suisse',
    einstieg: 'Contre l’ordinateur, en ligne avec tes amis ou dans une aventure à travers toute la Suisse.',
    spielen: 'Jouer maintenant',
    spielenZusatz: 'Gratuit dans le navigateur · sans inscription · sans publicité',
    vollbild: 'Jouer dans toute la fenêtre',
    laden: 'On prépare la salle de jass …',
    rahmenTitel: 'Chasch Jasse? – le jeu',
    desktopUnter: 'Clique simplement dedans et commence à jasser. Ta progression reste dans ce navigateur.',
    handyTitel: 'Sur ton téléphone',
    handyText: 'Scanne le code avec l’appareil photo – l’app est gratuite pour iPhone, iPad et Android.',
    qrAlt: 'Code QR vers chaschjasse.ch',
    ios: {
      titel: 'Encore plus beau en app',
      text: 'Gratuite dans l’App Store : en plein écran, sans barres du navigateur et même en mode avion.'
    },
    android: {
      titel: 'App Android : deviens testeur',
      text: 'L’app est en accès anticipé sur Google Play. Deux touches et tu en es – gratuit et sans publicité.'
    },
    merkmaleTitel: 'Ce qu’il y a dedans',
    merkmale: [
      { icon: '🃏', titel: 'Beaucoup de variantes', text: 'Chibre, Coiffeur, Estimation, Enchères, Sidi-Barrani, Molotov, Quartett et bien d’autres – avec les cartes suisses ou françaises.' },
      { icon: '🏔️', titel: 'Aventure « Le grand gris »', text: 'À travers toute la Suisse : visiter des lieux, rencontrer des gens, gagner des parties.' },
      { icon: '🎓', titel: 'École de jass', text: 'Apprendre les règles pas à pas, avec les conseils de l’Oncle de l’Alpe.' },
      { icon: '🌐', titel: 'Jass en ligne', text: 'Ouvrir une table, partager le code du salon, jouer ensemble – ou s’asseoir à une table ouverte.' },
      { icon: '✈️', titel: 'Même en mode avion', text: 'Dans l’app, tout sauf le jass en ligne tourne directement sur ton appareil.' },
      { icon: '🤝', titel: 'Fair-play à table', text: 'Pas de chat, seulement des phrases toutes faites. Filtre de pseudos, signalement et mise en sourdine te protègent des ennuis.' }
    ],
    regelnLink: 'Nos règles à table',
    bilderTitel: 'Un coup d’œil dans la salle de jass',
    bilder: ['Menu principal dans la salle de jass', 'Chibre à la table de jass', 'Aventure : soirée à l’alpage', 'Choix des variantes'],
    trailerTitel: 'La bande-annonce',
    trailerText: 'En moins de deux minutes : le jass suisse contre l’ordinateur ou en ligne avec tes amis.',
    trailerAlt: 'Bande-annonce de Chasch Jasse? Hesch Gäud?!',
    personTitel: 'Une seule personne, un faible pour le jass',
    personText:
      '« Chasch Jasse? Hesch Gäud?! » est conçu en Suisse et entretenu par une seule personne. Pas de publicité, pas de compte, pas de frais cachés. Si tu veux, tu peux laisser un pourboire volontaire au générique de fin – il ne débloque rien.',
    personLink: 'Des questions ou des idées ? Écris-moi.',
    fragenTitel: 'Questions fréquentes',
    fragen: [
      { frage: 'Le jeu coûte-t-il quelque chose ?', antwort: 'Non. Dans le navigateur comme en app : gratuit, sans publicité et sans abonnement.' },
      { frage: 'Ai-je besoin d’un compte ?', antwort: 'Non. Tu choisis seulement un pseudo. Ta progression reste sur ton appareil ou dans ton navigateur.' },
      { frage: 'Quelle différence entre le navigateur et l’app ?', antwort: 'C’est le même jeu. L’app tourne en plein écran, sans barres du navigateur et même sans Internet.' },
      { frage: 'Puis-je jouer avec mes amis ?', antwort: 'Oui, avec le jass en ligne : ouvre une table et partage le code du salon. Tes amis jouent dans le navigateur ou dans l’app.' }
    ],
    alleFragen: 'Toutes les questions et l’aide',
    schlussTitel: 'Une partie, ça te dit ?'
  },

  test: {
    titel: 'Tester maintenant',
    metaTitel: 'Tester l’app Android – Chasch Jasse?',
    metaBeschreibung:
      'Teste l’app de jass « Chasch Jasse? Hesch Gäud?! » sur Android – pour iPhone et iPad, elle est dans l’App Store, gratuite, sans publicité, sans compte.',
    werbung:
      'Gratuite, sans publicité et sans compte. Chibre, coiffeur, estimation et bien d’autres. En ligne avec tes amis ou contre l’ordinateur (jouable sans connexion Internet).',
    computerHinweis: 'Le plus simple, c’est sur le téléphone :',
    computerText: 'scanne le code avec l’appareil photo et continue là-bas.',
    qrAlt: 'Code QR vers chaschjasse.ch/test.html',
    flyer: 'Affiche en PDF (A4, en allemand)',
    whatsapp: 'Partager sur WhatsApp',
    whatsappText:
      '🃏 Tu jasses ? L’app de jass suisse « Chasch Jasse? Hesch Gäud?! » est gratuite, sans publicité et sans compte. Je cherche encore des testeurs sur Android – deux touches et tu en es : https://chaschjasse.ch/fr/test.html',
    androidTitel: 'Android',
    iosTitel: 'iPhone et iPad',
    iosEinstieg: 'L’app est prête et dans l’App Store – un tap suffit.',
    hilfeTitel: 'Quelque chose ne marche pas ?',
    hilfe: [
      {
        frage: '« Devenir testeur » affiche une erreur ou l’app n’est pas disponible.',
        antwort:
          'Le plus souvent, tu es connecté avec des comptes Google différents pour le groupe et dans le Play Store. Vérifie en haut à droite quel compte est actif, et refais les étapes avec le même compte.'
      },
      {
        frage: 'Quelles données vois-je en tant que développeur ?',
        antwort:
          'L’adresse e-mail de ton compte Google (comme membre du groupe de test) ainsi que les commentaires que tu envoies toi-même. Plus de détails dans la déclaration de confidentialité.'
      }
    ],
    fehler: 'Un problème ou une idée ? Écris-moi à',
    weitersagenTitel: 'Faire passer le mot',
    weitersagenText: 'Tu connais quelqu’un avec un téléphone Android qui aime jasser ? Envoie-lui le lien par WhatsApp ou fais scanner ce code :'
  },

  assistent: {
    einstieg: 'Deux touches chez Google, et tu en es.',
    schritt1Titel: 'Rejoindre le groupe de test',
    schritt1Text: 'Chez Google, touche « Rejoindre le groupe », puis reviens ici. Tu ne recevras pas de courriels.',
    schritt1Knopf: 'Rejoindre le groupe',
    schritt2Titel: 'Installer l’app',
    schritt2Text: 'Touche « Devenir testeur », puis « Télécharger sur Google Play ».',
    weiter: 'Déjà dans le groupe ? Passer à l’étape 2',
    zurueck: 'Retour à l’étape 1',
    warum: 'Pourquoi deux étapes ? Tant que l’app est en accès anticipé, Google n’admet que les membres du groupe de test.',
    fertigTitel: 'Merci, tu en es !',
    fertigText: 'Si l’app n’est pas encore installée, touche « Installer » dans le Play Store. Si elle n’apparaît pas, attends quelques minutes.',
    fertigKnopf: 'Ouvrir l’app dans le Play Store',
    fertigMehr: 'Merci de ne pas effacer l’app pendant 14 jours et de jouer une partie de temps en temps. Les mises à jour arrivent toutes seules.',
    offenEinstieg: 'Une touche, et tu en es.',
    hilfe: 'Aide et questions sur le test'
  },

  einladung: {
    titel: 'Invitation',
    metaTitel: 'Invitation au jass en ligne – Chasch Jasse?',
    metaBeschreibung: 'Quelqu’un t’attend à la table de jass : rejoins la partie avec le code du salon, dans le navigateur ou dans l’app.',
    einstieg: 'Quelqu’un t’attend à la table de jass. 🃏',
    codeTitel: 'Ton code de salon',
    kopieren: 'Copier le code',
    kopiert: 'Copié ✓',
    browserTitel: 'Jouer tout de suite',
    browserText: 'Directement dans le navigateur, sans installation et sans compte.',
    browserKnopf: 'Jouer dans le navigateur',
    appTitel: 'Plutôt avec l’app ?',
    schritt1Titel: 'Télécharger l’app',
    schritt1Text: 'Pour iPhone et iPad dans l’App Store, pour Android en test sur Google Play. Gratuit, sans publicité, sans compte.',
    androidLink: 'Android : comment faire',
    schritt2Titel: 'Ouvrir le jass en ligne',
    schritt2Text: 'Dans le menu principal de l’app, touche « Jass en ligne », puis « Rejoindre le salon ».',
    schritt3Titel: 'Saisir le code et jouer',
    schritt3Text: 'Saisis le code du salon (ou colle-le) – et te voilà à table.',
    zusatz: 'Pas besoin de créer un compte ni d’utiliser ton vrai nom. Plus d’infos sur le jass en ligne et la protection des données dans la',
    zusatzLink: 'déclaration de confidentialité'
  },

  seiten: {
    support: { titel: 'Aide', metaTitel: 'Aide et support – Chasch Jasse?', beschreibung: 'Aide, questions fréquentes et contact pour l’app de jass « Chasch Jasse? Hesch Gäud?! ».' },
    datenschutz: { titel: 'Confidentialité', metaTitel: 'Déclaration de confidentialité de l’app – Chasch Jasse?', beschreibung: 'Déclaration de confidentialité de l’app « Chasch Jasse? Hesch Gäud?! » : pas de compte, pas de publicité, pas de pistage.' },
    datenschutzWeb: { titel: 'Confidentialité web', metaTitel: 'Confidentialité du site et du jeu dans le navigateur – Chasch Jasse?', beschreibung: 'Déclaration de confidentialité pour chaschjasse.ch et le jeu dans le navigateur.' },
    impressum: { titel: 'Mentions légales', metaTitel: 'Mentions légales – Chasch Jasse?', beschreibung: 'Mentions légales de chaschjasse.ch.' },
    trailer: { titel: 'Médias', metaTitel: 'Bande-annonce et médias – Chasch Jasse?', beschreibung: 'La bande-annonce et les articles sur « Chasch Jasse? Hesch Gäud?! » – le jass suisse contre l’ordinateur ou en ligne avec tes amis.' }
  },

  medien: { titel: 'Dans les médias', sprache: 'en {sprache}' },

  rechtHinweis: 'Cette traduction est fournie pour faciliter la lecture. Seule la version allemande fait foi.'
}

export default fr
