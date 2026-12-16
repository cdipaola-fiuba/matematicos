const API_BASE_URL = "http://localhost:3000/api";

// --- NORMALIZADOR ENTRE ESQUEMA POSTGRESQL Y FRONTEND ---
function normalizeExerciseFromDB(ex) {
    const ciclo = ex.ciclo || (Number(ex.level_id) === 2 ? "Secundaria" : "Primaria");
    const tema = ex.tema || ex.dificultad || (ciclo === "Primaria" ? "Operaciones Básicas" : "Álgebra y Trigonometría");
    const visual = ex.visual || ex.imagen_url || "📐";
    return { ...ex, ciclo, tema, visual };
}

// --- BANCO DE EJERCICIOS INICIAL (Fallback offline) ---
const DEFAULT_EXERCISES = [
    {
        id: 1, level_id: 1, ciclo: "Primaria", tema: "Operaciones Básicas",
        visual: "🍎🍎🍎 + 🍎🍎🍎🍎", imagen_url: "🍎🍎🍎 + 🍎🍎🍎🍎", dificultad: "Facil",
        consigna: "Si tienes 15 figuritas del mundial y te regalan 12 más, ¿cuántas tienes en total?",
        opcion_a: "25 figuritas", opcion_b: "27 figuritas", opcion_c: "30 figuritas", opcion_d: "22 figuritas",
        opcion_correcta: "B"
    },
    {
        id: 2, level_id: 1, ciclo: "Primaria", tema: "Operaciones Básicas",
        visual: "⚽⚽⚽⚽⚽ - ⚽⚽", imagen_url: "⚽⚽⚽⚽⚽ - ⚽⚽", dificultad: "Facil",
        consigna: "En un torneo había 40 pelotas y se prestaron 16 para entrenar. ¿Cuántas quedaron?",
        opcion_a: "24 pelotas", opcion_b: "26 pelotas", opcion_c: "14 pelotas", opcion_d: "34 pelotas",
        opcion_correcta: "A"
    },
    {
        id: 3, level_id: 1, ciclo: "Primaria", tema: "Operaciones Básicas",
        visual: "📦 x 6 = ⭐", imagen_url: "📦 x 6 = ⭐", dificultad: "Media",
        consigna: "Cada caja trae 8 alfajores. Si compras 6 cajas, ¿cuántos alfajores tienes?",
        opcion_a: "42 alfajores", opcion_b: "54 alfajores", opcion_c: "48 alfajores", opcion_d: "36 alfajores",
        opcion_correcta: "C"
    },
    {
        id: 4, level_id: 1, ciclo: "Primaria", tema: "Operaciones Básicas",
        visual: "🍕🍕🍕🍕 ÷ 4", imagen_url: "🍕🍕🍕🍕 ÷ 4", dificultad: "Media",
        consigna: "Queremos repartir 36 caramelos en partes iguales entre 4 amigos. ¿Cuántos recibe cada uno?",
        opcion_a: "8 caramelos", opcion_b: "7 caramelos", opcion_c: "10 caramelos", opcion_d: "9 caramelos",
        opcion_correcta: "D"
    },
    {
        id: 5, level_id: 2, ciclo: "Secundaria", tema: "Álgebra y Trigonometría",
        visual: "f(x) = 3x - 6 = 0", imagen_url: "f(x) = 3x - 6 = 0", dificultad: "Media",
        consigna: "Halla la raíz (intersección con el eje X) de la función lineal f(x) = 3x - 6:",
        opcion_a: "x = -2", opcion_b: "x = 2", opcion_c: "x = 3", opcion_d: "x = 6",
        opcion_correcta: "B"
    },
    {
        id: 6, level_id: 2, ciclo: "Secundaria", tema: "Álgebra y Trigonometría",
        visual: "P(x) = x² - 5x + 6", imagen_url: "P(x) = x² - 5x + 6", dificultad: "Media",
        consigna: "¿Cuáles son las raíces reales del polinomio cuadrático P(x) = x² - 5x + 6?",
        opcion_a: "x₁ = 2, x₂ = 3", opcion_b: "x₁ = -2, x₂ = -3", opcion_c: "x₁ = 1, x₂ = 6", opcion_d: "x₁ = -1, x₂ = 5",
        opcion_correcta: "A"
    },
    {
        id: 7, level_id: 2, ciclo: "Secundaria", tema: "Álgebra y Trigonometría",
        visual: "sen²(α) + cos²(α) = 1", imagen_url: "sen²(α) + cos²(α) = 1", dificultad: "Dificil",
        consigna: "En la circunferencia trigonométrica, ¿cuál es el valor exacto de sen(30°) + cos(60°)?",
        opcion_a: "0", opcion_b: "0.5", opcion_c: "1", opcion_d: "√3 / 2",
        opcion_correcta: "C"
    },
    {
        id: 8, level_id: 2, ciclo: "Secundaria", tema: "Álgebra y Trigonometría",
        visual: "h² = a² + b²  (a=6, b=8)", imagen_url: "h² = a² + b²  (a=6, b=8)", dificultad: "Media",
        consigna: "Calcula la hipotenusa de un triángulo rectángulo cuyos catetos miden 6 cm y 8 cm:",
        opcion_a: "12 cm", opcion_b: "14 cm", opcion_c: "9 cm", opcion_d: "10 cm",
        opcion_correcta: "D"
    }
];

