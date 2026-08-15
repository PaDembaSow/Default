# Casa Deco — Facturation matériaux BA13

Application de facturation pour un **négoce de matériaux de plâtrerie sèche** :
vente au comptoir et sur commande de plaques BA13, ossature métallique, visserie,
enduits, isolation, outillage.

Facturation en **franc CFA**, TVA à **18 %**, identifiants et mentions légales
adaptés à la zone **OHADA** (NINEA, RCCM, NIF).

Elle fonctionne **sans installation ni serveur** : un simple navigateur suffit.
Toutes les données restent sur le poste, dans le stockage local du navigateur.

## Démarrer

Ouvrir le fichier `index.html` (double-clic, ou glisser-déposer dans le navigateur).

Première utilisation : aller dans **Paramètres** et renseigner l'identité du magasin
(adresse, NINEA, RCCM, NIF, banque et n° de compte), puis charger le **logo** et
la **signature ou le cachet** du gérant. Ces éléments apparaissent automatiquement
sur toutes les factures et tous les devis.

Devise et TVA sont modifiables au même endroit : `FCFA` avec 0 décimale et 18 % par
défaut, à changer si vous facturez dans une autre monnaie ou à un autre taux.

## Ce que fait l'application

**Documents** — factures, devis et avoirs, avec numérotation automatique
(`FA-2026-0001`, `DE-2026-0001`), statut de suivi (brouillon / envoyé / payé / annulé),
duplication, et conversion d'un devis en facture en un clic.
Le tableau de bord affiche le CA HT de l'année, le reste à encaisser et les devis en cours.

**Catalogue** — 60 articles de départ avec référence, famille, unité de vente
(plaque, barre, sac, boîte, rouleau…), prix HT en FCFA, taux de TVA et stock.
Prix et articles entièrement modifiables.

Deux façons d'ajouter un article à une vente : le bouton **« ▾ Tout le catalogue »**
déroule la totalité des articles classés par famille (Plaques, Ossature, Visserie,
Enduits, Isolation, Accessoires, Outillage, Services) ; la barre de recherche accepte
plusieurs mots (`ba13 hydrofuge`) et se pilote au clavier (↓ ↑ puis Entrée).
Le bouton **« + Ligne libre »** permet de vendre un article hors catalogue.

**Clients** — professionnels et particuliers, avec NINEA et NIF, et le chiffre
d'affaires HT cumulé par client.

**Calculateur de métré** — à partir d'une surface en m², estime la commande complète
pour une cloison 72/48, un plafond suspendu sur fourrures F530 ou un doublage :
plaques, rails, montants ou fourrures, suspentes, visserie, enduit, bande à joint,
isolation. Les quantités sont arrondies au conditionnement supérieur (barre de 3 m,
boîte de 1000 vis, sac de 25 kg…) et ajoutées directement au document.

**Facture imprimable** — mise en page A4 prête à imprimer ou à enregistrer en PDF
(bouton *Imprimer* → destination *Enregistrer au format PDF*), avec logo, détail de la
TVA par taux, remises, acompte, transport, consigne palettes, coordonnées bancaires,
signature ou cachet du magasin, bloc « Bon pour accord » sur les devis et mentions
légales en pied de page.

## Raccourcis

| Raccourci | Effet |
|---|---|
| `Ctrl` / `Cmd` + `S` | Enregistrer le document en cours d'édition |
| `↓` `↑` puis `Entrée` | Naviguer et valider dans la recherche d'articles |
| `Échap` | Fermer la fenêtre ou l'aperçu |

## Sauvegardes

Les données vivent dans le navigateur du poste : elles disparaissent si l'historique
et les données de site sont effacés, et ne sont pas partagées entre deux ordinateurs.

**Exportez régulièrement une sauvegarde** depuis *Paramètres → Données*
(fichier JSON réimportable). Un export CSV des documents est également disponible
pour la comptabilité.

## Mentions légales

Les mentions de pied de page (pénalités de retard, clause de réserve de propriété
au sens de l'Acte uniforme OHADA sur les sûretés, conditions de reprise, juridiction
compétente) sont pré-remplies et **modifiables dans les Paramètres**. Il revient au
magasin de les faire valider selon ses conditions générales de vente et la
réglementation de son pays.

Les prix du catalogue sont des **ordres de grandeur du marché** : ajustez-les sur vos
tarifs réels avant la première facture.

## Organisation des fichiers

```
index.html            structure de l'interface
assets/styles.css     mise en forme écran et impression A4
assets/app.js         logique : calculs, documents, catalogue, clients, aperçu
assets/catalogue.js   catalogue type et ratios du calculateur de métré
```
