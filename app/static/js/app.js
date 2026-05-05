/* ================================================
   CONSULTA CEP — JavaScript Application
   ================================================ */

const HISTORY_KEY = "cep_history";
const MAX_HISTORY = 8;

// Elementos DOM
const cepInput = document.getElementById("cepInput");
const searchBtn = document.getElementById("searchBtn");
const loadingSection = document.getElementById("loadingSection");
const resultSection = document.getElementById("resultSection");
const errorSection = document.getElementById("errorSection");
const errorMessage = document.getElementById("errorMessage");
const historySection = document.getElementById("historySection");
const historyList = document.getElementById("historyList");

// ================================================
// Máscara de CEP (XXXXX-XXX)
// ================================================
cepInput.addEventListener("input", function (e) {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 8) value = value.slice(0, 8);
    if (value.length > 5) {
        value = value.slice(0, 5) + "-" + value.slice(5);
    }
    e.target.value = value;
});

// Enter para buscar
cepInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();
        buscarCep();
    }
});

// ================================================
// Buscar CEP
// ================================================
async function buscarCep() {
    const rawCep = cepInput.value.replace(/\D/g, "");

    if (rawCep.length !== 8) {
        mostrarErro("Informe um CEP válido com 8 dígitos.");
        return;
    }

    // Esconde seções anteriores
    esconderResultados();
    loadingSection.style.display = "flex";
    searchBtn.disabled = true;

    try {
        const response = await fetch(`/api/cep/${rawCep}`);
        const data = await response.json();

        if (!response.ok) {
            const msg = data.detail?.message || data.detail || "CEP não encontrado.";
            mostrarErro(msg);
            return;
        }

        mostrarResultado(data);
        salvarHistorico(data);
    } catch (err) {
        mostrarErro("Erro de conexão. Tente novamente.");
    } finally {
        loadingSection.style.display = "none";
        searchBtn.disabled = false;
    }
}

// ================================================
// Mostrar resultado
// ================================================
function mostrarResultado(data) {
    esconderResultados();

    document.getElementById("valCep").textContent = formatarCep(data.cep);
    document.getElementById("valState").textContent = data.state || "—";
    document.getElementById("valCity").textContent = data.city || "—";
    document.getElementById("valNeighborhood").textContent = data.neighborhood || "—";
    document.getElementById("valStreet").textContent = data.street || "—";

    resultSection.style.display = "block";
    renderizarHistorico();
}

// ================================================
// Mostrar erro
// ================================================
function mostrarErro(msg) {
    esconderResultados();
    loadingSection.style.display = "none";
    errorMessage.textContent = msg;
    errorSection.style.display = "flex";
}

// ================================================
// Esconder seções de resultado
// ================================================
function esconderResultados() {
    resultSection.style.display = "none";
    errorSection.style.display = "none";
    historySection.style.display = "none";
}

// ================================================
// Nova consulta
// ================================================
function novaConsulta() {
    esconderResultados();
    cepInput.value = "";
    cepInput.focus();
    renderizarHistorico();
}

// ================================================
// Formatar CEP
// ================================================
function formatarCep(cep) {
    const limpo = cep.replace(/\D/g, "");
    if (limpo.length === 8) {
        return limpo.slice(0, 5) + "-" + limpo.slice(5);
    }
    return cep;
}

// ================================================
// Histórico — LocalStorage
// ================================================
function getHistorico() {
    try {
        return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch {
        return [];
    }
}

function salvarHistorico(data) {
    let historico = getHistorico();

    // Remove duplicata
    historico = historico.filter((item) => item.cep !== data.cep);

    // Adiciona no início
    historico.unshift({
        cep: data.cep,
        state: data.state,
        city: data.city,
        neighborhood: data.neighborhood,
        street: data.street,
    });

    // Limita tamanho
    if (historico.length > MAX_HISTORY) {
        historico = historico.slice(0, MAX_HISTORY);
    }

    localStorage.setItem(HISTORY_KEY, JSON.stringify(historico));
}

function limparHistorico() {
    localStorage.removeItem(HISTORY_KEY);
    historySection.style.display = "none";
}

function renderizarHistorico() {
    const historico = getHistorico();
    if (historico.length === 0) {
        historySection.style.display = "none";
        return;
    }

    historyList.innerHTML = "";
    historico.forEach((item) => {
        const chip = document.createElement("div");
        chip.className = "history-chip";
        chip.onclick = () => {
            cepInput.value = formatarCep(item.cep);
            buscarCep();
        };

        const endereco = [item.street, item.neighborhood, item.city, item.state]
            .filter(Boolean)
            .join(", ");

        chip.innerHTML = `
            <div class="history-chip-info">
                <span class="history-chip-cep">${formatarCep(item.cep)}</span>
                <span class="history-chip-address">${endereco}</span>
            </div>
            <span class="history-chip-arrow">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="m9 18 6-6-6-6"/>
                </svg>
            </span>
        `;
        historyList.appendChild(chip);
    });

    historySection.style.display = "block";
}

// ================================================
// Inicialização
// ================================================
document.addEventListener("DOMContentLoaded", () => {
    renderizarHistorico();
    cepInput.focus();
});
