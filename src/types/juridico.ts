export type LeyEspecialId =
  | 'ninguna'
  | 'trata_personas'
  | 'operaciones_ilicitas'
  | 'delincuencia_organizada'
  | 'ley_general_salud'
  | 'acceso_mujeres_vida_libre'
  | 'propiedad_intelectual';

export interface VariablesTeoriaDelito {
  // Contexto normativo (Cap. 3 y 4)
  leyEspecial: LeyEspecialId;
  leyEspecialResuelvePunto: boolean;

  // A. Variables del Hecho (Conducta y Tipicidad) V-01 a V-05
  v01_naturalezaConducta: 'accion' | 'omision_simple' | 'comision_por_omision' | 'ausencia_fuerza_irresistible' | 'ausencia_reflejo' | 'ausencia_inconsciencia';
  v02_bienJuridico: 'vida' | 'integridad_corporal' | 'patrimonio' | 'libertad_sexual' | 'seguridad_publica' | 'salud_publica' | 'administracion_justicia' | 'libre_desarrollo';
  v03_adecuacionTipica: 'tipica_completa' | 'atipica_falta_elementos';
  v04_resultadoYNexo: 'resultado_material_con_nexo' | 'resultado_formal_peligro' | 'sin_nexo_causal';
  v05_gradoEjecucion: 'consumado' | 'tentativa_acabada' | 'tentativa_inacabada';

  // B. Variables del Sujeto Activo V-06 a V-10
  v06_doloOCulpa: 'dolo_directo' | 'dolo_eventual' | 'culpa_con_representacion' | 'culpa_sin_representacion';
  v07_imputabilidad: 'adulto_imputable' | 'adolescente_12_18' | 'inimputable_trastorno' | 'menor_12';
  v08_formaIntervencion: 'autor_material' | 'coautor' | 'autor_mediato' | 'inductor' | 'complice';
  v09_antecedentesReincidencia: 'sin_antecedentes' | 'primodelincuente_favorable' | 'reincidente';
  v10_circunstanciasPersonales: 'estandar' | 'vulnerabilidad_extrema' | 'pueblo_indigena' | 'discapacidad_parcial';

  // C. Variables de Exclusión y Justificación V-11 a V-13
  v11_causasJustificacion: 'ninguna' | 'legitima_defensa' | 'estado_necesidad_justificante' | 'cumplimiento_deber' | 'ejercicio_derecho';
  v12_causasInculpabilidad: 'ninguna' | 'error_prohibicion_invencible' | 'estado_necesidad_exculpante' | 'inexigibilidad_otra_conducta';
  v13_excusasPrescripcion: 'ninguna' | 'excusa_absolutoria' | 'prescripcion_accion_penal' | 'perdon_ofendido';

  // D. Variables del Sujeto Pasivo y de la Víctima V-14 a V-15
  v14_calidadVictima: 'estandar' | 'menor_edad' | 'adulto_mayor_vulnerable' | 'parentesco_o_confianza' | 'razon_genero';
  v15_reparacionDano: 'reparado_integralmente' | 'garantizado_parcial' | 'pendiente_cuantificar' | 'imposible_sin_reparacion';

  // E. Variables Procesales e Institucionales V-16 a V-20
  v16_fuero: 'comun' | 'federal';
  v17_formaInicio: 'oficio' | 'querella_presentada' | 'querella_omitida';
  v18_prisionPreventivaOficiosa: boolean;
  v19_salidasAlternas: 'no_aplica' | 'acuerdo_reparatorio' | 'suspension_condicional' | 'procedimiento_abreviado';
  v20_rangoPenaBaseAnios: { min: number; max: number };
}

export interface VariablesProcesales {
  // A. Competencia y Estado VP-01 a VP-03
  vp01_competenciaFuero: 'comun' | 'federal' | 'incompetencia_territorial';
  vp02_inicioInvestigacion: 'oficio' | 'querella_valida' | 'querella_faltante';
  vp03_estadoProcesalInicial: 'investigacion_inicial' | 'investigacion_complementaria' | 'etapa_intermedia' | 'juicio_oral';

  // B. Audiencia Inicial VP-04 a VP-09
  vp04_detencionLegalidad: 'sin_detencion' | 'ratificada_legal' | 'no_ratificada_ilegal';
  vp05_formulacionImputacion: boolean;
  vp06_oportunidadDeclarar: 'declaro' | 'reservo_derecho' | 'no_se_otorgo';
  vp07_datosPruebaSuficientes: boolean;
  vp08_vinculacionProceso: 'vinculado' | 'no_vinculado' | 'reclasificacion_judicial';
  vp09_plazoConstitucional: 'sin_prorroga' | '72_horas' | '144_horas';

  // C. Medidas Cautelares e Investigación Complementaria VP-10 a VP-12
  vp10_medidaCautelar: 'ninguna' | 'diversas_prision' | 'resguardo_domiciliario' | 'prision_preventiva_justificada' | 'prision_preventiva_oficiosa';
  vp11_riesgosProcesales: 'bajo' | 'medio_fuga_obstaculizacion' | 'alto_riesgo_victima_comunidad' | 'catalogo_art19_cpeum';
  vp12_plazoInvestigacionMeses: number;

  // D. Etapa Intermedia VP-13 a VP-17
  vp13_cierreYAcusacion: boolean;
  vp14_descubrimientoProbatorio: 'cumplido' | 'incumplido_incidencia';
  vp15_acuerdosProbatorios: boolean;
  vp16_admisionPruebas: 'admitidas_licitas' | 'exclusion_prueba_ilicita' | 'sin_pruebas_admisibles';
  vp17_autoAperturaJuicio: boolean;

