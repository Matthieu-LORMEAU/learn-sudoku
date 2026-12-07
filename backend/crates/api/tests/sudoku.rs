//! HTTP contract of the game: new puzzles and "teach me" hints.
#![expect(
    clippy::unwrap_used,
    reason = "test helpers should panic on unexpected input"
)]

use api::AppState;
use axum::{
    Router,
    body::Body,
    http::{Method, Request, StatusCode, header},
    response::Response,
};
use serde_json::{Value, json};
use sqlx::PgPool;
use tower::ServiceExt;

const PUZZLE: &str =
    "530070000600195000098000060800060003400803001700020006060000280000419005000080079";

fn app(pool: PgPool) -> Router {
    api::router(AppState { pool })
}

fn cells(text: &str) -> Vec<u8> {
    text.bytes().map(|b| b - b'0').collect()
}

async fn send(pool: PgPool, method: Method, uri: &str, body: Option<Value>) -> Response {
    let request = Request::builder()
        .method(method)
        .uri(uri)
        .header(header::CONTENT_TYPE, "application/json")
        .body(body.map_or_else(Body::empty, |b| Body::from(b.to_string())))
        .unwrap();
    app(pool).oneshot(request).await.unwrap()
}

async fn json_body(response: Response) -> Value {
    let bytes = axum::body::to_bytes(response.into_body(), 1 << 20)
        .await
        .unwrap();
    serde_json::from_slice(&bytes).unwrap()
}

async fn hint(pool: PgPool, progress: &[u8]) -> Response {
    let body = json!({ "puzzle": cells(PUZZLE), "progress": progress });
    send(pool, Method::POST, "/api/hints", Some(body)).await
}

fn assert_problem(response: &Response, status: StatusCode) {
    assert_eq!(response.status(), status);
    assert_eq!(
        response.headers()[header::CONTENT_TYPE],
        "application/problem+json"
    );
}

#[sqlx::test(migrator = "app::MIGRATOR")]
async fn a_new_puzzle_has_81_cells_at_the_asked_level(pool: PgPool) {
    let response = send(pool, Method::GET, "/api/puzzles?difficulty=easy", None).await;
    assert_eq!(response.status(), StatusCode::OK);
    let puzzle = json_body(response).await;
    assert_eq!(puzzle["difficulty"], "easy");
    let values = puzzle["cells"].as_array().unwrap();
    assert_eq!(values.len(), 81);
    assert!(values.iter().any(|v| v == 0));
}

#[sqlx::test(migrator = "app::MIGRATOR")]
async fn an_unknown_level_is_a_400_problem(pool: PgPool) {
    let response = send(pool, Method::GET, "/api/puzzles?difficulty=insane", None).await;
    assert_problem(&response, StatusCode::BAD_REQUEST);
}

#[sqlx::test(migrator = "app::MIGRATOR")]
async fn a_hint_names_the_technique_and_shows_where(pool: PgPool) {
    let response = hint(pool, &cells(PUZZLE)).await;
    assert_eq!(response.status(), StatusCode::OK);
    let hint = json_body(response).await;
    assert_eq!(hint["kind"], "step");
    assert_eq!(hint["technique"], "hiddenSingle");
    assert!(hint["explanation"].as_str().unwrap().contains("must be"));
    assert!(hint["placement"]["cell"].is_u64());
    assert_eq!(hint["houses"].as_array().unwrap().len(), 1);
    assert!(!hint["because"].as_array().unwrap().is_empty());
}

#[sqlx::test(migrator = "app::MIGRATOR")]
async fn a_wrong_digit_is_the_hint(pool: PgPool) {
    let mut progress = cells(PUZZLE);
    progress[2] = 1;
    let hint = json_body(hint(pool, &progress).await).await;
    assert_eq!(hint["kind"], "mistake");
    assert_eq!(hint["clear"], json!([2]));
}

#[sqlx::test(migrator = "app::MIGRATOR")]
async fn a_malformed_grid_is_a_422_problem(pool: PgPool) {
    let response = hint(pool, &[0; 80]).await;
    assert_problem(&response, StatusCode::UNPROCESSABLE_ENTITY);
    assert!(json_body(response).await["detail"].is_string());
}

#[sqlx::test(migrator = "app::MIGRATOR")]
async fn a_puzzle_without_one_solution_is_a_422_problem(pool: PgPool) {
    let empty = vec![0_u8; 81];
    let body = json!({ "puzzle": empty, "progress": empty });
    let response = send(pool, Method::POST, "/api/hints", Some(body)).await;
    assert_problem(&response, StatusCode::UNPROCESSABLE_ENTITY);
}

#[sqlx::test(migrator = "app::MIGRATOR")]
async fn a_loaded_puzzle_is_graded(pool: PgPool) {
    let body = json!({ "cells": cells(PUZZLE) });
    let response = send(pool, Method::POST, "/api/puzzles/grade", Some(body)).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await["difficulty"], "easy");
}

#[sqlx::test(migrator = "app::MIGRATOR")]
async fn a_puzzle_beyond_the_techniques_has_no_level(pool: PgPool) {
    let escargot =
        cells("100007090030020008009600500005300900010080002600004000300000010040000007007000300");
    let body = json!({ "cells": escargot });
    let response = send(pool, Method::POST, "/api/puzzles/grade", Some(body)).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await["difficulty"], Value::Null);
}

#[sqlx::test(migrator = "app::MIGRATOR")]
async fn a_loaded_puzzle_without_one_solution_is_a_422_problem(pool: PgPool) {
    let body = json!({ "cells": vec![0_u8; 81] });
    let response = send(pool, Method::POST, "/api/puzzles/grade", Some(body)).await;
    assert_problem(&response, StatusCode::UNPROCESSABLE_ENTITY);
}
