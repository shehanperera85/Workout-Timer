// =================================
// HYROX TIMER PWA ENGINE
// =================================


let mode = "doubles";


let timer = null;

let running = false;



let totalSeconds = 0;

let remainingSeconds = 0;



// AUDIO

let audioCtx = null;





// ===============================
// WORKOUT ARRAYS
// ===============================


let doublesExercises = [];

let emomExercises = [];

let amrapExercises = [];





// ===============================
// DOUBLES
// ===============================


let doubleIndex = 0;

let stationRound = 1;

let partnerRunning = true;


let switchSeconds = 0;

let switchDuration = 0;





// ===============================
// EMOM
// ===============================


let emomRound = 1;

let emomExerciseIndex = 0;

let emomRounds = 0;

let emomInterval = 0;





// ===============================
// AMRAP
// ===============================


let amrapExerciseIndex = 0;

let amrapRounds = 0;









// =================================
// MODE CHANGE
// =================================


function changeMode() {


    mode =
        document.getElementById(
            "modeSelector"
        ).value;



    document
        .getElementById("doublesSetup")
        .classList.add("hidden");


    document
        .getElementById("emomSetup")
        .classList.add("hidden");


    document
        .getElementById("amrapSetup")
        .classList.add("hidden");




    document
        .getElementById(mode + "Setup")
        .classList.remove("hidden");


}








// =================================
// ADD WORKOUTS
// =================================


function addDoubleWorkout() {


    addWorkout(
        "doubleInput",
        doublesExercises,
        "doubleList"
    );


}



function addEmomWorkout() {


    addWorkout(
        "emomInput",
        emomExercises,
        "emomList"
    );


}



function addAmrapWorkout() {


    addWorkout(
        "amrapInput",
        amrapExercises,
        "amrapList"
    );


}






function addWorkout(inputId, array, listId) {


    let input =
        document.getElementById(inputId);



    if (input.value.trim()) {


        array.push(input.value.trim());


        input.value = "";


        renderList(
            array,
            listId
        );


    }



}







function renderList(array, id) {


    let list =
        document.getElementById(id);



    list.innerHTML = "";



    array.forEach(
        (item, index) => {


            let div =
                document.createElement("div");


            div.className =
                "exerciseItem";


            div.innerHTML =

                (index + 1) + ". " + item;



            list.appendChild(div);


        });


}









// =================================
// START
// =================================


function startWorkout() {


    unlockAudio();



    document
        .getElementById("setupScreen")
        .classList.add("hidden");


    document
        .getElementById("workoutScreen")
        .classList.remove("hidden");





    if (mode === "doubles")

        startDoubles();



    if (mode === "emom")

        startEMOM();



    if (mode === "amrap")

        startAMRAP();



}








// =================================
// DOUBLES
// =================================


function startDoubles() {



    document
        .getElementById("modeTitle")
        .innerHTML =
        "HYROX DOUBLES";



    totalSeconds =

        Number(
            document.getElementById(
                "doubleDuration"
            ).value
        ) * 60;



    remainingSeconds =
        totalSeconds;



    switchDuration =

        Number(
            document.getElementById(
                "runInterval"
            ).value
        ) * 60;



    switchSeconds =
        switchDuration;



    doubleIndex = 0;

    stationRound = 1;

    partnerRunning = true;



    document
        .getElementById("switchArea")
        .classList.remove("hidden");



    updateDisplay();


    startClock();


}








function switchPartner() {


    partnerRunning =
        !partnerRunning;



    if (partnerRunning) {


        stationRound++;



        let max =

            Number(
                document.getElementById(
                    "stationRounds"
                ).value
            );



        if (stationRound > max) {


            stationRound = 1;


            doubleIndex++;



            if (
                doubleIndex >= doublesExercises.length
            )

                doubleIndex = 0;



        }


    }



    beep(1000);



}









// =================================
// EMOM
// =================================


function startEMOM() {


    document
        .getElementById("modeTitle")
        .innerHTML =
        "EMOM";



    totalSeconds =

        Number(
            document.getElementById(
                "emomRounds"
            ).value
        )

        *

        Number(
            document.getElementById(
                "emomInterval"
            ).value
        )

        *

        60;



    remainingSeconds =
        totalSeconds;



    emomRounds =

        Number(
            document.getElementById(
                "emomRounds"
            ).value
        );



    emomInterval =

        Number(
            document.getElementById(
                "emomInterval"
            ).value
        ) * 60;



    emomRound = 1;

    emomExerciseIndex = 0;



    hideDouble();



    updateSingleDisplay();


    startClock();



}









function emomNext() {


    emomExerciseIndex++;



    if (
        emomExerciseIndex >= emomExercises.length
    ) {


        emomExerciseIndex = 0;


        emomRound++;


    }



    beep();


}









