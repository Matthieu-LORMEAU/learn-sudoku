//! Backtracking search: checks that a puzzle has exactly one solution and makes full grids.
//! Hints never use it to reason, only to know the answer (to spot a player's mistakes).

use super::{Cell, Digit, Digits, Grid, Rng};

/// The puzzle's only solution: `None` when it has none or several.
pub fn solution(puzzle: &Grid) -> Option<Grid> {
    let mut search = Search::new(puzzle)?;
    search.run(2, None);
    if search.count == 1 {
        search.first
    } else {
        None
    }
}

/// A random full, valid grid.
pub(super) fn random_full_grid(rng: &mut Rng) -> Option<Grid> {
    let mut search = Search::new(&Grid::empty())?;
    search.run(1, Some(rng));
    search.first
}

struct Search {
    grid: Grid,
    rows: [Digits; 9],
    cols: [Digits; 9],
    boxes: [Digits; 9],
    count: usize,
    first: Option<Grid>,
}

impl Search {
    /// `None` when a given is repeated in a house: no solution.
    fn new(puzzle: &Grid) -> Option<Self> {
        let mut search = Self {
            grid: Grid::empty(),
            rows: [Digits::NONE; 9],
            cols: [Digits::NONE; 9],
            boxes: [Digits::NONE; 9],
            count: 0,
            first: None,
        };
        for cell in Cell::all() {
            if let Some(digit) = puzzle.get(cell) {
                if !search.free(cell).contains(digit) {
                    return None;
                }
                search.set(cell, Some(digit));
            }
        }
        Some(search)
    }

    fn free(&self, cell: Cell) -> Digits {
        let at = |set: &[Digits; 9], i: u8| set.get(usize::from(i)).copied().unwrap_or_default();
        Digits::ALL.without(
            at(&self.rows, cell.row())
                .union(at(&self.cols, cell.col()))
                .union(at(&self.boxes, cell.box_index())),
        )
    }

    fn set(&mut self, cell: Cell, digit: Option<Digit>) {
        let Some(changed) = digit.or(self.grid.get(cell)) else {
            return;
        };
        self.grid.set(cell, digit);
        for set in [
            self.rows.get_mut(usize::from(cell.row())),
            self.cols.get_mut(usize::from(cell.col())),
            self.boxes.get_mut(usize::from(cell.box_index())),
        ]
        .into_iter()
        .flatten()
        {
            if digit.is_some() {
                set.insert(changed);
            } else {
                set.remove(changed);
            }
        }
    }

    fn run(&mut self, limit: usize, mut rng: Option<&mut Rng>) {
        if self.count >= limit {
            return;
        }
        // The empty cell with the fewest options keeps the search tree small.
        let mut fewest: Option<(Cell, usize)> = None;
        for cell in Cell::all().filter(|c| self.grid.get(*c).is_none()) {
            let options = self.free(cell).len();
            if fewest.is_none_or(|(_, least)| options < least) {
                fewest = Some((cell, options));
                if options <= 1 {
                    break;
                }
            }
        }
        let Some((cell, _)) = fewest else {
            self.count += 1;
            if self.first.is_none() {
                self.first = Some(self.grid.clone());
            }
            return;
        };
        let mut digits: Vec<Digit> = self.free(cell).iter().collect();
        if let Some(rng) = rng.as_deref_mut() {
            rng.shuffle(&mut digits);
        }
        for digit in digits {
            self.set(cell, Some(digit));
            self.run(limit, rng.as_deref_mut());
            self.set(cell, None);
            if self.count >= limit {
                return;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::sudoku::tests::grid;

    const PUZZLE: &str = "
        53..7.... 6..195... .98....6.
        8...6...3 4..8.3..1 7...2...6
        .6....28. ...419..5 ....8..79";

    const SOLVED: &str = "
        534678912 672195348 198342567
        859761423 426853791 713924856
        961537284 287419635 345286179";

    #[test]
    fn a_puzzle_with_one_solution_is_solved() {
        assert_eq!(solution(&grid(PUZZLE)), Some(grid(SOLVED)));
    }

    #[test]
    fn a_puzzle_with_several_solutions_has_no_single_solution() {
        assert_eq!(solution(&Grid::empty()), None);
    }

    #[test]
    fn a_puzzle_repeating_a_given_has_no_solution() {
        let mut values = [0; 81];
        values[0] = 5;
        values[1] = 5;
        assert_eq!(solution(&Grid::parse(&values).unwrap()), None);
    }

    #[test]
    fn a_random_full_grid_is_valid_and_depends_on_the_seed() {
        let first = random_full_grid(&mut Rng::new(1)).unwrap();
        assert_eq!(first.filled(), 81);
        assert_eq!(solution(&first), Some(first.clone()));
        assert_ne!(random_full_grid(&mut Rng::new(2)), Some(first));
    }
}
