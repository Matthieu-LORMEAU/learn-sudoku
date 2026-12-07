# Learn Sudoku

**[learn-sudoku.org](https://learn-sudoku.org)**: play sudoku and learn to solve it with logic,
not guessing.

- **Play** puzzles from Easy to Expert, each graded by the hardest technique it needs. Notes,
  undo/redo, games saved in your browser, load and export in the standard 81-character format.
- **Teach me**: stuck? It finds the easiest technique that works on your grid (hidden single,
  pointing pair, naked and hidden pairs, X-Wing, XY-Wing, Swordfish...), explains it, then
  shows where it applies on the board.
- **Techniques**: every technique with an interactive example from a real puzzle.

Built with [l'Usine](https://github.com/Matthieu-LORMEAU/usine): a Rust and Angular template
made for writing code with an AI, with tests and checks catching its mistakes.

## Run it locally

You need [Docker](https://docs.docker.com/get-docker/).

```
docker compose up --build   # the app on http://localhost:8080
```

To work on it:

```
docker compose run --rm dev   # a shell with every tool and a database
just verify                   # tests and checks
just e2e                      # end-to-end tests
```
