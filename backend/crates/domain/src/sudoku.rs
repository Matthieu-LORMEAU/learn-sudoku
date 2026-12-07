//! Sudoku rules: the grid and its candidates, a solver, the solving techniques a person uses
//! (to give hints and grade puzzles) and a puzzle generator.

mod generate;
mod hint;
mod solve;
mod techniques;

use std::fmt;

pub use generate::{Difficulty, generate, grade};
pub use hint::{Hint, HintError, hint};
pub use solve::solution;
pub use techniques::{Step, Technique, next_step};
use thiserror::Error;

const CELLS: usize = 81;

/// A digit from 1 to 9.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct Digit(u8);

impl Digit {
    pub fn new(value: u8) -> Option<Self> {
        (1..=9).contains(&value).then_some(Self(value))
    }

    pub fn all() -> impl Iterator<Item = Self> {
        (1..=9).map(Self)
    }

    pub fn get(self) -> u8 {
        self.0
    }

    fn bit(self) -> u16 {
        1 << self.0
    }
}

impl fmt::Display for Digit {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        self.0.fmt(f)
    }
}

/// A set of digits: the candidates of a cell, or the digits of a pattern.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash)]
pub struct Digits(u16);

impl Digits {
    pub const ALL: Self = Self(0b11_1111_1110);
    pub const NONE: Self = Self(0);

    pub fn contains(self, digit: Digit) -> bool {
        self.0 & digit.bit() != 0
    }

    pub fn insert(&mut self, digit: Digit) {
        self.0 |= digit.bit();
    }

    pub fn remove(&mut self, digit: Digit) {
        self.0 &= !digit.bit();
    }

    pub fn len(self) -> usize {
        usize::try_from(self.0.count_ones()).unwrap_or(0)
    }

    pub fn is_empty(self) -> bool {
        self.0 == 0
    }

    pub fn union(self, other: Self) -> Self {
        Self(self.0 | other.0)
    }

    pub fn intersection(self, other: Self) -> Self {
        Self(self.0 & other.0)
    }

    pub fn without(self, other: Self) -> Self {
        Self(self.0 & !other.0)
    }

    /// The only digit of the set, if it has exactly one.
    pub fn single(self) -> Option<Digit> {
        let mut digits = self.iter();
        digits.next().filter(|_| digits.next().is_none())
    }

    pub fn iter(self) -> impl Iterator<Item = Digit> {
        Digit::all().filter(move |d| self.contains(*d))
    }
}

impl FromIterator<Digit> for Digits {
    fn from_iter<I: IntoIterator<Item = Digit>>(iter: I) -> Self {
        let mut digits = Self::NONE;
        for digit in iter {
            digits.insert(digit);
        }
        digits
    }
}

/// A cell of the grid, numbered 0 to 80 row by row.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct Cell(u8);

impl Cell {
    pub fn new(index: u8) -> Option<Self> {
        (usize::from(index) < CELLS).then_some(Self(index))
    }

    pub fn all() -> impl Iterator<Item = Self> {
        (0..81).map(Self)
    }

    pub fn index(self) -> u8 {
        self.0
    }

    pub fn row(self) -> u8 {
        self.0 / 9
    }

    pub fn col(self) -> u8 {
        self.0 % 9
    }

    pub fn box_index(self) -> u8 {
        self.row() / 3 * 3 + self.col() / 3
    }

    pub fn houses(self) -> [House; 3] {
        [
            House::new(HouseKind::Row, self.row()),
            House::new(HouseKind::Column, self.col()),
            House::new(HouseKind::Box, self.box_index()),
        ]
    }

    /// Shares a row, column or box with `other` (a cell doesn't see itself).
    pub fn sees(self, other: Self) -> bool {
        self != other
            && (self.row() == other.row()
                || self.col() == other.col()
                || self.box_index() == other.box_index())
    }

    /// The point-symmetric cell (rotated 180° around the centre).
    fn opposite(self) -> Self {
        Self(80 - self.0)
    }

    fn slot(self) -> usize {
        usize::from(self.0)
    }
}

