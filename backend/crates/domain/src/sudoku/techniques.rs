//! The techniques a person uses to solve a sudoku, from the easiest. Each finder returns the
//! first instance it sees as a `Step`: what to look at, what it allows, and why in words.

use super::{Board, Cell, Digit, Digits, House, HouseKind, cells_of, list};

/// In the order hints try them: the easiest first.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Technique {
    HiddenSingle,
    NakedSingle,
    PointingCandidates,
    BoxLineReduction,
    NakedPair,
    HiddenPair,
    NakedTriple,
    HiddenTriple,
    XWing,
    NakedQuad,
    HiddenQuad,
    XYWing,
    Swordfish,
    Jellyfish,
}

impl Technique {
    pub const ALL: [Self; 14] = [
        Self::HiddenSingle,
        Self::NakedSingle,
        Self::PointingCandidates,
        Self::BoxLineReduction,
        Self::NakedPair,
        Self::HiddenPair,
        Self::NakedTriple,
        Self::HiddenTriple,
        Self::XWing,
        Self::NakedQuad,
        Self::HiddenQuad,
        Self::XYWing,
        Self::Swordfish,
        Self::Jellyfish,
    ];

    /// Singles are found by scanning placed digits; the others reason on every candidate.
    pub fn uses_candidates(self) -> bool {
        !matches!(self, Self::HiddenSingle | Self::NakedSingle)
    }

    fn find(self, board: &Board) -> Option<Step> {
        match self {
            Self::HiddenSingle => hidden_single(board),
            Self::NakedSingle => naked_single(board),
            Self::PointingCandidates => pointing(board),
            Self::BoxLineReduction => box_line(board),
            Self::NakedPair => naked_subset(board, 2, self),
            Self::NakedTriple => naked_subset(board, 3, self),
            Self::NakedQuad => naked_subset(board, 4, self),
            Self::HiddenPair => hidden_subset(board, 2, self),
            Self::HiddenTriple => hidden_subset(board, 3, self),
            Self::HiddenQuad => hidden_subset(board, 4, self),
            Self::XWing => fish(board, 2, self),
            Self::Swordfish => fish(board, 3, self),
            Self::Jellyfish => fish(board, 4, self),
            Self::XYWing => xy_wing(board),
        }
    }
}

/// One move of logic: place a digit, or remove candidates.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Step {
    pub technique: Technique,
    /// The rows, columns and boxes the reasoning is about.
    pub houses: Vec<House>,
    /// The candidates that form the pattern.
    pub pattern: Vec<(Cell, Digit)>,
    /// Placed digits the reasoning relies on (what rules out the other cells of a single).
    pub because: Vec<Cell>,
    pub placement: Option<(Cell, Digit)>,
    pub eliminations: Vec<(Cell, Digit)>,
    pub explanation: String,
}

/// The easiest step the board allows, if any technique applies.
pub fn next_step(board: &Board) -> Option<Step> {
    next_step_among(board, |_| true)
}

pub(super) fn next_step_among(board: &Board, allowed: impl Fn(Technique) -> bool) -> Option<Step> {
    Technique::ALL
        .into_iter()
        .filter(|t| allowed(*t))
        .find_map(|t| t.find(board))
}

fn hidden_single(board: &Board) -> Option<Step> {
    House::all().find_map(|house| {
        let empty = house
            .cells()
            .filter(|c| board.grid.get(*c).is_none())
            .count();
        Digit::all().find_map(|digit| {
            let &[cell] = board.places(house, digit).as_slice() else {
                return None;
            };
            let explanation = if empty == 1 {
                format!(
                    "{cell} is the last empty cell of {house}, so it takes the one digit \
                     {house} is missing: {digit}."
                )
            } else {
                format!(
                    "In {house}, {digit} fits in only one cell: {cell}. Every other empty \
                     cell of {house} already sees a {digit} in its row, column or box (or it \
                     was ruled out). So {cell} must be {digit}."
                )
            };
            let mut because: Vec<Cell> = house
                .cells()
                .filter(|c| *c != cell && board.grid.get(*c).is_none())
                .filter_map(|c| seen_holding(board, c, digit))
                .collect();
            because.sort();
            because.dedup();
            Some(Step {
                technique: Technique::HiddenSingle,
                houses: vec![house],
                pattern: vec![(cell, digit)],
                because,
                placement: Some((cell, digit)),
                eliminations: vec![],
                explanation,
            })
        })
    })
}

