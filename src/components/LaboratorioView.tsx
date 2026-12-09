import React, { useMemo, useState } from 'react';
import {
  Play,
  RotateCcw,
  Download,
  Printer,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import {
  ResultadoProcesoAcusatorio,
  ResultadoTeoriaDelito,
  VariablesProcesales,
  VariablesTeoriaDelito,
} from '../types/juridico';
import { evaluarTeoriaDelito } from '../engine/teoriaDelitoEngine';
import { evaluarProcesoAcusatorio } from '../engine/procesoAcusatorioEngine';
import { DEFAULT_PROCESAL, DEFAULT_TEORIA_DELITO } from '../engine/defaults';
import { TooltipInfo } from './TooltipInfo';

interface LaboratorioViewProps {
  teoria: VariablesTeoriaDelito;
  procesal: VariablesProcesales;
  onChangeTeoria: (next: VariablesTeoriaDelito) => void;
  onChangeProcesal: (next: VariablesProcesales) => void;
  onRegistrarSimulacion: (veredicto: string, etapaProcesal: string) => void;
}

const STEPS = [
  { id: 0, titulo: '1. Marco y Conducta (V-01..V-05)' },
  { id: 1, titulo: '2. Sujeto Activo y Exclusiones (V-06..V-13)' },
  { id: 2, titulo: '3. Víctima y Punibilidad (V-14..V-20)' },
  { id: 3, titulo: '4. Audiencia Inicial y Cautelares (VP-01..VP-12)' },
  { id: 4, titulo: '5. Intermedia, Juicio y Principios (VP-13..VP-24)' },
];

export const LaboratorioView: React.FC<LaboratorioViewProps> = ({
  teoria,
  procesal,
  onChangeTeoria,
  onChangeProcesal,
  onRegistrarSimulacion,
}) => {
  const [pasoActual, setPasoActual] = useState(0);
  const [resultadoDelito, setResultadoDelito] = useState<ResultadoTeoriaDelito | null>(null);
  const [resultadoProceso, setResultadoProceso] = useState<ResultadoProcesoAcusatorio | null>(null);

  // Validación de dependencias en tiempo real
  const advertenciasDependencias = useMemo(() => {
    const msgs: string[] = [];
    if (teoria.v16_fuero !== procesal.vp01_competenciaFuero && procesal.vp01_competenciaFuero !== 'incompetencia_territorial') {
      msgs.push('El fuero en V-16 no coincide con VP-01; sincroniza ambos para coherencia sustantiva-procesal.');
    }
    if (teoria.v18_prisionPreventivaOficiosa && procesal.vp10_medidaCautelar !== 'prision_preventiva_oficiosa') {
      msgs.push('Indicaste catálogo de prisión preventiva oficiosa en V-18, pero en VP-10 seleccionaste otra medida cautelar.');
    }
    if (procesal.vp08_vinculacionProceso === 'no_vinculado' && procesal.vp17_autoAperturaJuicio) {
      msgs.push('Si en VP-08 no se vincula a proceso, el flujo procesal cerrará en Audiencia Inicial antes de Etapa Intermedia.');
    }
    return msgs;
  }, [teoria, procesal]);

  const ejecutarSimulacion = () => {
    const resD = evaluarTeoriaDelito(teoria);
    const resP = evaluarProcesoAcusatorio(procesal);
    setResultadoDelito(resD);
    setResultadoProceso(resP);
    onRegistrarSimulacion(resD.veredicto, resP.etapaFinal);
  };

  const reiniciar = () => {
    onChangeTeoria(DEFAULT_TEORIA_DELITO);
    onChangeProcesal(DEFAULT_PROCESAL);
    setResultadoDelito(null);
    setResultadoProceso(null);
    setPasoActual(0);
  };

  const exportarJSON = () => {
    if (!resultadoDelito || !resultadoProceso) return;
    const payload = {
      fecha: new Date().toISOString(),
      variablesTeoriaDelito: teoria,
      variablesProcesales: procesal,
      dictamenTeoriaDelito: resultadoDelito,
      flujoProcesoAcusatorio: resultadoProceso,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simulacion-penal-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectClass =
    'w-full rounded-lg border border-navy/20 dark:border-ivory/20 bg-ivory/60 dark:bg-[#1A1A1A] px-3 py-2 text-sm text-obsidian dark:text-ivory focus:outline-none focus:ring-2 focus:ring-gold';
  const labelClass = 'block text-xs font-semibold text-navy dark:text-ivory/90 mb-1.5';

  return (
    <div className="space-y-6">
      {/* Encabezado y barra de pasos */}
      <div className="no-print rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-navy dark:text-ivory">
              Laboratorio de Escenarios Jurídicos
            </h2>
            <p className="text-xs text-obsidian/70 dark:text-ivory/70">
              Configura las variables sustantivas (V-01..V-20) y procesales (VP-01..VP-24) para ejecutar el motor de reglas.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={reiniciar}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-navy/20 dark:border-ivory/20 hover:bg-navy/5 dark:hover:bg-white/5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restablecer
            </button>
            <button
              type="button"
              onClick={ejecutarSimulacion}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-navy text-ivory hover:bg-navy-light dark:bg-gold dark:text-obsidian dark:hover:bg-gold-light transition-colors"
            >
              <Play className="w-3.5 h-3.5" /> Ejecutar Simulación
            </button>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex overflow-x-auto gap-2 pb-1">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setPasoActual(s.id)}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                pasoActual === s.id
                  ? 'bg-navy text-ivory border-navy dark:bg-gold dark:text-obsidian dark:border-gold'
                  : 'bg-ivory/70 dark:bg-[#1A1A1A] text-obsidian/80 dark:text-ivory/80 border-navy/15 dark:border-ivory/15 hover:border-gold'
              }`}
            >
              {s.titulo}
            </button>
          ))}
        </div>

        {advertenciasDependencias.length > 0 && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200 space-y-1">
            {advertenciasDependencias.map((m, i) => (
              <div key={i} className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{m}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Formulario por paso */}
      <div className="no-print rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-6 shadow-sm">
        {pasoActual === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>
                Ley Especial Aplicable (Regla de Supletoriedad · Cap. 4)
              </label>
              <select
                className={selectClass}
                value={teoria.leyEspecial}
                onChange={(e) =>
                  onChangeTeoria({ ...teoria, leyEspecial: e.target.value as VariablesTeoriaDelito['leyEspecial'] })
                }
              >
                <option value="ninguna">Ninguna (Código Penal Federal / Estatal directo)</option>
                <option value="ley_general_salud">Ley General de Salud (Narcomenudeo)</option>
                <option value="trata_personas">Ley General en Materia de Trata de Personas</option>
                <option value="delincuencia_organizada">Ley Federal Contra la Delincuencia Organizada</option>
                <option value="operaciones_ilicitas">Ley Federal de Operaciones con Recursos de Procedencia Ilícita</option>
                <option value="acceso_mujeres_vida_libre">Ley General de Acceso de las Mujeres a una Vida Libre de Violencia</option>
                <option value="propiedad_intelectual">Ley Federal del Derecho de Autor / Propiedad Industrial</option>
              </select>
            </div>

            {teoria.leyEspecial !== 'ninguna' && (
              <div>
                <label className={labelClass}>¿La ley especial resuelve el punto controvertido?</label>
                <select
                  className={selectClass}
                  value={teoria.leyEspecialResuelvePunto ? 'si' : 'no'}
                  onChange={(e) =>
                    onChangeTeoria({ ...teoria, leyEspecialResuelvePunto: e.target.value === 'si' })
                  }
                >
                  <option value="si">Sí — Aplica ley especial directamente</option>
                  <option value="no">No — Remite supletoriamente a CPF (Libro 1°) y CNPP</option>
                </select>
              </div>
            )}

            <div>
              <label className={labelClass}>
                V-01 · Naturaleza de la conducta <TooltipInfo codigo="V-01" />
              </label>
              <select
                className={selectClass}
                value={teoria.v01_naturalezaConducta}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v01_naturalezaConducta: e.target.value as VariablesTeoriaDelito['v01_naturalezaConducta'],
                  })
                }
              >
                <option value="accion">Acción (hacer voluntario)</option>
                <option value="omision_simple">Omisión simple (no hacer debido)</option>
                <option value="comision_por_omision">Comisión por omisión (posición de garante)</option>
                <option value="ausencia_fuerza_irresistible">Ausencia de conducta: Fuerza física irresistible</option>
                <option value="ausencia_reflejo">Ausencia de conducta: Movimientos reflejos</option>
                <option value="ausencia_inconsciencia">Ausencia de conducta: Inconsciencia absoluta</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-02 · Bien jurídico afectado <TooltipInfo codigo="V-02" />
              </label>
              <select
                className={selectClass}
                value={teoria.v02_bienJuridico}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v02_bienJuridico: e.target.value as VariablesTeoriaDelito['v02_bienJuridico'],
                  })
                }
              >
                <option value="vida">Vida</option>
                <option value="integridad_corporal">Integridad corporal / Salud</option>
                <option value="patrimonio">Patrimonio</option>
                <option value="libertad_sexual">Libertad y seguridad sexual</option>
                <option value="seguridad_publica">Seguridad pública</option>
                <option value="salud_publica">Salud pública</option>
                <option value="administracion_justicia">Administración de justicia</option>
                <option value="libre_desarrollo">Libre desarrollo de la personalidad</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-03 · Adecuación típica <TooltipInfo codigo="V-03" />
              </label>
              <select
                className={selectClass}
                value={teoria.v03_adecuacionTipica}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v03_adecuacionTipica: e.target.value as VariablesTeoriaDelito['v03_adecuacionTipica'],
                  })
                }
              >
                <option value="tipica_completa">Adecuación típica completa (elementos objetivos, subjetivos y normativos)</option>
                <option value="atipica_falta_elementos">Atípica (no encuadra en tipo penal vigente)</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-04 · Resultado material y nexo causal <TooltipInfo codigo="V-04" />
              </label>
              <select
                className={selectClass}
                value={teoria.v04_resultadoYNexo}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v04_resultadoYNexo: e.target.value as VariablesTeoriaDelito['v04_resultadoYNexo'],
                  })
                }
              >
                <option value="resultado_material_con_nexo">Resultado material con nexo causal comprobado</option>
                <option value="resultado_formal_peligro">Delito formal o de peligro (sin resultado material)</option>
                <option value="sin_nexo_causal">Sin nexo causal ni imputación objetiva</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-05 · Grado de ejecución <TooltipInfo codigo="V-05" />
              </label>
              <select
                className={selectClass}
                value={teoria.v05_gradoEjecucion}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v05_gradoEjecucion: e.target.value as VariablesTeoriaDelito['v05_gradoEjecucion'],
                  })
                }
              >
                <option value="consumado">Delito consumado</option>
                <option value="tentativa_acabada">Tentativa acabada</option>
                <option value="tentativa_inacabada">Tentativa inacabada</option>
              </select>
            </div>
          </div>
        )}

        {pasoActual === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>
                V-06 · Dolo o culpa <TooltipInfo codigo="V-06" />
              </label>
              <select
                className={selectClass}
                value={teoria.v06_doloOCulpa}
                onChange={(e) =>
                  onChangeTeoria({ ...teoria, v06_doloOCulpa: e.target.value as VariablesTeoriaDelito['v06_doloOCulpa'] })
                }
              >
                <option value="dolo_directo">Dolo directo</option>
                <option value="dolo_eventual">Dolo eventual</option>
                <option value="culpa_con_representacion">Culpa con representación</option>
                <option value="culpa_sin_representacion">Culpa sin representación</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-07 · Imputabilidad (Edad y estado psíquico) <TooltipInfo codigo="V-07" />
              </label>
              <select
                className={selectClass}
                value={teoria.v07_imputabilidad}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v07_imputabilidad: e.target.value as VariablesTeoriaDelito['v07_imputabilidad'],
                  })
                }
              >
                <option value="adulto_imputable">Adulto imputable (18+ años)</option>
                <option value="adolescente_12_18">Adolescente (12 a 18 años · LNSIJPA)</option>
                <option value="inimputable_trastorno">Inimputable por trastorno mental permanente/transitorio</option>
                <option value="menor_12">Menor de 12 años (inimputabilidad absoluta)</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-08 · Forma de intervención (Art. 13 CPF) <TooltipInfo codigo="V-08" />
              </label>
              <select
                className={selectClass}
                value={teoria.v08_formaIntervencion}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v08_formaIntervencion: e.target.value as VariablesTeoriaDelito['v08_formaIntervencion'],
                  })
                }
              >
                <option value="autor_material">Autor material</option>
                <option value="coautor">Coautor</option>
                <option value="autor_mediato">Autor mediato</option>
                <option value="inductor">Inductor / Instigador</option>
                <option value="complice">Cómplice</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-09 · Antecedentes y reincidencia <TooltipInfo codigo="V-09" />
              </label>
              <select
                className={selectClass}
                value={teoria.v09_antecedentesReincidencia}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v09_antecedentesReincidencia: e.target.value as VariablesTeoriaDelito['v09_antecedentesReincidencia'],
                  })
                }
              >
                <option value="sin_antecedentes">Sin antecedentes penales</option>
                <option value="primodelincuente_favorable">Primodelincuente con modo honesto de vivir</option>
                <option value="reincidente">Reincidente</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-10 · Circunstancias personales relevantes <TooltipInfo codigo="V-10" />
              </label>
              <select
                className={selectClass}
                value={teoria.v10_circunstanciasPersonales}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v10_circunstanciasPersonales: e.target.value as VariablesTeoriaDelito['v10_circunstanciasPersonales'],
                  })
                }
              >
                <option value="estandar">Estándar</option>
                <option value="vulnerabilidad_extrema">Condición de vulnerabilidad extrema</option>
                <option value="pueblo_indigena">Pertenencia a pueblo o comunidad indígena</option>
                <option value="discapacidad_parcial">Discapacidad física o psicosocial parcial</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-11 · Causas de justificación (Antijuridicidad) <TooltipInfo codigo="V-11" />
              </label>
              <select
                className={selectClass}
                value={teoria.v11_causasJustificacion}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v11_causasJustificacion: e.target.value as VariablesTeoriaDelito['v11_causasJustificacion'],
                  })
                }
              >
                <option value="ninguna">Ninguna (conducta antijurídica)</option>
                <option value="legitima_defensa">Legítima defensa</option>
                <option value="estado_necesidad_justificante">Estado de necesidad justificante</option>
                <option value="cumplimiento_deber">Cumplimiento de un deber</option>
                <option value="ejercicio_derecho">Ejercicio de un derecho</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-12 · Causas de inculpabilidad <TooltipInfo codigo="V-12" />
              </label>
              <select
                className={selectClass}
                value={teoria.v12_causasInculpabilidad}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v12_causasInculpabilidad: e.target.value as VariablesTeoriaDelito['v12_causasInculpabilidad'],
                  })
                }
              >
                <option value="ninguna">Ninguna (conducta reprochable)</option>
                <option value="error_prohibicion_invencible">Error de prohibición invencible</option>
                <option value="estado_necesidad_exculpante">Estado de necesidad exculpante</option>
                <option value="inexigibilidad_otra_conducta">Inexigibilidad de otra conducta</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-13 · Excusas absolutorias y prescripción <TooltipInfo codigo="V-13" />
              </label>
              <select
                className={selectClass}
                value={teoria.v13_excusasPrescripcion}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v13_excusasPrescripcion: e.target.value as VariablesTeoriaDelito['v13_excusasPrescripcion'],
                  })
                }
              >
                <option value="ninguna">Ninguna</option>
                <option value="excusa_absolutoria">Excusa absolutoria legal</option>
                <option value="prescripcion_accion_penal">Prescripción de la acción penal</option>
                <option value="perdon_ofendido">Perdón del ofendido (querella)</option>
              </select>
            </div>
          </div>
        )}

        {pasoActual === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>
                V-14 · Calidad de la víctima <TooltipInfo codigo="V-14" />
              </label>
              <select
                className={selectClass}
                value={teoria.v14_calidadVictima}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v14_calidadVictima: e.target.value as VariablesTeoriaDelito['v14_calidadVictima'],
                  })
                }
              >
                <option value="estandar">Estándar</option>
                <option value="menor_edad">Menor de edad</option>
                <option value="adulto_mayor_vulnerable">Adulto mayor o vulnerabilidad</option>
                <option value="parentesco_o_confianza">Parentesco o relación de confianza</option>
                <option value="razon_genero">Razón de género (LGAMVLV)</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-15 · Reparación del daño <TooltipInfo codigo="V-15" />
              </label>
              <select
                className={selectClass}
                value={teoria.v15_reparacionDano}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v15_reparacionDano: e.target.value as VariablesTeoriaDelito['v15_reparacionDano'],
                  })
                }
              >
                <option value="reparado_integralmente">Reparado integralmente</option>
                <option value="garantizado_parcial">Garantizado / parcial</option>
                <option value="pendiente_cuantificar">Pendiente de cuantificar</option>
                <option value="imposible_sin_reparacion">Sin reparación / imposible</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-16 · Competencia (Fuero) <TooltipInfo codigo="V-16" />
              </label>
              <select
                className={selectClass}
                value={teoria.v16_fuero}
                onChange={(e) => {
                  const fuero = e.target.value as 'comun' | 'federal';
                  onChangeTeoria({ ...teoria, v16_fuero: fuero });
                  onChangeProcesal({ ...procesal, vp01_competenciaFuero: fuero });
                }}
              >
                <option value="comun">Fuero Común (Estatal)</option>
                <option value="federal">Fuero Federal</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-17 · Forma de inicio de la investigación <TooltipInfo codigo="V-17" />
              </label>
              <select
                className={selectClass}
                value={teoria.v17_formaInicio}
                onChange={(e) => {
                  const val = e.target.value as VariablesTeoriaDelito['v17_formaInicio'];
                  onChangeTeoria({ ...teoria, v17_formaInicio: val });
                  onChangeProcesal({
                    ...procesal,
                    vp02_inicioInvestigacion:
                      val === 'oficio' ? 'oficio' : val === 'querella_presentada' ? 'querella_valida' : 'querella_faltante',
                  });
                }}
              >
                <option value="oficio">De oficio</option>
                <option value="querella_presentada">Querella presentada oportunamente</option>
                <option value="querella_omitida">Querella omitida (falta requisito)</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-18 · Catálogo de prisión preventiva oficiosa (Art. 19 CPEUM) <TooltipInfo codigo="V-18" />
              </label>
              <select
                className={selectClass}
                value={teoria.v18_prisionPreventivaOficiosa ? 'si' : 'no'}
                onChange={(e) =>
                  onChangeTeoria({ ...teoria, v18_prisionPreventivaOficiosa: e.target.value === 'si' })
                }
              >
                <option value="no">No pertenece al catálogo constitucional</option>
                <option value="si">Sí — Delito en catálogo del Art. 19 CPEUM</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                V-19 · Salida alterna o terminación anticipada <TooltipInfo codigo="V-19" />
              </label>
              <select
                className={selectClass}
                value={teoria.v19_salidasAlternas}
                onChange={(e) =>
                  onChangeTeoria({
                    ...teoria,
                    v19_salidasAlternas: e.target.value as VariablesTeoriaDelito['v19_salidasAlternas'],
                  })
                }
              >
                <option value="no_aplica">No aplica / Vía ordinaria</option>
                <option value="acuerdo_reparatorio">Acuerdo reparatorio</option>
                <option value="suspension_condicional">Suspensión condicional del proceso</option>
                <option value="procedimiento_abreviado">Procedimiento abreviado</option>
              </select>
            </div>

            <div className="md:col-span-2 grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>
                  V-20 · Pena mínima legal base (años) <TooltipInfo codigo="V-20" />
                </label>
                <input
                  type="number"
                  min={0.5}
                  max={50}
                  step={0.5}
                  className={selectClass}
                  value={teoria.v20_rangoPenaBaseAnios.min}
                  onChange={(e) =>
                    onChangeTeoria({
                      ...teoria,
                      v20_rangoPenaBaseAnios: {
                        ...teoria.v20_rangoPenaBaseAnios,
                        min: Number(e.target.value) || 1,
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>V-20 · Pena máxima legal base (años)</label>
                <input
                  type="number"
                  min={1}
                  max={70}
                  step={0.5}
                  className={selectClass}
                  value={teoria.v20_rangoPenaBaseAnios.max}
                  onChange={(e) =>
                    onChangeTeoria({
                      ...teoria,
                      v20_rangoPenaBaseAnios: {
                        ...teoria.v20_rangoPenaBaseAnios,
                        max: Number(e.target.value) || 2,
                      },
                    })
                  }
                />
              </div>
            </div>
          </div>
        )}

        {pasoActual === 3 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>
                VP-01 · Competencia y fuero <TooltipInfo codigo="VP-01" />
              </label>
              <select
                className={selectClass}
                value={procesal.vp01_competenciaFuero}
                onChange={(e) =>
                  onChangeProcesal({
                    ...procesal,
                    vp01_competenciaFuero: e.target.value as VariablesProcesales['vp01_competenciaFuero'],
                  })
                }
              >
                <option value="comun">Fuero Común competente</option>
                <option value="federal">Fuero Federal competente</option>
                <option value="incompetencia_territorial">Incompetencia territorial / de fuero</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                VP-02 · Inicio de investigación <TooltipInfo codigo="VP-02" />
              </label>
              <select
                className={selectClass}
                value={procesal.vp02_inicioInvestigacion}
                onChange={(e) =>
                  onChangeProcesal({
                    ...procesal,
                    vp02_inicioInvestigacion: e.target.value as VariablesProcesales['vp02_inicioInvestigacion'],
                  })
                }
              >
                <option value="oficio">De oficio</option>
                <option value="querella_valida">Querella válida presentada</option>
                <option value="querella_faltante">Querella faltante</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                VP-04 · Legalidad de la detención <TooltipInfo codigo="VP-04" />
              </label>
              <select
                className={selectClass}
                value={procesal.vp04_detencionLegalidad}
                onChange={(e) =>
                  onChangeProcesal({
                    ...procesal,
                    vp04_detencionLegalidad: e.target.value as VariablesProcesales['vp04_detencionLegalidad'],
                  })
                }
              >
                <option value="ratificada_legal">Detención ratificada de legal</option>
                <option value="sin_detencion">Comparecencia sin detenido</option>
                <option value="no_ratificada_ilegal">Detención NO ratificada (ilegal)</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                VP-05 · Formulación de imputación <TooltipInfo codigo="VP-05" />
              </label>
              <select
                className={selectClass}
                value={procesal.vp05_formulacionImputacion ? 'si' : 'no'}
                onChange={(e) =>
                  onChangeProcesal({ ...procesal, vp05_formulacionImputacion: e.target.value === 'si' })
                }
              >
                <option value="si">Sí — Imputación formulada (tiempo, lugar y modo)</option>
                <option value="no">No — No se formuló imputación</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                VP-06 · Oportunidad para declarar <TooltipInfo codigo="VP-06" />
              </label>
              <select
                className={selectClass}
                value={procesal.vp06_oportunidadDeclarar}
                onChange={(e) =>
                  onChangeProcesal({
                    ...procesal,
                    vp06_oportunidadDeclarar: e.target.value as VariablesProcesales['vp06_oportunidadDeclarar'],
                  })
                }
              >
                <option value="reservo_derecho">Se otorgó y se reservó su derecho</option>
                <option value="declaro">Se otorgó y rindió declaración</option>
                <option value="no_se_otorgo">No se otorgó oportunidad para declarar</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                VP-09 · Plazo constitucional <TooltipInfo codigo="VP-09" />
              </label>
              <select
                className={selectClass}
                value={procesal.vp09_plazoConstitucional}
                onChange={(e) =>
                  onChangeProcesal({
                    ...procesal,
                    vp09_plazoConstitucional: e.target.value as VariablesProcesales['vp09_plazoConstitucional'],
                  })
                }
              >
                <option value="sin_prorroga">Resolución inmediata (sin prórroga)</option>
                <option value="72_horas">Plazo constitucional de 72 horas</option>
                <option value="144_horas">Duplicidad del plazo (144 horas)</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                VP-07 · Datos de prueba suficientes <TooltipInfo codigo="VP-07" />
              </label>
              <select
                className={selectClass}
                value={procesal.vp07_datosPruebaSuficientes ? 'si' : 'no'}
                onChange={(e) =>
                  onChangeProcesal({ ...procesal, vp07_datosPruebaSuficientes: e.target.value === 'si' })
                }
              >
                <option value="si">Suficientes y sin excluyentes acreditadas</option>
                <option value="no">Insuficientes o concurre excluyente del delito</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                VP-08 · Vinculación o no vinculación <TooltipInfo codigo="VP-08" />
              </label>
              <select
                className={selectClass}
                value={procesal.vp08_vinculacionProceso}
                onChange={(e) =>
                  onChangeProcesal({
                    ...procesal,
                    vp08_vinculacionProceso: e.target.value as VariablesProcesales['vp08_vinculacionProceso'],
                  })
                }
              >
                <option value="vinculado">Auto de Vinculación a Proceso</option>
                <option value="reclasificacion_judicial">Vinculación con reclasificación jurídica</option>
                <option value="no_vinculado">Auto de No Vinculación (libertad y cierre)</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                VP-10 · Medida cautelar <TooltipInfo codigo="VP-10" />
              </label>
              <select
                className={selectClass}
                value={procesal.vp10_medidaCautelar}
                onChange={(e) =>
                  onChangeProcesal({
                    ...procesal,
                    vp10_medidaCautelar: e.target.value as VariablesProcesales['vp10_medidaCautelar'],
                  })
                }
              >
                <option value="diversas_prision">Medidas diversas de prisión preventiva</option>
                <option value="resguardo_domiciliario">Resguardo domiciliario</option>
                <option value="prision_preventiva_justificada">Prisión preventiva justificada</option>
                <option value="prision_preventiva_oficiosa">Prisión preventiva oficiosa (Art. 19 CPEUM)</option>
                <option value="ninguna">Sin medida cautelar</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                VP-11 · Riesgos procesales <TooltipInfo codigo="VP-11" />
              </label>
              <select
                className={selectClass}
                value={procesal.vp11_riesgosProcesales}
                onChange={(e) =>
                  onChangeProcesal({
                    ...procesal,
                    vp11_riesgosProcesales: e.target.value as VariablesProcesales['vp11_riesgosProcesales'],
                  })
                }
              >
                <option value="bajo">Riesgo procesal bajo</option>
                <option value="medio_fuga_obstaculizacion">Riesgo medio de fuga / obstaculización</option>
                <option value="alto_riesgo_victima_comunidad">Alto riesgo para la víctima o comunidad</option>
                <option value="catalogo_art19_cpeum">Hipótesis de catálogo Art. 19 CPEUM</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                VP-12 · Plazo de investigación complementaria (meses) <TooltipInfo codigo="VP-12" />
              </label>
              <input
                type="number"
                min={1}
                max={6}
                className={selectClass}
                value={procesal.vp12_plazoInvestigacionMeses}
                onChange={(e) =>
                  onChangeProcesal({
                    ...procesal,
                    vp12_plazoInvestigacionMeses: Number(e.target.value) || 2,
                  })
                }
              />
            </div>
          </div>
        )}

        {pasoActual === 4 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>
                  VP-13 · Cierre de investigación y acusación <TooltipInfo codigo="VP-13" />
                </label>
                <select
                  className={selectClass}
                  value={procesal.vp13_cierreYAcusacion ? 'si' : 'no'}
                  onChange={(e) =>
                    onChangeProcesal({ ...procesal, vp13_cierreYAcusacion: e.target.value === 'si' })
                  }
                >
                  <option value="si">Sí — Investigación cerrada y acusación formulada</option>
                  <option value="no">No — Pendiente cierre o acusación</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  VP-14 · Descubrimiento probatorio <TooltipInfo codigo="VP-14" />
                </label>
                <select
                  className={selectClass}
                  value={procesal.vp14_descubrimientoProbatorio}
                  onChange={(e) =>
                    onChangeProcesal({
                      ...procesal,
                      vp14_descubrimientoProbatorio: e.target.value as VariablesProcesales['vp14_descubrimientoProbatorio'],
                    })
                  }
                >
                  <option value="cumplido">Cumplido íntegramente por las partes</option>
                  <option value="incumplido_incidencia">Incumplido (genera incidencia procesal)</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  VP-16 · Admisión y exclusión de pruebas <TooltipInfo codigo="VP-16" />
                </label>
                <select
                  className={selectClass}
                  value={procesal.vp16_admisionPruebas}
                  onChange={(e) =>
                    onChangeProcesal({
                      ...procesal,
                      vp16_admisionPruebas: e.target.value as VariablesProcesales['vp16_admisionPruebas'],
                    })
                  }
                >
                  <option value="admitidas_licitas">Pruebas lícitas y pertinentes admitidas</option>
                  <option value="exclusion_prueba_ilicita">Exclusión de prueba ilícita + admisión del resto</option>
                  <option value="sin_pruebas_admisibles">Sin medios de prueba admisibles</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  VP-19 · Salida alterna o terminación anticipada <TooltipInfo codigo="VP-19" />
                </label>
                <select
                  className={selectClass}
                  value={procesal.vp19_mecanismoAlterno}
                  onChange={(e) =>
                    onChangeProcesal({
                      ...procesal,
                      vp19_mecanismoAlterno: e.target.value as VariablesProcesales['vp19_mecanismoAlterno'],
                    })
                  }
                >
                  <option value="ninguno">Ninguno — Continuar a Juicio Oral</option>
                  <option value="acuerdo_reparatorio">Acuerdo Reparatorio</option>
                  <option value="suspension_condicional">Suspensión Condicional del Proceso</option>
                  <option value="procedimiento_abreviado">Procedimiento Abreviado (VP-20)</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  VP-18 · Desahogo probatorio en Juicio Oral <TooltipInfo codigo="VP-18" />
                </label>
                <select
                  className={selectClass}
                  value={procesal.vp18_desahogoJuicio}
                  onChange={(e) =>
                    onChangeProcesal({
                      ...procesal,
                      vp18_desahogoJuicio: e.target.value as VariablesProcesales['vp18_desahogoJuicio'],
                    })
                  }
                >
                  <option value="desahogo_valido">Desahogo válido bajo inmediación y contradicción</option>
                  <option value="intento_lectura_prohibida">Intento de lectura/incorporación prohibida de registros</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  VP-21 · Reparación del daño cumplida/garantizada <TooltipInfo codigo="VP-21" />
                </label>
                <select
                  className={selectClass}
                  value={procesal.vp21_reparacionDanoCumplida ? 'si' : 'no'}
                  onChange={(e) =>
                    onChangeProcesal({ ...procesal, vp21_reparacionDanoCumplida: e.target.value === 'si' })
                  }
                >
                  <option value="si">Sí — Reparación satisfecha o garantizada</option>
                  <option value="no">No — Incumplida o no garantizada</option>
                </select>
              </div>
            </div>

            {procesal.vp19_mecanismoAlterno === 'procedimiento_abreviado' && (
              <div className="rounded-lg border border-gold/40 bg-gold/5 p-4 space-y-2">
                <div className="text-xs font-bold text-navy dark:text-gold-light">
                  VP-20 · Requisitos obligatorios del Procedimiento Abreviado <TooltipInfo codigo="VP-20" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {(
                    [
                      ['consentimientoAcusado', 'Consentimiento libre de la persona acusada'],
                      ['conocimientoConsecuencias', 'Conocimiento expreso de las consecuencias'],
                      ['renunciaJuicioOral', 'Renuncia expresa al Juicio Oral'],
                      ['admisionResponsabilidad', 'Admisión de responsabilidad en el delito'],
                      ['aceptaMediosConviccionMP', 'Aceptación de ser sentenciada con medios del MP'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={procesal.vp20_requisitosAbreviado[key]}
                        onChange={(e) =>
                          onChangeProcesal({
                            ...procesal,
                            vp20_requisitosAbreviado: {
                              ...procesal.vp20_requisitosAbreviado,
                              [key]: e.target.checked,
                            },
                          })
                        }
                        className="rounded border-navy/30 text-navy focus:ring-gold"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Transversales VP-23 y VP-24 */}
            <div className="rounded-lg border border-navy/15 dark:border-ivory/15 bg-ivory/60 dark:bg-[#1A1A1A] p-4 space-y-3">
              <div className="text-xs font-bold text-navy dark:text-gold-light">
                Restricciones Transversales (VP-23 y VP-24) <TooltipInfo codigo="VP-24" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={procesal.vp23_partes.defensaAdecuada}
                    onChange={(e) =>
                      onChangeProcesal({
                        ...procesal,
                        vp23_partes: { ...procesal.vp23_partes, defensaAdecuada: e.target.checked },
                      })
                    }
                  />
                  <span>Defensa adecuada (VP-23)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={procesal.vp23_partes.asesoriaJuridicaVictima}
                    onChange={(e) =>
                      onChangeProcesal({
                        ...procesal,
                        vp23_partes: { ...procesal.vp23_partes, asesoriaJuridicaVictima: e.target.checked },
                      })
                    }
                  />
                  <span>Asesoría víctima (VP-23)</span>
                </label>
                {(
                  [
                    ['publicidad', 'Publicidad'],
                    ['contradiccion', 'Contradicción'],
                    ['continuidad', 'Continuidad'],
                    ['concentracion', 'Concentración'],
                    ['inmediacion', 'Inmediación'],
                    ['presuncionInocencia', 'Presunción inocencia'],
                  ] as const
                ).map(([k, lbl]) => (
                  <label key={k} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={procesal.vp24_principiosObservados[k]}
                      onChange={(e) =>
                        onChangeProcesal({
                          ...procesal,
                          vp24_principiosObservados: {
                            ...procesal.vp24_principiosObservados,
                            [k]: e.target.checked,
                          },
                        })
                      }
                    />
                    <span>{lbl}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navegación inferior entre pasos */}
        <div className="mt-6 pt-4 border-t border-navy/10 dark:border-ivory/10 flex items-center justify-between">
          <button
            type="button"
            disabled={pasoActual === 0}
            onClick={() => setPasoActual((p) => Math.max(0, p - 1))}
            className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg border border-navy/20 dark:border-ivory/20 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" /> Anterior
          </button>

          {pasoActual < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setPasoActual((p) => Math.min(STEPS.length - 1, p + 1))}
              className="inline-flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-lg bg-navy text-ivory dark:bg-gold dark:text-obsidian"
            >
              Siguiente <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={ejecutarSimulacion}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg bg-gold text-white hover:bg-gold-dark"
            >
              <Play className="w-3.5 h-3.5" /> Generar Dictamen y Flujo
            </button>
          )}
        </div>
      </div>

      {/* Resultados de la Simulación */}
      {resultadoDelito && resultadoProceso && (
        <div className="space-y-6">
          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-serif text-lg font-bold text-navy dark:text-ivory">
              Resultado de la Simulación
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={exportarJSON}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-navy/20 dark:border-ivory/20 hover:bg-navy/5"
              >
                <Download className="w-3.5 h-3.5" /> Exportar JSON
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-navy/20 dark:border-ivory/20 hover:bg-navy/5"
              >
                <Printer className="w-3.5 h-3.5" /> Imprimir Reporte
              </button>
            </div>
          </div>

          {/* Dictamen Teoría del Delito */}
          <div className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-navy/10 dark:border-ivory/10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                  Motor 1 · Teoría del Delito (Cascada V-01 a V-20)
                </span>
                <h4 className="font-serif text-xl font-bold text-navy dark:text-ivory mt-1">
                  {resultadoDelito.veredicto}
                </h4>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold self-start ${
                  resultadoDelito.esDelito
                    ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                }`}
              >
                Resuelto en: {resultadoDelito.etapaResolucion}
              </span>
            </div>

            {resultadoDelito.supletoriedadAplicada.aplica && (
              <div className="rounded-lg bg-navy/5 dark:bg-white/5 border border-navy/15 dark:border-ivory/15 p-3.5 text-xs space-y-1">
                <div className="font-bold text-navy dark:text-gold-light flex items-center gap-1.5">
                  <Info className="w-4 h-4" /> Regla de Supletoriedad Activada (Capítulo 4)
                </div>
                <p>{resultadoDelito.supletoriedadAplicada.remision}</p>
              </div>
            )}

            {/* Línea de tiempo cascada */}
            <div className="space-y-3">
              {resultadoDelito.pasos.map((p, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-lg border border-navy/10 dark:border-ivory/10 bg-ivory/50 dark:bg-[#1A1A1A]"
                >
                  {p.estado === 'superado' && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  {p.estado === 'detenido' && (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  )}
                  {(p.estado === 'especial' || p.estado === 'advertencia') && (
                    <AlertTriangle className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-navy dark:text-ivory">{p.titulo}</span>
                      <span className="text-[11px] font-mono text-obsidian/60 dark:text-ivory/60">
                        {p.fundamento.join(' · ')}
                      </span>
                    </div>
                    <p className="text-xs text-obsidian/85 dark:text-ivory/85 leading-relaxed">
                      {p.resolucionParcial}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {resultadoDelito.rangoPenaEstimado && (
              <div className="rounded-lg border border-gold/40 bg-gold/10 p-4 space-y-2">
                <div className="text-xs font-bold text-navy dark:text-gold-light">
                  Proyección de Individualización de la Pena (V-20 · Arts. 51–52 CPF):{' '}
                  {resultadoDelito.rangoPenaEstimado.minAnios} a {resultadoDelito.rangoPenaEstimado.maxAnios} años
                </div>
                {resultadoDelito.rangoPenaEstimado.factores.length > 0 && (
                  <ul className="list-disc list-inside text-xs space-y-0.5 text-obsidian/85 dark:text-ivory/85">
                    {resultadoDelito.rangoPenaEstimado.factores.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-obsidian/60 dark:text-ivory/60 mb-2">
                Artículos Rectores Aplicados (Capítulo 7)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {resultadoDelito.articulosRectores.map((art, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2.5 py-1 rounded-md bg-navy/10 dark:bg-white/10 text-navy dark:text-ivory"
                  >
                    {art}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Flujo Procesal Acusatorio */}
          <div className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-navy/10 dark:border-ivory/10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                  Motor 2 · Máquina de Estados del Sistema Acusatorio (VP-01 a VP-24)
                </span>
                <h4 className="font-serif text-xl font-bold text-navy dark:text-ivory mt-1">
                  {resultadoProceso.resolucionProcesal}
                </h4>
              </div>
              <span className="text-xs font-medium px-3 py-1 rounded-full bg-navy/10 dark:bg-white/10 text-navy dark:text-gold-light self-start">
                Estado alcanzado: {resultadoProceso.etapaFinal}
              </span>
            </div>

            {resultadoProceso.alertasTransversales.length > 0 && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 space-y-1.5 text-xs text-red-900 dark:text-red-200">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Alertas Transversales (VP-23 / VP-24)
                </div>
                {resultadoProceso.alertasTransversales.map((a, i) => (
                  <p key={i}>{a}</p>
                ))}
              </div>
            )}

            <div className="relative pl-4 border-l-2 border-navy/20 dark:border-gold/30 space-y-4">
              {resultadoProceso.nodos.map((nodo) => (
                <div key={nodo.id} className="relative pl-4">
                  <span
                    className={`absolute -left-[25px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-[#222222] ${
                      nodo.estado === 'completado'
                        ? 'bg-emerald-600'
                        : nodo.estado === 'incidencia'
                          ? 'bg-amber-500'
                          : 'bg-red-600'
                    }`}
                  />
                  <div className="rounded-lg border border-navy/10 dark:border-ivory/10 bg-ivory/50 dark:bg-[#1A1A1A] p-3.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gold">
                        {nodo.etapa}
                      </span>
                      <span className="text-[11px] font-mono text-obsidian/60 dark:text-ivory/60">
                        {nodo.variables.join(', ')}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-navy dark:text-ivory">
                      {nodo.decisionJudicial}
                    </div>
                    <p className="text-xs text-obsidian/80 dark:text-ivory/80 leading-relaxed">
                      {nodo.detalle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