impl fmt::Display for Cell {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "R{}C{}", self.row() + 1, self.col() + 1)
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum HouseKind {
    Row,
    Column,
    Box,
}

/// A row, a column or a box: nine cells that hold each digit once.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct House {
    pub kind: HouseKind,
    /// 0 to 8: top to bottom, left to right, boxes row by row.
    pub index: u8,
}

impl House {
    fn new(kind: HouseKind, index: u8) -> Self {
        Self { kind, index }
    }

    /// Boxes first: that is where people look first for a hidden single.
    pub fn all() -> impl Iterator<Item = Self> {
        [HouseKind::Box, HouseKind::Row, HouseKind::Column]
            .into_iter()
            .flat_map(|kind| (0..9).map(move |index| Self::new(kind, index)))
    }

    pub fn cells(self) -> impl Iterator<Item = Cell> {
        (0..9).map(move |i| match self.kind {
            HouseKind::Row => Cell(self.index * 9 + i),
            HouseKind::Column => Cell(i * 9 + self.index),
            HouseKind::Box => Cell((self.index / 3 * 3 + i / 3) * 9 + self.index % 3 * 3 + i % 3),
        })
    }

    pub fn contains(self, cell: Cell) -> bool {
        cell.houses().contains(&self)
    }
}

impl fmt::Display for House {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let kind = match self.kind {
            HouseKind::Row => "row",
            HouseKind::Column => "column",
            HouseKind::Box => "box",
        };
        write!(f, "{kind} {}", self.index + 1)
    }
}

#[derive(Debug, Error, PartialEq, Eq)]
pub enum InvalidGrid {
    #[error("a grid has 81 cells, not {0}")]
    Length(usize),
    #[error("a cell holds 0 (empty) or a digit from 1 to 9")]
    Value,
}

/// A digit or nothing in each of the 81 cells: the givens of a puzzle or a player's progress.
/// Not necessarily valid: a player may write the same digit twice in a row.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Grid([Option<Digit>; CELLS]);

impl Grid {
    pub fn empty() -> Self {
        Self([None; CELLS])
    }

    /// 81 values row by row, 0 for an empty cell.
    pub fn parse(values: &[u8]) -> Result<Self, InvalidGrid> {
        if values.len() != CELLS {
            return Err(InvalidGrid::Length(values.len()));
        }
        let mut grid = Self::empty();
        for (cell, &value) in Cell::all().zip(values) {
            match value {
                0 => {}
                v => grid.set(cell, Some(Digit::new(v).ok_or(InvalidGrid::Value)?)),
            }
        }
        Ok(grid)
    }

    pub fn get(&self, cell: Cell) -> Option<Digit> {
        self.0.get(cell.slot()).copied().flatten()
    }

    pub fn set(&mut self, cell: Cell, digit: Option<Digit>) {
        if let Some(slot) = self.0.get_mut(cell.slot()) {
            *slot = digit;
        }
    }

    /// 81 values row by row, 0 for an empty cell.
    pub fn values(&self) -> Vec<u8> {
        self.0.iter().map(|d| d.map_or(0, Digit::get)).collect()
    }

    pub fn filled(&self) -> usize {
        self.0.iter().flatten().count()
    }

    /// The digits already placed in the row, column and box of `cell`.
    fn seen_by(&self, cell: Cell) -> Digits {
        cell.houses()
            .into_iter()
            .flat_map(House::cells)
            .filter_map(|c| self.get(c))
            .collect()
    }
}

/// The candidates of each cell, the way a player writes them as notes.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Notes([Digits; CELLS]);

impl Notes {
    pub fn none() -> Self {
        Self([Digits::NONE; CELLS])
    }

    /// No list, or one list of digits per cell (empty when the player wrote none there).
    pub fn parse(lists: &[Vec<u8>]) -> Result<Self, InvalidGrid> {
        let mut notes = Self::none();
        if lists.is_empty() {
            return Ok(notes);
        }
        if lists.len() != CELLS {
            return Err(InvalidGrid::Length(lists.len()));
        }
        for (cell, list) in Cell::all().zip(lists) {
            let digits = list
                .iter()
                .map(|&v| Digit::new(v).ok_or(InvalidGrid::Value))
                .collect::<Result<Digits, _>>()?;
            notes.set(cell, digits);
        }
        Ok(notes)
    }

