// Contenu éditorial des deux fiches. Les prix, notes et couleurs viennent de l'API (MongoDB).
export const SIZES = [
  ['XS', 154, 165, '10,50', 400, 60, '165'],
  ['S', 165, 173, '10,70', 420, 70, '165'],
  ['M', 173, 180, '10,88', 440, 80, '172,5'],
  ['L', 180, 188, '10,95', 440, 90, '172,5'],
  ['XL', 188, 200, '10,98', 460, 100, '175'],
]
export const PARTS = [
  ['Cadre', "Aluminium 6061 double épaisseur, 1870 g en M, pneus jusqu'à 50 mm.", 'Le squelette du vélo, léger et solide.', 510, 205],
  ['Fourche', 'Carbone avec pivot aluminium, 3 inserts latéraux.', 'La pièce qui tient la roue avant. On peut y fixer des sacs.', 608, 225],
  ['Transmission', 'SRAM Apex 1x12, plateau 40T, cassette 11/44.', '12 vitesses et une seule manette : simple à utiliser.', 360, 300],
  ['Freins', 'Disques hydrauliques SRAM Apex, 160 mm.', 'Des freins puissants, même sous la pluie.', 635, 285],
  ['Roues et pneus', 'Jantes alu tubeless ready, Hutchinson Touareg 700x45.', 'Des pneus larges qui accrochent sur les chemins.', 150, 230],
  ['Selle', 'Selle confort 155 mm, tige alu 27,2 mm.', 'Une assise qui absorbe une partie des secousses.', 305, 70],
]
export const TER = [
  ['Route', 3.5, 'Pression haute pour rouler vite.', ['Casque', 'Bidon', 'Éclairage (fourni)'], '#7d8a93'],
  ['Gravier', 2.9, 'Compromis entre confort et rendement.', ['Casque', 'Pompe', 'Kit de réparation'], '#a8946b'],
  ['Boue', 2.5, "Pression basse pour garder l'accroche. Nettoyer sans jet haute pression.", ['Garde-boue', 'Lubrifiant', 'Chiffon sec'], '#6b4f34'],
]
export const BAGS = [['Sacoche de selle', 3, 35], ['Sacoche de cadre', 2, 25], ['Sacoches de fourche', 4, 40], ['2 bidons pleins', 1.6, 12]]
export const REV = {
  chaussettes: [[0, 5, 'Confortables dès mon premier cours de tennis.'], [0, 3, 'La taille 39/42 me serre un peu au début.'], [1, 5, 'La bouclette tient bien après plusieurs lavages.'], [1, 2, 'Un trou au gros orteil après deux mois intensifs.'], [2, 4, 'Bon maintien, mais chaudes en match long.'], [2, 3, "Majorité coton : sèche moins vite qu'une fibre technique."]],
  velo: [[0, 5, 'Position rassurante pour un premier gravel.'], [0, 3, "J'ai eu besoin d'aide pour le réglage de la selle."], [1, 5, 'Parfait en semaine sur route et le week-end en forêt.'], [1, 4, 'Je recommande de changer les pédales plates.'], [2, 4, 'Transmission précise, roues un peu lourdes à relancer.'], [2, 3, 'Le 40x11 limite la vitesse sur route descendante.']],
}
export const FACTS = {
  chaussettes: [['3', 'paires par lot'], ['79 %', 'coton'], ['40 °C', 'lavage'], ['1,45', 'kg CO2e']],
  velo: [['1x12', 'vitesses SRAM Apex'], ['10,88', 'kg en taille M'], ['50 mm', 'pneus maximum'], ['À vie', 'garantie cadre']],
}
export const ACC = {
  chaussettes: [['Serre-poignets', 4], ['Surgrips', 5], ['Sac à chaussures', 6]],
  velo: [['Casque', 45], ['Pompe compacte', 15], ['Kit tubeless', 30]],
}
export const LIFE = {
  chaussettes: [['Choisir', 'La bonne pointure évite les plis et les frottements.'], ['Porter', "Alterner les paires du lot répartit l'usure."], ['Entretenir', 'Laver à 40 °C en programme délicat.'], ['Transmettre', 'Une paire trouée rejoint un point de collecte textile.']],
  velo: [['Régler', 'Taille, selle et cintre ajustés avant la première sortie.'], ['Rouler', 'Vérifier pneus et freins avant de partir.'], ['Réparer', "Pièces d'usure remplaçables : chaîne, plaquettes, pneus."], ['Transmettre', 'Une reprise donne au vélo un deuxième propriétaire.']],
}
export const FAQ = {
  chaussettes: [['Conviennent-elles à un débutant ?', 'Oui, le fichier produit les destine au joueur de tennis débutant.'], ['Peut-on les mettre au sèche-linge ?', 'Oui, à basse température.']],
  velo: [['Les pédales sont-elles fournies ?', 'Oui, des pédales plates. La marque conseille des pédales automatiques pour aller plus loin.'], ['Peut-on passer en tubeless ?', 'Les roues sont prêtes. Les valves et le liquide préventif ne sont pas fournis.'], ['Quel poids maximal ?', '110 kg, cycliste et chargement compris.']],
}
export const GLOSS = {
  chaussettes: [['Bouclette', 'Tissu plus épais, placé sous le talon, les orteils et la plante.'], ['Élasthanne', 'Fibre élastique qui aide la chaussette à tenir en place.'], ['Polyamide', 'Fibre synthétique présente à 2 % dans cette chaussette.']],
  velo: [['1x12', "Un seul plateau à l'avant et 12 vitesses à l'arrière."], ['Cassette 11/44', 'Les pignons arrière, de 11 à 44 dents.'], ['Tubeless ready', "Roues compatibles avec un montage sans chambre à air."], ['Flare', 'Évasement du cintre vers le bas, utile pour la stabilité sur chemin.']],
}
export const KEYS = {
  velo: [['1x12', 'SRAM Apex XPLR', '12 vitesses, un plateau'], ['C', 'Fourche carbone', 'Légère et confortable'], ['50', 'Pneus 700x50', 'Route et chemins'], ['6061', 'Cadre aluminium', 'Garanti à vie']],
  chaussettes: [['×3', 'Lot de 3 paires', '3,99 € le lot'], ['+', 'Talon et pointe', 'Zones renforcées'], ['79%', 'Coton', 'Doux et respirant'], ['40°', 'Lavable 40 °C', 'Entretien facile']],
}
export const DIST = { velo: [62, 24, 8, 3, 3], chaussettes: [82, 13, 3, 1, 1] }
export const SAY = {
  accueil: "Musée des réussites de l'Humanité. Deux salles : les chaussettes et le vélo gravel.",
  velo: 'Vélo gravel Van Rysel G R V L A F. 1149 euros 99. Cadre aluminium, fourche carbone, douze vitesses, freins à disque. Tailles X S à X L.',
  chaussettes: 'Chaussettes de sport hautes R S 100, lot de trois paires, 3 euros 99. Talon et pointe renforcés. Pointures 35 à 46.',
  catalogue: 'Catalogue : chaussettes, vélo gravel et accessoires. Utilisez les filtres pour trier.',
}

