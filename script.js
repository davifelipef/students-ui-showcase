const API_URL =
    "https://script.google.com/macros/s/AKfycbzjnaSIO95VIyft0XulVm6VWQ9hveIuOI1ghALs7L9H4Fc9hR5W6UEiUMWPAGE1Taka/exec";


const cards = document.querySelectorAll(".design-card");
const voteButton = document.querySelector("#vote-button");
const selectionMessage = document.querySelector("#selection-message");
const result = document.querySelector("#result");
const designGrid = document.querySelector(".design-grid");
const indicators = document.querySelectorAll(".indicator");


let selectedDesign = null;
let voting = false;


/* =========================
   SELEÇÃO
   ========================= */

cards.forEach(card => {

    const button = card.querySelector(".design-button");

    button.addEventListener("click", () => {

        if (voting) {
            return;
        }

        cards.forEach(item => {
            item.classList.remove("selected");
        });

        card.classList.add("selected");

        selectedDesign = Number(card.dataset.design);

        selectionMessage.textContent =
            `Você selecionou o Design ${selectedDesign}.`;

        voteButton.disabled = false;

    });

});


/* =========================
   VOTO
   ========================= */

voteButton.addEventListener("click", async () => {

    if (!selectedDesign || voting) {
        return;
    }

    voting = true;

    voteButton.disabled = true;
    voteButton.textContent = "Registrando...";

    result.className = "result hidden";
    result.textContent = "";


    try {

        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },

            body: JSON.stringify({
                design: selectedDesign
            })
        });


        if (!response.ok) {
            throw new Error("Erro ao comunicar com o servidor.");
        }


        const data = await response.json();


        if (!data.success) {
            throw new Error(
                data.message || "Não foi possível registrar o voto."
            );
        }


        showSuccess();


    } catch (error) {

        console.error(error);

        showError();

        voting = false;

        voteButton.disabled = false;
        voteButton.textContent = "Votar";

    }

});

/* =========================
   CARROSSEL MOBILE
   ========================= */

designGrid.addEventListener("scroll", () => {

    if (window.innerWidth > 600) {
        return;
    }

    const cardsArray = Array.from(cards);

    const gridCenter =
        designGrid.scrollLeft + designGrid.clientWidth / 2;

    let closestIndex = 0;
    let closestDistance = Infinity;

    cardsArray.forEach((card, index) => {

        const cardCenter =
            card.offsetLeft + card.offsetWidth / 2;

        const distance =
            Math.abs(cardCenter - gridCenter);

        if (distance < closestDistance) {
            closestDistance = distance;
            closestIndex = index;
        }

    });

    indicators.forEach((indicator, index) => {
        indicator.classList.toggle(
            "active",
            index === closestIndex
        );
    });

});


/* Clique nos indicadores */

indicators.forEach((indicator, index) => {

    indicator.addEventListener("click", () => {

        cards[index].scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "center"
        });

    });

});


/* =========================
   SUCESSO
   ========================= */

function showSuccess() {

    result.className = "result success";

    result.textContent =
        "✓ Seu voto foi registrado com sucesso!";

    selectionMessage.textContent =
        "Obrigado por participar da votação.";

    voteButton.textContent =
        "Voto registrado";

    cards.forEach(card => {
        card.style.pointerEvents = "none";
    });

}


/* =========================
   ERRO
   ========================= */

function showError() {

    result.className = "result error";

    result.textContent =
        "Não foi possível registrar seu voto. Tente novamente.";

}