// =================================
// AMRAP
// =================================


function startAMRAP() {


    document
        .getElementById("modeTitle")
        .innerHTML =
        "AMRAP";



    totalSeconds =

        Number(
            document.getElementById(
                "amrapDuration"
            ).value
        ) * 60;



    remainingSeconds =
        totalSeconds;



    amrapExerciseIndex = 0;


    amrapRounds = 0;



    hideDouble();



    updateSingleDisplay();



    startClock();



}










// =================================
// CLOCK
// =================================


function startClock() {


    clearInterval(timer);



    running = true;



    timer =
        setInterval(
            tick,
            1000
        );


}





function tick() {



    remainingSeconds--;





    if (mode === "doubles") {


        switchSeconds--;



        if (switchSeconds <= 0) {


            switchPartner();


            switchSeconds =
                switchDuration;


        }



    }





    if (mode === "emom") {


        let elapsed =

            (totalSeconds - remainingSeconds)
            % (emomInterval);



        if (elapsed === 0) {


            emomNext();


        }


    }







    if (remainingSeconds <= 0) {


        finish();


        return;


    }




    soundWarnings();



    updateDisplay();



}









// =================================
// AUDIO WARNINGS
// =================================


function unlockAudio() {


    if (!audioCtx) {


        audioCtx =
            new AudioContext();


    }


}



function beep(freq = 800) {



    if (!audioCtx)

        return;



    let osc =
        audioCtx.createOscillator();


    let gain =
        audioCtx.createGain();



    osc.frequency.value =
        freq;



    osc.connect(gain);


    gain.connect(
        audioCtx.destination
    );



    osc.start();



    gain.gain.exponentialRampToValueAtTime(

        0.001,

        audioCtx.currentTime + 0.25

    );



    osc.stop(
        audioCtx.currentTime + 0.25
    );



}








function soundWarnings() {


    let current;



    if (mode === "doubles")

        current = switchSeconds;

    else

        current = remainingSeconds;



    if (current === 15)

        beep(1200);



    if (current <= 5 && current > 0)

        beep(1400);



}






// =================================
// DISPLAY
// =================================


function updateDisplay() {



    document
        .getElementById("mainTimer")
        .innerHTML =
        formatTime(
            remainingSeconds
        );



    if (mode === "doubles") {


        document
            .getElementById("switchTimer")
            .innerHTML =
            formatTime(
                switchSeconds
            );



        document
            .getElementById("currentStation")
            .innerHTML =

            doublesExercises[doubleIndex] || "-";



        document
            .getElementById("roundDisplay")
            .innerHTML =

            "ROUND "

            +

            stationRound;



        partner1.innerHTML =

            partnerRunning ?
                "RUNNING" :
                doublesExercises[doubleIndex];



        partner2.innerHTML =

            partnerRunning ?
                doublesExercises[doubleIndex] :
                "RUNNING";



    }



    else {


        updateSingleDisplay();


    }



    updateProgress();


}






function updateSingleDisplay() {



    currentWorkout.innerHTML =

        mode === "emom"

            ?

            emomExercises[emomExerciseIndex] || "-"

            :

            amrapExercises[amrapExerciseIndex] || "-";



    nextWorkout.innerHTML =

        "NEXT";



    roundInfo.innerHTML =

        mode === "emom"

            ?

            "ROUND " + emomRound + " / " + emomRounds

            :

            "ROUNDS " + amrapRounds;



}







function hideDouble() {


    document
        .getElementById("doubleDisplay")
        .classList.add("hidden");


    document
        .getElementById("singleDisplay")
        .classList.remove("hidden");


    document
        .getElementById("switchArea")
        .classList.add("hidden");


}








// =================================
// PROGRESS
// =================================


function updateProgress() {


    let percent =

        ((totalSeconds - remainingSeconds)

            /

            totalSeconds)

        *

        100;



    let bar =

        document.getElementById(
            "sessionProgress"
        );



    bar.style.width =

        percent + "%";



    bar.style.background =

        progressColour(percent);



}



function progressColour(v) {


    if (v < 70)

        return "#4caf50";


    if (v < 90)

        return "#f4c542";


    return "#ef5350";


}








function pauseWorkout() {


    running = false;


    clearInterval(timer);


}





function resetWorkout() {


    location.reload();


}







function finish() {


    pauseWorkout();


    mainTimer.innerHTML = "DONE";


    beep(1600);


}







function fullscreenMode() {


    document.documentElement.requestFullscreen();


}






function formatTime(s) {


    let m =
        Math.floor(s / 60);


    let sec =
        s % 60;



    return String(m).padStart(2, "0")
        +
        ":"
        +
        String(sec).padStart(2, "0");

}