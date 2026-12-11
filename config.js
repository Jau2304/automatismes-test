"use strict";

/* ============================================================
   AUTOMATHS — RÉGLAGES DU PROFESSEUR
   ============================================================ */

const CONFIG = {

  /* ---------- Numéro de version ----------
     À changer à chaque mise à jour, ici et nulle part ailleurs.
     Avant la 1.0 : 0.x pour une version publiée (0.12), 0.x.y pour une version de test (0.11.3).
     À partir de la 1.0 : 1.x pour une nouveauté majeure, 1.x.y pour une version publiée
     intermédiaire, 1.x.y.z pour une version de test.
     Garder les guillemets droits. */
  VERSION: "0.11.1",

  /* ---------- Signalements ----------
     Collez ici, entre les guillemets, le « lien pré-rempli » du formulaire Google
     (les 8 champs remplis avec 1, 2, 3… 8, dans l'ordre : Version, Classe, Automatisme,
     Variante, Énoncé, Réponse de l'élève, Réponse attendue, Commentaire).
     Tant que c'est vide, le bouton « Signaler un problème » n'apparaît pas. */
  SIGNALEMENT: "",

  /* ---------- Message de nouveautés ----------
     Affiché une fois à chaque élève, au premier lancement après la mise à jour vers la
     version indiquée (les nouveaux profils ne le voient pas).
     - general : pour tout le monde (affiché en premier) ;
     - 1stmg, 1spe, 2nde : pour une seule classe (affiché après le message général).
     Chaque partie est facultative : laisser "" pour ne rien afficher.
     Pour aller à la ligne : \n. Pas de guillemets droits " à l'intérieur d'un texte
     (les guillemets « » et les apostrophes ne posent pas de problème).
     Les anciens messages peuvent rester : seul celui de la version en cours compte. */
  NOUVEAUTES: [
    {
      version: "0.11.1",
      general: "L'app s'appelle désormais Automaths !",
      "1stmg": "",
      "1spe": "",
      "2nde": ""
    },
    {
      version: "0.11",
      general: "Nouveautés de cette version :\n• Dans chaque thème, des interrupteurs te permettent de choisir ce qui peut tomber dans la série mélangée. Pratique pour retirer un chapitre pas encore terminé en classe.\n• Tes stats sont plus détaillées : dans l'onglet Stats, touche un thème pour voir ta réussite pour chaque automatisme.\n• Tu repères une erreur dans une question ou une correction ? Touche « ⚠️ Signaler un problème » sous la correction. C'est anonyme, et ça m'aide beaucoup à améliorer l'app !"
    }
  ]
};
