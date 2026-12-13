// --- 4-piece puzzle ---

const puzzle = document.getElementById("puzzle");
const pieces = Array.from(document.querySelectorAll(".puzzle-piece"));
const poster = document.getElementById("poster");

const PIECE_SIZE = 200;

// The four fixed slots on the 400x400 board.
const slots = [
    { x: 0, y: 0 },                     // top-left
    { x: PIECE_SIZE, y: 0 },            // top-right
    { x: 0, y: PIECE_SIZE },            // bottom-left
    { x: PIECE_SIZE, y: PIECE_SIZE },   // bottom-right
];

// The slot each piece must occupy to reproduce the original image.
const correctSlot = {
    p1: slots[0],
    p2: slots[1],
    p3: slots[2],
    p4: slots[3],
};

// Flag: true once every piece is in its correct slot (puzzle complete).
let puzzleComplete = false;

function nearestSlot(x, y) {
    let best = slots[0];
    let bestDistance = Infinity;
    for (const slot of slots) {
        const distance = Math.hypot(slot.x - x, slot.y - y);
        if (distance < bestDistance) {
            bestDistance = distance;
            best = slot;
        }
    }
    return best;
}

function isCorrect(piece) {
    const target = correctSlot[piece.id];
    return piece.offsetLeft === target.x && piece.offsetTop === target.y;
}

function updateComplete() {
    puzzleComplete = pieces.every(isCorrect);
    if (puzzleComplete) {
        poster.classList.add("revealed");
    }
}

// Start with the pieces shuffled into the four slots.
function shufflePieces() {
    do {
        const shuffled = [...slots].sort(() => Math.random() - 0.5);
        pieces.forEach((piece, i) => {
            piece.style.left = `${shuffled[i].x}px`;
            piece.style.top = `${shuffled[i].y}px`;
        });
    } while (pieces.every(isCorrect));
}

let dragged = null;
let offsetX = 0;
let offsetY = 0;
let fromSlot = null;

pieces.forEach((piece) => {
    piece.addEventListener("pointerdown", (event) => {
        dragged = piece;
        piece.setPointerCapture(event.pointerId);

        const pieceRect = piece.getBoundingClientRect();
        offsetX = event.clientX - pieceRect.left;
        offsetY = event.clientY - pieceRect.top;
        fromSlot = nearestSlot(piece.offsetLeft, piece.offsetTop);

        piece.classList.add("dragging");
    });

    piece.addEventListener("pointermove", (event) => {
        if (dragged !== piece) return;

        const rect = puzzle.getBoundingClientRect();
        let x = event.clientX - rect.left - offsetX;
        let y = event.clientY - rect.top - offsetY;

        // Keep the piece inside the board.
        x = Math.max(0, Math.min(x, puzzle.clientWidth - PIECE_SIZE));
        y = Math.max(0, Math.min(y, puzzle.clientHeight - PIECE_SIZE));

        piece.style.left = `${x}px`;
        piece.style.top = `${y}px`;
    });

    function release() {
        if (dragged !== piece) return;
        dragged = null;
        piece.classList.remove("dragging");

        const targetSlot = nearestSlot(piece.offsetLeft, piece.offsetTop);

        // If another piece occupies the dropped-on slot, swap it back
        // into the slot this piece just left.
        pieces.forEach((other) => {
            if (
                other !== piece &&
                other.offsetLeft === targetSlot.x &&
                other.offsetTop === targetSlot.y
            ) {
                other.style.left = `${fromSlot.x}px`;
                other.style.top = `${fromSlot.y}px`;
            }
        });

        piece.style.left = `${targetSlot.x}px`;
        piece.style.top = `${targetSlot.y}px`;

        updateComplete();
    }

    piece.addEventListener("pointerup", release);
    piece.addEventListener("pointercancel", release);
});

shufflePieces();

// --- Existing horse background (unchanged) ---
const HORSE_SRC = "images/transparent-horse-cropped-fixed.gif";
const HORSE_NUM = 20;
const MAX_TOP = document.body.offsetHeight - 100;
const MAX_LEFT = document.body.offsetWidth - 100;
const main = document.querySelector("main");

for (let i = 0; i < HORSE_NUM; i++) {
    const horse = document.createElement("div");
    horse.classList.add("horse");
    const horseImg = document.createElement("img");
    horseImg.src = HORSE_SRC;
    horseImg.width = 1080;
    horseImg.height = 1920;

    const randTop = Math.random() * MAX_TOP;
    const randLeft = Math.random() * MAX_LEFT;
    horse.style.top = `${randTop}px`;
    horse.style.left = `${randLeft}px`;

    horse.appendChild(horseImg);
    main.appendChild(horse);
}
