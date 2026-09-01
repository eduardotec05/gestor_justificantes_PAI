/**
 * Formatea una fecha o cadena ISO en formato DD/MM/YYYY
 * @param {string | Date} dateInput 
 * @returns {string} Fecha formateada en DD/MM/YYYY
 */
export function formatDate(dateInput) {
    if (!dateInput) return 'N/A';

    try {
        if (typeof dateInput === 'string') {
            // Si viene en formato YYYY-MM-DD o YYYY-MM-DDTHH:mm:ss...
            const cleanDate = dateInput.split('T')[0];
            const parts = cleanDate.split('-');
            if (parts.length === 3 && parts[0].length === 4) {
                const [year, month, day] = parts;
                return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
            }
        }

        const d = new Date(dateInput);
        if (isNaN(d.getTime())) return 'N/A';

        return d.toLocaleDateString('es-MX', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    } catch (e) {
        return String(dateInput);
    }
}
