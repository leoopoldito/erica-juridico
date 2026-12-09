import {
  NodoEstadoProcesal,
  ResultadoProcesoAcusatorio,
  VariablesProcesales,
} from '../types/juridico';

/**
 * Máquina de estados secuencial del Sistema Penal Acusatorio (Capítulo 9, VP-01 a VP-24)
 * basada en la Guía Judicial de Conducción de Audiencias Penales.
 */
export function evaluarProcesoAcusatorio(vp: VariablesProcesales): ResultadoProcesoAcusatorio {
  const nodos: NodoEstadoProcesal[] = [];
  const alertasTransversales: string[] = [];

  // Validadores Transversales (VP-22, VP-23, VP-24)
  if (!vp.vp23_partes.defensaAdecuada) {
    alertasTransversales.push(
      'VP-23: Ausencia de defensa técnica adecuada. Genera nulidad absoluta de actuaciones y reposición del procedimiento (Art. 20 CPEUM, Art. 17 CNPP).'
    );
  }
  if (!vp.vp23_partes.asesoriaJuridicaVictima) {
    alertasTransversales.push(
      'VP-23: Víctima u ofendido sin asesoría jurídica ni lectura de derechos; debe garantizarse su intervención efectiva (Art. 20 ap. C CPEUM).'
    );
  }
  const principios = vp.vp24_principiosObservados;
  const faltantesPrincipios: string[] = [];
  if (!principios.publicidad) faltantesPrincipios.push('Publicidad');
  if (!principios.contradiccion) faltantesPrincipios.push('Contradicción');
  if (!principios.continuidad) faltantesPrincipios.push('Continuidad');
  if (!principios.concentracion) faltantesPrincipios.push('Concentración');
  if (!principios.inmediacion) faltantesPrincipios.push('Inmediación');
  if (!principios.presuncionInocencia) faltantesPrincipios.push('Presunción de inocencia');

  if (faltantesPrincipios.length > 0) {
    alertasTransversales.push(
      `VP-24: Vulneración de principios rectores de audiencia (${faltantesPrincipios.join(', ')}). Restricción transversal del sistema acusatorio (Art. 20 CPEUM; Arts. 4–14 CNPP).`
    );
  }

  // Estado 1: Punto de partida (VP-01 a VP-03)
  if (vp.vp01_competenciaFuero === 'incompetencia_territorial') {
    nodos.push({
      id: 'estado-1',
      etapa: 'Estado 1 · Punto de partida',
      titulo: 'Competencia, Procedibilidad y Etapa (VP-01 a VP-03)',
      variables: ['VP-01', 'VP-02', 'VP-03'],
      estado: 'detenido',
      decisionJudicial: 'Incompetencia territorial o de fuero declarada',
      detalle: 'La autoridad judicial remite las actuaciones al órgano jurisdiccional competente antes de continuar con el fondo.',
    });
    return {
      etapaFinal: 'Punto de partida (VP-01)',
      resolucionProcesal: 'Remisión por incompetencia jurisdiccional',
      flujoCerrado: true,
      alertasTransversales,
      supletoriedadProcesal: 'CNPP (Competencia) y Ley Orgánica del Poder Judicial aplicable.',
      nodos,
    };
  }

  if (vp.vp02_inicioInvestigacion === 'querella_faltante') {
    nodos.push({
      id: 'estado-1',
      etapa: 'Estado 1 · Punto de partida',
      titulo: 'Competencia, Procedibilidad y Etapa (VP-01 a VP-03)',
      variables: ['VP-01', 'VP-02', 'VP-03'],
      estado: 'detenido',
      decisionJudicial: 'Improcedencia de la acción penal por falta de querella',
      detalle: 'El delito exige querella de la parte ofendida y no se satisfizo el requisito de procedibilidad.',
    });
    return {
      etapaFinal: 'Punto de partida (VP-02)',
      resolucionProcesal: 'Archivo / no ejercicio por ausencia de querella',
      flujoCerrado: true,
      alertasTransversales,
      supletoriedadProcesal: 'CNPP Arts. 221 y 225.',
      nodos,
    };
  }

  nodos.push({
    id: 'estado-1',
    etapa: 'Estado 1 · Punto de partida',
    titulo: 'Competencia, Procedibilidad y Etapa (VP-01 a VP-03)',
    variables: ['VP-01', 'VP-02', 'VP-03'],
    estado: 'completado',
    decisionJudicial: `Competencia ${vp.vp01_competenciaFuero === 'federal' ? 'Federal' : 'del Fuero Común'} · Inicio: ${vp.vp02_inicioInvestigacion === 'oficio' ? 'De oficio' : 'Querella válida'}`,
    detalle: `Etapa declarada: ${vp.vp03_estadoProcesalInicial.replace(/_/g, ' ')}.`,
  });

  // Estado 2: Audiencia Inicial (VP-04 a VP-09)
  const detencionTexto =
    vp.vp04_detencionLegalidad === 'sin_detencion'
      ? 'Comparecencia sin detenido (citatorio/orden).'
      : vp.vp04_detencionLegalidad === 'ratificada_legal'
        ? 'Detención ratificada de legal en control constitucional.'
        : 'Detención NO ratificada (ilegal): se decreta libertad inmediata respecto de la retención, pudiendo continuar la audiencia sin detenido si el MP formula imputación.';

  if (!vp.vp05_formulacionImputacion || vp.vp06_oportunidadDeclarar === 'no_se_otorgo') {
    const motivo = !vp.vp05_formulacionImputacion
      ? 'No se formuló imputación con circunstancias de tiempo, lugar y modo (VP-05).'
      : 'No se otorgó oportunidad procesal para declarar al imputado (VP-06).';
    nodos.push({
      id: 'estado-2',
      etapa: 'Estado 2 · Audiencia Inicial',
      titulo: 'Control, Imputación y Vinculación (VP-04 a VP-09)',
      variables: ['VP-04', 'VP-05', 'VP-06', 'VP-07', 'VP-08', 'VP-09'],
      estado: 'bloqueado',
      decisionJudicial: 'Audiencia Inicial inconclusa por omisión de presupuesto',
      detalle: `${detencionTexto} ${motivo}`,
    });
    return {
      etapaFinal: 'Audiencia Inicial (VP-05 / VP-06)',
      resolucionProcesal: 'Imposibilidad de resolver vinculación a proceso sin presupuestos previos',
      flujoCerrado: true,
      alertasTransversales,
      supletoriedadProcesal: 'CNPP Arts. 308–313 y Guía Judicial de Conducción de Audiencias Penales.',
      nodos,
    };
  }

  if (vp.vp08_vinculacionProceso === 'no_vinculado' || !vp.vp07_datosPruebaSuficientes) {
    nodos.push({
      id: 'estado-2',
      etapa: 'Estado 2 · Audiencia Inicial',
      titulo: 'Control, Imputación y Vinculación (VP-04 a VP-09)',
      variables: ['VP-04', 'VP-05', 'VP-06', 'VP-07', 'VP-08', 'VP-09'],
      estado: 'detenido',
      decisionJudicial: 'Auto de No Vinculación a Proceso — Libertad inmediata',
      detalle: `${detencionTexto} Plazo constitucional: ${vp.vp09_plazoConstitucional.replace(/_/g, ' ')}. No se acreditaron datos de prueba suficientes o concurrió una excluyente del delito (VP-07). Se revocan providencias precautorias y se cierra el flujo.`,
    });
    return {
      etapaFinal: 'Audiencia Inicial (VP-08)',
      resolucionProcesal: 'Auto de No Vinculación a Proceso y libertad inmediata',
      flujoCerrado: true,
      alertasTransversales,
      supletoriedadProcesal: 'CPEUM Art. 19 y CNPP Arts. 316, 319.',
      nodos,
    };
  }

  nodos.push({
    id: 'estado-2',
    etapa: 'Estado 2 · Audiencia Inicial',
    titulo: 'Control, Imputación y Vinculación (VP-04 a VP-09)',
    variables: ['VP-04', 'VP-05', 'VP-06', 'VP-07', 'VP-08', 'VP-09'],
    estado: 'completado',
    decisionJudicial:
      vp.vp08_vinculacionProceso === 'reclasificacion_judicial'
        ? 'Auto de Vinculación a Proceso (con reclasificación jurídica judicial)'
        : 'Auto de Vinculación a Proceso',
    detalle: `${detencionTexto} Plazo constitucional: ${vp.vp09_plazoConstitucional.replace(/_/g, ' ')}. Declaración: ${vp.vp06_oportunidadDeclarar.replace(/_/g, ' ')}.`,
  });

  // Estado 3: Medidas Cautelares e Investigación Complementaria (VP-10 a VP-12)
  const esPPO = vp.vp10_medidaCautelar === 'prision_preventiva_oficiosa';
  const esPPJ = vp.vp10_medidaCautelar === 'prision_preventiva_justificada';
  const medidaLabel: Record<VariablesProcesales['vp10_medidaCautelar'], string> = {
    ninguna: 'Sin medida cautelar',
    diversas_prision: 'Medidas cautelares diversas de prisión preventiva (firma periódica, prohibición de salir, etc.)',
    resguardo_domiciliario: 'Resguardo domiciliario',
    prision_preventiva_justificada: 'Prisión preventiva justificada por riesgo procesal acreditado',
    prision_preventiva_oficiosa: 'Prisión preventiva oficiosa (catálogo Art. 19 CPEUM)',
  };

  let alertaMedida = '';
  if (esPPO && vp.vp11_riesgosProcesales !== 'catalogo_art19_cpeum') {
    alertaMedida = ' [Advertencia: se seleccionó PPO sin ubicarse en el catálogo del Art. 19 CPEUM].';
  }
  if (esPPJ && vp.vp11_riesgosProcesales === 'bajo') {
    alertaMedida = ' [Advertencia: prisión preventiva justificada con riesgo procesal bajo vulnera proporcionalidad].';
  }

  nodos.push({
    id: 'estado-3',
    etapa: 'Estado 3 · Medidas y Plazo',
    titulo: 'Medidas Cautelares e Investigación Complementaria (VP-10 a VP-12)',
    variables: ['VP-10', 'VP-11', 'VP-12'],
    estado: alertaMedida ? 'incidencia' : 'completado',
    decisionJudicial: `${medidaLabel[vp.vp10_medidaCautelar]} · Plazo: ${vp.vp12_plazoInvestigacionMeses} meses`,
    detalle: `Riesgo procesal: ${vp.vp11_riesgosProcesales.replace(/_/g, ' ')}.${alertaMedida}`,
  });

  // Revisión temprana de salida alterna antes de etapa intermedia si ya se optó
  if (vp.vp19_mecanismoAlterno === 'acuerdo_reparatorio' || vp.vp19_mecanismoAlterno === 'suspension_condicional') {
    if (vp.vp21_reparacionDanoCumplida) {
      nodos.push({
        id: 'estado-5-salida',
        etapa: 'Estado 5 · Terminación Anticipada',
        titulo: 'Salida Alterna al Juicio (VP-19 y VP-21)',
        variables: ['VP-19', 'VP-21'],
        estado: 'completado',
        decisionJudicial:
          vp.vp19_mecanismoAlterno === 'acuerdo_reparatorio'
            ? 'Acuerdo Reparatorio aprobado — Extinción de la acción penal'
            : 'Suspensión Condicional del Proceso autorizada',
        detalle: 'Reparación del daño satisfecha/garantizada (VP-21). Se evita el tránsito a Juicio Oral.',
      });
      return {
        etapaFinal: 'Terminación por Salida Alterna (VP-19)',
        resolucionProcesal:
          vp.vp19_mecanismoAlterno === 'acuerdo_reparatorio'
            ? 'Conclusión por Acuerdo Reparatorio'
            : 'Suspensión Condicional del Proceso vigente',
        flujoCerrado: true,
        alertasTransversales,
        supletoriedadProcesal: 'CNPP Arts. 183–200 (Soluciones alternas).',
        nodos,
      };
    } else {
      nodos.push({
        id: 'estado-5-salida-rechazo',
        etapa: 'Estado 5 · Terminación Anticipada',
        titulo: 'Salida Alterna improcedente por falta de reparación (VP-19 y VP-21)',
        variables: ['VP-19', 'VP-21'],
        estado: 'incidencia',
        decisionJudicial: 'Salida alterna no autorizada',
        detalle: 'No se cumplió ni garantizó la reparación del daño (VP-21); el procedimiento continúa por la vía ordinaria.',
      });
    }
  }

  // Estado 4: Etapa Intermedia (VP-13 a VP-17)
  if (!vp.vp13_cierreYAcusacion) {
    nodos.push({
      id: 'estado-4',
      etapa: 'Estado 4 · Etapa Intermedia',
      titulo: 'Acusación, Descubrimiento y Apertura (VP-13 a VP-17)',
      variables: ['VP-13', 'VP-14', 'VP-15', 'VP-16', 'VP-17'],
      estado: 'detenido',
      decisionJudicial: 'Pendiente cierre de investigación y escrito de acusación',
      detalle: 'Sin acusación del Ministerio Público (VP-13) no puede celebrarse la audiencia intermedia.',
    });
    return {
      etapaFinal: 'Investigación Complementaria (VP-12 / VP-13)',
      resolucionProcesal: 'En espera de cierre de investigación y formulación de acusación',
      flujoCerrado: false,
      alertasTransversales,
      supletoriedadProcesal: 'CNPP Arts. 324 y 334–347.',
      nodos,
    };
  }

  if (vp.vp14_descubrimientoProbatorio === 'incumplido_incidencia') {
    nodos.push({
      id: 'estado-4-incidencia',
      etapa: 'Estado 4 · Etapa Intermedia',
      titulo: 'Incidencia por Descubrimiento Probatorio (VP-14)',
      variables: ['VP-13', 'VP-14'],
      estado: 'incidencia',
      decisionJudicial: 'Incidencia procesal por inobservancia del deber de descubrimiento probatorio',
      detalle: 'La Guía Judicial prevé actuación específica para requerir entrega de registros antes de admitir pruebas.',
    });
  }

  // Revisar Procedimiento Abreviado antes del Auto de Apertura a Juicio (VP-19, VP-20)
  if (vp.vp19_mecanismoAlterno === 'procedimiento_abreviado') {
    const req = vp.vp20_requisitosAbreviado;
    const cumpleTodos =
      req.consentimientoAcusado &&
      req.conocimientoConsecuencias &&
      req.renunciaJuicioOral &&
      req.admisionResponsabilidad &&
      req.aceptaMediosConviccionMP;

    if (cumpleTodos) {
      nodos.push({
        id: 'estado-5-abreviado',
        etapa: 'Estado 5 · Terminación Anticipada',
        titulo: 'Procedimiento Abreviado (VP-19 a VP-21)',
        variables: ['VP-19', 'VP-20', 'VP-21'],
        estado: 'completado',
        decisionJudicial: 'Procedimiento Abreviado autorizado — Sentencia inmediata',
        detalle:
          'Se verificaron consentimiento, conocimiento de consecuencias, renuncia al juicio oral, admisión de responsabilidad y aceptación de medios de convicción del MP (Art. 201 CNPP).',
      });
      return {
        etapaFinal: 'Terminación Anticipada · Procedimiento Abreviado (VP-20)',
        resolucionProcesal: 'Sentencia definitiva en Procedimiento Abreviado',
        flujoCerrado: true,
        alertasTransversales,
        supletoriedadProcesal: 'CPEUM Art. 20 ap. A fr. VII; CNPP Arts. 201–206.',
        nodos,
      };
    } else {
      nodos.push({
        id: 'estado-5-abreviado-no',
        etapa: 'Estado 5 · Terminación Anticipada',
        titulo: 'Procedimiento Abreviado rechazado (VP-20)',
        variables: ['VP-19', 'VP-20'],
        estado: 'incidencia',
        decisionJudicial: 'No se autoriza el Procedimiento Abreviado',
        detalle: 'Faltan requisitos esenciales de VP-20 (consentimiento, renuncia o admisión de responsabilidad). El caso continúa por vía ordinaria hacia Juicio Oral.',
      });
    }
  }

  if (!vp.vp17_autoAperturaJuicio || vp.vp16_admisionPruebas === 'sin_pruebas_admisibles') {
    nodos.push({
      id: 'estado-4',
      etapa: 'Estado 4 · Etapa Intermedia',
      titulo: 'Admisión Probatoria y Auto de Apertura (VP-15 a VP-17)',
      variables: ['VP-15', 'VP-16', 'VP-17'],
      estado: 'detenido',
      decisionJudicial: 'Etapa Intermedia sin Auto de Apertura a Juicio',
      detalle: `Acuerdos probatorios: ${vp.vp15_acuerdosProbatorios ? 'Sí' : 'No'}. Admisión: ${vp.vp16_admisionPruebas.replace(/_/g, ' ')}.`,
    });
    return {
      etapaFinal: 'Etapa Intermedia (VP-16 / VP-17)',
      resolucionProcesal: 'Detenido en depuración probatoria de Etapa Intermedia',
      flujoCerrado: false,
      alertasTransversales,
      supletoriedadProcesal: 'CNPP Arts. 346–347.',
      nodos,
    };
  }

  nodos.push({
    id: 'estado-4',
    etapa: 'Estado 4 · Etapa Intermedia',
    titulo: 'Depuración y Auto de Apertura a Juicio (VP-13 a VP-17)',
    variables: ['VP-13', 'VP-14', 'VP-15', 'VP-16', 'VP-17'],
    estado: 'completado',
    decisionJudicial: 'Auto de Apertura a Juicio Oral dictado',
    detalle: `Acuerdos probatorios: ${vp.vp15_acuerdosProbatorios ? 'Celebrados' : 'Sin acuerdos'}. Pruebas: ${vp.vp16_admisionPruebas === 'exclusion_prueba_ilicita' ? 'Admitidas con exclusión de prueba ilícita' : 'Admitidas lícitamente'}.`,
  });

  // Estado 5: Juicio Oral (VP-18)
  if (vp.vp18_desahogoJuicio === 'intento_lectura_prohibida') {
    nodos.push({
      id: 'estado-5-juicio',
      etapa: 'Estado 5 · Juicio Oral',
      titulo: 'Desahogo Probatorio en Debate (VP-18)',
      variables: ['VP-18', 'VP-22', 'VP-24'],
      estado: 'incidencia',
      decisionJudicial: 'Prohibición de lectura o incorporación de registros ilícitos',
      detalle: 'Conforme a inmediación y contradicción (VP-18 y VP-24), no pueden incorporarse por lectura registros de investigación ni actuaciones obtenidas con violación a derechos fundamentales.',
    });
  } else {
    nodos.push({
      id: 'estado-5-juicio',
      etapa: 'Estado 5 · Juicio Oral',
      titulo: 'Desahogo Probatorio y Sentencia (VP-18 y VP-22)',
      variables: ['VP-18', 'VP-22', 'VP-24'],
      estado: 'completado',
      decisionJudicial: 'Desahogo probatorio válido bajo inmediación y contradicción',
      detalle: 'El Tribunal de Enjuiciamiento valora la prueba desahogada en audiencia pública y dicta fallo de condena o absolución (VP-22).',
    });
  }

  return {
    etapaFinal: 'Juicio Oral (VP-18)',
    resolucionProcesal:
      alertasTransversales.length > 0
        ? 'Juicio Oral con alertas transversales de nulidad/reposición (VP-23/VP-24)'
        : 'Juicio Oral desahogado conforme al Sistema Penal Acusatorio',
    flujoCerrado: true,
    alertasTransversales,
    supletoriedadProcesal: 'CPEUM Art. 20; CNPP Arts. 348–407.',
    nodos,
  };
}