// ───────── Accessoires : une entrée par produit (clé = id), même forme que les fiches dédiées ─────────
Object.assign(KEYS, {
  bd: [['750', 'Contenance en ml', 'Une sortie de 2 h'], ['∅', 'Goulot large', 'Facile à remplir'], ['26', 'Diamètre en mm', 'Entre dans le porte-bidon'], ['✓', 'Sans bisphénol', 'Plastique alimentaire']],
  cq: [['S–L', '3 tailles', 'Réglage molette'], ['✓', 'Ventilation', 'Chaleur évacuée'], ['280', 'Poids en g', 'Léger sur la tête'], ['✓', 'Visière', 'Pluie et soleil']],
  sd: [['0,8', 'Litre', 'Clé, pompe, chambre'], ['✓', 'Fixation rapide', 'Sans outil'], ['3', 'Kg maximum', 'Sous la selle'], ['✓', 'Bandes réfléchissantes', 'Visible le soir']],
})
Object.assign(FACTS, {
  bd: [['750', 'ml'], ['26', 'mm de diamètre'], ['65', 'g'], ['Oui', 'lavable au lave-vaisselle']],
  cq: [['3', 'tailles'], ['280', 'g'], ['12', 'aérations'], ['Oui', 'visière amovible']],
  sd: [['0,8', 'litre'], ['3', 'kg maximum'], ['2', 'sangles'], ['Oui', 'bandes réfléchissantes']],
})
Object.assign(ACC, {
  bd: [['Porte-bidon', 8], ['Brosse de nettoyage', 4], ['Pastilles hydratation', 6]],
  cq: [['Lunettes de soleil', 25], ['Gants courts', 12], ['Éclairage avant', 15]],
  sd: [['Kit de réparation', 10], ['Pompe compacte', 15], ['Chambre à air', 7]],
})
Object.assign(LIFE, {
  bd: [['Remplir', 'Eau claire de préférence, boissons sucrées à rincer vite.'], ['Emporter', 'Se glisse dans un porte-bidon standard.'], ['Nettoyer', 'Rincer après chaque sortie, laver régulièrement.'], ['Transmettre', 'Plastique recyclable : à déposer au tri.']],
  cq: [['Régler', 'Ajuster la molette puis les sangles sous le menton.'], ['Porter', 'Bien horizontal, deux doigts au-dessus des sourcils.'], ['Entretenir', 'Eau savonneuse, pas de solvant.'], ['Remplacer', 'Après un choc, ou au bout de quelques années.']],
  sd: [['Fixer', 'Deux sangles sous la selle, une au niveau de la tige.'], ['Charger', 'Garder le poids léger pour éviter de balancer.'], ['Entretenir', 'Essuyer avec un chiffon humide.'], ['Transmettre', 'Une sacoche solide passe de vélo en vélo.']],
})
Object.assign(FAQ, {
  bd: [['Passe-t-il au lave-vaisselle ?', 'Oui, sur le panier du haut (démo).'], ['Convient-il aux boissons chaudes ?', 'Non, il est prévu pour les boissons fraîches.']],
  cq: [['Comment choisir ma taille ?', 'Mesurez le tour de tête au-dessus des sourcils, puis reportez-vous au guide de tailles.'], ['Faut-il le changer après une chute ?', 'Oui, un casque choqué doit être remplacé.']],
  sd: [['Va-t-elle sur tous les vélos ?', 'Elle se fixe sous la selle et à la tige, sur la plupart des vélos adultes.'], ['Est-elle étanche ?', 'Elle résiste aux averses, pas à une immersion (démo).']],
})
Object.assign(GLOSS, {
  bd: [['Goulot large', 'Ouverture assez grande pour ajouter des glaçons ou nettoyer facilement.']],
  cq: [['Molette de réglage', 'Roue à l’arrière du casque qui serre ou desserre le tour de tête.'], ['Ventilation', 'Ouvertures qui laissent passer l’air pour évacuer la chaleur.']],
  sd: [['Bandes réfléchissantes', 'Matière qui renvoie la lumière des phares : utile de nuit.']],
})

