/* Catalogue type d'un négoce de matériaux pour plâtrerie sèche (BA13).
   Prix HT indicatifs, à ajuster depuis l'onglet Catalogue. */
window.CATALOGUE_TYPE = [
  // ─── Plaques de plâtre ───────────────────────────────────────────────
  { ref: 'PL-BA13-250', designation: 'Plaque de plâtre BA13 standard 2500 x 1200 mm', famille: 'Plaques', unite: 'plaque', puHT: 6.90,  tva: 20, stock: 480, surface: 3.00 },
  { ref: 'PL-BA13-260', designation: 'Plaque de plâtre BA13 standard 2600 x 1200 mm', famille: 'Plaques', unite: 'plaque', puHT: 7.45,  tva: 20, stock: 260, surface: 3.12 },
  { ref: 'PL-BA13-300', designation: 'Plaque de plâtre BA13 standard 3000 x 1200 mm', famille: 'Plaques', unite: 'plaque', puHT: 8.60,  tva: 20, stock: 180, surface: 3.60 },
  { ref: 'PL-BA13-H1',  designation: 'Plaque hydrofuge BA13 H1 2500 x 1200 mm (pièces humides)', famille: 'Plaques', unite: 'plaque', puHT: 12.40, tva: 20, stock: 140, surface: 3.00 },
  { ref: 'PL-BA13-F',   designation: 'Plaque coupe-feu BA13 type F 2500 x 1200 mm', famille: 'Plaques', unite: 'plaque', puHT: 13.80, tva: 20, stock: 90,  surface: 3.00 },
  { ref: 'PL-BA13-PHO', designation: 'Plaque acoustique BA13 haute densité 2500 x 1200 mm', famille: 'Plaques', unite: 'plaque', puHT: 17.60, tva: 20, stock: 70,  surface: 3.00 },
  { ref: 'PL-BA18-250', designation: 'Plaque de plâtre BA18 2500 x 1200 mm', famille: 'Plaques', unite: 'plaque', puHT: 12.20, tva: 20, stock: 60,  surface: 3.00 },
  { ref: 'PL-BA25-250', designation: 'Plaque de plâtre BA25 2500 x 1200 mm', famille: 'Plaques', unite: 'plaque', puHT: 18.90, tva: 20, stock: 30,  surface: 3.00 },
  { ref: 'PL-BA13-4BA', designation: 'Plaque BA13 4 bords amincis 2500 x 1200 mm', famille: 'Plaques', unite: 'plaque', puHT: 8.20,  tva: 20, stock: 120, surface: 3.00 },

  // ─── Ossature métallique ─────────────────────────────────────────────
  { ref: 'OS-R48-300',  designation: 'Rail R48 - barre de 3,00 m', famille: 'Ossature', unite: 'barre', puHT: 3.10, tva: 20, stock: 400 },
  { ref: 'OS-M48-300',  designation: 'Montant M48 - barre de 3,00 m', famille: 'Ossature', unite: 'barre', puHT: 3.35, tva: 20, stock: 520 },
  { ref: 'OS-R70-300',  designation: 'Rail R70 - barre de 3,00 m', famille: 'Ossature', unite: 'barre', puHT: 4.20, tva: 20, stock: 150 },
  { ref: 'OS-M70-300',  designation: 'Montant M70 - barre de 3,00 m', famille: 'Ossature', unite: 'barre', puHT: 4.45, tva: 20, stock: 160 },
  { ref: 'OS-R90-300',  designation: 'Rail R90 - barre de 3,00 m', famille: 'Ossature', unite: 'barre', puHT: 5.05, tva: 20, stock: 110 },
  { ref: 'OS-M90-300',  designation: 'Montant M90 - barre de 3,00 m', famille: 'Ossature', unite: 'barre', puHT: 5.40, tva: 20, stock: 120 },
  { ref: 'OS-F530-300', designation: 'Fourrure F530 pour plafond - barre de 3,00 m', famille: 'Ossature', unite: 'barre', puHT: 3.55, tva: 20, stock: 380 },
  { ref: 'OS-CL-F530',  designation: 'Éclisse de raccord pour fourrure F530', famille: 'Ossature', unite: 'u', puHT: 0.42, tva: 20, stock: 900 },
  { ref: 'OS-SUS-200',  designation: 'Suspente rapide pour plafond, tige 200 mm', famille: 'Ossature', unite: 'u', puHT: 1.05, tva: 20, stock: 1200 },
  { ref: 'OS-CAV-F530', designation: 'Cavalier de fixation F530', famille: 'Ossature', unite: 'u', puHT: 0.38, tva: 20, stock: 1500 },
  { ref: 'OS-APP-200',  designation: 'Appui intermédiaire Optima 200 mm', famille: 'Ossature', unite: 'u', puHT: 1.85, tva: 20, stock: 300 },
  { ref: 'OS-BR-45',    designation: 'Bande résiliente adhésive 45 mm - rouleau 30 m', famille: 'Ossature', unite: 'rouleau', puHT: 6.90, tva: 20, stock: 85 },
  { ref: 'OS-BR-70',    designation: 'Bande résiliente adhésive 70 mm - rouleau 30 m', famille: 'Ossature', unite: 'rouleau', puHT: 9.20, tva: 20, stock: 60 },

  // ─── Visserie & fixations ────────────────────────────────────────────
  { ref: 'VI-TTPC-25',  designation: 'Vis TTPC 3,5 x 25 mm - boîte de 1000', famille: 'Visserie', unite: 'boîte', puHT: 8.30,  tva: 20, stock: 90 },
  { ref: 'VI-TTPC-35',  designation: 'Vis TTPC 3,5 x 35 mm - boîte de 1000', famille: 'Visserie', unite: 'boîte', puHT: 10.60, tva: 20, stock: 95 },
  { ref: 'VI-TTPC-45',  designation: 'Vis TTPC 3,5 x 45 mm - boîte de 500', famille: 'Visserie', unite: 'boîte', puHT: 9.80,  tva: 20, stock: 45 },
  { ref: 'VI-TRPF-13',  designation: 'Vis TRPF 4,2 x 13 mm métal/métal - boîte de 1000', famille: 'Visserie', unite: 'boîte', puHT: 9.40,  tva: 20, stock: 60 },
  { ref: 'FI-CHF-640',  designation: 'Cheville à frapper 6 x 40 mm - boîte de 100', famille: 'Visserie', unite: 'boîte', puHT: 6.75,  tva: 20, stock: 70 },
  { ref: 'FI-MOL-M5',   designation: 'Cheville Molly M5 x 52 - boîte de 50', famille: 'Visserie', unite: 'boîte', puHT: 12.90, tva: 20, stock: 40 },
  { ref: 'FI-BAS-13',   designation: 'Cheville à bascule pour plaque BA13 - sachet de 25', famille: 'Visserie', unite: 'sachet', puHT: 7.60,  tva: 20, stock: 55 },

  // ─── Enduits & traitement des joints ─────────────────────────────────
  { ref: 'EN-JT-25',    designation: 'Enduit à joint en poudre, prise 45 min - sac de 25 kg', famille: 'Enduits', unite: 'sac', puHT: 13.40, tva: 20, stock: 120 },
  { ref: 'EN-JT-PAE',   designation: 'Enduit à joint prêt à l\'emploi - seau de 25 kg', famille: 'Enduits', unite: 'seau', puHT: 21.50, tva: 20, stock: 65 },
  { ref: 'EN-FIN-25',   designation: 'Enduit de finition/lissage - sac de 25 kg', famille: 'Enduits', unite: 'sac', puHT: 15.80, tva: 20, stock: 50 },
  { ref: 'EN-MAP-25',   designation: 'Mortier adhésif MAP pour collage de plaques - sac de 25 kg', famille: 'Enduits', unite: 'sac', puHT: 11.30, tva: 20, stock: 100 },
  { ref: 'EN-BJ-150',   designation: 'Bande à joint papier 50 mm - rouleau de 150 m', famille: 'Enduits', unite: 'rouleau', puHT: 3.10,  tva: 20, stock: 200 },
  { ref: 'EN-BJ-ARM',   designation: 'Bande armée aluminium pour angles - rouleau de 30 m', famille: 'Enduits', unite: 'rouleau', puHT: 8.70,  tva: 20, stock: 45 },
  { ref: 'EN-CORN-25',  designation: 'Cornière d\'angle PVC perforée 2,50 m', famille: 'Enduits', unite: 'u', puHT: 1.65,  tva: 20, stock: 240 },
  { ref: 'EN-BJ-FIB',   designation: 'Bande à joint fibre de verre autoadhésive - rouleau 90 m', famille: 'Enduits', unite: 'rouleau', puHT: 6.40, tva: 20, stock: 60 },

  // ─── Isolation ───────────────────────────────────────────────────────
  { ref: 'IS-GR32-100', designation: 'Laine de verre GR32 ép. 100 mm - rouleau 6,50 m²', famille: 'Isolation', unite: 'rouleau', puHT: 33.90, tva: 20, stock: 70 },
  { ref: 'IS-GR32-45',  designation: 'Laine de verre GR32 ép. 45 mm - rouleau 12,00 m²', famille: 'Isolation', unite: 'rouleau', puHT: 27.50, tva: 20, stock: 55 },
  { ref: 'IS-GR32-120', designation: 'Laine de verre GR32 ép. 120 mm - rouleau 5,40 m²', famille: 'Isolation', unite: 'rouleau', puHT: 36.80, tva: 20, stock: 40 },
  { ref: 'IS-LR-100',   designation: 'Panneau laine de roche ép. 100 mm - paquet 3,60 m²', famille: 'Isolation', unite: 'paquet', puHT: 42.00, tva: 20, stock: 35 },
  { ref: 'IS-PV-100',   designation: 'Pare-vapeur polyéthylène 100 microns - rouleau 50 m²', famille: 'Isolation', unite: 'rouleau', puHT: 24.50, tva: 20, stock: 30 },

  // ─── Accessoires & second œuvre ──────────────────────────────────────
  { ref: 'AC-BOIT-1P',  designation: 'Boîtier électrique pour cloison sèche - 1 poste', famille: 'Accessoires', unite: 'u', puHT: 1.35, tva: 20, stock: 300 },
  { ref: 'AC-BOIT-2P',  designation: 'Boîtier électrique pour cloison sèche - 2 postes', famille: 'Accessoires', unite: 'u', puHT: 2.45, tva: 20, stock: 180 },
  { ref: 'AC-TRAP-40',  designation: 'Trappe de visite 400 x 400 mm pour plafond', famille: 'Accessoires', unite: 'u', puHT: 22.90, tva: 20, stock: 25 },
  { ref: 'AC-TRAP-60',  designation: 'Trappe de visite 600 x 600 mm pour plafond', famille: 'Accessoires', unite: 'u', puHT: 34.50, tva: 20, stock: 15 },
  { ref: 'AC-SPOT-CO',  designation: 'Collerette coupe-feu pour spot encastré', famille: 'Accessoires', unite: 'u', puHT: 9.80,  tva: 20, stock: 40 },
  { ref: 'AC-PRIM-10',  designation: 'Primaire d\'accrochage pour plaque - bidon 10 L', famille: 'Accessoires', unite: 'bidon', puHT: 28.90, tva: 20, stock: 20 },

  // ─── Outillage ───────────────────────────────────────────────────────
  { ref: 'OU-CUT-18',   designation: 'Cutter professionnel 18 mm + 5 lames', famille: 'Outillage', unite: 'u', puHT: 8.90,  tva: 20, stock: 40 },
  { ref: 'OU-COUT-25',  designation: 'Couteau à enduire inox 250 mm', famille: 'Outillage', unite: 'u', puHT: 12.50, tva: 20, stock: 30 },
  { ref: 'OU-PLAT-27',  designation: 'Platoir à enduire inox 270 mm', famille: 'Outillage', unite: 'u', puHT: 16.90, tva: 20, stock: 22 },
  { ref: 'OU-SCIE-CL',  designation: 'Scie cloche Ø 68 mm pour boîtier', famille: 'Outillage', unite: 'u', puHT: 14.20, tva: 20, stock: 18 },
  { ref: 'OU-LEVE-PL',  designation: 'Lève-plaque à pédale', famille: 'Outillage', unite: 'u', puHT: 24.90, tva: 20, stock: 12 },
  { ref: 'OU-RAPE-25',  designation: 'Râpe à plaque de plâtre 250 mm', famille: 'Outillage', unite: 'u', puHT: 9.40,  tva: 20, stock: 25 },
  { ref: 'OU-AUGE-18',  designation: 'Auge de maçon plastique 18 L', famille: 'Outillage', unite: 'u', puHT: 6.20,  tva: 20, stock: 35 },

  // ─── Services ────────────────────────────────────────────────────────
  { ref: 'SV-LIV-25',   designation: 'Livraison sur chantier - rayon 25 km', famille: 'Services', unite: 'forfait', puHT: 45.00, tva: 20, stock: null },
  { ref: 'SV-LIV-50',   designation: 'Livraison sur chantier - rayon 50 km', famille: 'Services', unite: 'forfait', puHT: 75.00, tva: 20, stock: null },
  { ref: 'SV-GRUE',     designation: 'Déchargement par grue auxiliaire', famille: 'Services', unite: 'forfait', puHT: 60.00, tva: 20, stock: null },
  { ref: 'SV-DEC-ET',   designation: 'Montée à l\'étage par palette', famille: 'Services', unite: 'palette', puHT: 25.00, tva: 20, stock: null },
  { ref: 'SV-CONS-PAL', designation: 'Consigne palette (remboursable au retour)', famille: 'Services', unite: 'u', puHT: 18.00, tva: 20, stock: null }
];