    pub fn get(&self, cell: Cell) -> Digits {
        self.0.get(cell.slot()).copied().unwrap_or_default()
    }

    pub fn set(&mut self, cell: Cell, digits: Digits) {
        if let Some(slot) = self.0.get_mut(cell.slot()) {
            *slot = digits;
        }
    }
}

/// A grid and the candidates of its empty cells: what the techniques reason on.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Board {
    grid: Grid,
    candidates: Notes,
}

impl Board {
    /// Each empty cell starts with every digit its row, column and box don't hold yet.
    pub fn new(grid: Grid) -> Self {
        let mut candidates = Notes::none();
        for cell in Cell::all().filter(|c| grid.get(*c).is_none()) {
            candidates.set(cell, Digits::ALL.without(grid.seen_by(cell)));
        }
        Self { grid, candidates }
    }

    /// Keeps only the candidates the player's notes also allow; a cell without notes keeps all.
    pub fn restrict(&mut self, notes: &Notes) {
        for cell in Cell::all() {
            let noted = notes.get(cell);
            if !noted.is_empty() {
                self.candidates
                    .set(cell, self.candidates.get(cell).intersection(noted));
            }
        }
    }

    pub fn grid(&self) -> &Grid {
        &self.grid
    }

    pub fn candidates(&self, cell: Cell) -> Digits {
        self.candidates.get(cell)
    }

    pub fn is_solved(&self) -> bool {
        self.grid.filled() == CELLS
    }

    /// Places `digit` and removes it from the candidates of every cell that sees `cell`.
    pub fn place(&mut self, cell: Cell, digit: Digit) {
        self.grid.set(cell, Some(digit));
        self.candidates.set(cell, Digits::NONE);
        for peer in Cell::all().filter(|c| c.sees(cell)) {
            self.eliminate(peer, digit);
        }
    }

    pub fn eliminate(&mut self, cell: Cell, digit: Digit) {
        let mut digits = self.candidates.get(cell);
        digits.remove(digit);
        self.candidates.set(cell, digits);
    }

    pub fn apply(&mut self, step: &Step) {
        if let Some((cell, digit)) = step.placement {
            self.place(cell, digit);
        }
        for &(cell, digit) in &step.eliminations {
            self.eliminate(cell, digit);
        }
    }

    fn empty_cells(&self) -> impl Iterator<Item = Cell> + '_ {
        Cell::all().filter(|c| self.grid.get(*c).is_none())
    }

    /// The cells of `house` where `digit` is still a candidate.
    fn places(&self, house: House, digit: Digit) -> Vec<Cell> {
        house
            .cells()
            .filter(|c| self.candidates(*c).contains(digit))
            .collect()
    }
}

/// A small, seedable pseudo-random generator (SplitMix64): enough to shuffle a grid, and the
/// same seed gives the same puzzle in tests.
#[derive(Debug, Clone)]
pub struct Rng(u64);

impl Rng {
    pub fn new(seed: u64) -> Self {
        Self(seed)
    }

    fn next_u64(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    /// 0 to `n - 1`.
    fn below(&mut self, n: usize) -> usize {
        let n = u64::try_from(n.max(1)).unwrap_or(u64::MAX);
        usize::try_from(self.next_u64() % n).unwrap_or(0)
    }

    fn shuffle<T>(&mut self, items: &mut [T]) {
        for i in (1..items.len()).rev() {
            let j = self.below(i + 1);
            items.swap(i, j);
        }
    }
}

fn cells_of(candidates: &[(Cell, Digit)]) -> Vec<Cell> {
    candidates.iter().map(|(c, _)| *c).collect()
}

/// Lists for explanations: "R1C1, R1C5 and R2C3".
fn list<T: fmt::Display>(items: &[T]) -> String {
    match items {
        [] => String::new(),
        [one] => one.to_string(),
        [rest @ .., last] => {
            let rest: Vec<String> = rest.iter().map(ToString::to_string).collect();
            format!("{} and {last}", rest.join(", "))
        }
    }
}

#[cfg(test)]
pub(crate) mod tests {
    use super::*;

