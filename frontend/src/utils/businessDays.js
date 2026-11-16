/**
 * Utilidad de días hábiles para la Universidad de Guadalajara (CUAltos).
 *
 * Incluye:
 *  - Festivos federales (Art. 74 LFT)
 *  - Festivos institucionales UdeG:
 *      · 15 de mayo  — Día del Maestro
 *      · 12 de octubre — Aniversario de la UdeG
 *  - Períodos vacacionales del calendario académico UdeG:
 *      · Semana Santa (Jueves y Viernes Santos, calculados)
 *      · Vacaciones de verano  (16 jul – 3 ago para 2025; ajustable por año)
 *      · Vacaciones de invierno (20 dic – 7 ene del año siguiente)
 *      · Vacaciones de primavera / Semana Santa completa
 */

/* ─────────────────────────────────────────────
   PERÍODOS VACACIONALES UdeG por año académico
   Fuente: Calendario escolar oficial UdeG
   ───────────────────────────────────────────── */
const UDEG_VACATION_PERIODS = {
    2025: {
        // Semana Santa 2025: 14–27 abril (completo)
        primavera: { start: '2025-04-14', end: '2025-04-27' },
        // Verano 2025: 16 jul – 3 ago
        verano: { start: '2025-07-16', end: '2025-08-03' },
        // Invierno 2025-2026: 20 dic – 7 ene 2026
        invierno: { start: '2025-12-20', end: '2026-01-07' },
    },
    2026: {
        // Semana Santa 2026: 30 mar – 12 abr
        primavera: { start: '2026-03-30', end: '2026-04-12' },
        // Verano 2026 (estimado, pendiente de publicación oficial)
        verano: { start: '2026-07-15', end: '2026-08-02' },
        // Invierno 2026-2027 (estimado)
        invierno: { start: '2026-12-19', end: '2027-01-06' },
    },
};

/**
 * Genera todas las fechas dentro de un rango [start, end] inclusive.
 * @param {string} start 'YYYY-MM-DD'
 * @param {string} end   'YYYY-MM-DD'
 * @returns {string[]} Array de 'YYYY-MM-DD'
 */
function dateRange(start, end) {
    const dates = [];
    const current = new Date(start + 'T00:00:00');
    const endDate = new Date(end + 'T00:00:00');
    while (current <= endDate) {
        dates.push(toYMD(current));
        current.setDate(current.getDate() + 1);
    }
    return dates;
}

/**
 * Devuelve el conjunto de días inhábiles para un año dado.
 * Combina festivos LFT + festivos UdeG + períodos vacacionales UdeG.
 * Formato de cada fecha: 'YYYY-MM-DD'
 */
export function getMexicanHolidays(year) {
    const holidays = new Set();

    // ── Festivos federales (LFT Art. 74) ──────────────────────────────
    // Año Nuevo
    holidays.add(`${year}-01-01`);
    // Día de la Constitución — primer lunes de febrero
    holidays.add(firstMondayOf(year, 2));
    // Natalicio de Benito Juárez — tercer lunes de marzo
    holidays.add(thirdMondayOf(year, 3));
    // Día del Trabajo
    holidays.add(`${year}-05-01`);
    // Independencia de México
    holidays.add(`${year}-09-16`);
    // Revolución Mexicana — tercer lunes de noviembre
    holidays.add(thirdMondayOf(year, 11));
    // Navidad
    holidays.add(`${year}-12-25`);

    // ── Semana Santa: Jueves y Viernes Santos (LFT + UdeG coinciden) ──
    const { thursday, friday } = getHolySantos(year);
    holidays.add(thursday);
    holidays.add(friday);

    // ── Festivos institucionales UdeG ──────────────────────────────────
    // Día del Maestro (Art. Contrato Colectivo STAUdeG / SUTUdeG)
    holidays.add(`${year}-05-15`);
    // Aniversario de la refundación de la UdeG
    holidays.add(`${year}-10-12`);

    // ── Períodos vacacionales UdeG ─────────────────────────────────────
    const periods = UDEG_VACATION_PERIODS[year];
    if (periods) {
        if (periods.primavera) {
            dateRange(periods.primavera.start, periods.primavera.end)
                .forEach(d => holidays.add(d));
        }
        if (periods.verano) {
            dateRange(periods.verano.start, periods.verano.end)
                .forEach(d => holidays.add(d));
        }
        if (periods.invierno) {
            dateRange(periods.invierno.start, periods.invierno.end)
                .forEach(d => holidays.add(d));
        }
    }

    // Período de invierno del año anterior que cae en enero de este año
    const prevPeriods = UDEG_VACATION_PERIODS[year - 1];
    if (prevPeriods?.invierno) {
        dateRange(prevPeriods.invierno.start, prevPeriods.invierno.end)
            .filter(d => d.startsWith(`${year}-`))
            .forEach(d => holidays.add(d));
    }

    return holidays;
}