/* Ratios de métré utilisés par le calculateur (par m² de surface finie). */
window.RATIOS_METRE = {
  cloison: {
    libelle: 'Cloison 72/48 (2 parements BA13)',
    plaquesParM2: 2 / 3.0,      // 2 parements, plaque de 3 m²
    railMlParM2: 0.70,          // haut + bas
    montantMlParM2: 2.10,       // entraxe 60 cm, hauteur moyenne 2,5 m
    visParM2: 30,
    enduitKgParM2: 0.90,
    bandeMlParM2: 2.60,
    isolationM2ParM2: 1.05
  },
  plafond: {
    libelle: 'Plafond suspendu sur fourrures F530',
    plaquesParM2: 1 / 3.0,
    railMlParM2: 0.45,          // cornière périphérique
    montantMlParM2: 2.20,       // fourrures, entraxe 50 cm
    suspentesParM2: 2.4,
    visParM2: 17,
    enduitKgParM2: 0.55,
    bandeMlParM2: 1.80,
    isolationM2ParM2: 1.05
  },
  doublage: {
    libelle: 'Doublage mur (1 parement BA13)',
    plaquesParM2: 1 / 3.0,
    railMlParM2: 0.70,
    montantMlParM2: 2.10,
    visParM2: 15,
    enduitKgParM2: 0.50,
    bandeMlParM2: 1.60,
    isolationM2ParM2: 1.05
  }
};
