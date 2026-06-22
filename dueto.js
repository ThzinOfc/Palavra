// ===============================
// LÓGICA DO DUETO
// ===============================

// Sorteia duas palavras diferentes
let word1 = targetWords[Math.floor(Math.random() * targetWords.length)];
let word2 = targetWords[Math.floor(Math.random() * targetWords.length)];

// Garante que não sejam a mesma palavra
while (word1 === word2) {
    word2 = targetWords[Math.floor(Math.random() * targetWords.length)];
}

const targetWordsDueto = [word1, word2];
const maxGuesses = 7; // Dueto tem 7 tentativas

let currentGuess = ["", "", "", "", ""];
let currentRow = 0;
let currentCol = 0;
let isAnimating = false;

// Array para saber se o tabuleiro 1 ou 2 já foi resolvido
let solvedBoards = [false, false]; 

const board1 = document.getElementById("board-1");
const board2 = document.getElementById("board-2");
const keyboard = document.getElementById("keyboard");

// Cria os dois tabuleiros
function initializeBoards() {
    [board1, board2].forEach((board, bIndex) => {
        for (let i = 0; i < maxGuesses; i++) {
            let row = document.createElement("div");
            row.className = "row";
            for (let j = 0; j < 5; j++) {
                let tile = document.createElement("div");
                tile.className = "tile";
                // ID ganha o número do tabuleiro: ex -> tile-1-0-0 e tile-2-0-0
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

// Cria o teclado (mesma lógica do Termo normal)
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

// Lida com a digitação
function handleInput(key) {
    if (isAnimating || currentRow >= maxGuesses || (solvedBoards[0] && solvedBoards[1])) return;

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

// Pinta a tela enquanto o usuário digita nos tabuleiros ativos
function updateBoards() {
    for (let j = 0; j < 5; j++) {
        // Atualiza Tabuleiro 1 (se não estiver ganho)
        if (!solvedBoards[0]) {
            let tile1 = document.getElementById(`tile-1-${currentRow}-${j}`);
            if (tile1) {
                tile1.innerText = currentGuess[j];
                tile1.classList.toggle("selected", j === currentCol && !isAnimating);
            }
        }
        
        // Atualiza Tabuleiro 2 (se não estiver ganho)
        if (!solvedBoards[1]) {
            let tile2 = document.getElementById(`tile-2-${currentRow}-${j}`);
            if (tile2) {
                tile2.innerText = currentGuess[j];
                tile2.classList.toggle("selected", j === currentCol && !isAnimating);
            }
        }
    }
}

// Confere o palpite e gerencia as animações
function checkGuess() {
    isAnimating = true;
    let word = currentGuess.join("");
    let animationPromises = []; // Usamos promises para saber quando a animação das duas palavras acabou

    // Tira a borda de seleção
    [1, 2].forEach(b => {
        for (let j = 0; j < 5; j++) {
            let t = document.getElementById(`tile-${b}-${currentRow}-${j}`);
            if(t) t.classList.remove("selected");
        }
    });

    // Anima o tabuleiro 1
    if (!solvedBoards[0]) {
        animationPromises.push(animateBoard(1, word, targetWordsDueto[0]));
    }
    // Anima o tabuleiro 2
    if (!solvedBoards[1]) {
        animationPromises.push(animateBoard(2, word, targetWordsDueto[1]));
    }

    // Só passa para a próxima linha quando os blocos terminarem de virar
    Promise.all(animationPromises).then(() => {
        if (word === targetWordsDueto[0]) solvedBoards[0] = true;
        if (word === targetWordsDueto[1]) solvedBoards[1] = true;

        if (solvedBoards[0] && solvedBoards[1]) {
            showMessage("Parabéns! Você resolveu o Dueto!", true);
        } else {
            currentRow++;
            if (currentRow === maxGuesses) {
                showMessage(`As palavras eram: ${targetWordsDueto[0]} e ${targetWordsDueto[1]}`, true);
            } else {
                // Limpa o input e desce para a próxima linha
                currentGuess = ["", "", "", "", ""];
                currentCol = 0;
                updateBoards();
            }
        }
        isAnimating = false;
    });
}

// Lógica de pintar verde, amarelo e cinza individual para cada tabuleiro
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
                
                // Quando terminar a última letra, avisa que a animação acabou
                if (j === 4) {
                    setTimeout(resolve, 300); 
                }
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
    if(!container) return; // Segurança caso o HTML não tenha o container
    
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

// Inicia o jogo
initializeBoards();
initializeKeyboard();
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

function openModal(modal) {
    if (modal) modal.style.display = "flex";
}

function closeModal(modal) {
    if (modal) modal.style.display = "none";
}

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