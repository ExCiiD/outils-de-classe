// Calendrier scolaire embarqué (utilisé sans internet). Source : API ouverte de l'Éducation nationale,
// jeu « fr-en-calendrier-scolaire », relevé le 2027-01-01. « debut » = premier jour de vacances, « fin » = jour de la reprise.
window.CALENDRIER = {
  zone: "Réunion",
  annee: "2026-2027",
  maj: "2027-01-01",
  vacances: [
    { nom: "Vacances après 1ère période", debut: "2026-10-10", fin: "2026-10-26" },
    { nom: "Vacances d'Été austral", debut: "2026-12-19", fin: "2027-02-01" },
    { nom: "Vacances après 3ème période", debut: "2027-03-16", fin: "2027-03-30" },
    { nom: "Vacances après 4ème période", debut: "2027-05-05", fin: "2027-05-19" },
    { nom: "Début des Vacances d'Hiver austral", debut: "2027-07-03", fin: "2027-07-03" }
  ]
};
