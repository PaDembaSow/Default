# Casa Deco — Facturation matériaux BA13

Application de facturation pour un **négoce de matériaux de plâtrerie sèche** :
vente au comptoir et sur commande de plaques BA13, ossature métallique, visserie,
enduits, isolation, outillage.

Elle fonctionne **sans installation ni serveur** : un simple navigateur suffit.
Toutes les données restent sur le poste, dans le stockage local du navigateur.

## Démarrer

Ouvrir le fichier `index.html` (double-clic, ou glisser-déposer dans le navigateur).

Première utilisation : aller dans **Paramètres** et renseigner l'identité du magasin
(adresse, SIRET, TVA intracommunautaire, IBAN, logo). Ces informations apparaissent
sur tous les documents.

## Ce que fait l'application

**Documents** — factures, devis et avoirs, avec numérotation automatique
(`FA-2026-0001`, `DE-2026-0001`), statut de suivi (brouillon / envoyé / payé / annulé),
duplication, et conversion d'un devis en facture en un clic.
Le tableau de bord affiche le CA HT de l'année, le reste à encaisser et les devis en cours.

**Catalogue** — 60 articles de départ avec référence, famille, unité de vente
(plaque, barre, sac, boîte, rouleau…), prix HT, taux de TVA et stock.
Prix et articles entièrement modifiables. La recherche dans l'éditeur accepte
plusieurs mots (`ba13 hydrofuge`) et se pilote au clavier (↓ ↑ puis Entrée).

**Clients** — professionnels et particuliers, avec SIRET et TVA intracommunautaire,
et le chiffre d'affaires HT cumulé par client.

**Calculateur de métré** — à partir d'une surface en m², estime la commande complète
pour une cloison 72/48, un plafond suspendu sur fourrures F530 ou un doublage :
plaques, rails, montants ou fourrures, suspentes, visserie, enduit, bande à joint,
isolation. Les quantités sont arrondies au conditionnement supérieur (barre de 3 m,
boîte de 1000 vis, sac de 25 kg…) et ajoutées directement au document.

**Facture imprimable** — mise en page A4 prête à imprimer ou à enregistrer en PDF
(bouton *Imprimer* → destination *Enregistrer au format PDF*), avec détail de la TVA
par taux, remises, acompte, transport, consigne palettes, coordonnées bancaires,
bloc « Bon pour accord » sur les devis et mentions légales en pied de page.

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

Les mentions de pied de page (pénalités de retard, indemnité forfaitaire de 40 €,
clause de réserve de propriété, conditions de reprise) sont pré-remplies et
**modifiables dans les Paramètres**. Il revient au magasin de les faire valider
selon ses conditions générales de vente.

## Organisation des fichiers

```
index.html            structure de l'interface
assets/styles.css     mise en forme écran et impression A4
assets/app.js         logique : calculs, documents, catalogue, clients, aperçu
assets/catalogue.js   catalogue type et ratios du calculateur de métré
```
