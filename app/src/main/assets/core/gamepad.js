/* -------------------------------------------------
   Gamepad Overlay Script – Virtual PlayStation Controls
   ------------------------------------------------- */

/* Utility: get and set numeric CSS variables */
const setCssVar = (name, value) => document.documentElement.style.setProperty(name, value);
const getCssVar = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name) || fallback;

/* -----------------------------------------------------------------
   Configuration Management (localStorage)
   ----------------------------------------------------------------- */
const CONFIG_KEY = 'virtual_gamepad_config';

function loadConfig() {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function saveConfig(cfg) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
}

/* Apply stored config to CSS variables and button styles */
function applyConfig(cfg) {
    if (!cfg) return;
    if (cfg.opacity !== undefined) {
        setCssVar('--button-opacity', cfg.opacity);
        const slider = document.getElementById('cfg-opacity');
        if (slider) slider.value = cfg.opacity;
    }
    if (cfg.size !== undefined) {
        setCssVar('--button-size', cfg.size + 'px');
        const slider = document.getElementById('cfg-size');
        if (slider) slider.value = cfg.size;
    }
}

/* -----------------------------------------------------------------
   HTML Generation – overlay + controls + config UI
   ----------------------------------------------------------------- */
function createOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'gamepad-overlay';
    overlay.innerHTML = `
        <!-- D‑Pad -->
        <div id="btn-up" class="gamepad-button">▲</div>
        <div id="btn-down" class="gamepad-button">▼</div>
        <div id="btn-left" class="gamepad-button">◀</div>
        <div id="btn-right" class="gamepad-button">▶</div>
        <!-- Left analog -->
        <div id="analog-left" class="gamepad-button"></div>

        <!-- Action buttons -->
        <div id="btn-triangle" class="gamepad-button">△</div>
        <div id="btn-square" class="gamepad-button">□</div>
        <div id="btn-circle" class="gamepad-button">○</div>
        <div id="btn-cross" class="gamepad-button">✖</div>

        <!-- Right analog -->
        <div id="analog-right" class="gamepad-button"></div>

        <!-- Shoulder buttons -->
        <div id="btn-l1" class="gamepad-button">L1</div>
        <div id="btn-l2" class="gamepad-button">L2</div>
        <div id="btn-r1" class="gamepad-button">R1</div>
        <div id="btn-r2" class="gamepad-button">R2</div>

        <!-- Select / Start -->
        <div id="btn-select" class="gamepad-button">SELECT</div>
        <div id="btn-start" class="gamepad-button">START</div>

        <!-- Center config button -->
        <div id="btn-config" class="gamepad-button">⚙</div>

        <!-- Configuration Modal -->
        <div id="gamepad-config">
            <h3 style="margin-top:0;">Configurações do Gamepad</h3>
            <label>Tamanho dos Botões (%): <input type="range" id="cfg-size" min="30" max="120" step="1"></label>
            <label>Opacidade (%): <input type="range" id="cfg-opacity" min="10" max="100" step="1"></label>
            <div style="margin-top:10px; text-align:center;">
                <button id="cfg-reset" class="cfg-btn">Redefinir</button>
                <button id="cfg-save" class="cfg-btn">Salvar</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
}

/* -----------------------------------------------------------------
   Interaction – press feedback, drag & drop
   ----------------------------------------------------------------- */
function addPressFeedback(btn) {
    btn.addEventListener('pointerdown', () => btn.classList.add('pressed'));
    btn.addEventListener('pointerup', () => btn.classList.remove('pressed'));
    btn.addEventListener('pointerleave', () => btn.classList.remove('pressed'));
}

/* Simple drag‑and‑drop for any button */
function enableDragging(btn) {
    let offsetX = 0, offsetY = 0;
    const onDown = (e) => {
        e.preventDefault();
        offsetX = e.clientX - btn.offsetLeft;
        offsetY = e.clientY - btn.offsetTop;
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
    };
    const onMove = (e) => {
        btn.style.left = (e.clientX - offsetX) + 'px';
        btn.style.top = (e.clientY - offsetY) + 'px';
    };
    const onUp = () => {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
    };
    btn.addEventListener('pointerdown', onDown);
}

/* -----------------------------------------------------------------
   Configuration UI Logic
   ----------------------------------------------------------------- */
function initConfigUI() {
    const configBtn = document.getElementById('btn-config');
    const menu = document.getElementById('gamepad-config');
    const saveBtn = document.getElementById('cfg-save');
    const resetBtn = document.getElementById('cfg-reset');
    const sizeSlider = document.getElementById('cfg-size');
    const opacitySlider = document.getElementById('cfg-opacity');

    configBtn.addEventListener('click', () => {
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    });

    // Update CSS vars live while sliding
    sizeSlider.addEventListener('input', (e) => {
        const sz = e.target.value;
        setCssVar('--button-size', sz + 'px');
    });
    opacitySlider.addEventListener('input', (e) => {
        const op = e.target.value / 100;
        setCssVar('--button-opacity', op);
    });

    saveBtn.addEventListener('click', () => {
        const cfg = {
            size: sizeSlider.value,
            opacity: opacitySlider.value / 100
        };
        saveConfig(cfg);
        menu.style.display = 'none';
    });

    resetBtn.addEventListener('click', () => {
        // defaults
        setCssVar('--button-size', '60px');
        setCssVar('--button-opacity', '0.65');
        sizeSlider.value = 60;
        opacitySlider.value = 65;
        localStorage.removeItem(CONFIG_KEY);
    });
}

/* -----------------------------------------------------------------
   Initialization – called after DOM is ready
   ----------------------------------------------------------------- */
function initGamepad() {
    createOverlay();

    // Attach press feedback & dragging to all buttons
    document.querySelectorAll('.gamepad-button').forEach(btn => {
        addPressFeedback(btn);
        enableDragging(btn);
    });

    initConfigUI();

    // Apply persisted configuration (if any)
    const saved = loadConfig();
    if (saved) applyConfig(saved);
}

/* Run when the page finishes loading */
window.addEventListener('load', initGamepad);