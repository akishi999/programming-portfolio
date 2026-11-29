const API_URL = "https://threeinarow-api.onrender.com/threeinarow/sample";

let puzzleData;
let playerBoard = [];
let fixedBoard = [];
let solutionBoard = [];

const getPuzzle = async () => {
    const response = await fetch(API_URL);
    puzzleData = await response.json();

    console.log(puzzleData);
    console.log(JSON.stringify(puzzleData, null, 2));

    const rows = puzzleData.rows.length;
    const cols = puzzleData.rows[0].length;

    playerBoard = puzzleData.rows.map(row =>
        row.map(cell => cell.currentState)
    );
    fixedBoard = puzzleData.rows.map(row =>
        row.map(cell => !cell.canToggle)
    );
    solutionBoard = puzzleData.rows.map(row =>
        row.map(cell => cell.correctState)
    );

    console.log("Solution Board:");
    console.table(solutionBoard);

    console.log("Fixed Board:");
    console.table(fixedBoard);

    console.log("Player Board:");
    console.table(playerBoard);

    createGrid(rows, cols);
};

getPuzzle();

const countFilledCells = () =>
    playerBoard
        .map(row => row.filter(cell => cell !== 0))
        .reduce((total, row) => total + row.length, 0);

const getFilledCells = () =>
    playerBoard
        .map((row, rowIndex) =>
            row.map((cell, colIndex) => ({
                row: rowIndex,
                col: colIndex,
                value: cell
            }))
        )
        .reduce((allCells, row) => allCells.concat(row), [])
        .filter(cell => cell.value !== 0);

const compareBoards = () =>
    playerBoard
        .map((row, rowIndex) =>
            row.map((cell, colIndex) => ({
                row: rowIndex,
                col: colIndex,
                player: cell,
                answer: solutionBoard[rowIndex][colIndex]
            }))
        )
        .reduce((allCells, row) => allCells.concat(row), [])
        .filter(cell => cell.player !== 0 && cell.player !== cell.answer);

const updateBoard = () => {
    console.clear();

    console.log("Current Player Board:");
    console.table(playerBoard);

    const filledCells = countFilledCells();
    console.log("Filled Cells:", filledCells);

    const progressEl = document.getElementById("progress");
    if (progressEl) {
        progressEl.textContent = `Filled Cells: ${filledCells}`;
    }

    console.log("Filled Cell Details:");
    console.table(getFilledCells());
};

const createGrid = (rows, cols) => {
    const gameEl = document.getElementById("game");
    gameEl.textContent = "";

    const table = document.createElement("table");

    for (let i = 0; i < rows; i++) {
        const tr = document.createElement("tr");

        for (let j = 0; j < cols; j++) {
            const td = document.createElement("td");
            const startState = playerBoard[i][j];

            td.dataset.row = i;
            td.dataset.col = j;
            td.textContent = startState;
            td.className = `state-${startState}${fixedBoard[i][j] ? " locked" : ""}`;

            td.addEventListener("click", () => {
                const isFixed = fixedBoard[i][j];
                const canEdit = !isFixed;

                canEdit && (playerBoard[i][j] = (playerBoard[i][j] + 1) % 3);

                td.textContent = playerBoard[i][j];
                td.className = `state-${playerBoard[i][j]}${isFixed ? " locked" : ""}`;

                updateBoard();
                updateErrorDisplay();
            });

            tr.appendChild(td);
        }

        table.appendChild(tr);
    }

    gameEl.appendChild(table);
};

const updateErrorDisplay = () => {
    document.querySelectorAll("#game td")
        .forEach(td => td.classList.remove("error-cell"));

    if (!showErrors.checked) return;

    compareBoards().forEach(cell => {
        const td = document.querySelector(
            `[data-row="${cell.row}"][data-col="${cell.col}"]`
        );
        if (td) td.classList.add("error-cell");
    });
};

const checkPuzzle = () => {
    const wrongCells = compareBoards();
    const emptyCount = playerBoard.length * playerBoard[0].length - countFilledCells();
    const statusEl = document.getElementById("status") || document.getElementById("message");

    console.log("Wrong Cells:", wrongCells);

    if (wrongCells.length > 0) {
        statusEl.textContent = "Something is wrong";
    } else if (emptyCount > 0) {
        statusEl.textContent = "So far so good";
    } else {
        statusEl.textContent = "You did it!!";
    }
};

document.getElementById("checkButton")
    .addEventListener("click", checkPuzzle);

const showErrors = document.getElementById("showErrors");

showErrors.addEventListener("change", updateErrorDisplay);