// Textes de tête de fiche. Un tableau = un texte par niveau (débutant, régulier, expert).
export const PITCH = {
  chaussettes: {
    kicker: 'Pièce n°1 · Le sport à portée de tous',
    heading: ['Des pieds au sec de soucis pour vos premiers échanges', 'Trois paires prêtes pour la semaine', 'RS 100 : coton majoritaire, bouclette localisée'],
    intro: 'Chaussettes de sport hautes RS 100, lot de 3.',
    mini: [['1 an', 'garantie'], ['40 °C', 'lavable'], ['Renforcé', 'talon, pointe']],
    assure: ['Talon et pointe renforcés', 'Garantie 1 an', 'Lavable à 40 °C'],
  },
  velo: {
    intro: ['Un vélo pour la route et les chemins, pensé pour le confort.', 'Gravel alu 12 vitesses pour vos sorties régulières et vos premiers bivouacs.', 'Alu 6061, fourche carbone, SRAM Apex XPLR 1x12, dégagement 700x50.'],
    mini: [['À vie', 'cadre garanti'], ['Inclus', 'éclairages, pédales'], ['110 kg', 'charge max']],
    assure: ['Cadre garanti à vie, fourche 5 ans', 'Pédales, sonnette et éclairages inclus', 'Charge maximale 110 kg'],
  },
  bd: {
    kicker: 'Accessoire',
    intro: ['Une bouteille légère à glisser dans le porte-bidon.', 'Bidon 750 ml pour vos sorties de moins de deux heures.', 'Bidon 750 ml, goulot large, diamètre 26 mm, sans bisphénol.'],
    mini: [['750 ml', 'contenance'], ['26 mm', 'diamètre'], ['0 BPA', 'sans bisphénol']],
    assure: ['Goulot large', 'Compatible porte-bidon standard', 'Lavable'],
  },
  cq: {
    kicker: 'Accessoire',
    intro: ['Un casque léger et aéré pour rouler en sécurité.', 'Casque vélo ventilé, réglage à la molette, visière amovible.', 'Casque vélo 280 g, 12 aérations, réglage molette, trois tailles.'],
    mini: [['280 g', 'poids'], ['12', 'aérations'], ['3', 'tailles']],
    assure: ['Réglage à la molette', 'Visière amovible', 'Ventilation optimisée'],
  },
  sd: {
    kicker: 'Accessoire',
    intro: ['Une petite sacoche sous la selle pour ranger le nécessaire.', 'Sacoche de selle 0,8 L : clé, chambre à air et pompe compacte.', 'Sacoche de selle 0,8 L, 3 kg maximum, fixation par sangles, bandes réfléchissantes.'],
    mini: [['0,8 L', 'volume'], ['3 kg', 'maximum'], ['2', 'sangles']],
    assure: ['Fixation rapide', 'Bandes réfléchissantes', 'Résiste aux averses'],
  },
}