function getLocalExercises() {
    const saved = localStorage.getItem("mathchamp_exercises");
    if (!saved) {
        localStorage.setItem("mathchamp_exercises", JSON.stringify(DEFAULT_EXERCISES));
        return [...DEFAULT_EXERCISES];
    }
    return JSON.parse(saved).map(normalizeExerciseFromDB);
}

function saveLocalExercises(list) {
    localStorage.setItem("mathchamp_exercises", JSON.stringify(list));
}

// --- CATÁLOGO DE INSIGNIAS Y AVATARES ---
const BADGES_CATALOG = [
    { id: "maestro_sumas", nombre: "Maestro de Sumas", icon: "➕", desc: "Acertaste ejercicios de operaciones básicas en Primaria." },
    { id: "campeon_primaria", nombre: "Campeón de Primaria", icon: "🏅", desc: "Completaste el 100% del ciclo Primario." },
    { id: "genio_algebra", nombre: "Genio del Álgebra", icon: "📐", desc: "Dominaste ecuaciones y funciones en Secundaria." },
    { id: "leyenda_secundaria", nombre: "Leyenda de Secundaria", icon: "🏆", desc: "Completaste el 100% del ciclo Secundario." }
];

const AVATARS_CATALOG = [
    { id: "default", nombre: "Estudiante Base", icon: "🧑", cost: 0 },
    { id: "messi_10", nombre: "Capitán 10", icon: "🇦🇷", cost: 50 },
    { id: "einstein", nombre: "Científico Loco", icon: "🧑‍🔬", cost: 100 },
    { id: "robot_math", nombre: "Calculador Cyber", icon: "🤖", cost: 150 },
    { id: "astronauta", nombre: "Explorador Espacial", icon: "🧑‍🚀", cost: 200 }
];

// --- ESTADO GLOBAL DE GAMIFICACIÓN EN LOCALSTORAGE ---
function getGameState() {
    const defaultState = {
        xp: 0,
        points: 0,
        unlockedBadges: [],
        ownedAvatars: ["default"],
        equippedAvatar: "default",
        completed100: false,
        lastCycleCompleted: "",
        theme: "light",
        lang: "es"
    };
    const saved = localStorage.getItem("mathchamp_state");
    return saved ? { ...defaultState, ...JSON.parse(saved) } : defaultState;
}

function saveGameState(state) {
    localStorage.setItem("mathchamp_state", JSON.stringify(state));
    updateNavbarUI();
}

// --- SINTETIZADOR DE SONIDO WEB AUDIO API ---
let audioCtx = null;
let bgMusicInterval = null;
let isMusicOn = false;

function playTone(freq, type, duration) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function playSuccessSound() {
    playTone(523.25, "triangle", 0.15);
    setTimeout(() => playTone(659.25, "triangle", 0.15), 120);
    setTimeout(() => playTone(783.99, "triangle", 0.3), 240);
}

function playErrorSound() {
    playTone(300, "sawtooth", 0.25);
    setTimeout(() => playTone(220, "sawtooth", 0.4), 200);
}

function toggleBackgroundMusic(forceState = null) {
    isMusicOn = forceState !== null ? forceState : !isMusicOn;
    const btn = document.getElementById("btn-toggle-music");
    if (btn) btn.textContent = isMusicOn ? "🎵 Música de fondo: ON" : "🎵 Música de fondo: OFF";

    if (isMusicOn) {
        if (bgMusicInterval) clearInterval(bgMusicInterval);
        const notes = [261.6, 329.6, 392.0, 329.6];
        let step = 0;
        bgMusicInterval = setInterval(() => {
            playTone(notes[step % notes.length], "sine", 0.4);
            step++;
        }, 700);
    } else {
        clearInterval(bgMusicInterval);
    }
}

// --- ACTUALIZACIÓN DE NAVBAR Y MENÚ ---
function updateNavbarUI() {
    const state = getGameState();
    const xpEl = document.getElementById("nav-xp");
    const ptsEl = document.getElementById("nav-points");
    const avEl = document.getElementById("nav-avatar");

    if (xpEl) xpEl.textContent = `XP: ${state.xp}`;
    if (ptsEl) ptsEl.textContent = `Puntos: ${state.points} 🏆`;
    if (avEl) {
        const avObj = AVATARS_CATALOG.find(a => a.id === state.equippedAvatar) || AVATARS_CATALOG[0];
        avEl.textContent = avObj.icon;
    }
    document.documentElement.setAttribute("data-theme", state.theme);
}

function initCommonUI() {
    updateNavbarUI();

    const btnMenu = document.getElementById("btn-menu");
    const sideMenu = document.getElementById("side-menu");
    const btnCloseMenu = document.getElementById("btn-close-menu");

    if (btnMenu && sideMenu) {
        btnMenu.addEventListener("click", () => sideMenu.classList.remove("hidden"));
        btnCloseMenu.addEventListener("click", () => sideMenu.classList.add("hidden"));
    }

    const btnTheme = document.getElementById("btn-toggle-theme");
    if (btnTheme) {
        btnTheme.addEventListener("click", () => {
            const state = getGameState();
            state.theme = state.theme === "light" ? "dark" : "light";
            btnTheme.textContent = state.theme === "dark" ? "☀️ Modo Claro" : "🌙 Modo Oscuro";
            saveGameState(state);
        });
    }

    const btnMusic = document.getElementById("btn-toggle-music");
    if (btnMusic) btnMusic.addEventListener("click", () => toggleBackgroundMusic());

    const btnFaq = document.getElementById("btn-open-faq");
    const modalFaq = document.getElementById("modal-faq");
    const closeFaq = document.getElementById("close-faq");
    if (btnFaq && modalFaq) {
        btnFaq.addEventListener("click", () => modalFaq.classList.remove("hidden"));
        closeFaq.addEventListener("click", () => modalFaq.classList.add("hidden"));
    }
}

