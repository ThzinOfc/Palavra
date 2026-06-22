// ===============================
// LÓGICA DO QUARTETO
// ===============================

// Sorteia 4 palavras garantindo que não se repitam
let randomWords = [];
while (randomWords.length < 4) {
    let word = targetWords[Math.floor(Math.random() * targetWords.length)];
    if (!randomWords.includes(word)) {
        randomWords.push(word);
    }
}

const targetWordsQuarteto = randomWords;
const maxGuesses = 9; // Quarteto tem 9 tentativas!

let currentGuess = ["", "", "", "", ""];
let currentRow = 0;
let currentCol = 0;
let isAnimating = false;

// Controle de vitória para os 4 tabuleiros
let solvedBoards = [false, false, false, false]; 

const boards = [
    document.getElementById("board-1"),
    document.getElementById("board-2"),
    document.getElementById("board-3"),
    document.getElementById("board-4")
];
const keyboard = document.getElementById("keyboard");

// Cria os 4 tabuleiros
function initializeBoards() {
    boards.forEach((board, bIndex) => {
        if (!board) return;
        for (let i = 0; i < maxGuesses; i++) {
            let row = document.createElement("div");
            row.className = "row";
            for (let j = 0; j < 5; j++) {
                let tile = document.createElement("div");
                tile.className = "tile";
                tile.id = `tile-${bIndex + 1}-${i}-${j}`;
                
                tile.addEventListener("click", () => {
                    if (i === currentRow && !isAnimating && !solvedBoards[bIndex]) {
                        currentCol = j;
                        updateBoards();
                    }
                });
                row.appendChild(tile);
            }
            board.appendChild(row);
        }
    });
    updateBoards();
}

function initializeKeyboard() {
    const keys = [
        ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
        ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
        ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
    ];

    keys.forEach(row => {
        let keyboardRow = document.createElement("div");
        keyboardRow.className = "keyboard-row";
        row.forEach(key => {
            let button = document.createElement("button");
            button.className = "key";
            if (key === "ENTER" || key === "BACKSPACE") button.classList.add("wide");
            button.innerText = key === "BACKSPACE" ? "⌫" : key;
            button.id = `key-${key}`;
            button.addEventListener("click", () => handleInput(key));
            keyboardRow.appendChild(button);
        });
        keyboard.appendChild(keyboardRow);
    });
}

function handleInput(key) {
    let allSolved = solvedBoards[0] && solvedBoards[1] && solvedBoards[2] && solvedBoards[3];
    if (isAnimating || currentRow >= maxGuesses || allSolved) return;

    if (key === "ENTER" || key === "Enter") {
        if (!currentGuess.includes("")) {
            let word = currentGuess.join("");
            if (validWords.includes(word)) {
                checkGuess();
            } else {
                showMessage("Palavra não reconhecida");
            }
        } else {
            showMessage("A palavra precisa ter 5 letras!");
        }
    } else if (key === "BACKSPACE" || key === "Backspace") {
        if (currentGuess[currentCol] !== "") {
            currentGuess[currentCol] = "";
        } else if (currentCol > 0) {
            currentCol--;
            currentGuess[currentCol] = "";
        }
        updateBoards();
    } else if (/^[a-zA-Z]$/.test(key)) {
        currentGuess[currentCol] = key.toUpperCase();
        let nextEmpty = currentGuess.indexOf("");
        if (nextEmpty !== -1) {
            currentCol = nextEmpty;
        } else if (currentCol < 4) {
            currentCol++;
        }
        updateBoards();
    }
}

document.addEventListener("keydown", (e) => handleInput(e.key));

function updateBoards() {
    for (let j = 0; j < 5; j++) {
        for (let b = 0; b < 4; b++) {
            if (!solvedBoards[b]) {
                let tile = document.getElementById(`tile-${b + 1}-${currentRow}-${j}`);
                if (tile) {
                    tile.innerText = currentGuess[j];
                    tile.classList.toggle("selected", j === currentCol && !isAnimating);
                }
            }
        }
    }
}