  // E. Juicio Oral y Terminación Anticipada VP-18 a VP-21
  vp18_desahogoJuicio: 'desahogo_valido' | 'intento_lectura_prohibida' | 'no_aplica';
  vp19_mecanismoAlterno: 'ninguno' | 'acuerdo_reparatorio' | 'suspension_condicional' | 'procedimiento_abreviado';
  vp20_requisitosAbreviado: {
    consentimientoAcusado: boolean;
    conocimientoConsecuencias: boolean;
    renunciaJuicioOral: boolean;
    admisionResponsabilidad: boolean;
    aceptaMediosConviccionMP: boolean;
  };
  vp21_reparacionDanoCumplida: boolean;

  // F. Transversales VP-22 a VP-24
  vp22_resolucionJudicialRegistrada: boolean;
  vp23_partes: {
    defensaAdecuada: boolean;
    asesoriaJuridicaVictima: boolean;
  };
  vp24_principiosObservados: {
    publicidad: boolean;
    contradiccion: boolean;
    continuidad: boolean;
    concentracion: boolean;
    inmediacion: boolean;
    presuncionInocencia: boolean;
  };
}

export interface PasoFiltroDelito {
  etapa: 'supletoriedad' | 'conducta' | 'tipicidad' | 'antijuridicidad' | 'imputabilidad' | 'culpabilidad' | 'punibilidad';
  titulo: string;
  variablesEvaluadas: string[];
  estado: 'superado' | 'detenido' | 'especial' | 'advertencia';
  resolucionParcial: string;
  fundamento: string[];
}

export interface ResultadoTeoriaDelito {
  esDelito: boolean;
  etapaResolucion: string;
  veredicto: string;
  supletoriedadAplicada: {
    aplica: boolean;
    leyEspecialNombre: string;
    remision: string;
  };
  regimenAplicable: 'adultos' | 'adolescentes' | 'inimputables' | 'sin_responsabilidad';
  rangoPenaEstimado?: {
    minAnios: number;
    maxAnios: number;
    factores: string[];
  };
  articulosRectores: string[];
  pasos: PasoFiltroDelito[];
}

export interface NodoEstadoProcesal {
  id: string;
  etapa: string;
  titulo: string;
  variables: string[];
  estado: 'completado' | 'detenido' | 'incidencia' | 'omitido' | 'bloqueado';
  decisionJudicial: string;
  detalle: string;
}

export interface ResultadoProcesoAcusatorio {
  etapaFinal: string;
  resolucionProcesal: string;
  flujoCerrado: boolean;
  alertasTransversales: string[];
  supletoriedadProcesal: string;
  nodos: NodoEstadoProcesal[];
}

export interface VariableCatalogoItem {
  codigo: string;
  nombre: string;
  categoria: string;
  explicacion: string;
  grupo: 'teoria_delito' | 'procesal';
  etapa: string;
}

export interface ArticuloRector {
  ordenamiento: string;
  articulos: string;
  funcionRectora: string;
  categoria: 'constitucional' | 'sustantiva' | 'adjetiva';
}

// Estructura de 7 componentes de la sección 10.1 del PDF
export interface CasoPracticaOpcion {
  id: string;
  texto: string;
  esCorrecta: boolean;
  explicacion: string;
}

export interface CasoPracticaPregunta {
  id: string;
  etapa: string;
  variableAsociada: string;
  pregunta: string;
  opciones: CasoPracticaOpcion[];
}

export interface CasoEscenario {
  id: 'A' | 'B';
  titulo: string;
  condicion: string;
  desenlace: string;
}

export interface CasoPractico {
  id: string;
  titulo: string;
  etiqueta: string;
  esCasoPDF?: boolean;
  // 1. Identificación
  identificacion: {
    expediente: string;
    materia: string;
    organoJurisdiccional: string;
    fechaResolucion: string;
    fuenteOficialUrl?: string;
    resumenCorto: string;
  };
  // 2. Antecedentes
  antecedentes: string[];
  // 3. Problema jurídico
  problemaJuridico: {
    preguntaCentral: string;
    aspectoAnalizado: string;
  };
  // 4. Fundamento jurídico
  fundamentoJuridico: {
    disposiciones: { norma: string; detalle: string }[];
    criterioJurisprudencial: string;
  };
  // 5. Resultado procesal real
  resultadoProcesalReal: {
    decision: string;
    razones: string[];
  };
  // 6. Alternativas procesales
  alternativasProcesales: {
    titulo: string;
    condicionJuridica: string;
    consecuencia: string;
    esDidactica: boolean;
  }[];
  // 7. Retroalimentación
  retroalimentacion: {
    claveSustentabilidad: string;
    erroresComunes: string[];
  };
  // Variables específicas y escenarios (como en 10.3 del PDF)
  variablesEspecificas?: {
    numero: number;
    variable: string;
    funcion: string;
    valorEnCasoReal: string;
  }[];
  escenarios?: CasoEscenario[];
  // Preguntas interactivas paso a paso para el alumno
  preguntasInteractivas: CasoPracticaPregunta[];
  // Configuración sugerida para cargar en el Laboratorio Libre
  presetLaboratorio?: {
    teoriaDelito: Partial<VariablesTeoriaDelito>;
    procesal: Partial<VariablesProcesales>;
  };
}

export interface ProgresoEstudiante {
  simulacionesRealizadas: number;
  casosCompletados: Record<string, {
    puntaje: number;
    totalPreguntas: number;
    fecha: string;
    respuestas: Record<string, string>;
  }>;
  historialLaboratorio: {
    id: string;
    fecha: string;
    veredicto: string;
    etapaProcesal: string;
  }[];
}