// ==========================================
// LÓGICA DE PÁGINA 2: JUEGO
// ==========================================
let currentExercises = [];
let currentIndex = 0;
let currentCycle = "";
let currentMode = "practica";
let correctCountSession = 0;
let timerInterval = null;
let secondsLeft = 120;

async function fetchExercisesForCycle(ciclo) {
    try {
        const response = await fetch(`${API_BASE_URL}/exercises?ciclo=${ciclo}`);
        if (!response.ok) throw new Error("API no disponible");
        const data = await response.json();
        return data.map(normalizeExerciseFromDB).filter(ex => ex.ciclo === ciclo).slice(0, 4);
    } catch (err) {
        const allLocal = getLocalExercises();
        return allLocal.filter(ex => ex.ciclo === ciclo).slice(0, 4);
    }
}

async function sendMetricToBackend(exerciseId, esCorrecta, opcionElegida, puntaje) {
    try {
        await fetch(`${API_BASE_URL}/metrics`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                exercise_id: exerciseId,
                es_correcta: esCorrecta,
                opcion_elegida: opcionElegida,
                puntaje_obtenido: puntaje
            })
        });
    } catch (_) {}
}

function initGamePage() {
    const cycleButtons = document.querySelectorAll(".select-cycle-btn");
    cycleButtons.forEach(btn => {
        btn.addEventListener("click", async (e) => {
            currentCycle = e.target.getAttribute("data-cycle");
            const modeRadio = document.querySelector('input[name="game-mode"]:checked');
            currentMode = modeRadio ? modeRadio.value : "practica";

            currentExercises = await fetchExercisesForCycle(currentCycle);
            if (currentExercises.length === 0) {
                alert(`No hay ejercicios cargados para ${currentCycle}. Agrégalos desde el Panel Admin (CRUD).`);
                return;
            }

            document.body.classList.remove("bg-primaria", "bg-secundaria");
            if (currentCycle === "Primaria") document.body.classList.add("bg-primaria");
            if (currentCycle === "Secundaria") document.body.classList.add("bg-secundaria");

            currentIndex = 0;
            correctCountSession = 0;

            document.getElementById("step-selection").classList.add("hidden");
            document.getElementById("step-quiz").classList.remove("hidden");

            const btnSkip = document.getElementById("btn-skip");
            const timerEl = document.getElementById("quiz-timer");

            if (currentMode === "examen") {
                btnSkip.classList.add("hidden");
                timerEl.classList.remove("hidden");
                toggleBackgroundMusic(true);
                startExamTimer();
            } else {
                btnSkip.classList.remove("hidden");
                timerEl.classList.add("hidden");
            }

            renderCurrentQuestion();
        });
    });

    document.getElementById("btn-skip").addEventListener("click", () => advanceQuestion());
    document.getElementById("btn-next").addEventListener("click", () => advanceQuestion());

    document.getElementById("btn-restart").addEventListener("click", () => {
        document.body.classList.remove("bg-primaria", "bg-secundaria");
        document.getElementById("step-results").classList.add("hidden");
        document.getElementById("step-selection").classList.remove("hidden");
        updateProgressBars(0, 0);
    });
}

function startExamTimer() {
    clearInterval(timerInterval);
    secondsLeft = 120;
    const timerEl = document.getElementById("quiz-timer");
    timerInterval = setInterval(() => {
        secondsLeft--;
        const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
        const secs = String(secondsLeft % 60).padStart(2, "0");
        timerEl.textContent = `⏱️ ${mins}:${secs}`;
        if (secondsLeft <= 0) {
            clearInterval(timerInterval);
            finishCycle();
        }
    }, 1000);
}

function updateProgressBars(answeredCount, totalCount) {
    const pct = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;
    document.getElementById("bar-general").style.width = `${pct}%`;
    document.getElementById("txt-general").textContent = `${pct}%`;
    document.getElementById("bar-topic").style.width = `${pct}%`;
    document.getElementById("txt-topic").textContent = `${answeredCount}/${totalCount || 4}`;
}

function renderCurrentQuestion() {
    const q = currentExercises[currentIndex];
    updateProgressBars(currentIndex, currentExercises.length);

    document.getElementById("quiz-badge-topic").textContent = `${currentCycle} • ${q.tema || "Matemática"}`;
    document.getElementById("quiz-counter").textContent = `Ejercicio ${currentIndex + 1} de ${currentExercises.length}`;
    document.getElementById("quiz-visual").textContent = q.visual || "📐";
    document.getElementById("quiz-question").textContent = q.consigna;

    const feedbackBox = document.getElementById("feedback-box");
    feedbackBox.classList.add("hidden");
    document.getElementById("btn-next").classList.add("hidden");

    const optionsContainer = document.getElementById("options-container");
    optionsContainer.innerHTML = "";

    const opts = [
        { key: "A", text: q.opcion_a },
        { key: "B", text: q.opcion_b },
        { key: "C", text: q.opcion_c },
        { key: "D", text: q.opcion_d }
    ];

    opts.forEach(opt => {
        const button = document.createElement("button");
        button.className = "option-btn";
        button.textContent = `${opt.key}) ${opt.text}`;
        button.addEventListener("click", () => handleAnswerSelection(opt.key, button));
        optionsContainer.appendChild(button);
    });
}

