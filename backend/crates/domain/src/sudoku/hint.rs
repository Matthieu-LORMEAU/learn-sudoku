//! "Teach me": the next thing a player should look at, from where they are.

use thiserror::Error;

use super::{
    Board, Cell, Digit, Grid, Notes, list,
    solve::solution,
    techniques::{Step, next_step},
};

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Hint {
    /// Placed digits the solution doesn't have: nothing else makes sense until they go.
    WrongDigits(Vec<(Cell, Digit)>),
    /// Candidates the player's notes dropped though the solution needs them.
    WrongNotes(Vec<(Cell, Digit)>),
    /// The easiest technique that applies, and the candidates it reasons on.
    Step(Step, Box<Board>),
    /// No technique here applies: the answer of one cell.
    Reveal(Cell, Digit),
}

impl Hint {
    pub fn explanation(&self) -> String {
        match self {
            Self::WrongDigits(wrong) => {
                let cells: Vec<Cell> = wrong.iter().map(|(c, _)| *c).collect();
                let (verb, pronoun) = if cells.len() == 1 {
                    ("holds", "it")
                } else {
                    ("hold", "them")
                };
                format!(
                    "{} {verb} a digit that isn't in the solution. Clear {pronoun}, then ask \
                     again: every next step builds on the digits already placed.",
                    list(&cells)
                )
            }
            Self::WrongNotes(missing) => {
                let parts: Vec<String> =
                    missing.iter().map(|(c, d)| format!("{d} in {c}")).collect();
                format!(
                    "Your notes rule out {}, but the solution needs it. Notes must keep every \
                     digit that is still possible: put it back.",
                    list(&parts)
                )
            }
            Self::Step(step, _) => step.explanation.clone(),
            Self::Reveal(cell, digit) => format!(
                "None of the techniques taught here applies at this point. The answer of {cell} \
                 is {digit}: with it placed, the techniques work again."
            ),
        }
    }
}

#[derive(Debug, Error, PartialEq, Eq)]
pub enum HintError {
    #[error("this puzzle doesn't have exactly one solution")]
    NotOneSolution,
    #[error("the grid must keep every given of the puzzle")]
    GivensChanged,
    #[error("the puzzle is already solved")]
    Solved,
}

/// The hint for a player who reached `progress` on `puzzle`, with these notes (a cell
/// without notes counts every digit its row, column and box allow).
pub fn hint(puzzle: &Grid, progress: &Grid, notes: &Notes) -> Result<Hint, HintError> {
    let solved = solution(puzzle).ok_or(HintError::NotOneSolution)?;
    let answer = |cell: Cell| solved.get(cell).ok_or(HintError::NotOneSolution);
    if Cell::all().any(|c| puzzle.get(c).is_some() && puzzle.get(c) != progress.get(c)) {
        return Err(HintError::GivensChanged);
    }
    let wrong: Vec<(Cell, Digit)> = Cell::all()
        .filter_map(|c| progress.get(c).map(|d| (c, d)))
        .filter(|(c, d)| solved.get(*c) != Some(*d))
        .collect();
    if !wrong.is_empty() {
        return Ok(Hint::WrongDigits(wrong));
    }
    if progress.filled() == 81 {
        return Err(HintError::Solved);
    }
    let mut board = Board::new(progress.clone());
    board.restrict(notes);
    let mut missing = Vec::new();
    for cell in board.empty_cells() {
        let digit = answer(cell)?;
        if !board.candidates(cell).contains(digit) {
            missing.push((cell, digit));
        }
    }
    if !missing.is_empty() {
        return Ok(Hint::WrongNotes(missing));
    }
    if let Some(step) = next_step(&board) {
        return Ok(Hint::Step(step, Box::new(board)));
    }
    let cell = board
        .empty_cells()
        .min_by_key(|c| board.candidates(*c).len())
        .ok_or(HintError::Solved)?;
    Ok(Hint::Reveal(cell, answer(cell)?))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::sudoku::{
        Digits, Technique,
        tests::{cell, digit, grid},
    };

    const PUZZLE: &str = "
        53..7.... 6..195... .98....6.
        8...6...3 4..8.3..1 7...2...6
        .6....28. ...419..5 ....8..79";

    /// Beyond every technique taught here.
    const AI_ESCARGOT: &str =
        "1....7.9..3..2...8..96..5....53..9...1..8...26....4...3......1..4......7..7...3..";

    fn hint_for(progress: &Grid) -> Result<Hint, HintError> {
        hint(&grid(PUZZLE), progress, &Notes::none())
    }

    #[test]
    fn the_first_hint_is_the_easiest_technique() {
        let Hint::Step(step, board) = hint_for(&grid(PUZZLE)).unwrap() else {
            panic!("expected a step");
        };
        assert_eq!(step.technique, Technique::HiddenSingle);
        assert!(board.candidates(cell(1, 3)).contains(digit(4)));
    }

    #[test]
    fn a_wrong_digit_is_pointed_out_first() {
        let mut progress = grid(PUZZLE);
        progress.set(cell(1, 3), Some(digit(1)));
        assert_eq!(
            hint_for(&progress),
            Ok(Hint::WrongDigits(vec![(cell(1, 3), digit(1))]))
        );
    }

    #[test]
    fn notes_that_drop_the_answer_are_pointed_out() {
        let mut notes = Notes::none();
        notes.set(
            cell(1, 3),
            [digit(1), digit(2)].into_iter().collect::<Digits>(),
        );
        assert_eq!(
            hint(&grid(PUZZLE), &grid(PUZZLE), &notes),
            Ok(Hint::WrongNotes(vec![(cell(1, 3), digit(4))]))
        );
    }

    #[test]
    fn changed_givens_are_rejected() {
        let mut progress = grid(PUZZLE);
        progress.set(cell(1, 1), None);
        assert_eq!(hint_for(&progress), Err(HintError::GivensChanged));
    }

    #[test]
    fn a_puzzle_without_one_solution_is_rejected() {
        assert_eq!(
            hint(&Grid::empty(), &Grid::empty(), &Notes::none()),
            Err(HintError::NotOneSolution)
        );
    }

    #[test]
    fn a_solved_grid_gets_no_hint() {
        let solved = solution(&grid(PUZZLE)).unwrap();
        assert_eq!(hint_for(&solved), Err(HintError::Solved));
    }

    /// Following every hint, the reveals included, solves even a puzzle beyond the techniques.
    #[test]
    fn following_the_hints_solves_any_puzzle() {
        let puzzle = grid(AI_ESCARGOT);
        let mut progress = puzzle.clone();
        let mut notes = Notes::none();
        let mut revealed = 0;
        for _ in 0..500 {
            match hint(&puzzle, &progress, &notes) {
                Ok(Hint::Step(step, mut board)) => {
                    board.apply(&step);
                    progress = board.grid().clone();
                    for c in Cell::all() {
                        notes.set(c, board.candidates(c));
                    }
                }
                Ok(Hint::Reveal(cell, digit)) => {
                    revealed += 1;
                    progress.set(cell, Some(digit));
                    notes.set(cell, Digits::NONE);
                    for c in Cell::all().filter(|c| c.sees(cell)) {
                        let mut digits = notes.get(c);
                        digits.remove(digit);
                        notes.set(c, digits);
                    }
                }
                Err(HintError::Solved) => break,
                other => panic!("unexpected {other:?}"),
            }
        }
        assert_eq!(Some(progress), solution(&puzzle));
        assert!(revealed > 0);
    }
}
