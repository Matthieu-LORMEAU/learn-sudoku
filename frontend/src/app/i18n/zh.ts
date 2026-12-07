import { Messages, joinList } from './en';

export const ZH: Messages = {
  name: '中文',
  nav: { main: '主菜单', play: '游戏', techniques: '技巧', language: '语言' },
  seo: {
    playTitle: 'Learn Sudoku · 免费数独，提示教你解题',
    playDescription: '免费玩数独，从简单到专家。卡住了？提示会一步步讲解该用的技巧，让你越解越好。',
    techniquesTitle: '数独解题技巧（附例题） · Learn Sudoku',
    techniquesDescription:
      '通过真实例题学习数独技巧：隐性唯一、显性唯一、数对、区块、X-Wing、Swordfish、XY-Wing 等。',
    techniqueTitle: (name) => `${name}：数独技巧讲解（附例题） · Learn Sudoku`,
  },
  install: {
    label: '安装应用',
    text: '安装 Learn Sudoku：一键开玩，离线也能玩。',
    install: '安装',
    dismiss: '以后再说',
  },
  levels: { easy: '简单', medium: '中等', hard: '困难', expert: '专家' },
  error: '出错了，请重试。',
  play: {
    level: '难度',
    newGame: '新游戏',
    loadOrExport: '导入或导出',
    puzzle: (level) => `${level}题目`,
    beyond: '超越专家级的题目',
    creating: (level) => `正在生成${level}题目…`,
    solved: '解开了，干得好！开始新游戏继续吧。',
    techniqueOf: (level) => `${level}级技巧`,
    tryFirst: '先在盘面上找一找，再按“演示给我看”。',
    howToSpot: '如何发现：',
    showMe: '演示给我看',
    apply: '应用',
    close: '关闭',
    more: '了解这个技巧',
    digits: '数字',
    digit: (digit) => `数字 ${digit}`,
    note: (digit) => `笔记 ${digit}`,
    undo: '撤销',
    redo: '重做',
    erase: '擦除',
    fillNotes: '填写笔记',
    clearNotes: '清除笔记',
    notes: '笔记',
    teachMe: '教我',
    help: {
      title: '玩法',
      write: '在选中的格子里输入数字',
      writeTouch: '点击格子，再点击数字',
      switch: '在数字和笔记之间切换',
      switchTouch: '再次点击选中的格子，在数字和笔记之间切换',
      move: '移动',
      erase: '擦除',
      undoRedo: '撤销 / 重做',
      space: '空格',
      ctrl: 'Ctrl',
      fill: '“填写笔记”会在每个空格写下所有仍可填的数字；填入一个数字后，它会从相关的笔记中消失。“清除笔记”会全部清除。',
    },
    yourGames: '你的游戏',
  },
  board: {
    grid: '数独盘面',
    cell: (row, column) => `第 ${row} 行，第 ${column} 列`,
    given: '题目给出',
    empty: '空',
    notes: (digits) => `笔记 ${digits}`,
  },
  legend: {
    house: '看这里',
    pattern: '结构',
    blocking: '排除其他格子的数字',
    clear: '要擦除的数字',
    addNote: '要补回的笔记',
    removed: '要删除的候选数',
    place: '要填入的数字',
  },
  games: {
    title: '你的游戏',
    beyond: '超越专家',
    complete: '已完成',
    filled: (count) => `已填 ${count}/81`,
    delete: '删除',
    deleteLabel: (when) => `删除 ${when} 的游戏`,
    empty: '你玩过的游戏会保存在这个浏览器中。',
  },
  share: {
    region: '导入或导出',
    toLoad: '要导入的题目',
    load: '导入',
    thisPuzzle: '这道题',
    copyPuzzle: '复制题目',
    yourGrid: '你当前的盘面',
    copyGrid: '复制盘面',
    format: '标准格式：逐行 81 个字符，空格用点（.）表示。大多数数独网站和应用都能读取。',
    required: '请先粘贴一道题目。',
    notAPuzzle: '这不是一道题目：请逐行写出 81 个格子，每格一个数字或一个点。',
  },
  techniques: {
    title: '解题技巧',
    all: '全部技巧',
    introBefore:
      '这里的每道题都能仅靠逻辑、用下面的技巧解出：题目的难度取决于它需要的最难技巧。' +
      '打开一个技巧，就能在真实局面中试一试。游戏中卡住了？',
    teachMe: '“教我”',
    introAfter: '会找出在你的盘面上可用的最简单技巧。',
    glossaryTitle: '术语',
    glossary: [
      {
        term: '格子',
        meaning: '81 个小方格之一，用 R1C5 这样的方式命名：第 1 行第 5 列（R 表示行，C 表示列）。',
      },
      { term: '行、列', meaning: '横向或纵向的 9 个格子，从上往下、从左往右编号。' },
      { term: '宫', meaning: '九个 3×3 方块之一，从左上角开始逐行编号。' },
      { term: '区域', meaning: '一行、一列或一宫：每个区域都恰好包含每个数字一次。' },
      { term: '候选数', meaning: '一个格子仍然可以填的数字。' },
      { term: '笔记', meaning: '在格子里用小字写下的候选数。' },
      { term: '题目给出的数字', meaning: '题目一开始就印好的数字。' },
      { term: '看到', meaning: '两个格子在同一个区域时就互相“看到”，它们不能填相同的数字。' },
    ],
    howToSpot: '如何发现：',
    rare: '暂无示例：这个技巧非常少见，生成的 1600 道题中没有一道用到它。',
    find: '1. 找一找',
    findText: (name) =>
      `这个局面来自一道真实的题目。你能找到“${name}”吗？找完后按“演示给我看”核对。`,
    see: '2. 为什么成立',
    applied: '3. 已应用',
    placed: (digit) => `已填入 ${digit}。`,
    gone: (count) => `删除了 ${count} 个候选数。`,
    narrows: '每一步都会缩小盘面的可能性，直到每个格子只剩一个答案。',
    showMe: '演示给我看',
    apply: '应用',
    startOver: '重新开始',
    another: '换一个例子',
  },
  lessons: {
    hiddenSingle: {
      name: '隐性唯一数',
      idea: '每行、每列、每宫都要包含每个数字一次。当某个数字在一个区域里只能放进一个格子时，它就放在那里，即使那个格子还有别的候选数。',
      spot: '选一个数字和一个宫（或一行、一列）。划掉所有已经看到这个数字的格子。如果只剩一个空格，就找到了。区域里最后一个空格是最简单的情况。',
    },
    nakedSingle: {
      name: '显性唯一数',
      idea: '如果一个格子所在的行、列和宫已经有八个不同的数字，它只能填第九个。',
      spot: '看看那些行、列、宫比较满的格子。列出它们还能填的数字：只剩一个时就填上。用笔记来看，就是只有一个笔记的格子。',
    },
    pointingCandidates: {
      name: '宫内区块（数对／三数）',
      idea: '如果某个数字在一个宫里只能出现在同一行（或列），这个宫一定会把它放在这条线上。所以这条线在宫外的部分不能有这个数字。',
      spot: '在每个宫里看一个数字能放的位置。如果这些位置都在同一行或同一列，就把这条线上其他两个宫里的这个数字删掉。',
    },
    boxLineReduction: {
      name: '行列区块',
      idea: '宫内区块的反面：如果某个数字在一行（或列）里只能出现在一个宫中，这一行就拿走这个宫的这个数字。宫里的其他格子不能有它。',
      spot: '在每一行和每一列看一个数字能放的位置。如果这些位置都落在同一个宫里，就把这个宫其余格子里的这个数字删掉。',
    },
    nakedPair: {
      name: '显性数对',
      idea: '一个区域里两个格子有相同的两个候选数，它们必然各取其一。区域里的其他格子都不能再有这两个数字。',
      spot: '用笔记找一行、一列或一宫中笔记完全相同、都只有两个数字的两个格子。把这两个数字从它们共同看到的其他格子中删掉。',
    },
    hiddenPair: {
      name: '隐性数对',
      idea: '如果两个数字在一个区域里只能放进同样的两个格子，这两个格子就属于它们。这两个格子里的其他候选数都可以删掉。',
      spot: '在一个区域里找两个数字，它们各自恰好只出现在两个格子里，而且是同样的两个。删掉这两个格子的其他笔记：数对就变成显性的了。',
    },
    nakedTriple: {
      name: '显性三数组',
      idea: '一个区域里三个格子的候选数合起来只有三个数字，这三个格子就必须填这三个数字，区域里的其他格子不能有。每个格子也可能只显示其中两个。',
      spot: '找一个区域里各有两三个笔记、合起来只用到三个数字的三个格子（例如 1-2、2-3、1-3）。把这些数字从区域其他格子中删掉。',
    },
    hiddenTriple: {
      name: '隐性三数组',
      idea: '如果一个区域里的三个数字只能放进同样的三个格子，这三个格子就只填这三个数字，没有别的。',
      spot: '在一个区域里找三个数字，它们可能的位置合起来只有三个格子。删掉这些格子的其他笔记。',
    },
    xWing: {
      name: 'X-Wing（X 翼）',
      idea: '如果在两行里某个数字只能出现在同样的两列，它的两个位置就在一个矩形的对角上。无论哪种情况，这两列都从这两行得到这个数字，所以这两列的其他格子不能有它。',
      spot: '选一个数字。找两行，它在每行恰好有两个位置，而且在同样的两列：一个矩形。把这个数字从这两列的其他格子中删掉。行列互换也一样成立。',
    },
    nakedQuad: {
      name: '显性四数组',
      idea: '四个格子的显性数对：一个区域里四个格子的候选数合起来只有四个数字，它们就填这四个数字。',
      spot: '找一个区域里合起来只用到四个数字的四个格子。把这些数字从区域其他格子中删掉。',
    },
    hiddenQuad: {
      name: '隐性四数组',
      idea: '四个数字的隐性数对：一个区域里只能放进同样四个格子的四个数字，占据这四个格子。',
      spot: '在一个区域里找四个数字，它们可能的位置合起来是四个格子。删掉这些格子的其他所有笔记。',
    },
    xyWing: {
      name: 'XY-Wing（XY 翼）',
      idea: '一个有 X 和 Y 两个候选数的枢纽格，看到两个“钳子”格：一个是 X 和 Z，一个是 Y 和 Z。不管枢纽是哪个数，总有一个钳子是 Z。同时看到两个钳子的格子不能是 Z。',
      spot: '找恰好有两个笔记的格子。找出一个（枢纽），它看到另外两个格子，它们各与枢纽共享一个数字，彼此共享第三个数字（Z）。把 Z 从同时看到两个钳子的格子中删掉。',
    },
    swordfish: {
      name: '剑鱼',
      idea: '三行版的 X-Wing：如果在三行里某个数字只能出现在同样的三列，这三行就把这个数字填满这三列。三列的其他格子不能有它。',
      spot: '选一个数字。找三行，它在每行有两三个位置，全都在同样的三列里。把这个数字从这些列的其他格子中删掉（也可以行列互换）。',
    },
    jellyfish: {
      name: '水母',
      idea: '四行四列的同一种“鱼”：某个数字的位置都落在四列内的四行，会为这四列提供这个数字。',
      spot: '选一个数字。找四行，它们的这个数字只能放在四列里。把这个数字从这些列的其他格子中删掉。',
    },
  },
  otherHints: {
    mistake: {
      name: '需要改正的错误',
      idea: '每一步都建立在盘面现有的内容上：一个错误的数字，或者漏掉了仍可能的数字的笔记，会让后面每一步都出错。',
    },
    reveal: {
      name: '揭示一个答案',
      idea: '本指南中的技巧在这里都用不上。高手此时会用更高级的链；这里，一个答案能让你继续前进。',
    },
  },
  explain: {
    house: (kind, index) =>
      kind === 'row' ? `第${index}行` : kind === 'column' ? `第${index}列` : `第${index}宫`,
    list: (items) => joinList(items, '和', '、'),
    removal: (digit, cells) => `${cells} 中的 ${digit}`,
    notePart: (digit, cell) => `${cell} 中的 ${digit}`,
    lastCell: (cell, house, digit) =>
      `${cell} 是${house}最后一个空格，所以填${house}唯一缺少的数字：${digit}。`,
    hiddenSingle: (cell, house, digit) =>
      `在${house}中，${digit} 只能放在一个格子：${cell}。${house}的其他空格在所在行、列或宫中都已经` +
      `看到一个 ${digit}（或已被排除）。所以 ${cell} 是 ${digit}。`,
    nakedSingle: (cell, digit) =>
      `${cell} 只剩一个候选数：${digit}。它所在的行、列和宫已经有其他所有数字（或已被排除），` +
      `所以 ${cell} 是 ${digit}。`,
    locked: (house, digit, places, other, removed) =>
      `在${house}中，${digit} 只能放在 ${places}，它们都在${other}。不管哪个格子是 ${digit}，` +
      `${other}的 ${digit} 都来自${house}。所以${other}的其他格子都不能是 ${digit}：把它从 ${removed} 中删掉。`,
    nakedSubset: (cells, digits, n, houses, removals) =>
      `${cells} 合起来只有候选数 ${digits}。这 ${n} 个格子必须填这 ${n} 个数字，所以${houses}的` +
      `其他格子都不能有它们：删掉${removals}。`,
    hiddenSubset: (house, digits, cells, n, removals) =>
      `在${house}中，数字 ${digits} 只能放在 ${cells}。这 ${n} 个格子必须填这 ${n} 个数字，` +
      `不能有别的：删掉${removals}。`,
    fish: ({ n, rows, bases, covers, places, digit, removed }) => {
      const [baseName, coverName] = rows ? ['行', '列'] : ['列', '行'];
      return (
        `在${bases}中，${digit} 只能放在${covers}（${places}）。这 ${n} ${baseName}各需要一个 ` +
        `${digit}，而且任意两个不能共享同一行或列，所以这 ${n} ${baseName}提供了全部 ${n} ` +
        `${coverName}的 ${digit}。${covers}的其他格子都不能是 ${digit}：把它从 ${removed} 中删掉。`
      );
    },
    xyWing: ({ pivot, a, b, x, y, z, removed }) =>
      `枢纽 ${pivot} 只能是 ${x} 或 ${y}。它看到 ${a}（${x} 或 ${z}）和 ${b}（${y} 或 ${z}）。` +
      `如果 ${pivot} 是 ${x}，${a} 就是 ${z}；如果是 ${y}，${b} 就是 ${z}。无论如何其中一个是 ` +
      `${z}，所以同时看到 ${a} 和 ${b} 的格子不能是 ${z}：把它从 ${removed} 中删掉。`,
    wrongDigits: (cells) =>
      `${cells} 中有不属于答案的数字。擦掉后再问一次：每一步都建立在已填的数字之上。`,
    wrongNotes: (parts) =>
      `你的笔记排除了${parts}，但答案需要它。笔记必须保留所有仍可能的数字：请补回去。`,
    reveal: (cell, digit) =>
      `这里用不上本指南的任何技巧。${cell} 的答案是 ${digit}：填上它，技巧就又能用了。`,
  },
};