fn naked_single(board: &Board) -> Option<Step> {
    board.empty_cells().find_map(|cell| {
        let digit = board.candidates(cell).single()?;
        Some(Step {
            technique: Technique::NakedSingle,
            houses: cell.houses().to_vec(),
            pattern: vec![(cell, digit)],
            because: Digit::all()
                .filter(|d| *d != digit)
                .filter_map(|d| seen_holding(board, cell, d))
                .collect(),
            placement: Some((cell, digit)),
            eliminations: vec![],
            explanation: format!(
                "{cell} has a single candidate left: {digit}. Its row, column and box already \
                 hold every other digit (or they were ruled out), so {cell} must be {digit}."
            ),
        })
    })
}

/// A digit confined to one line inside a box leaves the rest of that line.
fn pointing(board: &Board) -> Option<Step> {
    let boxes = House::all().filter(|h| h.kind == HouseKind::Box);
    locked(board, boxes, Technique::PointingCandidates)
}

/// A digit confined to one box inside a line leaves the rest of that box.
fn box_line(board: &Board) -> Option<Step> {
    let lines = House::all().filter(|h| h.kind != HouseKind::Box);
    locked(board, lines, Technique::BoxLineReduction)
}

/// A digit whose places in `house` all lie in one other house can't be elsewhere in that one.
fn locked(
    board: &Board,
    houses: impl Iterator<Item = House>,
    technique: Technique,
) -> Option<Step> {
    for house in houses {
        for digit in Digit::all() {
            let places = board.places(house, digit);
            if places.len() < 2 {
                continue;
            }
            let Some(first) = places.first() else {
                continue;
            };
            // A box locks into a row or column, a row or column into a box.
            let is_box = |h: &House| h.kind == HouseKind::Box;
            for other in first
                .houses()
                .into_iter()
                .filter(|h| is_box(h) != is_box(&house))
            {
                if !places.iter().all(|c| other.contains(*c)) {
                    continue;
                }
                let eliminations: Vec<(Cell, Digit)> = board
                    .places(other, digit)
                    .into_iter()
                    .filter(|c| !house.contains(*c))
                    .map(|c| (c, digit))
                    .collect();
                if eliminations.is_empty() {
                    continue;
                }
                let (places_list, removed) = (list(&places), list(&cells_of(&eliminations)));
                return Some(Step {
                    technique,
                    houses: vec![house, other],
                    pattern: places.iter().map(|c| (*c, digit)).collect(),
                    because: vec![],
                    placement: None,
                    explanation: format!(
                        "In {house}, {digit} can only go in {places_list}, which all lie in \
                         {other}. Whichever of them holds the {digit}, {other} gets its {digit} \
                         from {house}. So no other cell of {other} can be {digit}: remove it \
                         from {removed}."
                    ),
                    eliminations,
                });
            }
        }
    }
    None
}

