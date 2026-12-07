use app::sudoku::{Hint as DomainHint, HintError};
use axum::{Json, http::StatusCode};
use domain::sudoku::{
    Board, Cell, Difficulty, Digit, Grid, House as DomainHouse, HouseKind as DomainHouseKind,
    InvalidGrid, Notes, Technique as DomainTechnique,
};
use serde::{Deserialize, Serialize};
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
pub struct HintRequest {
    /// The puzzle's givens: 81 values row by row, 0 for an empty cell.
    puzzle: Vec<u8>,
    /// The player's grid, givens included: 81 values, 0 for an empty cell.
    progress: Vec<u8>,
    /// The player's notes: none, or one list of digits per cell (empty for a cell without notes).
    #[serde(default)]
    notes: Vec<Vec<u8>>,
}

/// What the hint is about: a technique, a mistake to fix, or a revealed answer.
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
    /// Placed digits that aren't in the solution (`pattern`): clear them.
    WrongDigits,
    /// Notes missing the digit the solution needs (`pattern`): add them back.
    WrongNotes,
    /// No technique applies: `placement` is the answer of one cell.
    Reveal,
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

#[derive(Serialize, ToSchema)]
pub struct Hint {
    technique: Technique,
    /// This instance of the technique, in words.
    explanation: String,
    /// Rows, columns and boxes to look at.
    houses: Vec<House>,
    /// The candidates (or digits) that make the pattern.
    pattern: Vec<CellDigit>,
    /// The digit the step places, if it places one.
    placement: Option<CellDigit>,
    /// The candidates the step removes.
    eliminations: Vec<CellDigit>,
    /// The candidates of every cell the reasoning starts from (81 lists, empty for a filled
    /// cell); no lists when the hint isn't a technique.
    candidates: Vec<Vec<u8>>,
}

impl From<DomainHint> for Hint {
    fn from(hint: DomainHint) -> Self {
        let explanation = hint.explanation();
        let empty = Self {
            technique: Technique::Reveal,
            explanation,
            houses: vec![],
            pattern: vec![],
            placement: None,
            eliminations: vec![],
            candidates: vec![],
        };
        match hint {
            DomainHint::WrongDigits(wrong) => Self {
                technique: Technique::WrongDigits,
                pattern: cell_digits(&wrong),
                ..empty
            },
            DomainHint::WrongNotes(missing) => Self {
                technique: Technique::WrongNotes,
                pattern: cell_digits(&missing),
                ..empty
            },
            DomainHint::Reveal(cell, digit) => Self {
                pattern: cell_digits(&[(cell, digit)]),
                placement: Some((cell, digit).into()),
                ..empty
            },
            DomainHint::Step(step, board) => Self {
                technique: step.technique.into(),
                houses: step.houses.into_iter().map(House::from).collect(),
                pattern: cell_digits(&step.pattern),
                placement: step.placement.map(CellDigit::from),
                eliminations: cell_digits(&step.eliminations),
                candidates: candidates(&board),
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

impl From<HintError> for ApiError {
    fn from(e: HintError) -> Self {
        unprocessable(e)
    }
}

/// A new puzzle with exactly one solution, graded by the hardest technique it needs.
#[utoipa::path(get, path = "/puzzles", tag = "sudoku", params(NewPuzzleQuery),
    responses((status = 200, body = Puzzle), (status = 400, body = Problem)))]
pub async fn new_puzzle(
    ApiQuery(query): ApiQuery<NewPuzzleQuery>,
) -> Result<Json<Puzzle>, ApiError> {
    let grid =
        tokio::task::spawn_blocking(move || app::sudoku::new_puzzle(query.difficulty.into()))
            .await
            .map_err(ApiError::internal)?;
    Ok(Json(Puzzle {
        difficulty: query.difficulty,
        cells: grid.values(),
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
    let hint = tokio::task::spawn_blocking(move || app::sudoku::hint(&puzzle, &progress, &notes))
        .await
        .map_err(ApiError::internal)??;
    Ok(Json(hint.into()))
}
