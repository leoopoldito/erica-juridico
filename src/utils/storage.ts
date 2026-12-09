import { ProgresoEstudiante } from '../types/juridico';

const PROGRESS_KEY = 'simulador_penal_buap_progreso_v1';
const THEME_KEY = 'simulador_penal_buap_tema_v1';

const DEFAULT_PROGRESS: ProgresoEstudiante = {
  simulacionesRealizadas: 0,
  casosCompletados: {},
  historialLaboratorio: [],
};

export function cargarProgreso(): ProgresoEstudiante {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as ProgresoEstudiante;
    return {
      simulacionesRealizadas: parsed.simulacionesRealizadas ?? 0,
      casosCompletados: parsed.casosCompletados ?? {},
      historialLaboratorio: Array.isArray(parsed.historialLaboratorio)
        ? parsed.historialLaboratorio
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function guardarProgreso(progreso: ProgresoEstudiante): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progreso));
  } catch {
    // Ignorar errores de cuota de almacenamiento
  }
}

export function reiniciarProgreso(): ProgresoEstudiante {
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // Ignorar
  }
  return DEFAULT_PROGRESS;
}

export function cargarTema(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignorar
  }
  return 'light';
}

export function guardarTema(tema: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, tema);
  } catch {
    // Ignorar
  }
}