function handleAnswerSelection(selectedKey, clickedButton) {
    const q = currentExercises[currentIndex];
    const isCorrect = selectedKey === q.opcion_correcta;
    const allButtons = document.querySelectorAll(".option-btn");
    allButtons.forEach(b => b.disabled = true);

    const feedbackBox = document.getElementById("feedback-box");
    const animStage = document.getElementById("feedback-animation");
    const feedbackText = document.getElementById("feedback-text");
    feedbackBox.classList.remove("hidden");

    const state = getGameState();
    let pointsEarned = 0;

    if (isCorrect) {
        clickedButton.classList.add("correct");
        playSuccessSound();
        pointsEarned = currentMode === "examen" ? 40 : 25;
        state.points += pointsEarned;
        state.xp += 50;
        correctCountSession++;

        if (currentCycle === "Primaria" && !state.unlockedBadges.includes("maestro_sumas")) {
            state.unlockedBadges.push("maestro_sumas");
        }
        if (currentCycle === "Secundaria" && !state.unlockedBadges.includes("genio_algebra")) {
            state.unlockedBadges.push("genio_algebra");
        }

        animStage.innerHTML = `🇦🇷⚽🕺 <span class="cup-bounce">🏆</span>`;
        feedbackText.innerHTML = `<strong>¡GOOOLAZO! Respuesta Correcta (+${pointsEarned} pts, +50 XP)</strong><br>¡Messi levanta la copa celebrando tu resultado!`;
    } else {
        clickedButton.classList.add("wrong");
        playErrorSound();
        allButtons.forEach(b => {
            if (b.textContent.startsWith(q.opcion_correcta + ")")) b.classList.add("correct");
        });

        animStage.innerHTML = `😢🇦🇷 <span class="cup-fly-away">🏆💨</span>`;
        feedbackText.innerHTML = `<strong>¡Uy, pegó en el palo! Respuesta Incorrecta.</strong><br>La copa se aleja volando... La respuesta correcta era la <strong>${q.opcion_correcta}</strong>.`;
    }

    saveGameState(state);
    sendMetricToBackend(q.id, isCorrect, selectedKey, pointsEarned);
    document.getElementById("btn-next").classList.remove("hidden");
}

function advanceQuestion() {
    currentIndex++;
    if (currentIndex < currentExercises.length) {
        renderCurrentQuestion();
    } else {
        finishCycle();
    }
}

function finishCycle() {
    clearInterval(timerInterval);
    updateProgressBars(currentExercises.length, currentExercises.length);

    const state = getGameState();
    state.completed100 = true;
    state.lastCycleCompleted = currentCycle;

    if (currentCycle === "Primaria" && !state.unlockedBadges.includes("campeon_primaria")) {
        state.unlockedBadges.push("campeon_primaria");
    }
    if (currentCycle === "Secundaria" && !state.unlockedBadges.includes("leyenda_secundaria")) {
        state.unlockedBadges.push("leyenda_secundaria");
    }
    saveGameState(state);

    document.getElementById("step-quiz").classList.add("hidden");
    document.getElementById("step-results").classList.remove("hidden");

    document.getElementById("results-summary").textContent =
        `Finalizaste el ciclo ${currentCycle} (${currentMode.toUpperCase()}) con ${correctCountSession} de ${currentExercises.length} respuestas correctas. Puntos totales disponibles: ${state.points} 🏆.`;

    const badgesList = document.getElementById("unlocked-badges-list");
    badgesList.innerHTML = "";
    BADGES_CATALOG.forEach(badge => {
        const unlocked = state.unlockedBadges.includes(badge.id);
        const div = document.createElement("div");
        div.className = `badge-item ${unlocked ? "" : "locked"}`;
        div.innerHTML = `
            <div class="badge-icon">${badge.icon}</div>
            <h4>${badge.nombre}</h4>
            <p style="font-size:0.85rem;">${unlocked ? "✅ Desbloqueada" : "🔒 Bloqueada"}</p>
        `;
        badgesList.appendChild(div);
    });
}

// ==========================================
// LÓGICA DE PÁGINA 3: TIENDA Y CERTIFICADO
// ==========================================
function initStorePage() {
    renderAvatarsStore();
    renderAllBadges();
    initCertificateSection();
}

function renderAvatarsStore() {
    const state = getGameState();
    const grid = document.getElementById("avatars-grid");
    grid.innerHTML = "";

    AVATARS_CATALOG.forEach(avatar => {
        const owned = state.ownedAvatars.includes(avatar.id);
        const equipped = state.equippedAvatar === avatar.id;

        const card = document.createElement("div");
        card.className = "avatar-item";
        card.innerHTML = `
            <div class="avatar-icon">${avatar.icon}</div>
            <h4>${avatar.nombre}</h4>
            <p>${owned ? "Adquirido" : `Costo: ${avatar.cost} pts 🏆`}</p>
        `;

        const btn = document.createElement("button");
        btn.className = equipped ? "btn-secondary" : "btn-primary";
        btn.style.marginTop = "0.6rem";

        if (equipped) {
            btn.textContent = "Equipado ✓";
            btn.disabled = true;
        } else if (owned) {
            btn.textContent = "Equipar";
            btn.addEventListener("click", () => {
                const st = getGameState();
                st.equippedAvatar = avatar.id;
                saveGameState(st);
                renderAvatarsStore();
            });
        } else {
            btn.textContent = `Canjear (${avatar.cost} pts)`;
            btn.addEventListener("click", () => {
                const st = getGameState();
                if (st.points >= avatar.cost) {
                    st.points -= avatar.cost;
                    st.ownedAvatars.push(avatar.id);
                    st.equippedAvatar = avatar.id;
                    saveGameState(st);
                    renderAvatarsStore();
                } else {
                    alert("No tienes suficientes puntos. ¡Sigue practicando!");
                }
            });
        }

        card.appendChild(btn);
        grid.appendChild(card);
    });
}