/// n cells of a house with only n candidates between them: those digits are theirs.
fn naked_subset(board: &Board, n: usize, technique: Technique) -> Option<Step> {
    for house in House::all() {
        let cells: Vec<Cell> = house
            .cells()
            .filter(|c| (2..=n).contains(&board.candidates(*c).len()))
            .collect();
        for subset in combinations(&cells, n) {
            let digits = subset
                .iter()
                .fold(Digits::NONE, |all, c| all.union(board.candidates(*c)));
            if digits.len() != n {
                continue;
            }
            // A pair in one row and one box clears both.
            let houses: Vec<House> = House::all()
                .filter(|h| subset.iter().all(|c| h.contains(*c)))
                .collect();
            let mut eliminations: Vec<(Cell, Digit)> = houses
                .iter()
                .flat_map(|h| h.cells())
                .filter(|c| !subset.contains(c))
                .flat_map(|c| {
                    board
                        .candidates(c)
                        .intersection(digits)
                        .iter()
                        .map(move |d| (c, d))
                })
                .collect();
            eliminations.sort();
            eliminations.dedup();
            if eliminations.is_empty() {
                continue;
            }
            let digits: Vec<Digit> = digits.iter().collect();
            return Some(Step {
                technique,
                pattern: subset
                    .iter()
                    .flat_map(|c| board.candidates(*c).iter().map(|d| (*c, d)))
                    .collect(),
                placement: None,
                because: vec![],
                explanation: format!(
                    "Between them, {} only have the candidates {}. These {n} cells must take \
                     these {n} digits, so no other cell of {} can hold them: remove {}.",
                    list(&subset),
                    list(&digits),
                    list(&houses),
                    removals(&eliminations),
                ),
                houses,
                eliminations,
            });
        }
    }
    None
}

/// n digits of a house that fit only in the same n cells: those cells hold nothing else.
fn hidden_subset(board: &Board, n: usize, technique: Technique) -> Option<Step> {
    for house in House::all() {
        let digits: Vec<Digit> = Digit::all()
            .filter(|d| (2..=n).contains(&board.places(house, *d).len()))
            .collect();
        for subset in combinations(&digits, n) {
            let mut cells: Vec<Cell> = subset
                .iter()
                .flat_map(|d| board.places(house, *d))
                .collect();
            cells.sort();
            cells.dedup();
            if cells.len() != n {
                continue;
            }
            let kept: Digits = subset.iter().copied().collect();
            let eliminations: Vec<(Cell, Digit)> = cells
                .iter()
                .flat_map(|c| board.candidates(*c).without(kept).iter().map(|d| (*c, d)))
                .collect();
            if eliminations.is_empty() {
                continue;
            }
            return Some(Step {
                technique,
                houses: vec![house],
                pattern: cells
                    .iter()
                    .flat_map(|c| {
                        board
                            .candidates(*c)
                            .intersection(kept)
                            .iter()
                            .map(|d| (*c, d))
                    })
                    .collect(),
                placement: None,
                because: vec![],
                explanation: format!(
                    "In {house}, the digits {} only fit in {}. These {n} cells must hold these \
                     {n} digits, so they can't hold anything else: remove {}.",
                    list(&subset),
                    list(&cells),
                    removals(&eliminations),
                ),
                eliminations,
            });
        }
    }
    None
}

