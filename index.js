let data;
let idx = 0;
let userAnnotations = {};

async function load() {
    const res = await fetch("data.json");
    data = await res.json();
    render(idx);
}

function render(i) {
    const entry = data.results[i];
    const q = data.categories_questions;

    // Prompt oben einmal
    document.getElementById("prompt").innerText = entry.metadata.prompt;

    // Grid-Container vorbereiten
    const grid = document.getElementById("grid");
    grid.innerHTML = "";

    ["img_1", "img_2"].forEach(imgKey => {
        let col = document.createElement("div");   // eine Spalte

        col.innerHTML += `<h3>${imgKey}</h3>`;
        col.innerHTML += `<img src="${entry.metadata[imgKey + "_url"]}" width="300">`;

        let block = document.createElement("div");

        let counter = 1;
        for (let category in q) {
            q[category].forEach(question => {
                block.innerHTML += `
                    <h4>${question}</h4>

                    <label>
                        Binary Anwer (Yes/No):<br>
                        <input type="checkbox" id="${imgKey}_${counter}_bin">
                    </label>
                    <br>
                    <label>
                        Range Answer, 1 = "Not at all", 5 = "Perfectly":<br>
                        <input type="range" min="1" max="5" value="3" id="${imgKey}_${counter}_range">
                    </label>
                `;
                counter++;
            });
        }

        col.appendChild(block);
        grid.appendChild(col);   // Spalte dem Grid hinzufügen
    });
}


document.getElementById("next").onclick = () => {
    save(idx);
    idx++;
    if (idx < data.results.length) render(idx);
};

function save(i) {
    const entry = data.results[i];
    const q = data.categories_questions;

    if (!entry.user_annotations) {
        entry.user_annotations = [];
    }

    let out = { img_1:{}, img_2:{} };
    let counter = 1;

    ["img_1","img_2"].forEach(imgKey => {
        for (let category in q) {
            q[category].forEach(question => {
                out[imgKey][counter] = {
                    category,
                    binary_answer: document.getElementById(`${imgKey}_${counter}_bin`).checked ? "yes" : "no",
                    range_answer: document.getElementById(`${imgKey}_${counter}_range`).value
                };
                counter++;
            });
        }
        counter = 1;
    });

    entry.user_annotations.push({
        timestamp: new Date().toISOString(),
        img_1: out.img_1,
        img_2: out.img_2
    });
}


load();
