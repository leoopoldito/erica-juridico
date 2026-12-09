import React, { useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  XCircle,
  ExternalLink,
  FlaskConical,
  Scale,
  Lightbulb,
} from 'lucide-react';
import casosData from '../data/casos.json';
import { CasoPractico, ProgresoEstudiante } from '../types/juridico';
import { evaluarCasoPractico, ResultadoEvaluacionCaso } from '../engine/casosEngine';

interface CasosViewProps {
  progreso: ProgresoEstudiante;
  onGuardarEvaluacionCaso: (casoId: string, puntaje: number, total: number, respuestas: Record<string, string>) => void;
  onCargarEnLaboratorio: (caso: CasoPractico) => void;
}

const CASOS = casosData as CasoPractico[];

export const CasosView: React.FC<CasosViewProps> = ({
  progreso,
  onGuardarEvaluacionCaso,
  onCargarEnLaboratorio,
}) => {
  const [casoId, setCasoId] = useState<string>(CASOS[0].id);
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [evaluacion, setEvaluacion] = useState<ResultadoEvaluacionCaso | null>(null);

  const caso = CASOS.find((c) => c.id === casoId) ?? CASOS[0];

  const seleccionarCaso = (id: string) => {
    setCasoId(id);
    const prev = progreso.casosCompletados[id];
    setRespuestas(prev?.respuestas ?? {});
    setEvaluacion(null);
  };

  const handleEvaluar = () => {
    const res = evaluarCasoPractico(caso, respuestas);
    setEvaluacion(res);
    onGuardarEvaluacionCaso(caso.id, res.puntaje, res.totalPreguntas, respuestas);
  };

  return (
    <div className="space-y-6">
      {/* Selector de Expediente */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CASOS.map((c) => {
          const activo = c.id === caso.id;
          const completado = progreso.casosCompletados[c.id];
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => seleccionarCaso(c.id)}
              className={`text-left rounded-xl border p-4 transition-all ${
                activo
                  ? 'border-navy bg-navy text-ivory dark:border-gold dark:bg-gold/20 dark:text-ivory shadow-sm'
                  : 'border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] hover:border-gold'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider opacity-80">
                <span>{c.etiqueta}</span>
                {completado && (
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {completado.puntaje}/{completado.totalPreguntas}
                  </span>
                )}
              </div>
              <div className="font-serif font-bold text-sm mt-1.5 line-clamp-2">{c.titulo}</div>
            </button>
          );
        })}
      </div>

      {/* Ficha Metodológica de 7 Componentes (Sec. 10.1) */}
      <div className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-6 shadow-sm space-y-6">
        {/* 1. Identificación */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-5 border-b border-navy/10 dark:border-ivory/10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold uppercase tracking-wider">
              <BookMarked className="w-3.5 h-3.5" /> 1. Identificación del Caso y Fuente Documental
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-navy dark:text-ivory">
              {caso.identificacion.expediente}
            </h2>
            <div className="text-xs text-obsidian/75 dark:text-ivory/75 space-y-0.5">
              <div><strong>Órgano:</strong> {caso.identificacion.organoJurisdiccional}</div>
              <div><strong>Materia:</strong> {caso.identificacion.materia} · <strong>Fecha:</strong> {caso.identificacion.fechaResolucion}</div>
            </div>
            <p className="text-sm text-obsidian/85 dark:text-ivory/85 pt-1">
              {caso.identificacion.resumenCorto}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {caso.identificacion.fuenteOficialUrl && (
              <a
                href={caso.identificacion.fuenteOficialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-navy/20 dark:border-ivory/20 hover:bg-navy/5"
              >
                Engrose Oficial SCJN <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {caso.presetLaboratorio && (
              <button
                type="button"
                onClick={() => onCargarEnLaboratorio(caso)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-navy text-ivory dark:bg-gold dark:text-obsidian"
              >
                <FlaskConical className="w-3.5 h-3.5" /> Cargar en Laboratorio
              </button>
            )}
          </div>
        </div>

        {/* 2. Antecedentes */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-navy dark:text-gold-light">
            2. Antecedentes y Hechos Procesales Relevantes
          </h3>
          <ol className="list-decimal list-inside space-y-1.5 text-sm text-obsidian/85 dark:text-ivory/85 leading-relaxed">
            {caso.antecedentes.map((ant, idx) => (
              <li key={idx}>{ant}</li>
            ))}
          </ol>
        </div>

        {/* 3. Problema Jurídico */}
        <div className="rounded-lg border border-gold/40 bg-gold/10 p-4 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-navy dark:text-gold-light">
            3. Problema Jurídico Planteado
          </div>
          <p className="text-sm font-semibold text-obsidian dark:text-ivory">
            {caso.problemaJuridico.preguntaCentral}
          </p>
          <p className="text-xs text-obsidian/75 dark:text-ivory/75">
            Objeto de análisis: {caso.problemaJuridico.aspectoAnalizado}
          </p>
        </div>

        {/* 4. Fundamento Jurídico */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-navy dark:text-gold-light">
            4. Fundamento Jurídico Aplicable
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {caso.fundamentoJuridico.disposiciones.map((d, i) => (
              <div
                key={i}
                className="rounded-lg border border-navy/10 dark:border-ivory/10 bg-ivory/60 dark:bg-[#1A1A1A] p-3 text-xs space-y-1"
              >
                <div className="font-bold text-navy dark:text-gold-light">{d.norma}</div>
                <p className="text-obsidian/80 dark:text-ivory/80 leading-relaxed">{d.detalle}</p>
              </div>
            ))}
          </div>
          <p className="text-xs italic text-obsidian/75 dark:text-ivory/75 pt-1">
            {caso.fundamentoJuridico.criterioJurisprudencial}
          </p>
        </div>

        {/* Variables específicas y Escenarios A/B (cuando existen, como en Caso 1) */}
        {caso.variablesEspecificas && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-navy dark:text-gold-light">
              Variables Específicas del Caso en el Simulador (Sec. 10.3)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-navy text-ivory text-left">
                    <th className="p-2 rounded-tl-lg">N.°</th>
                    <th className="p-2">Variable</th>
                    <th className="p-2">Función</th>
                    <th className="p-2 rounded-tr-lg">Valor en el expediente</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10 dark:divide-ivory/10">
                  {caso.variablesEspecificas.map((v) => (
                    <tr key={v.numero} className="bg-ivory/40 dark:bg-[#1A1A1A]">
                      <td className="p-2 font-mono">{v.numero}</td>
                      <td className="p-2 font-semibold">{v.variable}</td>
                      <td className="p-2">{v.funcion}</td>
                      <td className="p-2 text-navy dark:text-gold-light font-medium">{v.valorEnCasoReal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {caso.escenarios && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {caso.escenarios.map((esc) => (
              <div
                key={esc.id}
                className="rounded-lg border border-navy/15 dark:border-ivory/15 bg-ivory/60 dark:bg-[#1A1A1A] p-3.5 text-xs space-y-1"
              >
                <div className="font-bold text-navy dark:text-gold-light">{esc.titulo}</div>
                <p><strong>Condición:</strong> {esc.condicion}</p>
                <p><strong>Desenlace:</strong> {esc.desenlace}</p>
              </div>
            ))}
          </div>
        )}

        {/* Preguntas interactivas para el alumno */}
        <div className="pt-2 border-t border-navy/10 dark:border-ivory/10 space-y-5">
          <h3 className="font-serif text-lg font-bold text-navy dark:text-ivory flex items-center gap-2">
            <Scale className="w-5 h-5 text-gold" />
            Toma de Decisiones por Etapa
          </h3>

          {caso.preguntasInteractivas.map((preg, idx) => (
            <div
              key={preg.id}
              className="rounded-lg border border-navy/15 dark:border-ivory/15 bg-ivory/50 dark:bg-[#1A1A1A] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-gold">
                  Etapa {idx + 1}: {preg.etapa}
                </span>
                <span className="font-mono text-obsidian/60 dark:text-ivory/60">
                  {preg.variableAsociada}
                </span>
              </div>
              <p className="text-sm font-semibold text-navy dark:text-ivory">{preg.pregunta}</p>
              <div className="space-y-2">
                {preg.opciones.map((op) => {
                  const selected = respuestas[preg.id] === op.id;
                  return (
                    <label
                      key={op.id}
                      className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer text-xs transition-colors ${
                        selected
                          ? 'border-navy bg-navy/10 dark:border-gold dark:bg-gold/15'
                          : 'border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] hover:border-gold/60'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`${caso.id}-${preg.id}`}
                        checked={selected}
                        onChange={() => setRespuestas((prev) => ({ ...prev, [preg.id]: op.id }))}
                        className="mt-0.5"
                      />
                      <span className="leading-relaxed">{op.texto}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={handleEvaluar}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-navy text-ivory hover:bg-navy-light dark:bg-gold dark:text-obsidian dark:hover:bg-gold-light transition-colors"
          >
            Evaluar Respuestas y Contrastar con Resolución Real
          </button>
        </div>

        {/* 5, 6 y 7: Retroalimentación y Contraste Oficial */}
        {evaluacion && (
          <div className="space-y-5 pt-4 border-t border-navy/15 dark:border-ivory/15">
            <div className="rounded-lg border border-navy/20 dark:border-gold/40 bg-navy/5 dark:bg-gold/10 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-serif font-bold text-base text-navy dark:text-ivory">
                  Desempeño: {evaluacion.nivelDesempeno} ({evaluacion.puntaje}/{evaluacion.totalPreguntas})
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-navy text-ivory dark:bg-gold dark:text-obsidian">
                  {evaluacion.porcentaje}%
                </span>
              </div>
              <p className="text-xs text-obsidian/85 dark:text-ivory/85 leading-relaxed">
                {evaluacion.retroalimentacionFinal}
              </p>
            </div>

            {/* Detalle por pregunta */}
            <div className="space-y-2.5">
              {evaluacion.detallePorPregunta.map((det) => (
                <div
                  key={det.preguntaId}
                  className={`rounded-lg border p-3.5 text-xs space-y-1 ${
                    det.esCorrecta
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-red-500/40 bg-red-500/10'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5">
                    {det.esCorrecta ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600" />
                    )}
                    <span>{det.pregunta}</span>
                  </div>
                  <p>{det.explicacion}</p>
                  {!det.esCorrecta && (
                    <p className="font-semibold pt-1">
                      Criterio correcto: {det.respuestaCorrectaTexto}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* 5. Resultado procesal real y 6. Alternativas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-lg border border-navy/15 dark:border-ivory/15 bg-ivory/60 dark:bg-[#1A1A1A] p-4 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-navy dark:text-gold-light">
                  5. Determinación del Resultado Procesal Real
                </div>
                <p className="text-sm font-semibold">{caso.resultadoProcesalReal.decision}</p>
                <ul className="list-disc list-inside text-xs space-y-1 text-obsidian/80 dark:text-ivory/80">
                  {caso.resultadoProcesalReal.razones.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-navy/15 dark:border-ivory/15 bg-ivory/60 dark:bg-[#1A1A1A] p-4 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-navy dark:text-gold-light flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-gold" /> 6. Alternativas Procesales
                </div>
                {caso.alternativasProcesales.map((alt, i) => (
                  <div key={i} className="text-xs space-y-1">
                    <div className="font-bold">{alt.titulo}</div>
                    <p><strong>Condición:</strong> {alt.condicionJuridica}</p>
                    <p><strong>Consecuencia:</strong> {alt.consecuencia}</p>
                    {alt.esDidactica && (
                      <span className="inline-block text-[11px] italic text-obsidian/65 dark:text-ivory/65">
                        * Alternativa didáctica: no ocurrió en el expediente real.
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
