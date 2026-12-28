// Bitte um eine Bewertung im App Store: höchstens einmal, nach dem Sieg über eine Königin oder den General.
// Ob das Fenster wirklich erscheint, entscheidet iOS (höchstens dreimal im Jahr, Nutzer können es ganz abschalten).
export const wantsReview = ({ asked, won, level, queens }) => !asked && !!won && !!level && queens > 0;