/** Calcula el primer lunes del mes (1-indexado) para un año */
function firstMondayOf(year, month) {
    const d = new Date(year, month - 1, 1);
    const day = d.getDay(); // 0=Dom, 1=Lun
    const monday = new Date(year, month - 1, day === 1 ? 1 : 1 + (8 - day) % 7);
    if (monday.getDay() !== 1) {
        monday.setDate(monday.getDate() + ((8 - monday.getDay()) % 7 || 7));
    }
    return toYMD(monday);
}

/** Calcula el tercer lunes del mes (1-indexado) para un año */
function thirdMondayOf(year, month) {
    const first = new Date(firstMondayOf(year, month));
    const third = new Date(first);
    third.setDate(first.getDate() + 14);
    return toYMD(third);
}

/** Algoritmo de Butcher/Gauss para calcular la fecha de Pascua (Domingo de Resurrección) */
function getHolySantos(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;

    const easter = new Date(year, month - 1, day);
    const friday = new Date(easter);
    friday.setDate(easter.getDate() - 2);
    const thursday = new Date(easter);
    thursday.setDate(easter.getDate() - 3);

    return { thursday: toYMD(thursday), friday: toYMD(friday) };
}

/** Formatea un Date a 'YYYY-MM-DD' en hora local */
function toYMD(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

/**
 * Determina si una fecha (Date) es día hábil (lunes–viernes, no festivo/vacacional).
 */
export function isBusinessDay(date) {
    const dow = date.getDay();
    if (dow === 0 || dow === 6) return false; // Fin de semana
    const ymd = toYMD(date);
    const holidays = getMexicanHolidays(date.getFullYear());
    return !holidays.has(ymd);
}

/**
 * Suma `n` días hábiles a `startDate` (no inclusivo).
 * @param {Date} startDate — día base
 * @param {number} n — días hábiles a sumar
 * @returns {Date} fecha límite
 */
export function addBusinessDays(startDate, n) {
    let count = 0;
    const current = new Date(startDate);
    current.setHours(0, 0, 0, 0);

    while (count < n) {
        current.setDate(current.getDate() + 1);
        if (isBusinessDay(current)) count++;
    }
    return current;
}

/**
 * Cuenta los días hábiles entre dos fechas (exclusivo en start, inclusivo en end).
 */
export function countBusinessDaysBetween(start, end) {
    let count = 0;
    const current = new Date(start);
    current.setHours(0, 0, 0, 0);
    const endDate = new Date(end);
    endDate.setHours(0, 0, 0, 0);

    while (current < endDate) {
        current.setDate(current.getDate() + 1);
        if (isBusinessDay(current)) count++;
    }
    return count;
}

/**
 * Valida si la fecha de hoy está dentro del plazo de 5 días hábiles
 * posteriores a `fechaFin` (fecha en que el alumno reanuda actividades).
 *
 * @param {string} fechaFin - 'YYYY-MM-DD', último día de ausencia
 * @returns {{ valid: boolean, deadline: Date, businessDaysElapsed: number }}
 */
export function validateDeadline(fechaFin) {
    if (!fechaFin || !/^(19|20)\d{2}-\d{2}-\d{2}$/.test(fechaFin)) {
        return null;
    }

    // El alumno reanuda al día siguiente de fechaFin
    const resumeDate = new Date(fechaFin + 'T00:00:00');
    if (Number.isNaN(resumeDate.getTime())) {
        return null;
    }
    resumeDate.setDate(resumeDate.getDate() + 1);

    const deadline = addBusinessDays(resumeDate, 5);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const businessDaysElapsed = countBusinessDaysBetween(resumeDate, today);

    return {
        valid: today <= deadline,
        deadline,
        businessDaysElapsed,
    };
}
