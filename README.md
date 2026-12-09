# Simulador Jurídico en Materia Penal Mexicano

Aplicación educativa interactiva basada en reglas jurídicas para el análisis de la **Teoría del Delito** (`V-01` a `V-20`), la máquina de estados del **Sistema Penal Acusatorio** (`VP-01` a `VP-24`) y el **Estudio de Expedientes** conforme al documento académico de la Facultad de Derecho y Ciencias Sociales (BUAP).

Funciona **100% del lado del cliente (client-side)** sin necesidad de backend ni base de datos externa.

## Arquitectura del Proyecto

```text
├── .github/workflows/deploy.yml   # Despliegue automático en GitHub Pages
├── vite.config.ts                 # Configurado con base: './'
├── src/
│   ├── data/
│   │   ├── articulosRectores.json # CPEUM, CPF, CNPP, leyes especiales, supletoriedad y fuentes
│   │   ├── variablesCatalogo.json # Catálogo V-01..V-20 y VP-01..VP-24
│   │   └── casos.json             # Casos prácticos (incluye ADR 2236/2015 de la SCJN)
│   ├── engine/
│   │   ├── teoriaDelitoEngine.ts      # Filtro en cascada + regla de supletoriedad
│   │   ├── procesoAcusatorioEngine.ts # Máquina de estados VP-01..VP-24 + transversales
│   │   ├── casosEngine.ts             # Evaluación y retroalimentación de expedientes
│   │   └── defaults.ts                # Valores iniciales del laboratorio
│   ├── components/
│   │   ├── DashboardView.tsx
│   │   ├── LaboratorioView.tsx
│   │   ├── CasosView.tsx
│   │   ├── GlosarioView.tsx
│   │   └── TooltipInfo.tsx
│   ├── types/juridico.ts
│   └── utils/storage.ts           # Persistencia en localStorage
```

## Cómo agregar nuevos casos a `src/data/casos.json`

Cada caso sigue la estructura de 7 componentes de la sección 10.1 del manual:

1. `identificacion`: `{ expediente, materia, organoJurisdiccional, fechaResolucion, fuenteOficialUrl?, resumenCorto }`
2. `antecedentes`: arreglo de cadenas con los hechos procesales relevantes.
3. `problemaJuridico`: `{ preguntaCentral, aspectoAnalizado }`
4. `fundamentoJuridico`: `{ disposiciones: [{ norma, detalle }], criterioJurisprudencial }`
5. `resultadoProcesalReal`: `{ decision, razones }`
6. `alternativasProcesales`: arreglo de `{ titulo, condicionJuridica, consecuencia, esDidactica }`
7. `retroalimentacion`: `{ claveSustentabilidad, erroresComunes }`

Además, incluye `preguntasInteractivas` para la evaluación paso a paso y opcionalmente `presetLaboratorio` para precargar el caso en el Laboratorio Libre.

## Despliegue en GitHub Pages

1. Sube este repositorio a GitHub en la rama `main`.
2. En **Settings → Pages** de tu repositorio, selecciona **Source: GitHub Actions**.
3. Cada `push` a `main` ejecutará `.github/workflows/deploy.yml`, compilará con `npm run build` y publicará la carpeta `dist/`.

## Desarrollo local

```bash
npm install
npm run dev
npm run build
```
