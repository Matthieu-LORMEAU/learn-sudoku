import { Messages, joinList } from './en';

const HOUSES = { row: 'la ligne', column: 'la colonne', box: 'le bloc' } as const;
/** French contracts "de le bloc" to "du bloc". */
const du = (text: string): string => text.replaceAll('de le bloc', 'du bloc');

export const FR: Messages = {
  name: 'Français',
  nav: { main: 'Principal', play: 'Jouer', techniques: 'Techniques', language: 'Langue' },
  seo: {
    playTitle: 'Learn Sudoku · Sudoku gratuit, avec des indices qui vous apprennent',
    playDescription:
      'Jouez gratuitement au sudoku, de facile à expert. Bloqué ? Un indice explique la technique à utiliser, pas à pas, pour progresser.',
    techniquesTitle: 'Techniques de résolution du sudoku, avec exemples · Learn Sudoku',
    techniquesDescription:
      'Apprenez les techniques du sudoku avec des exemples : singletons cachés et nus, paires, pointage, X-Wing, Swordfish, XY-Wing et plus.',
    techniqueTitle: (name) =>
      `${name} : technique de sudoku expliquée, avec un exemple · Learn Sudoku`,
  },
  install: {
    label: 'Installer l’application',
    text: 'Installez Learn Sudoku : jouez en un geste, même hors ligne.',
    install: 'Installer',
    dismiss: 'Plus tard',
  },
  levels: { easy: 'Facile', medium: 'Moyen', hard: 'Difficile', expert: 'Expert' },
  error: 'Une erreur est survenue. Réessayez.',
  play: {
    level: 'Niveau',
    newGame: 'Nouvelle partie',
    loadOrExport: 'Charger ou exporter',
    puzzle: (level) => `Grille ${level.toLowerCase()}`,
    beyond: 'Grille au-delà d’Expert',
    creating: (level) => `Création d’une grille ${level.toLowerCase()}…`,
    solved: 'Résolue, bravo ! Lancez une nouvelle partie pour continuer.',
    techniqueOf: (level) => `Technique de niveau ${level.toLowerCase()}`,
    tryFirst: 'Cherchez-la sur la grille avant d’appuyer sur « Montre-moi ».',
    howToSpot: 'Comment la repérer :',
    showMe: 'Montre-moi',
    apply: 'Appliquer',
    close: 'Fermer',
    more: 'En savoir plus',
    digits: 'Chiffres',
    digit: (digit) => `Chiffre ${digit}`,
    note: (digit) => `Note ${digit}`,
    undo: 'Annuler',
    redo: 'Rétablir',
    erase: 'Effacer',
    fillNotes: 'Remplir les notes',
    clearNotes: 'Effacer les notes',
    notes: 'Notes',
    teachMe: 'Apprends-moi',
    help: {
      title: 'Comment jouer',
      write: 'Tapez un chiffre dans la case choisie',
      writeTouch: 'Touchez une case, puis un chiffre',
      switch: 'Basculer entre chiffres et notes',
      switchTouch: 'Touchez à nouveau la case choisie pour basculer entre chiffres et notes',
      move: 'Déplacer',
      erase: 'Effacer',
      undoRedo: 'Annuler / rétablir',
      space: 'Espace',
      ctrl: 'Ctrl',
      fill: '« Remplir les notes » écrit tous les chiffres encore possibles dans chaque case vide ; placer un chiffre le retire des notes qu’il exclut. « Effacer les notes » les retire toutes.',
    },
    yourGames: 'Vos parties',
  },
  board: {
    grid: 'Grille de sudoku',
    cell: (row, column) => `Ligne ${row}, colonne ${column}`,
    given: 'donné',
    empty: 'vide',
    notes: (digits) => `notes ${digits}`,
  },
  legend: {
    house: 'Où regarder',
    pattern: 'Le motif',
    blocking: 'Les chiffres qui excluent les autres cases',
    clear: 'Chiffre à effacer',
    addNote: 'Note à remettre',
    removed: 'Candidats à retirer',
    place: 'Chiffre à placer',
  },
  games: {
    title: 'Vos parties',
    beyond: 'Au-delà d’Expert',
    complete: 'Terminée',
    filled: (count) => `${count}/81 remplies`,
    delete: 'Supprimer',
    deleteLabel: (when) => `Supprimer la partie du ${when}`,
    empty: 'Vos parties sont enregistrées dans ce navigateur.',
  },
  share: {
    region: 'Charger ou exporter',
    toLoad: 'Grille à charger',
    load: 'Charger',
    thisPuzzle: 'Cette grille',
    copyPuzzle: 'Copier la grille',
    yourGrid: 'Votre grille actuelle',
    copyGrid: 'Copier votre grille',
    format:
      'Format standard : 81 caractères ligne par ligne, un chiffre ou un point pour une case vide. ' +
      'La plupart des sites et applis de sudoku le lisent.',
    required: 'Collez d’abord une grille.',
    notAPuzzle:
      'Ce n’est pas une grille : écrivez ses 81 cases ligne par ligne, un chiffre ou un point pour chacune.',
  },
  techniques: {
    title: 'Techniques de résolution',
    all: 'Toutes les techniques',
    introBefore:
      'Chaque grille ici se résout par la logique seule, avec les techniques ci-dessous : le ' +
      'niveau d’une grille est celui de la plus difficile dont elle a besoin. Ouvrez une technique ' +
      'pour l’essayer sur une vraie position. Bloqué dans une partie ?',
    teachMe: 'Apprends-moi',
    introAfter: 'trouve la technique la plus simple qui marche sur votre grille.',
    glossaryTitle: 'Vocabulaire',
    glossary: [
      {
        term: 'Case',
        meaning:
          'l’un des 81 carrés, nommé par exemple R1C5 : ligne 1, colonne 5 (R pour « row », C pour « column »).',
      },
      {
        term: 'Ligne, colonne',
        meaning:
          '9 cases à l’horizontale ou à la verticale, numérotées depuis le haut et depuis la gauche.',
      },
      {
        term: 'Bloc',
        meaning:
          'l’un des neuf carrés 3×3, numérotés ligne par ligne depuis le coin en haut à gauche.',
      },
      {
        term: 'Zone',
        meaning:
          'une ligne, une colonne ou un bloc : chacune contient chaque chiffre exactement une fois.',
      },
      { term: 'Candidat', meaning: 'un chiffre qu’une case peut encore prendre.' },
      { term: 'Note', meaning: 'un candidat écrit en petit dans une case.' },
      { term: 'Chiffre donné', meaning: 'un chiffre imprimé dans la grille dès le départ.' },
      {
        term: 'Voir',
        meaning:
          'deux cases se voient quand elles partagent une zone : elles ne peuvent pas avoir le même chiffre.',
      },
    ],
    howToSpot: 'Comment la repérer :',
    rare: 'Pas encore d’exemple : cette technique est si rare qu’aucune des 1 600 grilles générées n’en a eu besoin.',
    find: '1. Trouvez-la',
    findText: (name) =>
      `Cette position vient d’une vraie grille. Trouverez-vous la technique « ${name} » ? ` +
      'Cherchez, puis vérifiez avec « Montre-moi ».',
    see: '2. Pourquoi ça marche',
    applied: '3. Appliquée',
    placed: (digit) => `Le ${digit} est placé.`,
    gone: (count) => `${count} candidats ont disparu.`,
    narrows:
      'Chaque étape comme celle-ci resserre la grille, jusqu’à ce que chaque case n’ait qu’une réponse.',
    showMe: 'Montre-moi',
    apply: 'Appliquer',
    startOver: 'Recommencer',
    another: 'Un autre exemple',
  },
  lessons: {
    hiddenSingle: {
      name: 'Singleton caché',
      idea: 'Chaque ligne, colonne et bloc contient chaque chiffre une fois. Quand un chiffre ne peut aller que dans une seule case d’une zone, il va là, même si cette case a d’autres candidats.',
      spot: 'Prenez un chiffre et un bloc (ou une ligne, ou une colonne). Barrez chaque case qui voit déjà ce chiffre. S’il ne reste qu’une case vide, vous l’avez trouvé. La dernière case vide d’une zone est le cas le plus simple.',
    },
    nakedSingle: {
      name: 'Singleton nu',
      idea: 'Une case dont la ligne, la colonne et le bloc contiennent déjà huit chiffres différents ne peut prendre que le neuvième.',
      spot: 'Regardez les cases des lignes, colonnes et blocs bien remplis. Listez ce qui y reste possible : s’il ne reste qu’un chiffre, placez-le. Avec les notes, c’est une case qui n’a qu’une note.',
    },
    pointingCandidates: {
      name: 'Paire / triplet pointant',
      idea: 'Si, dans un bloc, un chiffre ne peut aller que sur une ligne (ou colonne), ce bloc mettra son chiffre sur cette ligne. Le reste de la ligne, hors du bloc, ne peut donc pas l’avoir.',
      spot: 'Dans chaque bloc, regardez où un chiffre peut aller. Quand toutes ces places sont alignées sur une ligne ou une colonne, retirez le chiffre de cette ligne dans les deux autres blocs.',
    },
    boxLineReduction: {
      name: 'Réduction bloc/ligne',
      idea: 'L’inverse de la paire pointante : si, dans une ligne (ou colonne), un chiffre ne peut aller que dans un seul bloc, la ligne prend le chiffre de ce bloc. Les autres cases du bloc ne peuvent pas l’avoir.',
      spot: 'Dans chaque ligne et colonne, regardez où un chiffre peut aller. Quand toutes ces places tombent dans un même bloc, retirez le chiffre du reste de ce bloc.',
    },
    nakedPair: {
      name: 'Paire nue',
      idea: 'Deux cases d’une zone qui ont les deux mêmes candidats prennent ces deux chiffres, un chacune. Aucune autre case de la zone ne peut avoir l’un ou l’autre.',
      spot: 'Avec les notes, cherchez deux cases d’une ligne, colonne ou bloc avec exactement les deux mêmes notes. Retirez ces deux chiffres des autres cases qu’elles voient toutes les deux.',
    },
    hiddenPair: {
      name: 'Paire cachée',
      idea: 'Si deux chiffres ne peuvent aller que dans les deux mêmes cases d’une zone, ces cases leur reviennent. Tout autre candidat de ces deux cases peut partir.',
      spot: 'Dans une zone, trouvez deux chiffres qui n’apparaissent chacun que dans deux cases, les mêmes. Effacez toutes les autres notes de ces cases : la paire devient nue.',
    },
    nakedTriple: {
      name: 'Triplet nu',
      idea: 'Trois cases d’une zone dont les candidats, ensemble, ne font que trois chiffres prennent ces trois chiffres. Le reste de la zone ne le peut pas. Chaque case peut n’en montrer que deux sur trois.',
      spot: 'Cherchez trois cases d’une zone avec deux ou trois notes chacune, n’utilisant que trois chiffres en tout (par exemple 1-2, 2-3, 1-3). Retirez ces chiffres des autres cases de la zone.',
    },
    hiddenTriple: {
      name: 'Triplet caché',
      idea: 'Si trois chiffres d’une zone ne peuvent aller que dans les trois mêmes cases, ces cases contiennent ces chiffres et rien d’autre.',
      spot: 'Dans une zone, trouvez trois chiffres dont les cases possibles, ensemble, ne sont que trois. Effacez les autres notes de ces cases.',
    },
    xWing: {
      name: 'X-Wing',
      idea: 'Si dans deux lignes un chiffre ne peut aller que dans les deux mêmes colonnes, ses deux exemplaires sont aux coins opposés d’un rectangle. Dans tous les cas, les deux colonnes reçoivent leur chiffre de ces deux lignes : le reste de ces colonnes ne peut pas l’avoir.',
      spot: 'Prenez un chiffre. Trouvez deux lignes où il n’a que deux places, dans les deux mêmes colonnes : un rectangle. Retirez le chiffre du reste de ces deux colonnes. Ça marche aussi en échangeant lignes et colonnes.',
    },
    nakedQuad: {
      name: 'Quadruplet nu',
      idea: 'La paire nue avec quatre cases : quatre cases d’une zone dont les candidats ne font que quatre chiffres en tout prennent ces chiffres.',
      spot: 'Cherchez quatre cases d’une zone n’utilisant que quatre chiffres à elles quatre. Retirez ces chiffres du reste de la zone.',
    },
    hiddenQuad: {
      name: 'Quadruplet caché',
      idea: 'La paire cachée avec quatre chiffres : quatre chiffres d’une zone confinés aux quatre mêmes cases s’approprient ces cases.',
      spot: 'Dans une zone, trouvez quatre chiffres dont les cases possibles, ensemble, sont quatre. Effacez toutes les autres notes de ces cases.',
    },
    xyWing: {
      name: 'XY-Wing',
      idea: 'Une case pivot à deux candidats X et Y voit deux cases, les pinces : l’une avec X et Z, l’autre avec Y et Z. Quoi que contienne le pivot, une pince devient Z. Une case qui voit les deux pinces ne peut pas être Z.',
      spot: 'Cherchez les cases à exactement deux notes. Trouvez-en une (le pivot) qui en voit deux autres partageant chacune un chiffre avec elle, et un troisième chiffre (Z) entre elles. Retirez Z des cases qui voient les deux pinces.',
    },
    swordfish: {
      name: 'Swordfish (espadon)',
      idea: 'Le X-Wing à trois lignes : si dans trois lignes un chiffre ne peut aller que dans les trois mêmes colonnes, ces lignes remplissent ces colonnes avec le chiffre. Le reste des trois colonnes ne peut pas l’avoir.',
      spot: 'Prenez un chiffre. Trouvez trois lignes où il a deux ou trois places, toutes dans les trois mêmes colonnes. Retirez le chiffre du reste de ces colonnes (ou échangez lignes et colonnes).',
    },
    jellyfish: {
      name: 'Jellyfish (méduse)',
      idea: 'Le même poisson avec quatre lignes et quatre colonnes : quatre lignes dont les places pour un chiffre tiennent dans quatre colonnes fournissent ces quatre colonnes.',
      spot: 'Prenez un chiffre. Trouvez quatre lignes dont les places pour ce chiffre tiennent dans quatre colonnes seulement. Retirez le chiffre du reste de ces colonnes.',
    },
  },
  otherHints: {
    mistake: {
      name: 'Une erreur à corriger',
      idea: 'Chaque étape s’appuie sur ce qui est sur la grille : un mauvais chiffre, ou une note à laquelle il manque un chiffre encore possible, fausse toutes les étapes suivantes.',
    },
    reveal: {
      name: 'Une réponse révélée',
      idea: 'Aucune technique de ce guide ne s’applique ici. Les experts utilisent alors des chaînes plus avancées ; ici, une réponse vous remet en route.',
    },
  },
  explain: {
    house: (kind, index) => `${HOUSES[kind]} ${index}`,
    list: (items) => joinList(items, ' et '),
    removal: (digit, cells) => `${digit} de ${cells}`,
    notePart: (digit, cell) => `${digit} en ${cell}`,
    lastCell: (cell, house, digit) =>
      du(
        `${cell} est la dernière case vide de ${house} : elle prend le seul chiffre qui y manque, ${digit}.`,
      ),
    hiddenSingle: (cell, house, digit) =>
      du(
        `Dans ${house}, le ${digit} ne tient que dans une case : ${cell}. Chaque autre case vide de ` +
          `${house} voit déjà un ${digit} dans sa ligne, sa colonne ou son bloc (ou il a été exclu). ` +
          `Donc ${cell} vaut ${digit}.`,
      ),
    nakedSingle: (cell, digit) =>
      `${cell} n’a plus qu’un candidat : ${digit}. Sa ligne, sa colonne et son bloc contiennent ` +
      `déjà tous les autres chiffres (ou ils ont été exclus), donc ${cell} vaut ${digit}.`,
    locked: (house, digit, places, other, removed) =>
      du(
        `Dans ${house}, le ${digit} ne peut aller qu’en ${places}, toutes dans ${other}. Quelle que ` +
          `soit celle qui le reçoit, ${other} tient son ${digit} de ${house}. Aucune autre case de ` +
          `${other} ne peut donc être ${digit} : retirez-le de ${removed}.`,
      ),
    nakedSubset: (cells, digits, n, houses, removals) =>
      du(
        `À elles toutes, ${cells} n’ont que les candidats ${digits}. Ces ${n} cases prennent ces ` +
          `${n} chiffres, donc aucune autre case de ${houses} ne peut les avoir : retirez ${removals}.`,
      ),
    hiddenSubset: (house, digits, cells, n, removals) =>
      `Dans ${house}, les chiffres ${digits} ne tiennent qu’en ${cells}. Ces ${n} cases ` +
      `contiennent ces ${n} chiffres et rien d’autre : retirez ${removals}.`,
    fish: ({ n, rows, bases, covers, places, digit, removed }) => {
      const [baseName, coverName] = rows ? ['lignes', 'colonnes'] : ['colonnes', 'lignes'];
      return (
        `Dans ${bases}, le ${digit} ne peut aller que dans ${covers} (${places}). Chacune de ces ` +
        `${n} ${baseName} a besoin d’un ${digit}, et deux ne peuvent pas partager une ligne ou ` +
        `une colonne : ces ${n} ${baseName} fournissent le ${digit} des ${n} ${coverName}. Aucune ` +
        `autre case de ${covers} ne peut être ${digit} : retirez-le de ${removed}.`
      );
    },
    xyWing: ({ pivot, a, b, x, y, z, removed }) =>
      `Le pivot ${pivot} ne peut être que ${x} ou ${y}. Il voit ${a} (${x} ou ${z}) et ${b} ` +
      `(${y} ou ${z}). Si ${pivot} vaut ${x}, ${a} vaut ${z} ; s’il vaut ${y}, ${b} vaut ${z}. ` +
      `Dans tous les cas l’une des deux est ${z}, donc une case qui voit à la fois ${a} et ${b} ` +
      `ne peut pas être ${z} : retirez-le de ${removed}.`,
    wrongDigits: (cells, count) =>
      count === 1
        ? `${cells} contient un chiffre qui n’est pas dans la solution. Effacez-le, puis ` +
          'redemandez : chaque étape s’appuie sur les chiffres déjà placés.'
        : `${cells} contiennent un chiffre qui n’est pas dans la solution. Effacez-les, puis ` +
          'redemandez : chaque étape s’appuie sur les chiffres déjà placés.',
    wrongNotes: (parts) =>
      `Vos notes excluent ${parts}, mais la solution en a besoin. Les notes doivent garder tout ` +
      'chiffre encore possible : remettez-le.',
    reveal: (cell, digit) =>
      `Aucune des techniques enseignées ici ne s’applique à ce stade. La réponse de ${cell} est ` +
      `${digit} : une fois placée, les techniques fonctionnent à nouveau.`,
  },
};
