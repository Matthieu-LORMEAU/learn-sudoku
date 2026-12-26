use app::sudoku::{Hint as DomainHint, HintError};
use axum::{Json, http::StatusCode};
use domain::sudoku::{
    Board, Cell, Difficulty, Digit, Grid, House as DomainHouse, HouseKind as DomainHouseKind,
    InvalidGrid, Notes, Technique as DomainTechnique,
};
use serde::{Deserialize, Serialize};
use tokio::sync::Semaphore;
use utoipa::{IntoParams, ToSchema};

use crate::{ApiError, ApiJson, ApiQuery, Problem};

#[derive(Debug, Clone, Copy, Deserialize, Serialize, ToSchema)]
#[serde(rename_all = "lowercase")]
pub enum Level {
    Easy,
    Medium,
    Hard,
    Expert,
}

impl From<Difficulty> for Level {
    fn from(difficulty: Difficulty) -> Self {
        match difficulty {
            Difficulty::Easy => Self::Easy,
            Difficulty::Medium => Self::Medium,
            Difficulty::Hard => Self::Hard,
            Difficulty::Expert => Self::Expert,
        }
    }
}

impl From<Level> for Difficulty {
    fn from(level: Level) -> Self {
        match level {
            Level::Easy => Self::Easy,
            Level::Medium => Self::Medium,
            Level::Hard => Self::Hard,
            Level::Expert => Self::Expert,
        }
    }
}

#[derive(Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct NewPuzzleQuery {
    difficulty: Level,
}

#[derive(Serialize, ToSchema)]
pub struct Puzzle {
    difficulty: Level,
    /// 81 values row by row, 0 for an empty cell.
    cells: Vec<u8>,
}

#[derive(Deserialize, ToSchema)]
pub struct PuzzleToGrade {
    /// The givens: 81 values row by row, 0 for an empty cell.
    cells: Vec<u8>,
}

#[derive(Serialize, ToSchema)]
pub struct Grade {
    /// No level when the puzzle needs more than the techniques taught here.
    difficulty: Option<Level>,
}

#[derive(Deserialize, ToSchema)]
pub struct HintRequest {
    /// The puzzle's givens: 81 values row by row, 0 for an empty cell.
    puzzle: Vec<u8>,
    /// The player's grid, givens included: 81 values, 0 for an empty cell.
    progress: Vec<u8>,
    /// The player's notes: none, or one list of digits per cell (empty for a cell without notes).
    #[serde(default)]
    notes: Vec<Vec<u8>>,
}

#[derive(Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub enum HintKind {
    /// A technique to learn and apply.
    Step,
    /// Digits or notes to fix before any technique makes sense.
    Mistake,
    /// No technique applies: the answer of one cell.
    Reveal,
}

#[derive(Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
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
    XyWing,
    Swordfish,
    Jellyfish,
}

impl From<DomainTechnique> for Technique {
    fn from(technique: DomainTechnique) -> Self {
        match technique {
            DomainTechnique::HiddenSingle => Self::HiddenSingle,
            DomainTechnique::NakedSingle => Self::NakedSingle,
            DomainTechnique::PointingCandidates => Self::PointingCandidates,
            DomainTechnique::BoxLineReduction => Self::BoxLineReduction,
            DomainTechnique::NakedPair => Self::NakedPair,
            DomainTechnique::HiddenPair => Self::HiddenPair,
            DomainTechnique::NakedTriple => Self::NakedTriple,
            DomainTechnique::HiddenTriple => Self::HiddenTriple,
            DomainTechnique::XWing => Self::XWing,
            DomainTechnique::NakedQuad => Self::NakedQuad,
            DomainTechnique::HiddenQuad => Self::HiddenQuad,
            DomainTechnique::XYWing => Self::XyWing,
            DomainTechnique::Swordfish => Self::Swordfish,
            DomainTechnique::Jellyfish => Self::Jellyfish,
        }
    }
}

#[derive(Serialize, ToSchema)]
#[serde(rename_all = "lowercase")]
pub enum HouseKind {
    Row,
    Column,
    Box,
}

#[derive(Serialize, ToSchema)]
pub struct House {
    kind: HouseKind,
    /// 0 to 8: top to bottom, left to right, boxes row by row.
    index: u8,
}

