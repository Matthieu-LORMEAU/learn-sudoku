//! New puzzles, graded by the hardest technique a person needs to solve them.

use super::{
    Board, Cell, Grid, Rng, solve,
    techniques::{Technique, next_step_among},
};

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub enum Difficulty {
    Easy,
    Medium,
    Hard,
    Expert,
}

impl Technique {
    pub fn difficulty(self) -> Difficulty {
        match self {
            Self::HiddenSingle | Self::NakedSingle => Difficulty::Easy,
            Self::PointingCandidates
            | Self::BoxLineReduction
            | Self::NakedPair
            | Self::HiddenPair => Difficulty::Medium,
            Self::NakedTriple
            | Self::HiddenTriple
            | Self::XWing
            | Self::NakedQuad
            | Self::HiddenQuad => Difficulty::Hard,
            Self::XYWing | Self::Swordfish | Self::Jellyfish => Difficulty::Expert,
        }
    }
}

/// Easy puzzles keep more givens: fewer cells to find, more ways to find each.
const EASY_MIN_GIVENS: usize = 36;
/// Each attempt carves a new full grid. Hard needs the most: few puzzles need an X-Wing or a
/// triple and nothing harder (about 1 attempt in 200, under 1.5 s in a release build).
const ATTEMPTS: usize = 1000;

/// The level of the hardest technique needed when solving the easiest way at each step;
/// `None` when these techniques can't solve the puzzle.
pub fn grade(puzzle: &Grid) -> Option<Difficulty> {
    grade_within(puzzle, Difficulty::Expert)
}

/// Like `grade`, with only the techniques up to `max`.
fn grade_within(puzzle: &Grid, max: Difficulty) -> Option<Difficulty> {
    let mut board = Board::new(puzzle.clone());
    let mut hardest = Difficulty::Easy;
    while !board.is_solved() {
        let step = next_step_among(&board, |t| t.difficulty() <= max)?;
        hardest = hardest.max(step.technique.difficulty());
        board.apply(&step);
    }
    Some(hardest)
}

/// A puzzle with one solution, symmetric givens, that needs a technique of `difficulty` and
/// none harder. The same seed gives the same puzzle. If no attempt reaches the level, the
/// hardest one found below it.
pub fn generate(difficulty: Difficulty, seed: u64) -> Grid {
    let mut rng = Rng::new(seed);
    let mut best: Option<(Difficulty, Grid)> = None;
    for _ in 0..ATTEMPTS {
        let Some(full) = solve::random_full_grid(&mut rng) else {
            continue;
        };
        let (puzzle, level) = carve(&full, difficulty, &mut rng);
        if level == difficulty {
            return puzzle;
        }
        if best.as_ref().is_none_or(|(found, _)| level > *found) {
            best = Some((level, puzzle));
        }
    }
    best.map_or_else(Grid::empty, |(_, puzzle)| puzzle)
}

/// Empties cells (with their mirror cell) in random order while the puzzle keeps one
/// solution and stays solvable with the techniques of `difficulty`; returns it with its level.
fn carve(full: &Grid, difficulty: Difficulty, rng: &mut Rng) -> (Grid, Difficulty) {
    let min_givens = if difficulty == Difficulty::Easy {
        EASY_MIN_GIVENS
    } else {
        0
    };
    let mut puzzle = full.clone();
    let mut level = Difficulty::Easy;
    let mut cells: Vec<Cell> = Cell::all().filter(|c| c.index() <= 40).collect();
    rng.shuffle(&mut cells);
    for cell in cells {
        let mut fewer = puzzle.clone();
        fewer.set(cell, None);
        fewer.set(cell.opposite(), None);
        if fewer.filled() < min_givens || solve::solution(&fewer).is_none() {
            continue;
        }
        if let Some(graded) = grade_within(&fewer, difficulty) {
            puzzle = fewer;
            level = graded;
        }
    }
    (puzzle, level)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::sudoku::{next_step, solution};

    fn check_generated(difficulty: Difficulty, seed: u64) {
        let puzzle = generate(difficulty, seed);
        assert!(
            solution(&puzzle).is_some(),
            "{difficulty:?}: not one solution"
        );
        assert_eq!(grade(&puzzle), Some(difficulty));
        for cell in Cell::all() {
            assert_eq!(
                puzzle.get(cell).is_some(),
                puzzle.get(cell.opposite()).is_some()
            );
        }
    }

    #[test]
    fn easy_puzzles_need_only_singles() {
        check_generated(Difficulty::Easy, 1);
    }

    #[test]
    fn medium_puzzles_need_pairs_or_locked_candidates() {
        check_generated(Difficulty::Medium, 1);
    }

    #[test]
    fn hard_puzzles_need_triples_quads_or_x_wings() {
        check_generated(Difficulty::Hard, 1);
    }

    #[test]
    fn expert_puzzles_need_xy_wings_or_bigger_fish() {
        check_generated(Difficulty::Expert, 1);
    }

    #[test]
    fn easy_puzzles_keep_enough_givens() {
        assert!(generate(Difficulty::Easy, 7).filled() >= EASY_MIN_GIVENS);
    }

    #[test]
    fn the_same_seed_gives_the_same_puzzle() {
        assert_eq!(
            generate(Difficulty::Medium, 42),
            generate(Difficulty::Medium, 42)
        );
    }

    /// Every technique is sound: following the steps never contradicts the solution.
    #[test]
    fn steps_never_contradict_the_solution() {
        for (seed, difficulty) in (10..14).zip([
            Difficulty::Easy,
            Difficulty::Medium,
            Difficulty::Hard,
            Difficulty::Expert,
        ]) {
            let puzzle = generate(difficulty, seed);
            let solved = solution(&puzzle).unwrap();
            let mut board = Board::new(puzzle);
            while let Some(step) = next_step(&board) {
                if let Some((cell, digit)) = step.placement {
                    assert_eq!(solved.get(cell), Some(digit), "{step:?}");
                }
                for (cell, digit) in &step.eliminations {
                    assert_ne!(solved.get(*cell), Some(*digit), "{step:?}");
                }
                board.apply(&step);
            }
            assert_eq!(board.grid(), &solved);
        }
    }
}
