import { Messages, joinList } from './en';

const HOUSES = { row: 'la fila', column: 'la columna', box: 'la caja' } as const;

export const ES: Messages = {
  name: 'Español',
  nav: { main: 'Principal', play: 'Jugar', techniques: 'Técnicas', language: 'Idioma' },
  seo: {
    playTitle: 'Learn Sudoku · Sudoku gratis, con pistas que te enseñan',
    playDescription:
      'Juega sudokus gratis, de fácil a experto. ¿Atascado? Una pista te explica la técnica que usar, paso a paso, para mejorar.',
    techniquesTitle: 'Técnicas para resolver sudokus, con ejemplos · Learn Sudoku',
    techniquesDescription:
      'Aprende las técnicas del sudoku con ejemplos resueltos: candidatos únicos, parejas, apuntamiento, X-Wing, Swordfish, XY-Wing y más.',
    techniqueTitle: (name) => `${name}: técnica de sudoku explicada, con un ejemplo · Learn Sudoku`,
  },
  install: {
    label: 'Instalar la aplicación',
    text: 'Instala Learn Sudoku: juega con un toque, incluso sin conexión.',
    install: 'Instalar',
    dismiss: 'Ahora no',
  },
  levels: { easy: 'Fácil', medium: 'Medio', hard: 'Difícil', expert: 'Experto' },
  error: 'Algo salió mal. Inténtalo de nuevo.',
  play: {
    level: 'Nivel',
    newGame: 'Nueva partida',
    loadOrExport: 'Cargar o exportar',
    puzzle: (level) => `Sudoku ${level.toLowerCase()}`,
    beyond: 'Sudoku más allá de Experto',
    creating: (level) => `Creando un sudoku ${level.toLowerCase()}…`,
    solved: '¡Resuelto, muy bien! Empieza una nueva partida para seguir.',
    techniqueOf: (level) => `Técnica de nivel ${level.toLowerCase()}`,
    tryFirst: 'Intenta encontrarla en la cuadrícula antes de pulsar «Muéstrame».',
    howToSpot: 'Cómo detectarla:',
    showMe: 'Muéstrame',
    apply: 'Aplicar',
    close: 'Cerrar',
    more: 'Más sobre esta técnica',
    digits: 'Dígitos',
    digit: (digit) => `Dígito ${digit}`,
    note: (digit) => `Nota ${digit}`,
    undo: 'Deshacer',
    redo: 'Rehacer',
    erase: 'Borrar',
    fillNotes: 'Rellenar notas',
    clearNotes: 'Borrar notas',
    notes: 'Notas',
    teachMe: 'Enséñame',
    help: {
      title: 'Cómo jugar',
      write: 'Escribe un dígito en la celda elegida',
      writeTouch: 'Toca una celda y luego un dígito',
      switch: 'Cambiar entre dígitos y notas',
      switchTouch: 'Toca de nuevo la celda elegida para cambiar entre dígitos y notas',
      move: 'Mover',
      erase: 'Borrar',
      undoRedo: 'Deshacer / rehacer',
      space: 'Espacio',
      ctrl: 'Ctrl',
      fill: '«Rellenar notas» escribe todos los dígitos que cada celda vacía aún admite; al colocar un dígito, se quita de las notas que descarta. «Borrar notas» las quita todas.',
    },
    yourGames: 'Tus partidas',
  },
  board: {
    grid: 'Cuadrícula de sudoku',
    cell: (row, column) => `Fila ${row}, columna ${column}`,
    given: 'dado',
    empty: 'vacía',
    notes: (digits) => `notas ${digits}`,
  },
  legend: {
    house: 'Dónde mirar',
    pattern: 'El patrón',
    blocking: 'Dígitos que descartan las otras celdas',
    clear: 'Dígito a borrar',
    addNote: 'Nota a recuperar',
    removed: 'Candidatos a quitar',
    place: 'Dígito a colocar',
  },
  games: {
    title: 'Tus partidas',
    beyond: 'Más allá de Experto',
    complete: 'Completa',
    filled: (count) => `${count}/81 llenas`,
    delete: 'Eliminar',
    deleteLabel: (when) => `Eliminar la partida del ${when}`,
    empty: 'Tus partidas se guardan en este navegador.',
  },
  share: {
    region: 'Cargar o exportar',
    toLoad: 'Sudoku a cargar',
    load: 'Cargar',
    thisPuzzle: 'Este sudoku',
    copyPuzzle: 'Copiar el sudoku',
    yourGrid: 'Tu cuadrícula ahora',
    copyGrid: 'Copiar tu cuadrícula',
    format:
      'Formato estándar: 81 caracteres fila por fila, un dígito o un punto para una celda vacía. ' +
      'La mayoría de las webs y apps de sudoku lo leen.',
    required: 'Pega primero un sudoku.',
    notAPuzzle:
      'Esto no es un sudoku: escribe sus 81 celdas fila por fila, un dígito o un punto para cada una.',
  },
  techniques: {
    title: 'Técnicas de resolución',
    all: 'Todas las técnicas',
    introBefore:
      'Todos los sudokus de aquí se resuelven solo con lógica, usando las técnicas de abajo: el ' +
      'nivel de un sudoku es el de la técnica más difícil que necesita. Abre una técnica para ' +
      'probarla en una posición real. ¿Atascado en una partida?',
    teachMe: 'Enséñame',
    introAfter: 'encuentra la técnica más sencilla que funciona en tu cuadrícula.',
    glossaryTitle: 'Vocabulario',
    glossary: [
      {
        term: 'Celda',
        meaning:
          'uno de los 81 cuadros, llamado por ejemplo R1C5: fila 1, columna 5 (R de «row», C de «column»).',
      },
      {
        term: 'Fila, columna',
        meaning:
          '9 celdas en horizontal o en vertical, numeradas desde arriba y desde la izquierda.',
      },
      {
        term: 'Caja',
        meaning:
          'uno de los nueve cuadrados de 3×3, numerados fila por fila desde arriba a la izquierda.',
      },
      {
        term: 'Zona',
        meaning:
          'una fila, una columna o una caja: cada una tiene cada dígito exactamente una vez.',
      },
      { term: 'Candidato', meaning: 'un dígito que una celda aún puede llevar.' },
      { term: 'Nota', meaning: 'un candidato escrito en pequeño en una celda.' },
      { term: 'Dado', meaning: 'un dígito impreso en el sudoku desde el principio.' },
      {
        term: 'Ver',
        meaning:
          'dos celdas se ven cuando comparten una zona, así que no pueden tener el mismo dígito.',
      },
    ],
    howToSpot: 'Cómo detectarla:',
    rare: 'Aún no hay ejemplo: esta técnica es tan rara que ninguno de los 1600 sudokus generados la necesitó.',
    find: '1. Encuéntrala',
    findText: (name) =>
      `Esta posición viene de un sudoku real. ¿Encuentras la técnica «${name}»? Búscala y ` +
      'compruébalo con «Muéstrame».',
    see: '2. Por qué funciona',
    applied: '3. Aplicada',
    placed: (digit) => `El ${digit} está colocado.`,
    gone: (count) => `${count} candidatos han desaparecido.`,
    narrows: 'Cada paso así estrecha la cuadrícula, hasta que cada celda tiene una sola respuesta.',
    showMe: 'Muéstrame',
    apply: 'Aplicar',
    startOver: 'Empezar de nuevo',
    another: 'Otro ejemplo',
  },
  lessons: {
    hiddenSingle: {
      name: 'Único oculto',
      idea: 'Cada fila, columna y caja necesita cada dígito una vez. Cuando un dígito solo cabe en una celda de una zona, va ahí, aunque esa celda tenga otros candidatos.',
      spot: 'Elige un dígito y una caja (o una fila, o una columna). Tacha cada celda que ya ve ese dígito. Si solo queda una celda vacía, la encontraste. La última celda vacía de una zona es el caso más simple.',
    },
    nakedSingle: {
      name: 'Único desnudo',
      idea: 'Una celda cuya fila, columna y caja ya tienen ocho dígitos distintos solo puede llevar el noveno.',
      spot: 'Mira las celdas de filas, columnas y cajas muy llenas. Anota lo que aún admiten: si queda un solo dígito, colócalo. Con notas, es una celda con una sola nota.',
    },
    pointingCandidates: {
      name: 'Par / trío apuntador',
      idea: 'Si dentro de una caja un dígito solo puede ir en una fila (o columna), esa caja pondrá su dígito en esa línea. Así que el resto de la línea, fuera de la caja, no puede tenerlo.',
      spot: 'En cada caja, mira dónde puede ir un dígito. Cuando todos esos sitios se alinean en una fila o columna, quita el dígito de esa línea en las otras dos cajas.',
    },
    boxLineReduction: {
      name: 'Reducción caja/línea',
      idea: 'El reflejo del par apuntador: si en una fila (o columna) un dígito solo puede ir dentro de una caja, esa fila se queda con el dígito de la caja. Las demás celdas de la caja no pueden tenerlo.',
      spot: 'En cada fila y columna, mira dónde puede ir un dígito. Cuando todos esos sitios caen dentro de una caja, quita el dígito del resto de esa caja.',
    },
    nakedPair: {
      name: 'Par desnudo',
      idea: 'Dos celdas de una zona con los mismos dos candidatos se llevan esos dos dígitos, uno cada una. Ninguna otra celda de la zona puede tener ninguno de los dos.',
      spot: 'Con notas, busca dos celdas de una fila, columna o caja con exactamente las mismas dos notas. Quita esos dos dígitos de las otras celdas que ambas ven.',
    },
    hiddenPair: {
      name: 'Par oculto',
      idea: 'Si dos dígitos solo pueden ir en las mismas dos celdas de una zona, esas celdas son suyas. Cualquier otro candidato de esas celdas sobra.',
      spot: 'En una zona, encuentra dos dígitos que aparecen cada uno en exactamente dos celdas, las mismas. Borra las demás notas de esas celdas: el par queda desnudo.',
    },
    nakedTriple: {
      name: 'Trío desnudo',
      idea: 'Tres celdas de una zona cuyos candidatos, juntos, son solo tres dígitos se llevan esos tres dígitos. El resto de la zona no puede. Cada celda puede mostrar solo dos de los tres.',
      spot: 'Busca tres celdas de una zona con dos o tres notas cada una, que usen solo tres dígitos en total (por ejemplo 1-2, 2-3, 1-3). Quita esos dígitos de las demás celdas de la zona.',
    },
    hiddenTriple: {
      name: 'Trío oculto',
      idea: 'Si tres dígitos de una zona solo pueden ir en las mismas tres celdas, esas celdas llevan esos dígitos y nada más.',
      spot: 'En una zona, encuentra tres dígitos cuyas celdas posibles, juntas, son solo tres. Borra las demás notas de esas celdas.',
    },
    xWing: {
      name: 'X-Wing',
      idea: 'Si en dos filas un dígito solo puede ir en las mismas dos columnas, sus dos copias están en esquinas opuestas de un rectángulo. En cualquier caso, ambas columnas reciben su dígito de esas dos filas, así que el resto de esas columnas no puede tenerlo.',
      spot: 'Elige un dígito. Encuentra dos filas donde tiene exactamente dos sitios, en las mismas dos columnas: un rectángulo. Quita el dígito del resto de esas dos columnas. También funciona cambiando filas por columnas.',
    },
    nakedQuad: {
      name: 'Cuarteto desnudo',
      idea: 'El par desnudo con cuatro celdas: cuatro celdas de una zona cuyos candidatos son solo cuatro dígitos en total se llevan esos dígitos.',
      spot: 'Busca cuatro celdas de una zona que usen solo cuatro dígitos entre todas. Quita esos dígitos del resto de la zona.',
    },
    hiddenQuad: {
      name: 'Cuarteto oculto',
      idea: 'El par oculto con cuatro dígitos: cuatro dígitos de una zona confinados a las mismas cuatro celdas se quedan con esas celdas.',
      spot: 'En una zona, encuentra cuatro dígitos cuyas celdas posibles, juntas, son cuatro. Borra las demás notas de esas celdas.',
    },
    xyWing: {
      name: 'XY-Wing',
      idea: 'Una celda pivote con dos candidatos X e Y ve dos celdas, las pinzas: una con X y Z, otra con Y y Z. Sea cual sea el valor del pivote, una pinza será Z. Una celda que ve ambas pinzas no puede ser Z.',
      spot: 'Busca celdas con exactamente dos notas. Encuentra una (el pivote) que ve otras dos que comparten un dígito cada una con ella y un tercer dígito (Z) entre sí. Quita Z de las celdas que ven ambas pinzas.',
    },
    swordfish: {
      name: 'Swordfish (pez espada)',
      idea: 'El X-Wing con tres filas: si en tres filas un dígito solo puede ir en las mismas tres columnas, esas filas llenan esas columnas con el dígito. El resto de las tres columnas no puede tenerlo.',
      spot: 'Elige un dígito. Encuentra tres filas donde tiene dos o tres sitios, todos dentro de las mismas tres columnas. Quita el dígito del resto de esas columnas (o cambia filas por columnas).',
    },
    jellyfish: {
      name: 'Jellyfish (medusa)',
      idea: 'El mismo pez con cuatro filas y cuatro columnas: cuatro filas cuyos sitios para un dígito caben en cuatro columnas abastecen las cuatro columnas.',
      spot: 'Elige un dígito. Encuentra cuatro filas cuyos sitios para él caben en solo cuatro columnas. Quita el dígito del resto de esas columnas.',
    },
  },
  otherHints: {
    mistake: {
      name: 'Un error que corregir',
      idea: 'Cada paso se apoya en lo que hay en la cuadrícula: un dígito equivocado, o una nota a la que le falta un dígito aún posible, desvía todos los pasos siguientes.',
    },
    reveal: {
      name: 'Una respuesta revelada',
      idea: 'Ninguna técnica de esta guía se aplica aquí. Los expertos usan cadenas más avanzadas en este punto; aquí, una respuesta te pone de nuevo en marcha.',
    },
  },
  explain: {
    house: (kind, index) => `${HOUSES[kind]} ${index}`,
    list: (items) => joinList(items, ' y '),
    removal: (digit, cells) => `el ${digit} de ${cells}`,
    notePart: (digit, cell) => `el ${digit} en ${cell}`,
    lastCell: (cell, house, digit) =>
      `${cell} es la última celda vacía de ${house}: lleva el único dígito que le falta, el ${digit}.`,
    hiddenSingle: (cell, house, digit) =>
      `En ${house}, el ${digit} solo cabe en una celda: ${cell}. Cada otra celda vacía de ${house} ` +
      `ya ve un ${digit} en su fila, columna o caja (o fue descartado). Así que ${cell} es ${digit}.`,
    nakedSingle: (cell, digit) =>
      `A ${cell} le queda un solo candidato: ${digit}. Su fila, columna y caja ya tienen todos ` +
      `los demás dígitos (o fueron descartados), así que ${cell} es ${digit}.`,
    locked: (house, digit, places, other, removed) =>
      `En ${house}, el ${digit} solo puede ir en ${places}, todas en ${other}. Sea cual sea la que ` +
      `lo lleve, ${other} recibe su ${digit} de ${house}. Ninguna otra celda de ${other} puede ` +
      `ser ${digit}: quítalo de ${removed}.`,
    nakedSubset: (cells, digits, n, houses, removals) =>
      `Entre todas, ${cells} solo tienen los candidatos ${digits}. Estas ${n} celdas se llevan ` +
      `estos ${n} dígitos, así que ninguna otra celda de ${houses} puede tenerlos: quita ${removals}.`,
    hiddenSubset: (house, digits, cells, n, removals) =>
      `En ${house}, los dígitos ${digits} solo caben en ${cells}. Estas ${n} celdas llevan estos ` +
      `${n} dígitos y nada más: quita ${removals}.`,
    fish: ({ n, rows, bases, covers, places, digit, removed }) => {
      const [baseName, coverName] = rows ? ['filas', 'columnas'] : ['columnas', 'filas'];
      return (
        `En ${bases}, el ${digit} solo puede ir en ${covers} (${places}). Cada una de estas ${n} ` +
        `${baseName} necesita un ${digit}, y dos no pueden compartir fila ni columna, así que ` +
        `estas ${n} ${baseName} aportan el ${digit} de las ${n} ${coverName}. Ninguna otra celda ` +
        `de ${covers} puede ser ${digit}: quítalo de ${removed}.`
      );
    },
    xyWing: ({ pivot, a, b, x, y, z, removed }) =>
      `El pivote ${pivot} solo puede ser ${x} o ${y}. Ve ${a} (${x} o ${z}) y ${b} (${y} o ${z}). ` +
      `Si ${pivot} es ${x}, ${a} es ${z}; si es ${y}, ${b} es ${z}. En cualquier caso una de las ` +
      `dos es ${z}, así que una celda que ve tanto ${a} como ${b} no puede ser ${z}: quítalo de ${removed}.`,
    wrongDigits: (cells, count) =>
      count === 1
        ? `${cells} tiene un dígito que no está en la solución. Bórralo y vuelve a preguntar: ` +
          'cada paso se apoya en los dígitos ya colocados.'
        : `${cells} tienen un dígito que no está en la solución. Bórralos y vuelve a preguntar: ` +
          'cada paso se apoya en los dígitos ya colocados.',
    wrongNotes: (parts) =>
      `Tus notas descartan ${parts}, pero la solución lo necesita. Las notas deben conservar ` +
      'todo dígito aún posible: vuelve a ponerlo.',
    reveal: (cell, digit) =>
      `Ninguna de las técnicas de esta guía se aplica ahora. La respuesta de ${cell} es ${digit}: ` +
      'con ella colocada, las técnicas vuelven a funcionar.',
  },
};
