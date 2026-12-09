import { useEffect, useState } from 'react';
import { Scale, Sun, Moon, LayoutDashboard, FlaskConical, FolderOpen, BookOpen } from 'lucide-react';
import {
  CasoPractico,
  ProgresoEstudiante,
  VariablesProcesales,
  VariablesTeoriaDelito,
} from './types/juridico';
import { DEFAULT_PROCESAL, DEFAULT_TEORIA_DELITO } from './engine/defaults';
import {
  cargarProgreso,
  cargarTema,
  guardarProgreso,
  guardarTema,
  reiniciarProgreso,
} from './utils/storage';
import { DashboardView } from './components/DashboardView';
import { LaboratorioView } from './components/LaboratorioView';
import { CasosView } from './components/CasosView';
import { GlosarioView } from './components/GlosarioView';

type Tab = 'dashboard' | 'laboratorio' | 'casos' | 'glosario';

export function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [tema, setTema] = useState<'light' | 'dark'>(() => cargarTema());
  const [progreso, setProgreso] = useState<ProgresoEstudiante>(() => cargarProgreso());
  const [teoria, setTeoria] = useState<VariablesTeoriaDelito>(DEFAULT_TEORIA_DELITO);
  const [procesal, setProcesal] = useState<VariablesProcesales>(DEFAULT_PROCESAL);

  useEffect(() => {
    const root = document.documentElement;
    if (tema === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    guardarTema(tema);
  }, [tema]);

  const registrarSimulacion = (veredicto: string, etapaProcesal: string) => {
    setProgreso((prev) => {
      const next: ProgresoEstudiante = {
        ...prev,
        simulacionesRealizadas: prev.simulacionesRealizadas + 1,
        historialLaboratorio: [
          {
            id: `${Date.now()}`,
            fecha: new Date().toLocaleDateString('es-MX'),
            veredicto,
            etapaProcesal,
          },
          ...prev.historialLaboratorio,
        ].slice(0, 12),
      };
      guardarProgreso(next);
      return next;
    });
  };

  const guardarEvaluacionCaso = (
    casoId: string,
    puntaje: number,
    totalPreguntas: number,
    respuestas: Record<string, string>
  ) => {
    setProgreso((prev) => {
      const next: ProgresoEstudiante = {
        ...prev,
        casosCompletados: {
          ...prev.casosCompletados,
          [casoId]: {
            puntaje,
            totalPreguntas,
            fecha: new Date().toLocaleDateString('es-MX'),
            respuestas,
          },
        },
      };
      guardarProgreso(next);
      return next;
    });
  };

  const cargarCasoEnLaboratorio = (caso: CasoPractico) => {
    if (caso.presetLaboratorio) {
      setTeoria({ ...DEFAULT_TEORIA_DELITO, ...caso.presetLaboratorio.teoriaDelito });
      setProcesal({ ...DEFAULT_PROCESAL, ...caso.presetLaboratorio.procesal });
    }
    setTab('laboratorio');
  };

  const handleResetProgreso = () => {
    setProgreso(reiniciarProgreso());
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory dark:bg-obsidian text-obsidian dark:text-ivory transition-colors">
      {/* Header Institucional */}
      <header className="no-print sticky top-0 z-20 border-b border-navy/15 dark:border-ivory/15 bg-ivory/95 dark:bg-obsidian/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setTab('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-9 h-9 rounded-lg bg-navy text-gold-light flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="font-serif font-bold text-sm sm:text-base text-navy dark:text-ivory leading-tight">
                Simulador Jurídico Penal
              </div>
              <div className="text-[11px] text-obsidian/65 dark:text-ivory/65">
                BUAP · Derecho Penal Mexicano
              </div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {(
              [
                ['dashboard', 'Inicio', LayoutDashboard],
                ['laboratorio', 'Laboratorio', FlaskConical],
                ['casos', 'Expedientes', FolderOpen],
                ['glosario', 'Glosario', BookOpen],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tab === id
                    ? 'bg-navy text-ivory dark:bg-gold dark:text-obsidian'
                    : 'text-obsidian/80 dark:text-ivory/80 hover:bg-navy/10 dark:hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setTema((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label="Cambiar tema claro u oscuro"
            className="p-2 rounded-lg border border-navy/20 dark:border-ivory/20 hover:bg-navy/5 dark:hover:bg-white/5"
          >
            {tema === 'light' ? <Moon className="w-4 h-4 text-navy" /> : <Sun className="w-4 h-4 text-gold-light" />}
          </button>
        </div>

        {/* Navegación móvil */}
        <div className="md:hidden flex overflow-x-auto gap-1 px-4 pb-2">
          {(
            [
              ['dashboard', 'Inicio'],
              ['laboratorio', 'Laboratorio'],
              ['casos', 'Expedientes'],
              ['glosario', 'Glosario'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`shrink-0 px-3 py-1 rounded-md text-xs font-semibold ${
                tab === id
                  ? 'bg-navy text-ivory dark:bg-gold dark:text-obsidian'
                  : 'text-obsidian/75 dark:text-ivory/75'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {tab === 'dashboard' && (
          <DashboardView
            progreso={progreso}
            onNavigate={setTab}
            onResetProgreso={handleResetProgreso}
          />
        )}
        {tab === 'laboratorio' && (
          <LaboratorioView
            teoria={teoria}
            procesal={procesal}
            onChangeTeoria={setTeoria}
            onChangeProcesal={setProcesal}
            onRegistrarSimulacion={registrarSimulacion}
          />
        )}
        {tab === 'casos' && (
          <CasosView
            progreso={progreso}
            onGuardarEvaluacionCaso={guardarEvaluacionCaso}
            onCargarEnLaboratorio={cargarCasoEnLaboratorio}
          />
        )}
        {tab === 'glosario' && <GlosarioView />}
      </main>

      <footer className="no-print border-t border-navy/10 dark:border-ivory/10 py-4 text-center text-xs text-obsidian/60 dark:text-ivory/60">
        Simulador Jurídico en Materia Penal Mexicano · Basado en el documento académico BUAP (2026) · Ejecución 100% client-side.
      </footer>
    </div>
  );
}

export default App;