    /// A puzzle from a row-by-row string, '.' or '0' for empty cells.
    pub fn grid(text: &str) -> Grid {
        let values: Vec<u8> = text
            .chars()
            .filter(|c| !c.is_whitespace())
            .map(|c| c.to_digit(10).map_or(0, |d| u8::try_from(d).unwrap()))
            .collect();
        Grid::parse(&values).unwrap()
    }

    pub fn cell(row: u8, col: u8) -> Cell {
        Cell::new((row - 1) * 9 + col - 1).unwrap()
    }

    pub fn digit(value: u8) -> Digit {
        Digit::new(value).unwrap()
    }

    #[test]
    fn grid_must_have_81_cells() {
        assert_eq!(Grid::parse(&[0; 80]), Err(InvalidGrid::Length(80)));
    }

    #[test]
    fn grid_values_are_0_to_9() {
        let mut values = [0; 81];
        values[3] = 10;
        assert_eq!(Grid::parse(&values), Err(InvalidGrid::Value));
    }

    #[test]
    fn grid_values_round_trip() {
        let mut values = [0; 81];
        values[0] = 5;
        values[80] = 9;
        assert_eq!(Grid::parse(&values).unwrap().values(), values);
    }

    #[test]
    fn notes_are_one_list_per_cell_or_none() {
        assert_eq!(Notes::parse(&[]), Ok(Notes::none()));
        assert_eq!(Notes::parse(&vec![vec![1]; 3]), Err(InvalidGrid::Length(3)));
        let mut lists = vec![vec![]; 81];
        lists[0] = vec![0];
        assert_eq!(Notes::parse(&lists), Err(InvalidGrid::Value));
    }

    #[test]
    fn houses_have_nine_distinct_cells_and_each_cell_is_in_three() {
        for cell in Cell::all() {
            assert_eq!(House::all().filter(|h| h.contains(cell)).count(), 3);
        }
        for house in House::all() {
            let mut cells: Vec<Cell> = house.cells().collect();
            cells.dedup();
            assert_eq!(cells.len(), 9);
        }
    }

    #[test]
    fn a_cell_sees_twenty_others() {
        for cell in Cell::all() {
            assert_eq!(Cell::all().filter(|c| c.sees(cell)).count(), 20);
        }
    }

    #[test]
    fn candidates_exclude_digits_seen_in_row_column_and_box() {
        let mut values = [0; 81];
        values[1] = 1; // row 1
        values[9 * 5] = 2; // column 1
        values[10] = 3; // box 1
        values[80] = 4; // elsewhere
        let board = Board::new(Grid::parse(&values).unwrap());
        assert_eq!(
            board
                .candidates(cell(1, 1))
                .iter()
                .map(Digit::get)
                .collect::<Vec<_>>(),
            [4, 5, 6, 7, 8, 9]
        );
    }

    #[test]
    fn player_notes_narrow_the_candidates() {
        let mut notes = Notes::none();
        notes.set(cell(1, 1), [digit(4), digit(5)].into_iter().collect());
        let mut board = Board::new(Grid::empty());
        board.restrict(&notes);
        assert_eq!(board.candidates(cell(1, 1)).len(), 2);
        assert_eq!(board.candidates(cell(1, 2)).len(), 9);
    }

    #[test]
    fn placing_a_digit_removes_it_from_the_cells_that_see_it() {
        let mut board = Board::new(Grid::empty());
        board.place(cell(1, 1), digit(7));
        assert!(!board.candidates(cell(1, 9)).contains(digit(7)));
        assert!(!board.candidates(cell(9, 1)).contains(digit(7)));
        assert!(!board.candidates(cell(3, 3)).contains(digit(7)));
        assert!(board.candidates(cell(4, 4)).contains(digit(7)));
    }

    #[test]
    fn cells_are_named_by_row_and_column() {
        assert_eq!(cell(2, 7).to_string(), "R2C7");
        assert_eq!(
            list(&[cell(1, 1), cell(1, 5), cell(2, 3)]),
            "R1C1, R1C5 and R2C3"
        );
    }
}
