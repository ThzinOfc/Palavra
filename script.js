const targetWord = targetWords[Math.floor(Math.random() * targetWords.length)];
const maxGuesses = 6;

// Agora a tentativa atual é uma array de 5 posições, e controlamos a linha e coluna
let currentGuess = ["", "", "", "", ""];
let currentRow = 0;
let currentCol = 0;
let isAnimating = false;

const board = document.getElementById("board");
const keyboard = document.getElementById("keyboard");

function initializeBoard() {
    for (let i = 0; i < maxGuesses; i++) {
        let row = document.createElement("div");
        row.className = "row";
        for (let j = 0; j < 5; j++) {
            let tile = document.createElement("div");
            tile.className = "tile";
            tile.id = `tile-${i}-${j}`;
            
            // Evento de clique para selecionar a letra
            tile.addEventListener("click", () => {
                if (i === currentRow && !isAnimating) {
                    currentCol = j;
                    updateBoard();
                }
            });
            row.appendChild(tile);
        }
        board.appendChild(row);
    }
    updateBoard(); // Pinta o primeiro quadrado de selecionado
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
    if (isAnimating || currentRow >= maxGuesses) return;

    if (key === "ENTER" || key === "Enter") {
        // Verifica se ainda tem espaço em branco na array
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
            currentGuess[currentCol] = ""; // Apaga a letra atual se tiver uma
        } else if (currentCol > 0) {
            currentCol--; // Volta um espaço e apaga
            currentGuess[currentCol] = "";
        }
        updateBoard();
    } else if (/^[a-zA-Z]$/.test(key)) {
        currentGuess[currentCol] = key.toUpperCase();
        // Avança para o próximo espaço vazio ou vai até o final
        let nextEmpty = currentGuess.indexOf("");
        if (nextEmpty !== -1) {
            currentCol = nextEmpty;
        } else if (currentCol < 4) {
            currentCol++;
        }
        updateBoard();
    }
}

document.addEventListener("keydown", (e) => handleInput(e.key));

function updateBoard() {
    for (let j = 0; j < 5; j++) {
        let tile = document.getElementById(`tile-${currentRow}-${j}`);
        if (tile) {
            tile.innerText = currentGuess[j];
            
            // Adiciona destaque visual no quadrado selecionado
            if (j === currentCol && !isAnimating) {
                tile.classList.add("selected");
            } else {
                tile.classList.remove("selected");
            }
        }
    }
}

function checkGuess() {
    isAnimating = true;
    let targetArray = targetWord.split("");
    let statusArray = ["absent", "absent", "absent", "absent", "absent"];
    let word = currentGuess.join("");

    // Limpa a seleção visual antes de animar
    for (let j = 0; j < 5; j++) {
        document.getElementById(`tile-${currentRow}-${j}`).classList.remove("selected");
    }

    for (let j = 0; j < 5; j++) {
        if (currentGuess[j] === targetArray[j]) {
            statusArray[j] = "correct";
            targetArray[j] = null;
        }
    }

    for (let j = 0; j < 5; j++) {
        if (statusArray[j] !== "correct" && targetArray.includes(currentGuess[j])) {
            statusArray[j] = "present";
            targetArray[targetArray.indexOf(currentGuess[j])] = null;
        }
    }

    for (let j = 0; j < 5; j++) {
        setTimeout(() => {
            let tile = document.getElementById(`tile-${currentRow}-${j}`);
            if (tile) {
                tile.classList.add("flip");
                setTimeout(() => {
                    tile.classList.add(statusArray[j]);
                    updateKeyboardColor(currentGuess[j], statusArray[j]);
                }, 250);
            }
        }, j * 300);
    }

    setTimeout(() => {
        if (word === targetWord) {
            showMessage("Parabéns! Você acertou!", true);
        } else {
            currentRow++;
            if (currentRow === maxGuesses) {
                showMessage(`A palavra era ${targetWord}`, true);
            } else {
                // Prepara a próxima linha
                currentGuess = ["", "", "", "", ""];
                currentCol = 0;
                updateBoard();
            }
        }
        isAnimating = false;
    }, 5 * 300 + 250);
}

function updateKeyboardColor(letter, status) {
    let key = document.getElementById(`key-${letter}`);
    if (!key) return;
    if (key.classList.contains("correct")) return;
    if (key.classList.contains("present") && status === "absent") return;
    key.classList.remove("present", "absent");
    key.classList.add(status);
}

// Cria os avisos flutuantes na tela
function showMessage(msg, permanent = false) {
    const container = document.getElementById("message-container");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerText = msg;
    container.appendChild(toast);

    if (!permanent) {
        setTimeout(() => {
            toast.style.opacity = "0";
            setTimeout(() => toast.remove(), 300); // Remove do HTML após ficar invisível
        }, 2000);
    }
}

initializeBoard();
initializeKeyboard();
// ===============================
// LÓGICA DOS MENUS (MODAIS)
// ===============================

// Pegando os botões do HTML
const btnHelp = document.getElementById("btn-help");
const btnInfo = document.getElementById("btn-info"); // O "i" da barra preta
const btnStats = document.getElementById("btn-stats");
const btnSettings = document.getElementById("btn-settings");

// Pegando as janelas
const modalHelp = document.getElementById("help-modal");
const modalStats = document.getElementById("stats-modal");
const modalSettings = document.getElementById("settings-modal");

// Função universal para abrir qualquer janela
function openModal(modal) {
    modal.style.display = "flex"; // Muda de none para flex, fazendo aparecer
}

// Função universal para fechar qualquer janela
function closeModal(modal) {
    modal.style.display = "none";
}

// Atrelando o clique nos botões para abrir as janelas
if (btnHelp) btnHelp.addEventListener("click", () => openModal(modalHelp));
if (btnInfo) btnInfo.addEventListener("click", () => openModal(modalHelp)); // O "i" também abre o tutorial
if (btnStats) btnStats.addEventListener("click", () => openModal(modalStats));
if (btnSettings) btnSettings.addEventListener("click", () => openModal(modalSettings));

// Atrelando o clique no "X" para fechar as janelas
document.getElementById("close-help").addEventListener("click", () => closeModal(modalHelp));
document.getElementById("close-stats").addEventListener("click", () => closeModal(modalStats));
document.getElementById("close-settings").addEventListener("click", () => closeModal(modalSettings));

// Truque extra: Fechar a janela se o jogador clicar fora dela (no fundo escuro)
window.addEventListener("click", (event) => {
    if (event.target === modalHelp) closeModal(modalHelp);
    if (event.target === modalStats) closeModal(modalStats);
    if (event.target === modalSettings) closeModal(modalSettings);
});