/// X-Wing (n = 2), Swordfish (3), Jellyfish (4): in n rows a digit fits only in the same n
/// columns, so those columns get their digit from these rows (or the same with rows and
/// columns swapped).
fn fish(board: &Board, n: usize, technique: Technique) -> Option<Step> {
    for digit in Digit::all() {
        for (base, cover) in [
            (HouseKind::Row, HouseKind::Column),
            (HouseKind::Column, HouseKind::Row),
        ] {
            let lines: Vec<(House, Vec<Cell>)> = (0..9)
                .map(|i| House::new(base, i))
                .map(|h| (h, board.places(h, digit)))
                .filter(|(_, places)| (2..=n).contains(&places.len()))
                .collect();
            for subset in combinations(&lines, n) {
                let places: Vec<Cell> = subset.iter().flat_map(|(_, p)| p.clone()).collect();
                let mut covers: Vec<House> = places
                    .iter()
                    .flat_map(|c| c.houses())
                    .filter(|h| h.kind == cover)
                    .collect();
                covers.sort_by_key(|h| h.index);
                covers.dedup();
                if covers.len() != n {
                    continue;
                }
                let bases: Vec<House> = subset.iter().map(|(h, _)| *h).collect();
                let eliminations: Vec<(Cell, Digit)> = covers
                    .iter()
                    .flat_map(|h| board.places(*h, digit))
                    .filter(|c| !bases.iter().any(|b| b.contains(*c)))
                    .map(|c| (c, digit))
                    .collect();
                if eliminations.is_empty() {
                    continue;
                }
                let (bases_name, covers_name) = match base {
                    HouseKind::Row => ("rows", "columns"),
                    _ => ("columns", "rows"),
                };
                return Some(Step {
                    technique,
                    pattern: places.iter().map(|c| (*c, digit)).collect(),
                    placement: None,
                    because: vec![],
                    explanation: format!(
                        "In {}, {digit} can only go in {} ({}). Each of these {n} {bases_name} \
                         needs a {digit}, and no two can share a column or row, so these {n} \
                         {bases_name} supply the {digit} of all {n} {covers_name}. No other \
                         cell of {} can be {digit}: remove it from {}.",
                        list(&bases),
                        list(&covers),
                        list(&places),
                        list(&covers),
                        list(&cells_of(&eliminations)),
                    ),
                    houses: bases.into_iter().chain(covers).collect(),
                    eliminations,
                });
            }
        }
    }
    None
}

/// A pivot {x, y} sees pincers {x, z} and {y, z}: one pincer is z, so a cell seeing both isn't.
fn xy_wing(board: &Board) -> Option<Step> {
    let pairs: Vec<Cell> = board
        .empty_cells()
        .filter(|c| board.candidates(*c).len() == 2)
        .collect();
    for &pivot in &pairs {
        let pivot_digits = board.candidates(pivot);
        let pincers: Vec<Cell> = pairs.iter().copied().filter(|c| c.sees(pivot)).collect();
        for &a in &pincers {
            let a_digits = board.candidates(a);
            let (Some(x), Some(z)) = (
                a_digits.intersection(pivot_digits).single(),
                a_digits.without(pivot_digits).single(),
            ) else {
                continue;
            };
            let Some(y) = pivot_digits.without(a_digits).single() else {
                continue;
            };
            let b_digits: Digits = [y, z].into_iter().collect();
            for &b in pincers.iter().filter(|b| board.candidates(**b) == b_digits) {
                let eliminations: Vec<(Cell, Digit)> = board
                    .empty_cells()
                    .filter(|c| *c != pivot && c.sees(a) && c.sees(b))
                    .filter(|c| board.candidates(*c).contains(z))
                    .map(|c| (c, z))
                    .collect();
                if eliminations.is_empty() {
                    continue;
                }
                return Some(Step {
                    technique: Technique::XYWing,
                    houses: vec![],
                    pattern: [pivot, a, b]
                        .iter()
                        .flat_map(|c| board.candidates(*c).iter().map(|d| (*c, d)))
                        .collect(),
                    placement: None,
                    because: vec![],
                    explanation: format!(
                        "The pivot {pivot} can only be {x} or {y}. It sees {a} ({x} or {z}) and \
                         {b} ({y} or {z}). If {pivot} is {x}, {a} must be {z}; if it is {y}, {b} \
                         must be {z}. Either way one of them is {z}, so a cell that sees both \
                         {a} and {b} can't be {z}: remove it from {}.",
                        list(&cells_of(&eliminations)),
                    ),
                    eliminations,
                });
            }
        }
    }
    None
}

/// A placed cell that sees `cell` and holds `digit`.
fn seen_holding(board: &Board, cell: Cell, digit: Digit) -> Option<Cell> {
    Cell::all().find(|p| p.sees(cell) && board.grid.get(*p) == Some(digit))
}

