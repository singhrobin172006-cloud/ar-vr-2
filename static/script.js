document.addEventListener("DOMContentLoaded", function () {

    console.log("SmartClass VR frontend loaded");


    // =========================
    // SUBJECT CARD EFFECT
    // =========================

    const cards =
        document.querySelectorAll(".subject-card");


    cards.forEach(function (card) {

        card.addEventListener(
            "mousemove",
            function (event) {

                const rect =
                    card.getBoundingClientRect();

                const x =
                    (event.clientX - rect.left)
                    / rect.width - 0.5;

                const y =
                    (event.clientY - rect.top)
                    / rect.height - 0.5;


                card.style.transform =
                    `perspective(800px)
                     rotateY(${x * 5}deg)
                     rotateX(${-y * 5}deg)
                     translateY(-5px)`;

            }
        );


        card.addEventListener(
            "mouseleave",
            function () {

                card.style.transform = "";

            }
        );

    });


    // =========================
    // 3D HEART ROTATION
    // =========================

    const heart =
        document.querySelector(".heart-model");


    let rotation = 0;


    if (heart) {

        setInterval(function () {

            rotation += 0.5;

            heart.style.transform =
                `rotateY(${rotation}deg)`;

        }, 40);

    }


    // =========================
    // MODEL BUTTONS
    // =========================

    const modelButtons =
        document.querySelectorAll(
            ".model-controls button"
        );


    modelButtons.forEach(function (button) {

        button.addEventListener(
            "click",
            function () {

                console.log(
                    "Model control:",
                    button.innerText
                );

            }
        );

    });


});