impl From<DomainHouse> for House {
    fn from(house: DomainHouse) -> Self {
        let kind = match house.kind {
            DomainHouseKind::Row => HouseKind::Row,
            DomainHouseKind::Column => HouseKind::Column,
            DomainHouseKind::Box => HouseKind::Box,
        };
        Self {
            kind,
            index: house.index,
        }
    }
}

/// A digit in a cell (0 to 80, row by row).
#[derive(Serialize, ToSchema)]
pub struct CellDigit {
    cell: u8,
    digit: u8,
}

fn cell_digits(list: &[(Cell, Digit)]) -> Vec<CellDigit> {
    list.iter().map(|&(c, d)| CellDigit::from((c, d))).collect()
}

impl From<(Cell, Digit)> for CellDigit {
    fn from((cell, digit): (Cell, Digit)) -> Self {
        Self {
            cell: cell.index(),
            digit: digit.get(),
        }
    }
}

/// A hint, as what to look at and what applying it changes. Cells are 0 to 80, row by row.
#[derive(Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct Hint {
    kind: HintKind,
    /// The technique, for a step.
    technique: Option<Technique>,
    /// This hint, in words.
    explanation: String,
    /// Rows, columns and boxes to look at.
    houses: Vec<House>,
    /// The candidates that make the pattern.
    pattern: Vec<CellDigit>,
    /// Placed digits the reasoning relies on.
    because: Vec<u8>,
    /// The digit to place, if any.
    placement: Option<CellDigit>,
    /// Candidates to remove.
    eliminations: Vec<CellDigit>,
    /// Cells whose digit must be cleared.
    clear: Vec<u8>,
    /// Notes to put back.
    add_notes: Vec<CellDigit>,
    /// For a step that reasons on candidates: the candidates of every cell it starts from (81
    /// lists, empty for a filled cell). Otherwise no lists.
    candidates: Vec<Vec<u8>>,
}

impl From<DomainHint> for Hint {
    fn from(hint: DomainHint) -> Self {
        let empty = Self {
            kind: HintKind::Mistake,
            technique: None,
            explanation: hint.explanation(),
            houses: vec![],
            pattern: vec![],
            because: vec![],
            placement: None,
            eliminations: vec![],
            clear: vec![],
            add_notes: vec![],
            candidates: vec![],
        };
        match hint {
            DomainHint::WrongDigits(wrong) => Self {
                clear: wrong.iter().map(|(c, _)| c.index()).collect(),
                ..empty
            },
            DomainHint::WrongNotes(missing) => Self {
                add_notes: cell_digits(&missing),
                ..empty
            },
            DomainHint::Reveal(cell, digit) => Self {
                kind: HintKind::Reveal,
                placement: Some((cell, digit).into()),
                ..empty
            },
            DomainHint::Step(step, board) => Self {
                kind: HintKind::Step,
                technique: Some(step.technique.into()),
                houses: step.houses.into_iter().map(House::from).collect(),
                pattern: cell_digits(&step.pattern),
                because: step.because.iter().map(|c| c.index()).collect(),
                placement: step.placement.map(CellDigit::from),
                eliminations: cell_digits(&step.eliminations),
                candidates: if step.technique.uses_candidates() {
                    candidates(&board)
                } else {
                    vec![]
                },
                ..empty
            },
        }
    }
}

fn candidates(board: &Board) -> Vec<Vec<u8>> {
    Cell::all()
        .map(|c| board.candidates(c).iter().map(Digit::get).collect())
        .collect()
}

fn unprocessable(error: impl ToString) -> ApiError {
    ApiError::new(StatusCode::UNPROCESSABLE_ENTITY, error.to_string())
}

impl From<InvalidGrid> for ApiError {
    fn from(e: InvalidGrid) -> Self {
        unprocessable(e)
    }
}

impl From<app::sudoku::NotOneSolution> for ApiError {
    fn from(e: app::sudoku::NotOneSolution) -> Self {
        unprocessable(e)
    }
}

impl From<HintError> for ApiError {
    fn from(e: HintError) -> Self {
        unprocessable(e)
    }
}