// Question de conseil personnalisé (seulement pour les fiches qui en ont une)
export const MATCH = {
  velo: { F: ['Une fois par mois', 'Chaque semaine', 'Presque tous les jours'], G: ['Balades route et chemins', 'Voyage avec sacoches', 'Descente VTT engagée'], heavy: false,
    t: ["Ce gravel n'est pas conçu pour la descente VTT engagée. Regardez plutôt un VTT.", 'Adapté aux premières aventures en bikepacking, dans la limite de 110 kg.', 'Ce produit correspond à votre usage.'] },
  chaussettes: { F: ['Un match par semaine', '2 à 3 matchs', '4 matchs ou plus'], G: ['Débuter le tennis', 'Jouer en club', 'Compétition intensive'], heavy: true,
    t: ['Cette chaussette vise les débutants. Pour la compétition, regardez un modèle plus technique.', 'Convient pour progresser. Prévoyez plusieurs lots si vous jouez souvent.', 'Ce produit correspond à votre usage.'] },
}

// Choix obligatoire avant achat, propre à certains accessoires (sinon : simple quantité)
export const ACCOPT = { cq: { title: 'Taille', values: ['S', 'M', 'L'], guide: 'S : tour de tête 51–55 cm. M : 55–59 cm. L : 59–63 cm.' } }
// Produits compatibles (ids) : bloc « Compatible avec » des accessoires
export const COMPAT = { bd: ['vb'], cq: ['vb'], sd: ['vb'] }

export const SHIP = {
  chaussettes: [['Retrait en magasin', 'Gratuit · sous 48 h'], ['Livraison à domicile', '4,99 € · sous 48 h']],
  velo: [['Retrait en magasin', 'Selon stock du magasin'], ['Livraison à domicile', 'Dès 19,99 € · 48 h à 11 jours selon la taille']],
  accessoire: [['Retrait en magasin', 'Gratuit · sous 48 h (démo)'], ['Livraison à domicile', '4,99 € (démo)']],
}

// Configurateur vélo
export const KC = [['Sable', '#b79a76'], ['Bleu nuit', '#1f3f8f'], ['Bleu ciel', '#3b9be6'], ['Noir mat', '#25272d'], ['Rouge', '#c8361d'], ['Olive', '#6b7a4f']]
export const KS = [['Sport', 'Fine et légère'], ['Confort', 'Large et rembourrée'], ['Rando', 'Suspendue, ressorts']]
export const KT = [['Gravel 45', 'Crampons, chemins'], ['Route 32', 'Fins et rapides'], ['Tout-terrain 50', 'Larges, boue']]
// Vignettes 3D : [libellé, rotation Y, rotation X, zoom]
export const TILES = {
  velo: [['Face', 1.571, 0.1, 1.25], ['Vue du dessus', 0, 1.45, 1], ['Détail transmission', 0.35, 0.15, 2.3], ['Trois quarts arrière', -0.8, 0.25, 1]],
  chaussettes: [['Profil', 0, 0, 1.1], ['Trois quarts', 0.9, 0.3, 1.1], ['Arrière', -1.571, 0.1, 1.1], ['Détail', 0.3, 0.2, 2]],
}
