import React from 'react';
import {
  Scale,
  FlaskConical,
  FolderOpen,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { ProgresoEstudiante } from '../types/juridico';
import casosData from '../data/casos.json';

interface DashboardViewProps {
  progreso: ProgresoEstudiante;
  onNavigate: (tab: 'dashboard' | 'laboratorio' | 'casos' | 'glosario') => void;
  onResetProgreso: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progreso,
  onNavigate,
  onResetProgreso,
}) => {
  const totalCasos = casosData.length;
  const casosResueltos = Object.keys(progreso.casosCompletados).length;

  return (
    <div className="space-y-8">
      {/* Hero académico */}
      <section className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white/80 dark:bg-[#222222] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-navy/10 text-navy dark:bg-gold/20 dark:text-gold-light">
              <Scale className="w-3.5 h-3.5" />
              Facultad de Derecho y Ciencias Sociales · BUAP
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy dark:text-ivory tracking-tight">
              Simulador Jurídico en Materia Penal Mexicano
            </h1>
            <p className="text-sm sm:text-base text-obsidian/80 dark:text-ivory/80 leading-relaxed">
              Herramienta interactiva basada en reglas jurídicas para analizar la{' '}
              <strong className="text-navy dark:text-gold-light">Teoría del Delito</strong>{' '}
              (variables <code className="text-xs px-1 py-0.5 rounded bg-navy/10 dark:bg-white/10">V-01</code> a{' '}
              <code className="text-xs px-1 py-0.5 rounded bg-navy/10 dark:bg-white/10">V-20</code>),
              la secuencia del{' '}
              <strong className="text-navy dark:text-gold-light">Sistema Penal Acusatorio</strong>{' '}
              (variables <code className="text-xs px-1 py-0.5 rounded bg-navy/10 dark:bg-white/10">VP-01</code> a{' '}
              <code className="text-xs px-1 py-0.5 rounded bg-navy/10 dark:bg-white/10">VP-24</code>)
              y el estudio metodológico de expedientes reales.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-lg border border-navy/15 dark:border-ivory/15 bg-ivory dark:bg-[#1A1A1A] p-4 text-center">
              <div className="text-2xl font-bold text-navy dark:text-gold-light">
                {progreso.simulacionesRealizadas}
              </div>
              <div className="text-xs text-obsidian/70 dark:text-ivory/70 mt-1">
                Simulaciones ejecutadas
              </div>
            </div>
            <div className="rounded-lg border border-navy/15 dark:border-ivory/15 bg-ivory dark:bg-[#1A1A1A] p-4 text-center">
              <div className="text-2xl font-bold text-navy dark:text-gold-light">
                {casosResueltos} / {totalCasos}
              </div>
              <div className="text-xs text-obsidian/70 dark:text-ivory/70 mt-1">
                Expedientes completados
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Selector de modos */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => onNavigate('laboratorio')}
          className="group text-left rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-6 hover:border-gold dark:hover:border-gold transition-all shadow-sm flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-navy text-ivory flex items-center justify-center">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-lg font-bold text-navy dark:text-ivory">
              Laboratorio de Escenarios
            </h2>
            <p className="text-sm text-obsidian/75 dark:text-ivory/75 leading-relaxed">
              Constructor libre paso a paso con las 20 variables sustantivas y 24 variables procesales. Genera dictamen, flujo de audiencias y reporte imprimible.
            </p>
          </div>
          <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy dark:text-gold-light group-hover:translate-x-1 transition-transform">
            Abrir Laboratorio <ArrowRight className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('casos')}
          className="group text-left rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-6 hover:border-gold dark:hover:border-gold transition-all shadow-sm flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-gold text-white flex items-center justify-center">
              <FolderOpen className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-lg font-bold text-navy dark:text-ivory">
              Estudio de Expedientes
            </h2>
            <p className="text-sm text-obsidian/75 dark:text-ivory/75 leading-relaxed">
              Resuelve casos guiados (incluyendo el ADR 2236/2015 de la SCJN), contrasta tu criterio con la resolución real y analiza alternativas procesales.
            </p>
          </div>
          <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy dark:text-gold-light group-hover:translate-x-1 transition-transform">
            Estudiar Casos <ArrowRight className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('glosario')}
          className="group text-left rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-6 hover:border-gold dark:hover:border-gold transition-all shadow-sm flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-navy/15 dark:bg-white/10 text-navy dark:text-gold-light flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-lg font-bold text-navy dark:text-ivory">
              Glosario y Artículos Rectores
            </h2>
            <p className="text-sm text-obsidian/75 dark:text-ivory/75 leading-relaxed">
              Consulta rápida de fundamentos constitucionales (CPEUM), CPF, CNPP, reglas de supletoriedad, fuentes del derecho penal y catálogo V/VP.
            </p>
          </div>
          <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy dark:text-gold-light group-hover:translate-x-1 transition-transform">
            Consultar Marco Normativo <ArrowRight className="w-4 h-4" />
          </div>
        </button>
      </section>

      {/* Progreso e historial en localStorage */}
      <section className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-lg font-bold text-navy dark:text-ivory flex items-center gap-2">
            <Clock className="w-4 h-4 text-gold" />
            Progreso e Historial Local
          </h3>
          {(progreso.simulacionesRealizadas > 0 || casosResueltos > 0) && (
            <button
              type="button"
              onClick={onResetProgreso}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border border-red-500/30 text-red-700 dark:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar progreso
            </button>
          )}
        </div>

        {casosResueltos === 0 && progreso.historialLaboratorio.length === 0 ? (
          <p className="text-sm text-obsidian/70 dark:text-ivory/70">
            Aún no registras actividad. Tus simulaciones en el Laboratorio y tus evaluaciones de Expedientes se guardarán automáticamente en este navegador (<code className="text-xs">localStorage</code>).
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-obsidian/60 dark:text-ivory/60 mb-2">
                Casos evaluados
              </h4>
              {casosResueltos === 0 ? (
                <p className="text-xs text-obsidian/60 dark:text-ivory/60">Sin expedientes evaluados todavía.</p>
              ) : (
                <ul className="space-y-2">
                  {Object.entries(progreso.casosCompletados).map(([id, info]) => {
                    const caso = casosData.find((c) => c.id === id);
                    return (
                      <li
                        key={id}
                        className="flex items-center justify-between text-sm p-2.5 rounded-lg bg-ivory dark:bg-[#1A1A1A] border border-navy/10 dark:border-ivory/10"
                      >
                        <span className="flex items-center gap-2 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span className="truncate max-w-[240px]">{caso?.titulo ?? id}</span>
                        </span>
                        <span className="text-xs font-semibold text-navy dark:text-gold-light shrink-0">
                          {info.puntaje}/{info.totalPreguntas} aciertos
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-obsidian/60 dark:text-ivory/60 mb-2">
                Últimas simulaciones del Laboratorio
              </h4>
              {progreso.historialLaboratorio.length === 0 ? (
                <p className="text-xs text-obsidian/60 dark:text-ivory/60">Sin simulaciones registradas todavía.</p>
              ) : (
                <ul className="space-y-2">
                  {progreso.historialLaboratorio.slice(0, 4).map((item) => (
                    <li
                      key={item.id}
                      className="text-xs p-2.5 rounded-lg bg-ivory dark:bg-[#1A1A1A] border border-navy/10 dark:border-ivory/10 space-y-1"
                    >
                      <div className="font-semibold text-navy dark:text-gold-light">{item.veredicto}</div>
                      <div className="text-obsidian/70 dark:text-ivory/70 flex justify-between">
                        <span>{item.etapaProcesal}</span>
                        <span>{item.fecha}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