function renderAllBadges() {
    const state = getGameState();
    const grid = document.getElementById("all-badges-grid");
    grid.innerHTML = "";

    BADGES_CATALOG.forEach(badge => {
        const unlocked = state.unlockedBadges.includes(badge.id);
        const div = document.createElement("div");
        div.className = `badge-item ${unlocked ? "" : "locked"}`;
        div.innerHTML = `
            <div class="badge-icon">${badge.icon}</div>
            <h4>${badge.nombre}</h4>
            <p style="font-size:0.85rem;">${badge.desc}</p>
        `;
        grid.appendChild(div);
    });
}

function initCertificateSection() {
    const state = getGameState();
    const lockedMsg = document.getElementById("cert-locked-msg");
    const unlockedArea = document.getElementById("cert-unlocked-area");

    if (!state.completed100) return;

    lockedMsg.classList.add("hidden");
    unlockedArea.classList.remove("hidden");

    const logoImg = new Image();
    logoImg.src = "imagenes/logo.jpeg";

    const drawCertificate = (studentName) => {
        const canvas = document.getElementById("certificate-canvas");
        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#fffdf7";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 12;
        ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

        if (logoImg.complete && logoImg.naturalWidth > 0) {
            ctx.drawImage(logoImg, canvas.width / 2 - 90, 35, 180, 68);
        }

        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.font = "bold 32px Georgia";
        ctx.fillText("CERTIFICADO DE FINALIZACIÓN", canvas.width / 2, 145);

        ctx.font = "19px Segoe UI";
        ctx.fillStyle = "#475569";
        ctx.fillText("La Plataforma Educativa MathQuest otorga el presente diploma a:", canvas.width / 2, 195);

        ctx.font = "bold 40px Georgia";
        ctx.fillStyle = "#0284c7";
        ctx.fillText(studentName || "Estudiante Destacado", canvas.width / 2, 260);

        ctx.font = "20px Segoe UI";
        ctx.fillStyle = "#1e293b";
        ctx.fillText(`Por haber completado el 100% de los ejercicios del Nivel ${state.lastCycleCompleted || "Matemática"}`, canvas.width / 2, 320);
        ctx.fillText(`Experiencia acumulada: ${state.xp} XP  |  Insignias obtenidas: ${state.unlockedBadges.length}`, canvas.width / 2, 360);

        ctx.font = "bold 28px Segoe UI";
        ctx.fillText("🏆⚽📐", canvas.width / 2, 425);
    };

    logoImg.onload = () => drawCertificate("Estudiante Destacado");
    drawCertificate("Estudiante Destacado");

    document.getElementById("btn-generate-cert").addEventListener("click", () => {
        const name = document.getElementById("student-name").value.trim();
        drawCertificate(name);
    });

    document.getElementById("btn-download-cert").addEventListener("click", () => {
        const canvas = document.getElementById("certificate-canvas");
        const link = document.createElement("a");
        link.download = "Certificado_MathQuest.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    });
}

// ==========================================
// LÓGICA DE PÁGINA 4: PANEL ADMIN (4 CRUDS COMPLETOS)
// ==========================================
let adminExercisesCache = [];
let adminLevelsCache = [];
let adminBadgesCache = [];
let adminMetricsCache = [];

async function initAdminPage() {
    initAdminTabs();
    setupExercisesCRUD();
    setupLevelsCRUD();
    setupBadgesCRUD();
    setupMetricsCRUD();

    await refreshAllAdminData();
}

function initAdminTabs() {
    const tabBtns = document.querySelectorAll(".tab-btn");
    const panels = document.querySelectorAll(".entity-panel");

    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            tabBtns.forEach(b => b.classList.remove("active"));
            panels.forEach(p => p.classList.add("hidden"));

            btn.classList.add("active");
            const target = btn.getAttribute("data-tab");
            document.getElementById(`panel-${target}`).classList.remove("hidden");
        });
    });
}

async function refreshAllAdminData() {
    const statusBadge = document.getElementById("api-status-badge");
    try {
        const [resBadges, resLevels, resExercises, resMetrics] = await Promise.all([
            fetch(`${API_BASE_URL}/badges`),
            fetch(`${API_BASE_URL}/levels`),
            fetch(`${API_BASE_URL}/exercises`),
            fetch(`${API_BASE_URL}/metrics`)
        ]);

        if (!resExercises.ok) throw new Error("Error de conexión con la API");

        adminBadgesCache = resBadges.ok ? await resBadges.json() : [];
        adminLevelsCache = resLevels.ok ? await resLevels.json() : [];
        const rawExercises = await resExercises.json();
        adminExercisesCache = rawExercises.map(normalizeExerciseFromDB);
        adminMetricsCache = resMetrics.ok ? await resMetrics.json() : [];

        saveLocalExercises(adminExercisesCache);
        if (statusBadge) statusBadge.textContent = "🟢 Conectado a API REST (4 Entidades)";
    } catch (_) {
        adminExercisesCache = getLocalExercises();
        if (statusBadge) statusBadge.textContent = "🟡 Modo Offline (LocalStorage)";
    }

    populateForeignKeySelects();
    renderBadgesTable();
    renderLevelsTable();
    renderAdminTable();
    renderMetricsTable();
}

