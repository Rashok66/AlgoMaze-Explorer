function startGame(){

    const difficulty =
    document.getElementById(
        "difficulty"
    ).value;

    /* SAVE MAZE SIZE */

    localStorage.setItem(
        "mazeSize",
        difficulty
    );

    /* SAVE LEVEL NAME */

    let levelName = "Easy";

    if(difficulty === "15"){

        levelName = "Medium";
    }

    else if(difficulty === "20"){

        levelName = "Hard";
    }

    else if(difficulty === "30"){

        levelName = "Expert";
    }

    localStorage.setItem(
        "levelName",
        levelName
    );

    /* RESET STAGE */

    localStorage.setItem(
        "stage",
        1
    );

    /* GO TO MAZE PAGE */

    window.location.href =
    "/maze";
}

/* LEADERBOARD */

function leaderboard(){

    window.location.href =
    "/admin";
}

/* LOGOUT */

async function logout(){

    try{

        await fetch(
            "/logout",
            {
                method:"GET",
                credentials:"include"
            }
        );

        localStorage.clear();

        window.location.href =
        "/";

    }

    catch(error){

        console.log(
            "Logout Error:",
            error
        );
    }
}