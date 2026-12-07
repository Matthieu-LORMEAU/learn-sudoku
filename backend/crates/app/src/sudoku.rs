use std::hash::{BuildHasher, RandomState};

use domain::sudoku::{Difficulty, Grid, generate, solution};
pub use domain::sudoku::{Hint, HintError, hint};

#[derive(Debug, thiserror::Error, PartialEq, Eq)]
#[error("this puzzle doesn't have exactly one solution")]
pub struct NotOneSolution;

/// The level of a puzzle from elsewhere: `None` when it needs more than the techniques taught.
pub fn grade(puzzle: &Grid) -> Result<Option<Difficulty>, NotOneSolution> {
    solution(puzzle).ok_or(NotOneSolution)?;
    Ok(domain::sudoku::grade(puzzle))
}

/// A new random puzzle. Takes up to a second or two for the hardest levels: run it off the
/// async runtime.
pub fn new_puzzle(difficulty: Difficulty) -> Grid {
    // RandomState is seeded randomly by the OS: a random seed without a random-number crate.
    generate(difficulty, RandomState::new().hash_one(0_u8))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn each_new_puzzle_is_different() {
        assert_ne!(new_puzzle(Difficulty::Easy), new_puzzle(Difficulty::Easy));
    }
}