function populateForeignKeySelects() {
    // FK: level_id en Exercises
    const exLevelSel = document.getElementById("exercise-level-select");
    if (exLevelSel && adminLevelsCache.length > 0) {
        exLevelSel.innerHTML = adminLevelsCache
            .map(l => `<option value="${l.id}">#${l.id} - ${l.nombre} (${l.ciclo})</option>`)
            .join("");
    }

    // FK: insignia_asociada_id en Levels
    const lvlBadgeSel = document.getElementById("level-badge-select");
    if (lvlBadgeSel) {
        lvlBadgeSel.innerHTML = `<option value="">Sin insignia asociada</option>` +
            adminBadgesCache.map(b => `<option value="${b.id}">${b.icono_url || "🏅"} #${b.id} - ${b.nombre}</option>`).join("");
    }

    // FK: exercise_id en Metrics
    const metExSel = document.getElementById("metric-exercise-select");
    if (metExSel) {
        metExSel.innerHTML = adminExercisesCache
            .map(ex => `<option value="${ex.id}">#${ex.id} - ${ex.consigna.slice(0, 55)}...</option>`)
            .join("");
    }
}

// --- 1. CRUD EXERCISES ---
function setupExercisesCRUD() {
    const form = document.getElementById("crud-form");
    const btnCancel = document.getElementById("btn-cancel-edit");
    const filterSelect = document.getElementById("filter-ciclo");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const idValue = document.getElementById("exercise-id").value;
        const levelId = Number(document.getElementById("exercise-level-select").value);
        const visualVal = document.getElementById("exercise-visual").value.trim() || "📐";

        const payload = {
            level_id: levelId,
            dificultad: document.getElementById("exercise-dificultad").value,
            visual: visualVal,
            imagen_url: visualVal,
            consigna: document.getElementById("exercise-consigna").value.trim(),
            opcion_a: document.getElementById("opt-a").value.trim(),
            opcion_b: document.getElementById("opt-b").value.trim(),
            opcion_c: document.getElementById("opt-c").value.trim(),
            opcion_d: document.getElementById("opt-d").value.trim(),
            opcion_correcta: document.getElementById("exercise-correcta").value
        };

        if (idValue) {
            await fetch(`${API_BASE_URL}/exercises/${idValue}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } else {
            await fetch(`${API_BASE_URL}/exercises`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        }

        resetAdminForm();
        await refreshAllAdminData();
    });

    btnCancel.addEventListener("click", () => resetAdminForm());
    filterSelect.addEventListener("change", () => renderAdminTable());
}

function renderAdminTable() {
    const tbody = document.getElementById("crud-table-body");
    const filter = document.getElementById("filter-ciclo").value;
    tbody.innerHTML = "";

    const filtered = filter === "TODOS"
        ? adminExercisesCache
        : adminExercisesCache.filter(ex => ex.ciclo === filter);

    filtered.forEach(ex => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>#${ex.id}</strong></td>
            <td><span class="tag">${ex.ciclo}</span></td>
            <td>${ex.tema || "-"}</td>
            <td>${ex.consigna}</td>
            <td><strong>${ex.opcion_correcta}</strong></td>
            <td class="action-btns">
                <button class="btn-edit" data-id="${ex.id}">✏️ Editar</button>
                <button class="btn-delete" data-id="${ex.id}">🗑️ Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btn-edit").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = Number(btn.getAttribute("data-id"));
            const ex = adminExercisesCache.find(item => item.id === id);
            if (!ex) return;

            document.getElementById("form-title").textContent = `✏️ Editando Ejercicio #${ex.id}`;
            document.getElementById("exercise-id").value = ex.id;
            document.getElementById("exercise-level-select").value = ex.level_id;
            document.getElementById("exercise-dificultad").value = ex.dificultad || "Media";
            document.getElementById("exercise-visual").value = ex.visual || "";
            document.getElementById("exercise-consigna").value = ex.consigna;
            document.getElementById("opt-a").value = ex.opcion_a;
            document.getElementById("opt-b").value = ex.opcion_b;
            document.getElementById("opt-c").value = ex.opcion_c;
            document.getElementById("opt-d").value = ex.opcion_d;
            document.getElementById("exercise-correcta").value = ex.opcion_correcta;

            document.getElementById("btn-save-exercise").textContent = "🔄 Actualizar Ejercicio";
            document.getElementById("btn-cancel-edit").classList.remove("hidden");
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });

    tbody.querySelectorAll(".btn-delete").forEach(btn => {
        btn.addEventListener("click", async () => {
            const id = Number(btn.getAttribute("data-id"));
            if (!confirm(`¿Seguro que deseas eliminar el ejercicio #${id}?`)) return;
            await fetch(`${API_BASE_URL}/exercises/${id}`, { method: "DELETE" });
            await refreshAllAdminData();
        });
    });
}

function resetAdminForm() {
    document.getElementById("crud-form").reset();
    document.getElementById("exercise-id").value = "";
    document.getElementById("form-title").textContent = "➕ Crear Nuevo Ejercicio";
    document.getElementById("btn-save-exercise").textContent = "💾 Guardar Ejercicio";
    document.getElementById("btn-cancel-edit").classList.add("hidden");
}