/// "3 from R1C1 and R1C2, and 8 from R1C2".
fn removals(eliminations: &[(Cell, Digit)]) -> String {
    let groups: Vec<String> = Digit::all()
        .filter_map(|digit| {
            let cells: Vec<Cell> = eliminations
                .iter()
                .filter(|(_, d)| *d == digit)
                .map(|(c, _)| *c)
                .collect();
            (!cells.is_empty()).then(|| format!("{digit} from {}", list(&cells)))
        })
        .collect();
    list(&groups)
}

fn combinations<T: Clone>(items: &[T], n: usize) -> Vec<Vec<T>> {
    if n == 0 {
        return vec![vec![]];
    }
    let mut result = Vec::new();
    for (i, item) in items.iter().enumerate() {
        for mut rest in combinations(items.get(i + 1..).unwrap_or_default(), n - 1) {
            rest.insert(0, item.clone());
            result.push(rest);
        }
    }
    result
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::sudoku::{
        Grid,
        tests::{cell, digit},
    };

    /// An empty board with every candidate everywhere, except the ones `remove` lists.
    fn board(remove: &[(Vec<Cell>, Vec<u8>)]) -> Board {
        let mut board = Board::new(Grid::empty());
        for (cells, digits) in remove {
            for &c in cells {
                for &d in digits {
                    board.eliminate(c, digit(d));
                }
            }
        }
        board
    }

    fn row(r: u8) -> Vec<Cell> {
        (1..=9).map(|c| cell(r, c)).collect()
    }

    fn col(c: u8) -> Vec<Cell> {
        (1..=9).map(|r| cell(r, c)).collect()
    }

    fn except(cells: Vec<Cell>, keep: &[Cell]) -> Vec<Cell> {
        cells.into_iter().filter(|c| !keep.contains(c)).collect()
    }

    fn removed(step: &Step) -> Vec<(u8, u8, u8)> {
        let mut found: Vec<_> = step
            .eliminations
            .iter()
            .map(|(c, d)| (c.row() + 1, c.col() + 1, d.get()))
            .collect();
        found.sort();
        found
    }

    fn all_but(cells: &[Cell], d: u8) -> Vec<(u8, u8, u8)> {
        let mut expected: Vec<_> = cells
            .iter()
            .map(|c| (c.row() + 1, c.col() + 1, d))
            .collect();
        expected.sort();
        expected
    }

    #[test]
    fn hidden_single_places_the_only_cell_of_a_house_for_a_digit() {
        let box1: Vec<Cell> = House::new(HouseKind::Box, 0).cells().collect();
        let board = board(&[(except(box1, &[cell(2, 2)]), vec![4])]);
        let step = next_step(&board).unwrap();
        assert_eq!(step.technique, Technique::HiddenSingle);
        assert_eq!(step.placement, Some((cell(2, 2), digit(4))));
        assert!(step.explanation.contains("box 1"));
    }

    #[test]
    fn a_single_shows_the_placed_digits_that_rule_out_the_other_cells() {
        let mut board = Board::new(Grid::empty());
        board.place(cell(1, 5), digit(4));
        board.place(cell(2, 7), digit(4));
        board.place(cell(4, 1), digit(4));
        board.place(cell(7, 2), digit(4));
        let step = next_step(&board).unwrap();
        assert_eq!(step.placement, Some((cell(3, 3), digit(4))));
        let mut expected = vec![cell(1, 5), cell(2, 7), cell(4, 1), cell(7, 2)];
        expected.sort();
        assert_eq!(step.because, expected);
    }

    #[test]
    fn naked_single_places_a_cell_with_one_candidate() {
        let board = board(&[(vec![cell(5, 5)], vec![1, 2, 3, 4, 5, 7, 8, 9])]);
        let step = next_step(&board).unwrap();
        assert_eq!(step.technique, Technique::NakedSingle);
        assert_eq!(step.placement, Some((cell(5, 5), digit(6))));
    }

    #[test]
    fn pointing_candidates_clear_the_rest_of_their_row() {
        let box1: Vec<Cell> = House::new(HouseKind::Box, 0).cells().collect();
        let board = board(&[(except(box1, &[cell(1, 1), cell(1, 2)]), vec![3])]);
        let step = next_step(&board).unwrap();
        assert_eq!(step.technique, Technique::PointingCandidates);
        assert_eq!(
            removed(&step),
            all_but(&except(row(1), &[cell(1, 1), cell(1, 2), cell(1, 3)]), 3)
        );
    }

    #[test]
    fn box_line_reduction_clears_the_rest_of_the_box() {
        let board = board(&[(except(row(1), &[cell(1, 1), cell(1, 2)]), vec![3])]);
        let step = next_step(&board).unwrap();
        assert_eq!(step.technique, Technique::BoxLineReduction);
        let box1: Vec<Cell> = House::new(HouseKind::Box, 0).cells().collect();
        assert_eq!(removed(&step), all_but(&except(box1, &row(1)), 3));
    }

    #[test]
    fn naked_pair_clears_its_digits_from_the_rest_of_the_row() {
        let others = vec![1, 2, 4, 5, 6, 7, 9];
        let board = board(&[(vec![cell(1, 1), cell(1, 5)], others)]);
        let step = next_step(&board).unwrap();
        assert_eq!(step.technique, Technique::NakedPair);
        assert_eq!(step.eliminations.len(), 14);
        assert!(
            step.eliminations
                .iter()
                .all(|(c, d)| c.row() == 0 && [3, 8].contains(&d.get()))
        );
    }

    #[test]
    fn hidden_pair_clears_the_other_candidates_of_its_cells() {
        let board = board(&[(except(row(1), &[cell(1, 1), cell(1, 5)]), vec![2, 9])]);
        let step = next_step(&board).unwrap();
        assert_eq!(step.technique, Technique::HiddenPair);
        assert_eq!(step.eliminations.len(), 14);
        assert!(
            step.eliminations
                .iter()
                .all(|(_, d)| ![2, 9].contains(&d.get()))
        );
    }

    #[test]
    fn x_wing_clears_its_digit_from_the_two_columns() {
        let corners = [cell(2, 3), cell(2, 8), cell(7, 3), cell(7, 8)];
        let board = board(&[
            (except(row(2), &corners), vec![5]),
            (except(row(7), &corners), vec![5]),
        ]);
        let step = next_step(&board).unwrap();
        assert_eq!(step.technique, Technique::XWing);
        let mut cols = except(col(3), &corners);
        cols.extend(except(col(8), &corners));
        assert_eq!(removed(&step), all_but(&cols, 5));
    }

    #[test]
    fn swordfish_clears_its_digit_from_the_three_columns() {
        let fish = [
            cell(1, 1),
            cell(1, 5),
            cell(5, 5),
            cell(5, 9),
            cell(9, 1),
            cell(9, 9),
        ];
        let board = board(&[
            (except(row(1), &fish), vec![5]),
            (except(row(5), &fish), vec![5]),
            (except(row(9), &fish), vec![5]),
        ]);
        let step = next_step(&board).unwrap();
        assert_eq!(step.technique, Technique::Swordfish);
        assert_eq!(step.eliminations.len(), 18);
    }

    #[test]
    fn xy_wing_clears_the_shared_digit_where_both_pincers_are_seen() {
        let board = board(&[
            (vec![cell(1, 1)], vec![3, 4, 5, 6, 7, 8, 9]),
            (vec![cell(1, 5)], vec![2, 4, 5, 6, 7, 8, 9]),
            (vec![cell(5, 1)], vec![1, 4, 5, 6, 7, 8, 9]),
        ]);
        let step = next_step(&board).unwrap();
        assert_eq!(step.technique, Technique::XYWing);
        assert_eq!(removed(&step), [(5, 5, 3)]);
    }

    #[test]
    fn no_step_when_no_technique_applies() {
        assert_eq!(next_step(&Board::new(Grid::empty())), None);
    }
}
