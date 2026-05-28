const canvas = document.getElementById("mazeCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 550;
canvas.height = 550;

/* ---------------- STAGES ---------------- */

let currentStage =
parseInt(
    localStorage.getItem("stage")
) || 1;

const MAX_STAGES = 20;

/* ---------------- LEVEL ---------------- */

const level =
localStorage.getItem(
    "levelName"
) || "Easy";

let baseSize = 10;

if(level === "Medium"){

    baseSize = 15;
}

else if(level === "Hard"){

    baseSize = 20;
}

else if(level === "Expert"){

    baseSize = 25;
}

/* ---------------- SIZE ---------------- */

const size =
baseSize + currentStage;

const cellSize =
canvas.width / size;

/* ---------------- GAME VARIABLES ---------------- */

let moves = 0;

let seconds = 0;

let timerInterval;

let gameFinished = false;

/* ---------------- MOVEMENT LOCK ---------------- */

let canMove = true;

/* ---------------- PLAYER ---------------- */

let playerRow = 1;
let playerCol = 1;

/* ---------------- END POSITION ---------------- */

let endRow = size - 2;
let endCol = size - 2;

/* ---------------- MAZE ---------------- */

let maze = [];

/* ---------------- CREATE MAZE ---------------- */

function createMaze(){

    gameFinished = false;

    maze = [];

    for(let i = 0; i < size; i++){

        maze[i] = [];

        for(let j = 0; j < size; j++){

            if(
                i === 0 ||
                j === 0 ||
                i === size - 1 ||
                j === size - 1
            ){

                maze[i][j] = "#";
            }

            else{

                maze[i][j] = " ";
            }
        }
    }

    /* RANDOM WALLS */

    for(let i = 2; i < size - 2; i++){

        for(let j = 2; j < size - 2; j++){

            if(Math.random() < 0.25){

                maze[i][j] = "#";
            }
        }
    }

    /* SAFE PATH */

    for(let i = 1; i < size - 1; i++){

        maze[i][1] = " ";
    }

    for(let j = 1; j < size - 1; j++){

        maze[size - 2][j] = " ";
    }

    /* RANDOM START */

    playerRow =
    Math.floor(
        Math.random() * (size - 2)
    ) + 1;

    playerCol =
    Math.floor(
        Math.random() * (size - 2)
    ) + 1;

    /* RANDOM END */

    let distance = 0;

    do{

        endRow =
        Math.floor(
            Math.random() * (size - 2)
        ) + 1;

        endCol =
        Math.floor(
            Math.random() * (size - 2)
        ) + 1;

        distance =

        Math.abs(
            endRow - playerRow
        )

        +

        Math.abs(
            endCol - playerCol
        );

    }

    while(

        (
            endRow === playerRow &&
            endCol === playerCol
        )

        ||

        distance < 7
    );

    /* CLEAR BLOCKS */

    maze[playerRow][playerCol] = " ";

    maze[endRow][endCol] = " ";

    /* SET START + END */

    maze[playerRow][playerCol] = "S";

    maze[endRow][endCol] = "E";
}

/* ---------------- DRAW MAZE ---------------- */

function drawMaze(){

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    for(let i = 0; i < size; i++){

        for(let j = 0; j < size; j++){

            const cell = maze[i][j];

            if(cell === "#"){

                ctx.fillStyle = "black";
            }

            else if(cell === "S"){

                ctx.fillStyle = "green";
            }

            else if(cell === "E"){

                ctx.fillStyle = "red";
            }

            else if(cell === "P"){

                ctx.fillStyle = "purple";
            }

            else{

                ctx.fillStyle = "white";
            }

            ctx.fillRect(

                j * cellSize,
                i * cellSize,
                cellSize,
                cellSize
            );

            ctx.strokeStyle = "#d1d5db";

            ctx.strokeRect(

                j * cellSize,
                i * cellSize,
                cellSize,
                cellSize
            );
        }
    }
}

/* ---------------- TIMER ---------------- */

function startTimer(){

    clearInterval(timerInterval);

    seconds = 0;

    timerInterval = setInterval(() => {

        seconds++;

        document.getElementById(
            "timer"
        ).innerText =

        "Time : " +
        seconds +
        "s";

    },1000);
}

/* ---------------- PLAYER MOVEMENT ---------------- */

document.addEventListener(
    "keydown",
    movePlayer
);

function movePlayer(e){

    /* STOP AFTER WIN */

    if(gameFinished){

        return;
    }

    /* FIX FAST MOVEMENT BUG */

    if(!canMove){

        return;
    }

    canMove = false;

    setTimeout(() => {

        canMove = true;

    },80);

    let newRow = playerRow;
    let newCol = playerCol;

    /* MOVEMENT */

    if(e.key === "ArrowUp"){

        newRow--;
    }

    else if(e.key === "ArrowDown"){

        newRow++;
    }

    else if(e.key === "ArrowLeft"){

        newCol--;
    }

    else if(e.key === "ArrowRight"){

        newCol++;
    }

    else{

        return;
    }

    /* WALL COLLISION */

    if(
        maze[newRow][newCol] === "#"
    ){

        return;
    }

    /* REMOVE OLD PLAYER */

    maze[playerRow][playerCol] = " ";

    /* UPDATE POSITION */

    playerRow = newRow;
    playerCol = newCol;

    /* STAGE COMPLETE */

    if(
        playerRow === endRow &&
        playerCol === endCol
    ){

        /* UPDATE DATABASE SCORE */

        fetch(
            "/update-score",
            {
                method:"POST",

                credentials:"include",

                headers:{
                    "Content-Type":"application/json"
                },

                body:JSON.stringify({

                    score:10
                })
            }
        );

        gameFinished = true;

        clearInterval(
            timerInterval
        );

        maze[playerRow][playerCol] = "S";

        drawMaze();

        document.getElementById(
            "score"
        ).innerText =

        "Score : " +
        (currentStage * 10);

        document.getElementById(
            "status"
        ).innerHTML =

        "🎉 Stage " +
        currentStage +
        " Completed<br><br>" +

        (
            currentStage < MAX_STAGES

            ?

            "<button onclick='nextStage()'>" +

            "Play Stage " +

            (currentStage + 1) +

            "</button>"

            :

            "<button onclick='finishGame()'>" +

            "Finish Game" +

            "</button>"
        );

        return;
    }

    /* DRAW PLAYER */

    maze[playerRow][playerCol] = "S";

    /* UPDATE MOVES */

    moves++;

    document.getElementById(
        "moves"
    ).innerText =

    "Moves : " +
    moves;

    drawMaze();
}

/* ---------------- NEXT STAGE ---------------- */

function nextStage(){

    currentStage++;

    localStorage.setItem(
        "stage",
        currentStage
    );

    location.reload();
}

/* ---------------- FINISH GAME ---------------- */

function finishGame(){

    alert(
        "🎉 All 20 Stages Completed"
    );

    localStorage.setItem(
        "stage",
        1
    );

    window.location.href =
    "/menu";
}

/* ---------------- BFS SOLVER ---------------- */

document.getElementById(
    "solve"
).onclick = () => {

    let visited = [];

    let parent = [];

    for(let i = 0; i < size; i++){

        visited[i] = [];
        parent[i] = [];

        for(let j = 0; j < size; j++){

            visited[i][j] = false;

            parent[i][j] = null;
        }
    }

    let queue = [];

    queue.push([
        playerRow,
        playerCol
    ]);

    visited[playerRow][playerCol] = true;

    let found = false;

    while(queue.length > 0){

        let current = queue.shift();

        let row = current[0];
        let col = current[1];

        if(
            row === endRow &&
            col === endCol
        ){

            found = true;

            break;
        }

        let directions = [

            [-1,0],
            [1,0],
            [0,-1],
            [0,1]
        ];

        for(let dir of directions){

            let newRow = row + dir[0];
            let newCol = col + dir[1];

            if(

                newRow >= 0 &&
                newCol >= 0 &&
                newRow < size &&
                newCol < size &&

                !visited[newRow][newCol] &&

                maze[newRow][newCol] !== "#"

            ){

                visited[newRow][newCol] = true;

                parent[newRow][newCol] = [row,col];

                queue.push([newRow,newCol]);
            }
        }
    }

    if(!found){

        document.getElementById(
            "status"
        ).innerText =

        "❌ No Path Found";

        return;
    }

    let path = [];

    let row = endRow;
    let col = endCol;

    while(
        !(
            row === playerRow &&
            col === playerCol
        )
    ){

        path.push([row,col]);

        let prev = parent[row][col];

        row = prev[0];
        col = prev[1];
    }

    path.reverse();

    let index = 0;

    let animation = setInterval(() => {

        if(index >= path.length){

            clearInterval(animation);

            document.getElementById(
                "status"
            ).innerText =

            "✅ BFS Solved";

            return;
        }

        let r = path[index][0];
        let c = path[index][1];

        if(
            maze[r][c] !== "E"
        ){

            maze[r][c] = "P";
        }

        drawMaze();

        index++;

    },80);
};

/* ---------------- CLEAR PATH ---------------- */

document.getElementById(
    "clear"
).onclick = () => {

    for(let i = 0; i < size; i++){

        for(let j = 0; j < size; j++){

            if(maze[i][j] === "P"){

                maze[i][j] = " ";
            }
        }
    }

    maze[playerRow][playerCol] = "S";

    maze[endRow][endCol] = "E";

    drawMaze();

    document.getElementById(
        "status"
    ).innerText =

    "🧹 Path Cleared";
};

/* ---------------- LEVEL ---------------- */

document.getElementById(
    "level"
).innerText =

"Level : " +
level;

/* ---------------- STAGE ---------------- */

document.getElementById(
    "stage"
).innerText =

"Stage : " +
currentStage;

/* ---------------- SCORE ---------------- */

document.getElementById(
    "score"
).innerText =

"Score : " +
(currentStage * 10);

/* ---------------- START GAME ---------------- */

createMaze();

drawMaze();

startTimer();

/* OPTIONAL */

if(typeof loadScore === "function"){

    loadScore();
}