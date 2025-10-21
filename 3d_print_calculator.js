/**
 * Ferramenta para Calcular Horário de Impressão 3D Otimizado
 * Lógica de cálculo em JavaScript
 */

function calculateOptimalStartTime(durationHours) {
    /**
     * Calcula o horário ideal de início para uma impressão 3D com base na duração,
     * garantindo que a finalização ocorra entre 09:00 e 16:00.
     *
     * @param {number} durationHours - Duração da impressão em horas (float).
     * @returns {Object} Um objeto com a sugestão de horário de início e detalhes.
     */

    const now = new Date();
    now.setSeconds(0, 0); // Ignorar segundos e milissegundos para comparações mais fáceis

    const durationMs = durationHours * 60 * 60 * 1000; // Convertendo para milissegundos

    // A lógica de encontrar o melhor horário de início futuro será centralizada na função findNextValidStartTime

    // Função auxiliar para encontrar o próximo horário de início válido
    function findNextValidStartTime(currentDate) {
        let checkDate = new Date(currentDate);
        checkDate.setHours(0, 0, 0, 0);

        while (true) {
            let startWindow = new Date(checkDate);
            startWindow.setHours(9, 0, 0, 0);

            let endWindow = new Date(checkDate);
            endWindow.setHours(16, 0, 0, 0);

            // O início mais cedo para terminar na janela é startWindow - duration
            let earliestPossibleStart = new Date(startWindow.getTime() - durationMs);
            // O início mais tardio para terminar na janela é endWindow - duration
            let latestPossibleStart = new Date(endWindow.getTime() - durationMs);

            // Se a duração for maior que a janela de trabalho (7 horas), pode ser que earliestPossibleStart
            // seja antes do início do dia (00:00) ou até mesmo em um dia anterior. Isso é válido.

            // O horário de início não pode ser antes de 'now'
            let effectiveEarliestStart = new Date(Math.max(earliestPossibleStart.getTime(), now.getTime()));

            // Verificar se há uma sobreposição entre [effectiveEarliestStart, latestPossibleStart]
            // Se effectiveEarliestStart for menor ou igual a latestPossibleStart, significa que há um
            // horário de início válido dentro da janela de finalização para este dia.
            if (effectiveEarliestStart.getTime() <= latestPossibleStart.getTime()) {
                // Encontramos um horário de início válido
                return effectiveEarliestStart;
            }
            
            checkDate.setDate(checkDate.getDate() + 1); // Avançar para o próximo dia
        }
    }

    let suggestedStart = findNextValidStartTime(now);
    let finishTime = new Date(suggestedStart.getTime() + durationMs);

    return {
        type: "suggested",
        message: "Opção Sugerida",
        startTime: suggestedStart,
        finishTime: finishTime,
        description: `O horário de início ideal mais próximo é: ${formatTime(suggestedStart)}. A impressão terminará às ${formatTimeShort(finishTime)}, o que está dentro da janela de 09:00-16:00.`
    };
}

/**
 * Formata uma data para uma string legível (HH:MM:SS de DD/MM)
 * @param {Date} date - A data a ser formatada
 * @returns {string} A data formatada
 */
function formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');

    return `${hours}:${minutes}:${seconds} de ${day}/${month}`;
}

/**
 * Formata uma data para uma string legível (HH:MM de DD/MM)
 * @param {Date} date - A data a ser formatada
 * @returns {string} A data formatada
 */
function formatTimeShort(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');

    return `${hours}:${minutes} de ${day}/${month}`;
}