// --- 2. CRUD LEVELS ---
function setupLevelsCRUD() {
    const form = document.getElementById("level-form");
    const btnCancel = document.getElementById("btn-cancel-level");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const idValue = document.getElementById("level-id").value;
        const payload = {
            nombre: document.getElementById("level-nombre").value.trim(),
            ciclo: document.getElementById("level-ciclo").value,
            orden: Number(document.getElementById("level-orden").value),
            descripcion: document.getElementById("level-descripcion").value.trim(),
            insignia_asociada_id: document.getElementById("level-badge-select").value || null
        };

        if (idValue) {
            await fetch(`${API_BASE_URL}/levels/${idValue}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } else {
            await fetch(`${API_BASE_URL}/levels`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        }

        form.reset();
        document.getElementById("level-id").value = "";
        document.getElementById("level-form-title").textContent = "➕ Crear Nuevo Nivel / Guía";
        document.getElementById("btn-save-level").textContent = "💾 Guardar Nivel";
        btnCancel.classList.add("hidden");
        await refreshAllAdminData();
    });

    btnCancel.addEventListener("click", () => {
        form.reset();
        document.getElementById("level-id").value = "";
        document.getElementById("level-form-title").textContent = "➕ Crear Nuevo Nivel / Guía";
        document.getElementById("btn-save-level").textContent = "💾 Guardar Nivel";
        btnCancel.classList.add("hidden");
    });
}

function renderLevelsTable() {
    const tbody = document.getElementById("levels-table-body");
    if (!tbody) return;
    tbody.innerHTML = "";

    adminLevelsCache.forEach(lvl => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>#${lvl.id}</strong></td>
            <td>${lvl.nombre}</td>
            <td><span class="tag">${lvl.ciclo}</span></td>
            <td>${lvl.descripcion || "-"}</td>
            <td>${lvl.orden}</td>
            <td>${lvl.insignia_nombre ? `${lvl.insignia_icono || "🏅"} ${lvl.insignia_nombre}` : "Ninguna"}</td>
            <td class="action-btns">
                <button class="btn-edit-lvl" data-id="${lvl.id}">✏️ Editar</button>
                <button class="btn-delete-lvl" data-id="${lvl.id}">🗑️ Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btn-edit-lvl").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = Number(btn.getAttribute("data-id"));
            const lvl = adminLevelsCache.find(item => item.id === id);
            if (!lvl) return;

            document.getElementById("level-form-title").textContent = `✏️ Editando Nivel #${lvl.id}`;
            document.getElementById("level-id").value = lvl.id;
            document.getElementById("level-nombre").value = lvl.nombre;
            document.getElementById("level-ciclo").value = lvl.ciclo;
            document.getElementById("level-orden").value = lvl.orden;
            document.getElementById("level-descripcion").value = lvl.descripcion || "";
            document.getElementById("level-badge-select").value = lvl.insignia_asociada_id || "";

            document.getElementById("btn-save-level").textContent = "🔄 Actualizar Nivel";
            document.getElementById("btn-cancel-level").classList.remove("hidden");
        });
    });

    tbody.querySelectorAll(".btn-delete-lvl").forEach(btn => {
        btn.addEventListener("click", async () => {
            const id = Number(btn.getAttribute("data-id"));
            if (!confirm(`¿Eliminar el nivel #${id}? También se eliminarán sus ejercicios asociados.`)) return;
            await fetch(`${API_BASE_URL}/levels/${id}`, { method: "DELETE" });
            await refreshAllAdminData();
        });
    });
}

// --- 3. CRUD BADGES ---
function setupBadgesCRUD() {
    const form = document.getElementById("badge-form");
    const btnCancel = document.getElementById("btn-cancel-badge");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const idValue = document.getElementById("badge-id").value;
        const payload = {
            nombre: document.getElementById("badge-nombre").value.trim(),
            icono_url: document.getElementById("badge-icono").value.trim(),
            niveles_obtenidos: Number(document.getElementById("badge-niveles").value),
            descripcion: document.getElementById("badge-descripcion").value.trim(),
            criterio_desbloqueo: document.getElementById("badge-criterio").value.trim()
        };

        if (idValue) {
            await fetch(`${API_BASE_URL}/badges/${idValue}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } else {
            await fetch(`${API_BASE_URL}/badges`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        }

        form.reset();
        document.getElementById("badge-id").value = "";
        document.getElementById("badge-form-title").textContent = "➕ Crear Nueva Insignia";
        document.getElementById("btn-save-badge").textContent = "💾 Guardar Insignia";
        btnCancel.classList.add("hidden");
        await refreshAllAdminData();
    });

    btnCancel.addEventListener("click", () => {
        form.reset();
        document.getElementById("badge-id").value = "";
        document.getElementById("badge-form-title").textContent = "➕ Crear Nueva Insignia";
        document.getElementById("btn-save-badge").textContent = "💾 Guardar Insignia";
        btnCancel.classList.add("hidden");
    });
}

function renderBadgesTable() {
    const tbody = document.getElementById("badges-table-body");
    if (!tbody) return;
    tbody.innerHTML = "";

    adminBadgesCache.forEach(b => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>#${b.id}</strong></td>
            <td style="font-size: 1.4rem;">${b.icono_url || "🏅"}</td>
            <td>${b.nombre}</td>
            <td>${b.descripcion || "-"}</td>
            <td>${b.niveles_obtenidos}</td>
            <td><code>${b.criterio_desbloqueo || "-"}</code></td>
            <td class="action-btns">
                <button class="btn-edit-bdg" data-id="${b.id}">✏️ Editar</button>
                <button class="btn-delete-bdg" data-id="${b.id}">🗑️ Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btn-edit-bdg").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = Number(btn.getAttribute("data-id"));
            const b = adminBadgesCache.find(item => item.id === id);
            if (!b) return;

            document.getElementById("badge-form-title").textContent = `✏️ Editando Insignia #${b.id}`;
            document.getElementById("badge-id").value = b.id;
            document.getElementById("badge-nombre").value = b.nombre;
            document.getElementById("badge-icono").value = b.icono_url || "🏅";
            document.getElementById("badge-niveles").value = b.niveles_obtenidos;
            document.getElementById("badge-descripcion").value = b.descripcion || "";
            document.getElementById("badge-criterio").value = b.criterio_desbloqueo || "";

            document.getElementById("btn-save-badge").textContent = "🔄 Actualizar Insignia";
            document.getElementById("btn-cancel-badge").classList.remove("hidden");
        });
    });

    tbody.querySelectorAll(".btn-delete-bdg").forEach(btn => {
        btn.addEventListener("click", async () => {
            const id = Number(btn.getAttribute("data-id"));
            if (!confirm(`¿Seguro que deseas eliminar la insignia #${id}?`)) return;
            await fetch(`${API_BASE_URL}/badges/${id}`, { method: "DELETE" });
            await refreshAllAdminData();
        });
    });
}

