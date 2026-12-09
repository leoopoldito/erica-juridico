import articulosData from '../data/articulosRectores.json';
import {
  PasoFiltroDelito,
  ResultadoTeoriaDelito,
  VariablesTeoriaDelito,
} from '../types/juridico';

const LEYES_ESPECIALES_MAP = Object.fromEntries(
  articulosData.leyesEspeciales.map((l) => [l.id, l])
);

/**
 * Motor secuencial (filtro en cascada) de la Teoría del Delito
 * basado en los Capítulos 4, 6, 7 y 8 del Simulador Jurídico en Materia Penal.
 */
export function evaluarTeoriaDelito(v: VariablesTeoriaDelito): ResultadoTeoriaDelito {
  const pasos: PasoFiltroDelito[] = [];
  const articulosRectores = new Set<string>([
    'CPEUM Art. 1° (Principio pro persona y derechos humanos)',
    'CPEUM Art. 14 (Legalidad y exacta aplicación de la ley penal)',
    'CPEUM Art. 16 (Fundamentación y motivación)',
    'CPF Art. 6 (Definición formal del delito y supletoriedad)',
    'CNPP Art. 2 (Objeto del procedimiento penal)',
  ]);

  // 0. Regla de Supletoriedad (Capítulo 4)
  let supletoriedadAplicada = {
    aplica: false,
    leyEspecialNombre: 'Código Penal aplicable (Sin ley especial)',
    remision: 'Aplicación directa del código penal sustantivo correspondiente y CNPP.',
  };

  if (v.leyEspecial !== 'ninguna') {
    const ley = LEYES_ESPECIALES_MAP[v.leyEspecial];
    const nombreLey = ley ? ley.nombre : v.leyEspecial;
    const remision = v.leyEspecialResuelvePunto
      ? `Se aplica preferentemente ${nombreLey}; en lo no previsto rige supletoriamente el Libro Primero del CPF (Art. 6 CPF) y el CNPP.`
      : `La ley especial (${nombreLey}) no resuelve el punto controvertido; se remite automáticamente al Libro Primero del Código Penal Federal (sustantivo) y al CNPP (procesal).`;

    supletoriedadAplicada = {
      aplica: true,
      leyEspecialNombre: nombreLey,
      remision,
    };

    pasos.push({
      etapa: 'supletoriedad',
      titulo: '0. Integración Normativa y Supletoriedad (Cap. 4)',
      variablesEvaluadas: ['Ley Especial', 'V-16'],
      estado: 'especial',
      resolucionParcial: remision,
      fundamento: ['CPF Art. 6', 'CNPP Art. 1–2', nombreLey],
    });
  }

  // 1. Filtro de Conducta (V-01)
  if (
    v.v01_naturalezaConducta === 'ausencia_fuerza_irresistible' ||
    v.v01_naturalezaConducta === 'ausencia_reflejo' ||
    v.v01_naturalezaConducta === 'ausencia_inconsciencia'
  ) {
    const causaMap: Record<string, string> = {
      ausencia_fuerza_irresistible: 'fuerza física irresistible',
      ausencia_reflejo: 'movimientos reflejos involuntarios',
      ausencia_inconsciencia: 'estado de inconsciencia absoluta',
    };
    articulosRectores.add('CPF Art. 15 fr. I (Ausencia de conducta)');
    pasos.push({
      etapa: 'conducta',
      titulo: '1. Conducta (V-01)',
      variablesEvaluadas: ['V-01'],
      estado: 'detenido',
      resolucionParcial: `Se acredita ausencia de conducta por ${causaMap[v.v01_naturalezaConducta]}. No existe comportamiento humano voluntario.`,
      fundamento: ['CPF Art. 7', 'CPF Art. 15 fr. I'],
    });
    return {
      esDelito: false,
      etapaResolucion: 'Conducta (V-01)',
      veredicto: 'Inexistencia de delito por ausencia de conducta',
      supletoriedadAplicada,
      regimenAplicable: 'sin_responsabilidad',
      articulosRectores: Array.from(articulosRectores),
      pasos,
    };
  }

  articulosRectores.add('CPF Art. 7–9 (Acción, omisión, dolo y culpa)');
  pasos.push({
    etapa: 'conducta',
    titulo: '1. Conducta (V-01)',
    variablesEvaluadas: ['V-01'],
    estado: 'superado',
    resolucionParcial:
      v.v01_naturalezaConducta === 'accion'
        ? 'Conducta positiva (acción voluntaria exteriorizada).'
        : 'Conducta negativa (omisión simple o comisión por omisión con deber de garante).',
    fundamento: ['CPF Art. 6', 'CPF Art. 7'],
  });

  // 2. Filtro de Tipicidad (V-02 a V-08)
  if (v.v03_adecuacionTipica === 'atipica_falta_elementos' || v.v04_resultadoYNexo === 'sin_nexo_causal') {
    articulosRectores.add('CPF Art. 15 fr. II (Atipicidad)');
    const motivo =
      v.v03_adecuacionTipica === 'atipica_falta_elementos'
        ? 'La conducta no encuadra exactamente en los elementos objetivos, subjetivos o normativos del tipo penal (principio de exacta aplicación, Art. 14 CPEUM).'
        : 'No se acredita nexo causal comprobable ni imputación objetiva entre la conducta y el resultado típico.';

    pasos.push({
      etapa: 'tipicidad',
      titulo: '2. Tipicidad (V-02 a V-08)',
      variablesEvaluadas: ['V-02', 'V-03', 'V-04', 'V-05', 'V-06', 'V-08'],
      estado: 'detenido',
      resolucionParcial: `Atipicidad: ${motivo}`,
      fundamento: ['CPEUM Art. 14', 'CPF Art. 15 fr. II'],
    });

    return {
      esDelito: false,
      etapaResolucion: 'Tipicidad (V-02 a V-08)',
      veredicto: 'Atipicidad — Exclusión del delito por falta de adecuación típica',
      supletoriedadAplicada,
      regimenAplicable: 'sin_responsabilidad',
      articulosRectores: Array.from(articulosRectores),
      pasos,
    };
  }

  articulosRectores.add('CPF Art. 13 (Autoría y participación)');
  pasos.push({
    etapa: 'tipicidad',
    titulo: '2. Tipicidad (V-02 a V-08)',
    variablesEvaluadas: ['V-02', 'V-03', 'V-04', 'V-05', 'V-06', 'V-08'],
    estado: 'superado',
    resolucionParcial: `Tipicidad acreditada sobre bien jurídico "${v.v02_bienJuridico.replace(/_/g, ' ')}". Ejecución: ${v.v05_gradoEjecucion.replace(/_/g, ' ')}; forma subjetiva: ${v.v06_doloOCulpa.replace(/_/g, ' ')}; intervención: ${v.v08_formaIntervencion.replace(/_/g, ' ')}.`,
    fundamento: ['CPEUM Art. 14', 'CPF Art. 8–9', 'CPF Art. 13'],
  });

  // 3. Filtro de Antijuridicidad (V-11)
  if (v.v11_causasJustificacion !== 'ninguna') {
    articulosRectores.add('CPF Art. 15 fr. IV–VI (Causas de justificación)');
    const descJustificacion: Record<string, string> = {
      legitima_defensa: 'Legítima defensa ante agresión real, actual o inminente y sin derecho.',
      estado_necesidad_justificante: 'Estado de necesidad justificante (salvaguarda de bien jurídico de igual o mayor valor).',
      cumplimiento_deber: 'Cumplimiento de un deber jurídico.',
      ejercicio_derecho: 'Ejercicio legítimo de un derecho.',
    };
    pasos.push({
      etapa: 'antijuridicidad',
      titulo: '3. Antijuridicidad (V-11)',
      variablesEvaluadas: ['V-11'],
      estado: 'detenido',
      resolucionParcial: `Causa de justificación acreditada: ${descJustificacion[v.v11_causasJustificacion]}. La conducta típica es conforme a derecho.`,
      fundamento: ['CPF Art. 15 fr. IV, V y VI'],
    });
    return {
      esDelito: false,
      etapaResolucion: 'Antijuridicidad (V-11)',
      veredicto: 'Absolución por causa de justificación (conducta lícita)',
      supletoriedadAplicada,
      regimenAplicable: 'sin_responsabilidad',
      articulosRectores: Array.from(articulosRectores),
      pasos,
    };
  }

  pasos.push({
    etapa: 'antijuridicidad',
    titulo: '3. Antijuridicidad (V-11)',
    variablesEvaluadas: ['V-11'],
    estado: 'superado',
    resolucionParcial: 'No concurren causas de justificación; la conducta típica contradice el ordenamiento jurídico.',
    fundamento: ['CPF Art. 6', 'CPF Art. 15'],
  });

  // 4. Filtro de Imputabilidad (V-07) y Culpabilidad (V-12)
  if (v.v07_imputabilidad === 'menor_12') {
    articulosRectores.add('CPEUM Art. 18 (Inimputabilidad penal de menores de 12 años)');
    pasos.push({
      etapa: 'imputabilidad',
      titulo: '4. Imputabilidad (V-07)',
      variablesEvaluadas: ['V-07'],
      estado: 'detenido',
      resolucionParcial: 'Persona menor de 12 años: exenta de responsabilidad penal; únicamente sujeta a asistencia social.',
      fundamento: ['CPEUM Art. 18 p. 4°', 'LNSIJPA'],
    });
    return {
      esDelito: false,
      etapaResolucion: 'Imputabilidad (V-07)',
      veredicto: 'Inimputabilidad absoluta por minoría de edad (< 12 años)',
      supletoriedadAplicada,
      regimenAplicable: 'inimputables',
      articulosRectores: Array.from(articulosRectores),
      pasos,
    };
  }

  if (v.v07_imputabilidad === 'inimputable_trastorno') {
    articulosRectores.add('CPF Art. 15 fr. VII (Inimputabilidad por trastorno mental)');
    pasos.push({
      etapa: 'imputabilidad',
      titulo: '4. Imputabilidad (V-07)',
      variablesEvaluadas: ['V-07'],
      estado: 'detenido',
      resolucionParcial: 'Sujeto sin capacidad de comprender el carácter ilícito del hecho o de determinarse conforme a esa comprensión. No procede pena, sino medida de seguridad.',
      fundamento: ['CPF Art. 15 fr. VII'],
    });
    return {
      esDelito: false,
      etapaResolucion: 'Imputabilidad (V-07)',
      veredicto: 'Exclusión de culpabilidad por inimputabilidad (procede medida de seguridad)',
      supletoriedadAplicada,
      regimenAplicable: 'inimputables',
      articulosRectores: Array.from(articulosRectores),
      pasos,
    };
  }

  const esAdolescente = v.v07_imputabilidad === 'adolescente_12_18';
  if (esAdolescente) {
    articulosRectores.add('CPEUM Art. 18 (Sistema Integral de Justicia Penal para Adolescentes)');
    articulosRectores.add('LNSIJPA (Ley Nacional del Sistema Integral de Justicia Penal para Adolescentes)');
  }

  pasos.push({
    etapa: 'imputabilidad',
    titulo: '4. Imputabilidad (V-07)',
    variablesEvaluadas: ['V-07'],
    estado: esAdolescente ? 'especial' : 'superado',
    resolucionParcial: esAdolescente
      ? 'Persona adolescente (12 a 18 años): imputable bajo el régimen especial garantista de la LNSIJPA (Art. 18 CPEUM).'
      : 'Persona adulta con plena capacidad de comprensión y autodeterminación.',
    fundamento: esAdolescente ? ['CPEUM Art. 18', 'LNSIJPA'] : ['CPF Art. 15 fr. VII a contrario sensu'],
  });

  if (v.v12_causasInculpabilidad !== 'ninguna') {
    articulosRectores.add('CPF Art. 15 fr. VIII–IX (Causas de inculpabilidad)');
    const descInculp: Record<string, string> = {
      error_prohibicion_invencible: 'Error de prohibición invencible sobre la ilicitud de la conducta.',
      estado_necesidad_exculpante: 'Estado de necesidad exculpante ante colisión de bienes de igual jerarquía.',
      inexigibilidad_otra_conducta: 'No exigibilidad racional de otra conducta conforme a derecho.',
    };
    pasos.push({
      etapa: 'culpabilidad',
      titulo: '5. Culpabilidad (V-12)',
      variablesEvaluadas: ['V-12'],
      estado: 'detenido',
      resolucionParcial: `Causa de inculpabilidad: ${descInculp[v.v12_causasInculpabilidad]}. Se excluye el reproche personal.`,
      fundamento: ['CPF Art. 15 fr. VIII y IX'],
    });
    return {
      esDelito: false,
      etapaResolucion: 'Culpabilidad (V-12)',
      veredicto: 'Absolución por causa de inculpabilidad (ausencia de reproche penal)',
      supletoriedadAplicada,
      regimenAplicable: 'sin_responsabilidad',
      articulosRectores: Array.from(articulosRectores),
      pasos,
    };
  }

  pasos.push({
    etapa: 'culpabilidad',
    titulo: '5. Culpabilidad (V-12)',
    variablesEvaluadas: ['V-12'],
    estado: 'superado',
    resolucionParcial: 'Reprochabilidad personal acreditada; el sujeto pudo actuar conforme a derecho.',
    fundamento: ['CPF Art. 6', 'CPEUM Art. 20'],
  });

  // 5. Filtro de Punibilidad (V-13 a V-20)
  if (v.v17_formaInicio === 'querella_omitida') {
    articulosRectores.add('CPEUM Art. 21 y CNPP Art. 225 (Requisito de procedibilidad: querella)');
    pasos.push({
      etapa: 'punibilidad',
      titulo: '6. Punibilidad y Procedibilidad (V-13 a V-20)',
      variablesEvaluadas: ['V-13', 'V-17'],
      estado: 'detenido',
      resolucionParcial: 'Falta de requisito de procedibilidad: delito de querella sin manifestación de voluntad de la parte ofendida.',
      fundamento: ['CNPP Art. 225'],
    });
    return {
      esDelito: false,
      etapaResolucion: 'Procedibilidad (V-17)',
      veredicto: 'Improcedencia de la acción penal por ausencia de querella',
      supletoriedadAplicada,
      regimenAplicable: 'sin_responsabilidad',
      articulosRectores: Array.from(articulosRectores),
      pasos,
    };
  }

  if (v.v13_excusasPrescripcion !== 'ninguna') {
    const descExt: Record<string, string> = {
      excusa_absolutoria: 'Excusa absolutoria legal que elimina la punibilidad pese a existir delito.',
      prescripcion_accion_penal: 'Extinción de la acción penal por prescripción (transcurso del plazo legal).',
      perdon_ofendido: 'Perdón del ofendido en delito perseguible por querella.',
    };
    pasos.push({
      etapa: 'punibilidad',
      titulo: '6. Punibilidad y Extinción (V-13 a V-20)',
      variablesEvaluadas: ['V-13', 'V-17'],
      estado: 'detenido',
      resolucionParcial: descExt[v.v13_excusasPrescripcion],
      fundamento: ['CPF Libro Primero (Extinción de la responsabilidad)', 'CNPP Art. 327'],
    });
    return {
      esDelito: true,
      etapaResolucion: 'Punibilidad (V-13)',
      veredicto: `Conducta delictiva no punible (${v.v13_excusasPrescripcion.replace(/_/g, ' ')})`,
      supletoriedadAplicada,
      regimenAplicable: esAdolescente ? 'adolescentes' : 'adultos',
      articulosRectores: Array.from(articulosRectores),
      pasos,
    };
  }

  // Cálculo orientativo de rango de punibilidad (V-20)
  articulosRectores.add('CPEUM Art. 18 (Reinserción social)');
  articulosRectores.add('CPEUM Art. 21 y 22 (Individualización y proporcionalidad de la pena)');
  articulosRectores.add('CPEUM Art. 23 (Non bis in idem)');
  articulosRectores.add('CPF Art. 51–52 (Reglas de individualización judicial)');
  articulosRectores.add('CNPP Art. 4–14 (Principios rectores del procedimiento)');

  let minAnios = Math.max(0.5, v.v20_rangoPenaBaseAnios.min);
  let maxAnios = Math.max(minAnios, v.v20_rangoPenaBaseAnios.max);
  const factores: string[] = [];

  if (v.v05_gradoEjecucion !== 'consumado') {
    minAnios = Number((minAnios * 0.33).toFixed(1));
    maxAnios = Number((maxAnios * 0.66).toFixed(1));
    factores.push('Reducción por tentativa (hasta 2/3 partes de la pena del delito consumado)');
  }
  if (v.v06_doloOCulpa === 'culpa_con_representacion' || v.v06_doloOCulpa === 'culpa_sin_representacion') {
    minAnios = Number((minAnios * 0.25).toFixed(1));
    maxAnios = Number((maxAnios * 0.5).toFixed(1));
    factores.push('Punibilidad atenuada por comisión culposa');
  }
  if (v.v08_formaIntervencion === 'complice') {
    maxAnios = Number((maxAnios * 0.75).toFixed(1));
    factores.push('Graduación por complicidad (Art. 13 CPF)');
  }
  if (v.v09_antecedentesReincidencia === 'reincidente') {
    minAnios = Number((minAnios * 1.15).toFixed(1));
    maxAnios = Number((maxAnios * 1.25).toFixed(1));
    factores.push('Agravación valorada por reincidencia (V-09)');
  }
  if (v.v14_calidadVictima !== 'estandar') {
    minAnios = Number((minAnios * 1.2).toFixed(1));
    maxAnios = Number((maxAnios * 1.33).toFixed(1));
    factores.push(`Agravante por calidad específica de la víctima: ${v.v14_calidadVictima.replace(/_/g, ' ')} (V-14)`);
  }
  if (v.v10_circunstanciasPersonales !== 'estandar') {
    factores.push(`Consideración de circunstancias personales (${v.v10_circunstanciasPersonales.replace(/_/g, ' ')}) conforme al Art. 52 CPF`);
  }
  if (v.v15_reparacionDano === 'reparado_integralmente') {
    factores.push('Reparación integral del daño acreditada (favorece atenuación o salida alterna)');
  }
  if (v.v19_salidasAlternas === 'procedimiento_abreviado') {
    minAnios = Number((minAnios * 0.67).toFixed(1));
    factores.push('Reducción proyectada por Procedimiento Abreviado (Art. 202 CNPP)');
  }
  if (esAdolescente) {
    minAnios = Math.min(minAnios, 1);
    maxAnios = Math.min(maxAnios, 5);
    factores.push('Tope máximo de internamiento bajo LNSIJPA (5 años para adolescentes)');
  }

  pasos.push({
    etapa: 'punibilidad',
    titulo: '6. Punibilidad e Individualización (V-13 a V-20)',
    variablesEvaluadas: ['V-09', 'V-10', 'V-13', 'V-14', 'V-15', 'V-19', 'V-20'],
    estado: 'superado',
    resolucionParcial: `Delito punible. Rango proyectado: ${minAnios} a ${maxAnios} años${esAdolescente ? ' (medida socioeducativa/internamiento LNSIJPA)' : ' de prisión'}.`,
    fundamento: ['CPEUM Arts. 18, 21, 22', 'CPF Arts. 51–52'],
  });

  return {
    esDelito: true,
    etapaResolucion: 'Punibilidad completa (V-20)',
    veredicto: esAdolescente
      ? 'Responsabilidad acreditada bajo Sistema Integral para Adolescentes (LNSIJPA)'
      : 'Delito acreditado: conducta típica, antijurídica, culpable y punible',
    supletoriedadAplicada,
    regimenAplicable: esAdolescente ? 'adolescentes' : 'adultos',
    rangoPenaEstimado: {
      minAnios,
      maxAnios,
      factores,
    },
    articulosRectores: Array.from(articulosRectores),
    pasos,
  };
}
