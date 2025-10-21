/**
 * Aplicação da Calculadora Web de Impressão 3D
 * Gerencia a interatividade, conversão de tempo e exibição dos resultados
 */

// Elementos do DOM
const timeInput = document.getElementById(\'time-input\');
const decimalDisplay = document.getElementById(\'decimal-display\');
const decimalInput = document.getElementById(\'decimal-input\');
const calculateBtn = document.getElementById(\'calculate-btn\');
const resultContainer = document.getElementById(\'result-container\');
const resultCard = document.getElementById(\'result-card\');
const errorMessage = document.getElementById(\'error-message\');
const currentTimeDisplay = document.getElementById(\'current-time\');

// Event Listeners
calculateBtn.addEventListener(\'click\', handleCalculate);
timeInput.addEventListener(\'input\', handleTimeInput);
timeInput.addEventListener(\'keypress\', (e) => {
    if (e.key === \'Enter\') {
        handleCalculate();
    }
});
decimalInput.addEventListener(\'input\', handleDecimalInput);
decimalInput.addEventListener(\'keypress\', (e) => {
    if (e.key === \'Enter\') {
        handleCalculate();
    }
});

/**
 * Atualiza o horário atual a cada segundo
 */
function updateCurrentTime() {
    console.log(\'updateCurrentTime called\');
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, \'0\');
    const minutes = String(now.getMinutes()).padStart(2, \'0\');
    const seconds = String(now.getSeconds()).padStart(2, \'0\');
    currentTimeDisplay.textContent = `${hours}:${minutes}:${seconds}`;
    console.log(\'Current time updated to:\', currentTimeDisplay.textContent);
}

/**
 * Converte HH:MM para horas decimais
 * @param {string} timeStr - String no formato HH:MM
 * @returns {number|null} Horas em decimal ou null se inválido
 */
function convertTimeToDecimal(timeStr) {
    // Remove espaços
    timeStr = timeStr.trim();

    // Verifica se está no formato HH:MM
    const timeRegex = /^(\d{1,2}):(\d{2})$/;
    const match = timeStr.match(timeRegex);

    if (!match) {
        return null;
    }

    const hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);

    // Validação básica
    if (minutes >= 60) {
        return null;
    }

    // Converter para decimal
    const decimal = hours + (minutes / 60);
    return parseFloat(decimal.toFixed(2));
}

/**
 * Converte horas decimais para HH:MM
 * @param {number} decimal - Horas em decimal
 * @returns {string} String no formato HH:MM
 */
function convertDecimalToTime(decimal) {
    const hours = Math.floor(decimal);
    const minutes = Math.round((decimal - hours) * 60);
    return `${String(hours).padStart(2, \'0\')}:${String(minutes).padStart(2, \'0\')}`;
}

/**
 * Manipulador para entrada de tempo em HH:MM
 */
function handleTimeInput() {
    const timeStr = timeInput.value;

    // Se vazio, limpar o display decimal
    if (timeStr === \'\') {
        decimalDisplay.value = \'\';
        decimalInput.value = \'\';
        return;
    }

    // Converter para decimal
    const decimal = convertTimeToDecimal(timeStr);

    if (decimal !== null && decimal > 0) {
        decimalDisplay.value = decimal;
        decimalInput.value = decimal;
    } else if (timeStr.length === 5) {
        // Se tem 5 caracteres mas é inválido, mostrar erro
        decimalDisplay.value = \'\';
        decimalInput.value = \'\';
    }
}

/**
 * Manipulador para entrada de horas decimais
 */
function handleDecimalInput() {
    const decimalStr = decimalInput.value;

    // Se vazio, limpar os campos
    if (decimalStr === \'\') {
        decimalDisplay.value = \'\';
        timeInput.value = \'\';
        return;
    }

    const decimal = parseFloat(decimalStr);

    if (!isNaN(decimal) && decimal > 0) {
        decimalDisplay.value = decimal;
        timeInput.value = convertDecimalToTime(decimal);
    } else {
        decimalDisplay.value = \'\';
        timeInput.value = \'\';
    }
}

/**
 * Manipulador para o clique do botão de cálculo
 */
function handleCalculate() {
    let duration = null;

    // Tentar obter duração do campo decimal
    const decimalStr = decimalInput.value.trim();
    if (decimalStr !== \'\') {
        duration = parseFloat(decimalStr);
    }

    // Se não houver decimal, tentar converter do campo de tempo
    if (duration === null || isNaN(duration)) {
        const timeStr = timeInput.value.trim();
        if (timeStr !== \'\') {
            duration = convertTimeToDecimal(timeStr);
        }
    }

    // Validação
    if (duration === null || isNaN(duration)) {
        showError(\'Por favor, insira uma duração válida (HH:MM ou horas decimais).\');
        return;
    }

    if (duration <= 0) {
        showError(\'A duração deve ser maior que zero.\');
        return;
    }

    // Limpar mensagens de erro
    hideError();

    // Calcular
    const result = calculateOptimalStartTime(duration);

    // Exibir resultado
    displayResult(result);
}

/**
 * Calcula com uma duração específica (usado pelos botões de exemplo)
 * @param {number} duration - Duração em horas
 */
function calculateWithDuration(duration) {
    decimalInput.value = duration;
    decimalDisplay.value = duration;
    timeInput.value = convertDecimalToTime(duration);
    handleCalculate();
}

/**
 * Exibe o resultado do cálculo
 * @param {Object} result - Objeto com o resultado do cálculo
 */
function displayResult(result) {
    const resultType = result.type;
    const startTime = result.startTime;
    const finishTime = result.finishTime;

    // Construir o HTML do resultado
    const resultHTML = `
        <div class=\"result-title\">
            ${getResultIcon(resultType)} ${result.message}
        </div>
        <div class=\"result-details\">
            <div class=\"result-detail\">
                <div class=\"result-detail-label\">Horário de Início</div>
                <div class=\"result-detail-value\">${formatTimeShort(startTime)}</div>
            </div>
            <div class=\"result-detail\">
                <div class=\"result-detail-label\">Horário de Finalização</div>
                <div class=\"result-detail-value\">${formatTimeShort(finishTime)}</div>
            </div>
        </div>
        <div class=\"result-description\">
            ${result.description}
        </div>
    `;

    // Atualizar o card de resultado
    resultCard.innerHTML = resultHTML;
    resultCard.className = `result-card ${resultType}`;

    // Mostrar o container de resultado
    resultContainer.classList.remove(\'hidden\');

    // Scroll para o resultado
    setTimeout(() => {
        resultContainer.scrollIntoView({ behavior: \'smooth\', block: \'nearest\' });
    }, 100);
}

/**
 * Retorna o ícone apropriado para o tipo de resultado
 * @param {string} type - Tipo do resultado (ideal, suggested, warning)
 * @returns {string} Ícone em emoji
 */
function getResultIcon(type) {
    const icons = {
        ideal: \'✅\',
        suggested: \'⏰\',
        warning: \'⚠️\'
    };
    return icons[type] || \'📋\';
}

/**
 * Exibe uma mensagem de erro
 * @param {string} message - Mensagem de erro
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove(\'hidden\');
    resultContainer.classList.add(\'hidden\');
}

/**
 * Oculta a mensagem de erro
 */
function hideError() {
    errorMessage.classList.add(\'hidden\');
}

// Inicializar ao carregar a página
console.log(\'app.js loaded\');
document.addEventListener(\'DOMContentLoaded\', () => {
    console.log(\'DOMContentLoaded fired\');
    // Atualizar o horário atual imediatamente
    updateCurrentTime();
    
    // Atualizar o horário atual a cada segundo
    setInterval(updateCurrentTime, 1000);
});