// --- 4. CRUD EXERCISE_METRICS ---
function setupMetricsCRUD() {
    const form = document.getElementById("metric-form");
    const btnCancel = document.getElementById("btn-cancel-metric");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const idValue = document.getElementById("metric-id").value;
        const payload = {
            exercise_id: Number(document.getElementById("metric-exercise-select").value),
            opcion_elegida: document.getElementById("metric-opcion").value,
            es_correcta: document.getElementById("metric-correcta").value === "true",
            puntaje_obtenido: Number(document.getElementById("metric-puntaje").value)
        };

        if (idValue) {
            await fetch(`${API_BASE_URL}/metrics/${idValue}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        } else {
            await fetch(`${API_BASE_URL}/metrics`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
        }

        form.reset();
        document.getElementById("metric-id").value = "";
        document.getElementById("metric-form-title").textContent = "➕ Registrar / Editar Métrica de Intento";
        document.getElementById("btn-save-metric").textContent = "💾 Guardar Métrica";
        btnCancel.classList.add("hidden");
        await refreshAllAdminData();
    });

    btnCancel.addEventListener("click", () => {
        form.reset();
        document.getElementById("metric-id").value = "";
        document.getElementById("metric-form-title").textContent = "➕ Registrar / Editar Métrica de Intento";
        document.getElementById("btn-save-metric").textContent = "💾 Guardar Métrica";
        btnCancel.classList.add("hidden");
    });
}

function renderMetricsTable() {
    const tbody = document.getElementById("metrics-table-body");
    if (!tbody) return;
    tbody.innerHTML = "";

    adminMetricsCache.forEach(m => {
        const tr = document.createElement("tr");
        const fecha = m.fecha_intento ? new Date(m.fecha_intento).toLocaleString("es-AR") : "-";
        tr.innerHTML = `
            <td><strong>#${m.id}</strong></td>
            <td>#${m.exercise_id} - ${m.ejercicio_consigna ? m.ejercicio_consigna.slice(0, 45) + "..." : ""}</td>
            <td><strong>${m.opcion_elegida || "-"}</strong></td>
            <td>${m.es_correcta ? "✅ Correcta" : "❌ Incorrecta"}</td>
            <td>${m.puntaje_obtenido} pts</td>
            <td>${fecha}</td>
            <td class="action-btns">
                <button class="btn-edit-met" data-id="${m.id}">✏️ Editar</button>
                <button class="btn-delete-met" data-id="${m.id}">🗑️ Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btn-edit-met").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = Number(btn.getAttribute("data-id"));
            const m = adminMetricsCache.find(item => item.id === id);
            if (!m) return;

            document.getElementById("metric-form-title").textContent = `✏️ Editando Métrica #${m.id}`;
            document.getElementById("metric-id").value = m.id;
            document.getElementById("metric-exercise-select").value = m.exercise_id;
            document.getElementById("metric-opcion").value = m.opcion_elegida || "A";
            document.getElementById("metric-correcta").value = String(m.es_correcta);
            document.getElementById("metric-puntaje").value = m.puntaje_obtenido;

            document.getElementById("btn-save-metric").textContent = "🔄 Actualizar Métrica";
            document.getElementById("btn-cancel-metric").classList.remove("hidden");
        });
    });

    tbody.querySelectorAll(".btn-delete-met").forEach(btn => {
        btn.addEventListener("click", async () => {
            const id = Number(btn.getAttribute("data-id"));
            if (!confirm(`¿Seguro que deseas eliminar la métrica #${id}?`)) return;
            await fetch(`${API_BASE_URL}/metrics/${id}`, { method: "DELETE" });
            await refreshAllAdminData();
        });
    });
}

// --- INICIALIZADOR GENERAL ---
document.addEventListener("DOMContentLoaded", () => {
    initCommonUI();
    const page = document.body.getAttribute("data-page");
    if (page === "juego") initGamePage();
    if (page === "tienda") initStorePage();
    if (page === "admin") initAdminPage();
});