/// Solving and creating puzzles costs CPU: past this many at once, more would slow everyone.
static SOLVER_SLOTS: Semaphore = Semaphore::const_new(8);

/// Runs `work` off the async runtime, or answers 503 when every slot is taken. The slot is held
/// until the work ends, even if the request timed out: the work itself can't be interrupted.
async fn solve<T: Send + 'static>(
    slots: &'static Semaphore,
    work: impl FnOnce() -> T + Send + 'static,
) -> Result<T, ApiError> {
    let slot = slots.try_acquire().map_err(|_| {
        ApiError::new(
            StatusCode::SERVICE_UNAVAILABLE,
            "The server is busy. Please try again in a moment.",
        )
    })?;
    tokio::task::spawn_blocking(move || {
        let _slot = slot;
        work()
    })
    .await
    .map_err(ApiError::internal)
}

/// A new puzzle with exactly one solution, graded by the hardest technique it needs.
#[utoipa::path(get, path = "/puzzles", tag = "sudoku", params(NewPuzzleQuery),
    responses((status = 200, body = Puzzle), (status = 400, body = Problem)))]
pub async fn new_puzzle(
    ApiQuery(query): ApiQuery<NewPuzzleQuery>,
) -> Result<Json<Puzzle>, ApiError> {
    let grid = solve(&SOLVER_SLOTS, move || {
        app::sudoku::new_puzzle(query.difficulty.into())
    })
    .await?;
    Ok(Json(Puzzle {
        difficulty: query.difficulty,
        cells: grid.values(),
    }))
}

/// The level of a puzzle from elsewhere, if it has exactly one solution.
#[utoipa::path(post, path = "/puzzles/grade", tag = "sudoku", request_body = PuzzleToGrade,
    responses((status = 200, body = Grade),
        (status = 422, description = "Not a puzzle with one solution", body = Problem)))]
pub async fn grade_puzzle(ApiJson(body): ApiJson<PuzzleToGrade>) -> Result<Json<Grade>, ApiError> {
    let puzzle = Grid::parse(&body.cells)?;
    let difficulty = solve(&SOLVER_SLOTS, move || app::sudoku::grade(&puzzle)).await??;
    Ok(Json(Grade {
        difficulty: difficulty.map(Level::from),
    }))
}

/// "Teach me": the easiest next step from the player's grid, or the mistake to fix first.
#[utoipa::path(post, path = "/hints", tag = "sudoku", request_body = HintRequest,
    responses((status = 200, body = Hint),
        (status = 422, description = "Invalid grid, or already solved", body = Problem)))]
pub async fn get_hint(ApiJson(body): ApiJson<HintRequest>) -> Result<Json<Hint>, ApiError> {
    let puzzle = Grid::parse(&body.puzzle)?;
    let progress = Grid::parse(&body.progress)?;
    let notes = Notes::parse(&body.notes)?;
    let hint = solve(&SOLVER_SLOTS, move || {
        app::sudoku::hint(&puzzle, &progress, &notes)
    })
    .await??;
    Ok(Json(hint.into()))
}

#[cfg(test)]
mod tests {
    use std::sync::mpsc;

    use axum::response::IntoResponse;

    use super::*;

    #[tokio::test]
    async fn work_past_the_limit_is_a_503_until_a_slot_frees_up() {
        static ONE_SLOT: Semaphore = Semaphore::const_new(1);
        let (started, has_started) = tokio::sync::oneshot::channel();
        let (finish, wait) = mpsc::channel::<()>();
        let request = tokio::spawn(solve(&ONE_SLOT, move || {
            started.send(()).unwrap();
            wait.recv().unwrap();
        }));
        has_started.await.unwrap();

        // The visitor leaves (or the request times out), but the work goes on.
        request.abort();
        assert!(request.await.unwrap_err().is_cancelled());
        let refused = solve(&ONE_SLOT, || ()).await.unwrap_err();
        assert_eq!(
            refused.into_response().status(),
            StatusCode::SERVICE_UNAVAILABLE
        );

        finish.send(()).unwrap();
        drop(ONE_SLOT.acquire().await.unwrap());
        assert!(solve(&ONE_SLOT, || ()).await.is_ok());
    }
}
