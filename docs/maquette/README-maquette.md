# Maquette Coach64 (référence de design)

Fichiers `.dc.html` exportés depuis Claude Design. Ils montrent la mise en page, les textes et les interactions. Les images `/_blob/...` sont les pièces « cburnett » : utiliser `public/pieces/` dans l'app.

| Fichier | Écran | Points clés |
|---|---|---|
| `NewGame.dc.html` | Nouvelle partie | 5 bots (600 à 2400), mode coaché ou test, interrupteur du chrono et cadences, couleur, « Lancer la partie » |
| `Main.dc.html` | Partie coachée | Tableau de bord, échiquier et barre d'évaluation, panneau Coach IA (3 scénarios, étapes, flèches, Vigilance), carte Consommation API (anneau, fréquence d'analyse) |
| `Test.dc.html` | Mode test | Sans coach, enregistrement, liste des coups, nulle et abandon, « Terminer et voir la revue » |
| `Review.dc.html` | Revue | Courbe d'évaluation, précision, catégories, carte du coup (joué contre meilleur), navigation coup par coup |
| `Board.dc.html` | Composant | Échiquier depuis une liste de coups, surbrillance, flèches colorées |
| `Sidebar.dc.html` | Composant | Navigation commune |

Exemple de revue utilisé : 1.e4 e5 2.Cf3 Cc6 3.Fc4 Cd4 4.Cxe5? Dg5 5.Cxf7?? Dxg2 6.Tf1 Dxe4+ 7.Fe2?? Cf3# (piège Blackburne-Shilling).
Montants et chiffres de la maquette : exemples, à remplacer par des données réelles.