function checkGuess() {
    isAnimating = true;
    let word = currentGuess.join("");
    let animationPromises = [];

    for (let b = 0; b < 4; b++) {
        for (let j = 0; j < 5; j++) {
            let t = document.getElementById(`tile-${b + 1}-${currentRow}-${j}`);
            if(t) t.classList.remove("selected");
        }
        if (!solvedBoards[b]) {
            animationPromises.push(animateBoard(b + 1, word, targetWordsQuarteto[b]));
        }
    }

    Promise.all(animationPromises).then(() => {
        for (let b = 0; b < 4; b++) {
            if (word === targetWordsQuarteto[b]) solvedBoards[b] = true;
        }

        let allSolved = solvedBoards[0] && solvedBoards[1] && solvedBoards[2] && solvedBoards[3];

        if (allSolved) {
            showMessage("Fantástico! Você resolveu o Quarteto!", true);
        } else {
            currentRow++;
            if (currentRow === maxGuesses) {
                showMessage(`Palavras: ${targetWordsQuarteto.join(", ")}`, true);
            } else {
                currentGuess = ["", "", "", "", ""];
                currentCol = 0;
                updateBoards();
            }
        }
        isAnimating = false;
    });
}

function animateBoard(boardNum, guessWord, targetWordStr) {
    return new Promise(resolve => {
        let targetArray = targetWordStr.split("");
        let guessArray = guessWord.split("");
        let statusArray = ["absent", "absent", "absent", "absent", "absent"];

        for (let j = 0; j < 5; j++) {
            if (guessArray[j] === targetArray[j]) {
                statusArray[j] = "correct";
                targetArray[j] = null;
            }
        }

        for (let j = 0; j < 5; j++) {
            if (statusArray[j] !== "correct" && targetArray.includes(guessArray[j])) {
                statusArray[j] = "present";
                targetArray[targetArray.indexOf(guessArray[j])] = null;
            }
        }

        for (let j = 0; j < 5; j++) {
            setTimeout(() => {
                let tile = document.getElementById(`tile-${boardNum}-${currentRow}-${j}`);
                if (tile) {
                    tile.classList.add("flip");
                    setTimeout(() => {
                        tile.classList.add(statusArray[j]);
                        updateKeyboardColor(guessArray[j], statusArray[j]);
                    }, 250);
                }
                if (j === 4) setTimeout(resolve, 300); 
            }, j * 300);
        }
    });
}

function updateKeyboardColor(letter, status) {
    let key = document.getElementById(`key-${letter}`);
    if (!key) return;
    if (key.classList.contains("correct")) return;
    if (key.classList.contains("present") && status === "absent") return;
    key.classList.remove("present", "absent");
    key.classList.add(status);
}

function showMessage(msg, permanent = false) {
    let container = document.getElementById("message-container");
    if(!container) return; 
    
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerText = msg;
    container.appendChild(toast);

    if (!permanent) {
        setTimeout(() => {
            toast.style.opacity = "0";
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
}

// ===============================
// LÓGICA DOS MENUS (MODAIS)
// ===============================
const btnHelp = document.getElementById("btn-help");
const btnInfo = document.getElementById("btn-info");
const btnStats = document.getElementById("btn-stats");
const btnSettings = document.getElementById("btn-settings");
const modalHelp = document.getElementById("help-modal");
const modalStats = document.getElementById("stats-modal");
const modalSettings = document.getElementById("settings-modal");

function openModal(modal) { if (modal) modal.style.display = "flex"; }
function closeModal(modal) { if (modal) modal.style.display = "none"; }

if (btnHelp) btnHelp.addEventListener("click", () => openModal(modalHelp));
if (btnInfo) btnInfo.addEventListener("click", () => openModal(modalHelp));
if (btnStats) btnStats.addEventListener("click", () => openModal(modalStats));
if (btnSettings) btnSettings.addEventListener("click", () => openModal(modalSettings));

document.getElementById("close-help").addEventListener("click", () => closeModal(modalHelp));
document.getElementById("close-stats").addEventListener("click", () => closeModal(modalStats));
document.getElementById("close-settings").addEventListener("click", () => closeModal(modalSettings));

window.addEventListener("click", (event) => {
    if (event.target === modalHelp) closeModal(modalHelp);
    if (event.target === modalStats) closeModal(modalStats);
    if (event.target === modalSettings) closeModal(modalSettings);
});

// Inicializa o jogo
initializeBoards();
initializeKeyboard();