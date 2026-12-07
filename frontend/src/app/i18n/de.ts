import { Messages, joinList } from './en';

const HOUSES = { row: 'Zeile', column: 'Spalte', box: 'Block' } as const;

export const DE: Messages = {
  name: 'Deutsch',
  nav: { main: 'Hauptmenü', play: 'Spielen', techniques: 'Techniken', language: 'Sprache' },
  seo: {
    playTitle: 'Learn Sudoku · Kostenlos Sudoku spielen, mit Tipps, die es dir beibringen',
    playDescription:
      'Spiele kostenlos Sudoku, von leicht bis Experte. Nicht weiter? Ein Tipp erklärt Schritt für Schritt die passende Technik.',
    techniquesTitle: 'Sudoku-Lösungstechniken, mit Beispielen · Learn Sudoku',
    techniquesDescription:
      'Lerne Sudoku-Lösungstechniken an echten Beispielen: versteckte und nackte Singles, Paare, X-Wing, Swordfish, XY-Wing und mehr.',
    techniqueTitle: (name) => `${name}: Sudoku-Technik erklärt, mit Beispiel · Learn Sudoku`,
  },
  install: {
    label: 'App installieren',
    text: 'Installiere Learn Sudoku: mit einem Tippen spielen, auch offline.',
    install: 'Installieren',
    dismiss: 'Später',
  },
  levels: { easy: 'Leicht', medium: 'Mittel', hard: 'Schwer', expert: 'Experte' },
  error: 'Etwas ist schiefgelaufen. Bitte versuche es erneut.',
  play: {
    level: 'Schwierigkeit',
    newGame: 'Neues Spiel',
    loadOrExport: 'Laden oder exportieren',
    puzzle: (level) => `Rätsel: ${level}`,
    beyond: 'Rätsel jenseits von Experte',
    creating: (level) => `Neues Rätsel (${level}) wird erstellt…`,
    solved: 'Gelöst, gut gemacht! Starte ein neues Spiel, um weiterzuspielen.',
    techniqueOf: (level) => `Technik der Stufe ${level}`,
    tryFirst: 'Versuche, sie im Gitter zu finden, bevor du „Zeig es mir“ drückst.',
    howToSpot: 'So erkennst du sie:',
    showMe: 'Zeig es mir',
    apply: 'Anwenden',
    close: 'Schließen',
    more: 'Mehr zu dieser Technik',
    digits: 'Ziffern',
    digit: (digit) => `Ziffer ${digit}`,
    note: (digit) => `Notiz ${digit}`,
    undo: 'Rückgängig',
    redo: 'Wiederholen',
    erase: 'Löschen',
    fillNotes: 'Notizen ausfüllen',
    clearNotes: 'Notizen löschen',
    notes: 'Notizen',
    teachMe: 'Bring es mir bei',
    help: {
      title: 'So wird gespielt',
      write: 'Tippe eine Ziffer in die gewählte Zelle',
      writeTouch: 'Tippe auf eine Zelle, dann auf eine Ziffer',
      switch: 'Zwischen Ziffern und Notizen wechseln',
      switchTouch:
        'Tippe erneut auf die gewählte Zelle, um zwischen Ziffern und Notizen zu wechseln',
      move: 'Bewegen',
      erase: 'Löschen',
      undoRedo: 'Rückgängig / wiederholen',
      space: 'Leertaste',
      ctrl: 'Strg',
      fill: '„Notizen ausfüllen“ schreibt jede Ziffer, die eine leere Zelle noch annehmen kann; eine gesetzte Ziffer verschwindet aus den Notizen, die sie ausschließt. „Notizen löschen“ entfernt sie alle.',
    },
    yourGames: 'Deine Spiele',
  },
  board: {
    grid: 'Sudoku-Gitter',
    cell: (row, column) => `Zeile ${row}, Spalte ${column}`,
    given: 'vorgegeben',
    empty: 'leer',
    notes: (digits) => `Notizen ${digits}`,
  },
  legend: {
    house: 'Wo du schauen solltest',
    pattern: 'Das Muster',
    blocking: 'Ziffern, die die anderen Zellen ausschließen',
    clear: 'Zu löschende Ziffer',
    addNote: 'Wieder einzutragende Notiz',
    removed: 'Zu streichende Kandidaten',
    place: 'Zu setzende Ziffer',
  },
  games: {
    title: 'Deine Spiele',
    beyond: 'Jenseits von Experte',
    complete: 'Fertig',
    filled: (count) => `${count}/81 ausgefüllt`,
    delete: 'Löschen',
    deleteLabel: (when) => `Das Spiel vom ${when} löschen`,
    empty: 'Deine Spiele werden in diesem Browser gespeichert.',
  },
  share: {
    region: 'Laden oder exportieren',
    toLoad: 'Rätsel zum Laden',
    load: 'Laden',
    thisPuzzle: 'Dieses Rätsel',
    copyPuzzle: 'Rätsel kopieren',
    yourGrid: 'Dein aktuelles Gitter',
    copyGrid: 'Dein Gitter kopieren',
    format:
      'Standardformat: 81 Zeichen Zeile für Zeile, eine Ziffer oder ein Punkt für eine leere ' +
      'Zelle. Die meisten Sudoku-Seiten und -Apps können es lesen.',
    required: 'Füge zuerst ein Rätsel ein.',
    notAPuzzle:
      'Das ist kein Rätsel: Schreibe seine 81 Zellen Zeile für Zeile, je eine Ziffer oder einen Punkt.',
  },
  techniques: {
    title: 'Lösungstechniken',
    all: 'Alle Techniken',
    introBefore:
      'Jedes Rätsel hier lässt sich allein mit Logik lösen, mit den Techniken unten: Die Stufe ' +
      'eines Rätsels ist die der schwierigsten Technik, die es braucht. Öffne eine Technik, um ' +
      'sie an einer echten Stellung auszuprobieren. Kommst du in einem Spiel nicht weiter?',
    teachMe: 'Bring es mir bei',
    introAfter: 'findet die einfachste Technik, die in deinem Gitter funktioniert.',
    glossaryTitle: 'Begriffe',
    glossary: [
      {
        term: 'Zelle',
        meaning:
          'eines der 81 Felder, benannt etwa R1C5: Zeile 1, Spalte 5 (R für „row“, C für „column“).',
      },
      {
        term: 'Zeile, Spalte',
        meaning: '9 Zellen waagerecht oder senkrecht, von oben und von links gezählt.',
      },
      {
        term: 'Block',
        meaning: 'eines der neun 3×3-Quadrate, Zeile für Zeile von oben links gezählt.',
      },
      {
        term: 'Bereich',
        meaning: 'eine Zeile, eine Spalte oder ein Block: Jeder enthält jede Ziffer genau einmal.',
      },
      { term: 'Kandidat', meaning: 'eine Ziffer, die eine Zelle noch annehmen kann.' },
      { term: 'Notiz', meaning: 'ein klein in eine Zelle geschriebener Kandidat.' },
      { term: 'Vorgabe', meaning: 'eine Ziffer, die von Anfang an im Rätsel steht.' },
      {
        term: 'Sehen',
        meaning:
          'zwei Zellen sehen sich, wenn sie einen Bereich teilen; sie können nicht dieselbe Ziffer haben.',
      },
    ],
    howToSpot: 'So erkennst du sie:',
    rare: 'Noch kein Beispiel: Diese Technik ist so selten, dass keines von 1.600 erzeugten Rätseln sie brauchte.',
    find: '1. Finde sie',
    findText: (name) =>
      `Diese Stellung stammt aus einem echten Rätsel. Findest du die Technik „${name}“? Such ` +
      'sie und prüfe dann mit „Zeig es mir“.',
    see: '2. Warum es funktioniert',
    applied: '3. Angewendet',
    placed: (digit) => `Die ${digit} ist gesetzt.`,
    gone: (count) => `${count} Kandidaten sind weg.`,
    narrows: 'Jeder Schritt wie dieser engt das Gitter ein, bis jede Zelle nur eine Antwort hat.',
    showMe: 'Zeig es mir',
    apply: 'Anwenden',
    startOver: 'Von vorn',
    another: 'Noch ein Beispiel',
  },
  lessons: {
    hiddenSingle: {
      name: 'Versteckter Single',
      idea: 'Jede Zeile, Spalte und jeder Block braucht jede Ziffer genau einmal. Passt eine Ziffer in einem Bereich nur in eine Zelle, gehört sie dorthin, auch wenn die Zelle andere Kandidaten hat.',
      spot: 'Nimm eine Ziffer und einen Block (oder eine Zeile oder Spalte). Streiche jede Zelle, die diese Ziffer schon sieht. Bleibt nur eine leere Zelle, hast du sie. Die letzte leere Zelle eines Bereichs ist der einfachste Fall.',
    },
    nakedSingle: {
      name: 'Nackter Single',
      idea: 'Eine Zelle, deren Zeile, Spalte und Block schon acht verschiedene Ziffern enthalten, kann nur noch die neunte aufnehmen.',
      spot: 'Schau auf Zellen in vollen Zeilen, Spalten und Blöcken. Notiere, was noch möglich ist: Bleibt nur eine Ziffer, setze sie. Mit Notizen ist es eine Zelle mit einer einzigen Notiz.',
    },
    pointingCandidates: {
      name: 'Zeigendes Paar / Tripel',
      idea: 'Kann eine Ziffer in einem Block nur in einer Zeile (oder Spalte) stehen, setzt der Block seine Ziffer in diese Linie. Der Rest der Linie außerhalb des Blocks kann sie also nicht haben.',
      spot: 'Schau in jedem Block, wo eine Ziffer hin kann. Liegen alle diese Plätze auf einer Zeile oder Spalte, streiche die Ziffer auf dieser Linie in den beiden anderen Blöcken.',
    },
    boxLineReduction: {
      name: 'Block-Linien-Reduktion',
      idea: 'Das Spiegelbild des zeigenden Paars: Kann eine Ziffer in einer Zeile (oder Spalte) nur innerhalb eines Blocks stehen, bekommt die Zeile die Ziffer dieses Blocks. Die anderen Zellen des Blocks können sie nicht haben.',
      spot: 'Schau in jeder Zeile und Spalte, wo eine Ziffer hin kann. Liegen alle diese Plätze in einem Block, streiche die Ziffer im Rest dieses Blocks.',
    },
    nakedPair: {
      name: 'Nacktes Paar',
      idea: 'Zwei Zellen eines Bereichs mit denselben zwei Kandidaten bekommen diese zwei Ziffern, je eine. Keine andere Zelle des Bereichs kann eine der beiden haben.',
      spot: 'Suche mit Notizen zwei Zellen einer Zeile, Spalte oder eines Blocks mit genau denselben zwei Notizen. Streiche beide Ziffern aus den anderen Zellen, die beide sehen.',
    },
    hiddenPair: {
      name: 'Verstecktes Paar',
      idea: 'Können zwei Ziffern in einem Bereich nur in dieselben zwei Zellen, gehören diese Zellen ihnen. Jeder andere Kandidat in diesen Zellen kann weg.',
      spot: 'Finde in einem Bereich zwei Ziffern, die jeweils in genau zwei Zellen vorkommen, denselben. Lösche alle anderen Notizen dieser Zellen: Das Paar wird nackt.',
    },
    nakedTriple: {
      name: 'Nacktes Tripel',
      idea: 'Drei Zellen eines Bereichs, deren Kandidaten zusammen nur drei Ziffern sind, bekommen diese drei Ziffern. Der Rest des Bereichs nicht. Jede Zelle kann auch nur zwei der drei zeigen.',
      spot: 'Suche drei Zellen eines Bereichs mit je zwei oder drei Notizen, die zusammen nur drei Ziffern nutzen (etwa 1-2, 2-3, 1-3). Streiche diese Ziffern aus den anderen Zellen des Bereichs.',
    },
    hiddenTriple: {
      name: 'Verstecktes Tripel',
      idea: 'Können drei Ziffern eines Bereichs nur in dieselben drei Zellen, enthalten diese Zellen diese Ziffern und sonst nichts.',
      spot: 'Finde in einem Bereich drei Ziffern, deren mögliche Zellen zusammen nur drei sind. Lösche die anderen Notizen dieser Zellen.',
    },
    xWing: {
      name: 'X-Wing',
      idea: 'Kann eine Ziffer in zwei Zeilen nur in denselben zwei Spalten stehen, liegen ihre zwei Exemplare an gegenüberliegenden Ecken eines Rechtecks. So oder so bekommen beide Spalten ihre Ziffer aus diesen zwei Zeilen; der Rest dieser Spalten kann sie nicht haben.',
      spot: 'Nimm eine Ziffer. Finde zwei Zeilen, in denen sie genau zwei Plätze hat, in denselben zwei Spalten: ein Rechteck. Streiche die Ziffer im Rest dieser zwei Spalten. Es klappt auch mit vertauschten Zeilen und Spalten.',
    },
    nakedQuad: {
      name: 'Nacktes Quadrupel',
      idea: 'Das nackte Paar mit vier Zellen: Vier Zellen eines Bereichs, deren Kandidaten insgesamt nur vier Ziffern sind, bekommen diese Ziffern.',
      spot: 'Suche vier Zellen eines Bereichs, die zusammen nur vier Ziffern nutzen. Streiche diese Ziffern im Rest des Bereichs.',
    },
    hiddenQuad: {
      name: 'Verstecktes Quadrupel',
      idea: 'Das versteckte Paar mit vier Ziffern: Vier Ziffern eines Bereichs, die auf dieselben vier Zellen beschränkt sind, beanspruchen diese Zellen.',
      spot: 'Finde in einem Bereich vier Ziffern, deren mögliche Zellen zusammen vier sind. Lösche alle anderen Notizen dieser Zellen.',
    },
    xyWing: {
      name: 'XY-Wing',
      idea: 'Eine Angelzelle mit zwei Kandidaten X und Y sieht zwei Zellen, die Zangen: eine mit X und Z, eine mit Y und Z. Was auch immer in der Angelzelle steht, eine Zange wird Z. Eine Zelle, die beide Zangen sieht, kann nicht Z sein.',
      spot: 'Suche Zellen mit genau zwei Notizen. Finde eine (die Angel), die zwei andere sieht, die je eine Ziffer mit ihr und eine dritte Ziffer (Z) miteinander teilen. Streiche Z aus den Zellen, die beide Zangen sehen.',
    },
    swordfish: {
      name: 'Swordfish',
      idea: 'Der X-Wing mit drei Zeilen: Kann eine Ziffer in drei Zeilen nur in denselben drei Spalten stehen, füllen diese Zeilen jene Spalten mit der Ziffer. Der Rest der drei Spalten kann sie nicht haben.',
      spot: 'Nimm eine Ziffer. Finde drei Zeilen, in denen sie zwei oder drei Plätze hat, alle in denselben drei Spalten. Streiche die Ziffer im Rest dieser Spalten (oder tausche Zeilen und Spalten).',
    },
    jellyfish: {
      name: 'Jellyfish',
      idea: 'Derselbe Fisch mit vier Zeilen und vier Spalten: Vier Zeilen, deren Plätze für eine Ziffer in vier Spalten passen, versorgen alle vier Spalten.',
      spot: 'Nimm eine Ziffer. Finde vier Zeilen, deren Plätze für sie in nur vier Spalten liegen. Streiche die Ziffer im Rest dieser Spalten.',
    },
  },
  otherHints: {
    mistake: {
      name: 'Ein Fehler zum Korrigieren',
      idea: 'Jeder nächste Schritt baut auf dem auf, was im Gitter steht: Eine falsche Ziffer oder eine Notiz, der eine noch mögliche Ziffer fehlt, führt jeden späteren Schritt in die Irre.',
    },
    reveal: {
      name: 'Eine aufgedeckte Lösung',
      idea: 'Keine Technik dieses Leitfadens greift hier. Experten nutzen an dieser Stelle fortgeschrittenere Ketten; hier bringt dich eine Antwort wieder in Gang.',
    },
  },
  explain: {
    house: (kind, index) => `${HOUSES[kind]} ${index}`,
    list: (items) => joinList(items, ' und '),
    removal: (digit, cells) => `die ${digit} aus ${cells}`,
    notePart: (digit, cell) => `die ${digit} in ${cell}`,
    lastCell: (cell, house, digit) =>
      `${cell} ist die letzte leere Zelle von ${house}, also bekommt sie die einzige fehlende Ziffer: ${digit}.`,
    hiddenSingle: (cell, house, digit) =>
      `In ${house} passt die ${digit} nur in eine Zelle: ${cell}. Jede andere leere Zelle von ` +
      `${house} sieht schon eine ${digit} in ihrer Zeile, Spalte oder ihrem Block (oder sie ` +
      `wurde ausgeschlossen). Also ist ${cell} eine ${digit}.`,
    nakedSingle: (cell, digit) =>
      `${cell} hat nur noch einen Kandidaten: ${digit}. Ihre Zeile, Spalte und ihr Block ` +
      `enthalten schon alle anderen Ziffern (oder sie wurden ausgeschlossen), also ist ${cell} ` +
      `eine ${digit}.`,
    locked: (house, digit, places, other, removed) =>
      `In ${house} kann die ${digit} nur in ${places} stehen, die alle in ${other} liegen. Egal ` +
      `welche davon sie bekommt: ${other} erhält ihre ${digit} aus ${house}. Keine andere Zelle ` +
      `von ${other} kann also ${digit} sein: Streiche sie aus ${removed}.`,
    nakedSubset: (cells, digits, n, houses, removals) =>
      `Zusammen haben ${cells} nur die Kandidaten ${digits}. Diese ${n} Zellen bekommen diese ` +
      `${n} Ziffern, also kann keine andere Zelle von ${houses} sie haben: Streiche ${removals}.`,
    hiddenSubset: (house, digits, cells, n, removals) =>
      `In ${house} passen die Ziffern ${digits} nur in ${cells}. Diese ${n} Zellen enthalten ` +
      `diese ${n} Ziffern und sonst nichts: Streiche ${removals}.`,
    fish: ({ n, rows, bases, covers, places, digit, removed }) => {
      const [baseName, coverName] = rows ? ['Zeilen', 'Spalten'] : ['Spalten', 'Zeilen'];
      return (
        `In ${bases} kann die ${digit} nur in ${covers} stehen (${places}). Jede dieser ${n} ` +
        `${baseName} braucht eine ${digit}, und keine zwei können sich eine Zeile oder Spalte ` +
        `teilen, also liefern diese ${n} ${baseName} die ${digit} aller ${n} ${coverName}. Keine ` +
        `andere Zelle von ${covers} kann ${digit} sein: Streiche sie aus ${removed}.`
      );
    },
    xyWing: ({ pivot, a, b, x, y, z, removed }) =>
      `Die Angel ${pivot} kann nur ${x} oder ${y} sein. Sie sieht ${a} (${x} oder ${z}) und ` +
      `${b} (${y} oder ${z}). Ist ${pivot} ${x}, ist ${a} ${z}; ist sie ${y}, ist ${b} ${z}. So ` +
      `oder so ist eine der beiden ${z}, also kann eine Zelle, die ${a} und ${b} sieht, nicht ` +
      `${z} sein: Streiche sie aus ${removed}.`,
    wrongDigits: (cells, count) =>
      count === 1
        ? `${cells} enthält eine Ziffer, die nicht in der Lösung steht. Lösche sie und frag ` +
          'dann erneut: Jeder Schritt baut auf den gesetzten Ziffern auf.'
        : `${cells} enthalten eine Ziffer, die nicht in der Lösung steht. Lösche sie und frag ` +
          'dann erneut: Jeder Schritt baut auf den gesetzten Ziffern auf.',
    wrongNotes: (parts) =>
      `Deine Notizen schließen ${parts} aus, aber die Lösung braucht sie. Notizen müssen jede ` +
      'noch mögliche Ziffer behalten: Trag sie wieder ein.',
    reveal: (cell, digit) =>
      `Keine der hier gelehrten Techniken greift an dieser Stelle. Die Lösung von ${cell} ist ` +
      `${digit}: Ist sie gesetzt, funktionieren die Techniken wieder.`,
  },
};
