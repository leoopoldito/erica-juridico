import { CasoPractico } from '../types/juridico';

export interface ResultadoEvaluacionCaso {
  casoId: string;
  puntaje: number;
  totalPreguntas: number;
  porcentaje: number;
  nivelDesempeno: 'Sobresaliente' | 'Satisfactorio' | 'En desarrollo';
  detallePorPregunta: {
    preguntaId: string;
    pregunta: string;
    opcionElegidaId: string;
    esCorrecta: boolean;
    explicacion: string;
    respuestaCorrectaTexto: string;
  }[];
  retroalimentacionFinal: string;
}

/**
 * Motor de evaluación y retroalimentación de Casos Prácticos (Capítulo 10).
 */
export function evaluarCasoPractico(
  caso: CasoPractico,
  respuestasUsuario: Record<string, string>
): ResultadoEvaluacionCaso {
  let puntaje = 0;

  const detallePorPregunta = caso.preguntasInteractivas.map((preg) => {
    const elegidaId = respuestasUsuario[preg.id] || '';
    const opcionElegida = preg.opciones.find((o) => o.id === elegidaId);
    const opcionCorrecta = preg.opciones.find((o) => o.esCorrecta);
    const esCorrecta = Boolean(opcionElegida?.esCorrecta);

    if (esCorrecta) {
      puntaje += 1;
    }

    return {
      preguntaId: preg.id,
      pregunta: preg.pregunta,
      opcionElegidaId: elegidaId,
      esCorrecta,
      explicacion:
        opcionElegida?.explicacion ||
        'No se seleccionó una respuesta para esta etapa.',
      respuestaCorrectaTexto: opcionCorrecta?.texto || '',
    };
  });

  const totalPreguntas = caso.preguntasInteractivas.length;
  const porcentaje = totalPreguntas > 0 ? Math.round((puntaje / totalPreguntas) * 100) : 0;
  const nivelDesempeno =
    porcentaje >= 90
      ? 'Sobresaliente'
      : porcentaje >= 60
        ? 'Satisfactorio'
        : 'En desarrollo';

  const retroalimentacionFinal =
    porcentaje === 100
      ? `Razonamiento jurídico sólido. ${caso.retroalimentacion.claveSustentabilidad}`
      : `Obtuviste ${puntaje} de ${totalPreguntas} aciertos (${porcentaje}%). Revisa el criterio clave: ${caso.retroalimentacion.claveSustentabilidad}`;

  return {
    casoId: caso.id,
    puntaje,
    totalPreguntas,
    porcentaje,
    nivelDesempeno,
    detallePorPregunta,
    retroalimentacionFinal,
  };
}
