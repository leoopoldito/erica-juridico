# Guía de Funcionamiento, Motor de Reglas y Despliegue
**Simulador Jurídico en Materia Penal Mexicano (BUAP)**

Este documento explica la arquitectura interna del simulador, el flujo de trabajo paso a paso, la forma en que operan las reglas jurídicas implementadas en el motor y los procedimientos completos para ejecutarlo en local o desplegarlo con **Git**, **GitHub Pages** o **Vercel**.

---

## 1. Arquitectura General y Flujo de Datos

La aplicación funciona **100% del lado del cliente (client-side)** utilizando React, TypeScript, Vite y Tailwind CSS. No requiere servidor backend ni base de datos externa.

```text
┌─────────────────────────────┐
│   Base de Conocimiento      │  src/data/
│  • articulosRectores.json   │  (CPEUM, CPF, CNPP, Supletoriedad, Fuentes)
│  • variablesCatalogo.json   │  (Catálogo V-01..V-20 y VP-01..VP-24)
│  • casos.json               │  (Casos prácticos de 7 componentes)
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│     Motor de Reglas         │  src/engine/
│  • teoriaDelitoEngine.ts    │  (Filtro en cascada + Supletoriedad)
│  • procesoAcusatorioEngine.ts│ (Máquina de estados + Transversales)
│  • casosEngine.ts           │  (Evaluación y retroalimentación)
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│   Interfaz de Usuario       │  src/components/
│  • DashboardView.tsx        │  (Métricas e historial)
│  • LaboratorioView.tsx      │  (Constructor libre y reporte)
│  • CasosView.tsx            │  (Estudio guiado de expedientes)
│  • GlosarioView.tsx         │  (Consulta normativa)
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│   Persistencia Local        │  src/utils/storage.ts
│  • localStorage             │  (Progreso, puntajes, historial y tema)
└─────────────────────────────┘
```

---

## 2. Cómo Funcionan las Reglas Jurídicas del Programa

El núcleo lógico se divide en tres módulos independientes dentro de `src/engine/`, tipados estrictamente en `src/types/juridico.ts`.

### 2.1. Motor 1: Teoría del Delito (`src/engine/teoriaDelitoEngine.ts`)

La función `evaluarTeoriaDelito(v)` recibe las 20 variables sustantivas (`V-01` a `V-20`) más el contexto de ley especial, y ejecuta un **árbol de decisión secuencial (filtro en cascada)**. Si un filtro negativo se activa, la evaluación **se detiene inmediatamente** en esa etapa y emite el veredicto correspondiente:

1. **Paso 0 — Regla de Supletoriedad (Capítulo 4):**
   - Si `leyEspecial !== 'ninguna'`, el motor identifica la ley especial aplicable (p. ej., *Ley General de Salud*, *Trata de Personas*, *Delincuencia Organizada*).
   - Evalúa `leyEspecialResuelvePunto`: si la ley especial no resuelve el punto controvertido, genera una remisión automática al **Libro Primero del Código Penal Federal (Art. 6 CPF)** en lo sustantivo y al **CNPP** en lo procesal.
2. **Paso 1 — Conducta (`V-01`):**
   - Si `v01_naturalezaConducta` corresponde a fuerza física irresistible, movimientos reflejos o inconsciencia absoluta, **detiene el flujo** y resuelve: *"Inexistencia de delito por ausencia de conducta"* (Art. 15 fr. I CPF).
   - Si es acción, omisión simple o comisión por omisión, supera el filtro.
3. **Paso 2 — Tipicidad (`V-02` a `V-08`):**
   - Verifica `v03_adecuacionTipica` y `v04_resultadoYNexo`. Si falta adecuación típica o nexo causal, **detiene el flujo** y resuelve: *"Atipicidad"* (Art. 14 CPEUM y Art. 15 fr. II CPF).
   - Si encuadra, registra bien jurídico (`V-02`), grado de ejecución (`V-05`: consumado vs. tentativa), forma subjetiva (`V-06`: dolo o culpa) y forma de intervención (`V-08`, Art. 13 CPF).
4. **Paso 3 — Antijuridicidad (`V-11`):**
   - Si `v11_causasJustificacion !== 'ninguna'` (legítima defensa, estado de necesidad justificante, cumplimiento de un deber o ejercicio de un derecho), **detiene el flujo** y resuelve: *"Absolución por causa de justificación"* (Art. 15 fr. IV–VI CPF).
5. **Paso 4 — Imputabilidad (`V-07`) y Culpabilidad (`V-12`):**
   - Si `v07_imputabilidad === 'menor_12'`, **detiene** por inimputabilidad absoluta (< 12 años, Art. 18 CPEUM).
   - Si es `'inimputable_trastorno'`, **detiene** indicando que no procede pena sino medida de seguridad (Art. 15 fr. VII CPF).
   - Si es `'adolescente_12_18'`, marca el régimen especial de la **LNSIJPA** (Art. 18 CPEUM) y continúa.
   - En culpabilidad (`V-12`), si existe error de prohibición invencible, estado de necesidad exculpante o inexigibilidad de otra conducta, **detiene** y resuelve: *"Absolución por causa de inculpabilidad"* (Art. 15 fr. VIII–IX CPF).
6. **Paso 5 — Punibilidad, Procedibilidad e Individualización (`V-13` a `V-20`):**
   - Si `v17_formaInicio === 'querella_omitida'`, **detiene** por falta de requisito de procedibilidad (Art. 225 CNPP).
   - Si `v13_excusasPrescripcion !== 'ninguna'` (excusa absolutoria, prescripción o perdón del ofendido), declara la conducta delictiva no punible.
   - Si supera todos los filtros, proyecta el rango de pena (`V-20`, Arts. 51–52 CPF) ajustando la pena base (`v20_rangoPenaBaseAnios`) según tentativa, culpa, complicidad, reincidencia (`V-09`), calidad de la víctima (`V-14`), circunstancias personales (`V-10`), procedimiento abreviado (`V-19`) o tope de internamiento para adolescentes (5 años).

---

### 2.2. Motor 2: Máquina de Estados del Sistema Acusatorio (`src/engine/procesoAcusatorioEngine.ts`)

La función `evaluarProcesoAcusatorio(vp)` modela secuencialmente las audiencias conforme a la *Guía Judicial de Conducción de Audiencias Penales* (`VP-01` a `VP-24`):

1. **Validadores Transversales Globales (`VP-22` a `VP-24`):**
   - Antes y durante toda la secuencia, verifica:
     - `vp23_partes.defensaAdecuada` (su ausencia genera alerta de nulidad absoluta).
     - `vp23_partes.asesoriaJuridicaVictima` (derechos de la víctima, Art. 20 ap. C CPEUM).
     - `vp24_principiosObservados` (publicidad, contradicción, continuidad, concentración, inmediación y presunción de inocencia). Si falta alguno, emite una alerta transversal de reposición/nulidad.
2. **Estado 1 — Punto de partida (`VP-01` a `VP-03`):**
   - Valida competencia por fuero/territorio (`VP-01`) y procedibilidad (`VP-02`: oficio vs. querella). Si hay incompetencia o falta querella, cierra el flujo.
3. **Estado 2 — Audiencia Inicial (`VP-04` a `VP-09`):**
   - Registra control de legalidad de la detención (`VP-04`).
   - Exige formulación de imputación (`VP-05`) y oportunidad para declarar (`VP-06`); si falta alguno, bloquea la continuación hacia la vinculación.
   - Evalúa `VP-07` (datos de prueba suficientes y sin excluyentes) y `VP-08` (vinculación vs. no vinculación) considerando el plazo constitucional (`VP-09`: sin prórroga, 72h o 144h).
   - **Regla de cierre:** Si `vp08_vinculacionProceso === 'no_vinculado'` o `!vp07_datosPruebaSuficientes`, el flujo se cierra decretando libertad inmediata.
4. **Estado 3 — Medidas Cautelares e Investigación Complementaria (`VP-10` a `VP-12`):**
   - Evalúa congruencia entre la medida cautelar solicitada (`VP-10`) y los riesgos procesales (`VP-11`). Advierte si se selecciona prisión preventiva oficiosa fuera del catálogo del Art. 19 CPEUM o prisión preventiva justificada con riesgo bajo.
   - Registra el plazo de investigación complementaria en meses (`VP-12`).
5. **Estado 4 y 5 — Etapa Intermedia (`VP-13` a `VP-17`) y Bifurcación (`VP-18` a `VP-21`):**
   - Verifica si procedió una **Salida Alterna** (`VP-19`: acuerdo reparatorio o suspensión condicional) condicionada al cumplimiento de la reparación del daño (`VP-21`).
   - Verifica cierre de investigación y acusación (`VP-13`) y descubrimiento probatorio (`VP-14`: genera incidencia si se incumple).
   - Si se solicita **Procedimiento Abreviado** (`VP-19` + `VP-20`), valida los 5 requisitos obligatorios: consentimiento, conocimiento de consecuencias, renuncia a juicio oral, admisión de responsabilidad y aceptación de medios de convicción del MP. Si falta uno, rechaza el abreviado y continúa por vía ordinaria.
   - Si dicta **Auto de Apertura a Juicio** (`VP-17`), avanza a **Juicio Oral** (`VP-18`), validando el desahogo bajo inmediación y contradicción (bloqueando la lectura/incorporación prohibida de registros ilícitos).

---

### 2.3. Motor 3: Casos Prácticos y Retroalimentación (`src/engine/casosEngine.ts`)

La función `evaluarCasoPractico(caso, respuestasUsuario)` contrasta las decisiones del estudiante en `CasosView.tsx` contra los 7 componentes de `src/data/casos.json`:
- Calcula puntaje, porcentaje y nivel de desempeño (*Sobresaliente*, *Satisfactorio* o *En desarrollo*).
- Muestra retroalimentación específica por cada pregunta, la determinación oficial real del órgano jurisdiccional y las alternativas procesales didácticas.
- Para casos con `presetLaboratorio` (como el Caso 2 y Caso 3), permite cargar sus variables directamente en el Laboratorio Libre.

---

## 3. Flujo de Trabajo para el Usuario

1. **Inicio / Dashboard:** Visualiza el resumen de simulaciones ejecutadas, expedientes completados e historial guardado en `localStorage`.
2. **Laboratorio de Escenarios:**
   - Recorre los 5 pasos del formulario (`V-01..V-20` y `VP-01..VP-24`).
   - Cada variable incluye un ícono de ayuda (`?`) con su explicación jurídica extraída del manual.
   - El sistema valida dependencias en tiempo real (por ejemplo, coherencia entre fuero `V-16` y `VP-01`, o entre `V-18` y `VP-10`).
   - Al pulsar **Ejecutar Simulación**, muestra la cascada de Teoría del Delito, la línea de tiempo del Sistema Acusatorio, los artículos rectores aplicados y permite **Exportar JSON** o **Imprimir Reporte**.
3. **Estudio de Expedientes:** Permite analizar el **Caso 1 (ADR 2236/2015 de la SCJN)** con sus 6 variables específicas y escenarios A/B, además de los casos modelo del sistema acusatorio.
4. **Glosario:** Buscador instantáneo de artículos constitucionales, leyes supletorias, fuentes del derecho penal y catálogo completo `V`/`VP`.

---

## 4. Cómo Levantar y Desplegar la Aplicación

### 4.1. Requisitos Previos en Local
- **Node.js** (v18 o superior; recomendado v20+) y **npm**.
- **Git** instalado en el sistema.

### 4.2. Ejecución en Local

En la carpeta raíz del proyecto (`/Users/leoxnito/antigravity/erica`):

```bash
# 1. Instalar dependencias (solo la primera vez)
npm install

# 2. Levantar servidor de desarrollo con recarga en vivo
npm run dev
```

Abre en tu navegador la URL que muestre la terminal (habitualmente `http://localhost:5173`).

Para probar la compilación de producción localmente:

```bash
npm run build
npm run preview
```

---

### 4.3. Subir el Proyecto a GitHub con Git

Si aún no has inicializado Git en la carpeta del proyecto:

```bash
# 1. Inicializar repositorio y crear rama principal main
git init
git branch -M main

# 2. Crear .gitignore si no existe para no subir node_modules ni dist
echo "node_modules/\ndist/\n.DS_Store" > .gitignore

# 3. Agregar archivos y hacer el primer commit
git add .
git commit -m "Versión inicial del Simulador Jurídico en Materia Penal (BUAP)"

# 4. Conectar con tu repositorio remoto en GitHub y subir
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```

*(Reemplaza `TU_USUARIO/TU_REPOSITORIO` por la URL real de tu repositorio en GitHub).*

---

### 4.4. Opción A: Despliegue Automático en GitHub Pages

El proyecto ya incluye `base: './'` en `vite.config.ts` y el workflow `.github/workflows/deploy.yml`, por lo que funciona tanto en dominios raíz como en subrutas de GitHub Pages (`https://tu-usuario.github.io/tu-repositorio/`).

**Pasos en GitHub:**
1. Sube tu código a la rama `main` (como se indicó en el paso 4.3).
2. Ve a tu repositorio en GitHub → pestaña **Settings** → menú lateral **Pages**.
3. En **Build and deployment → Source**, selecciona **GitHub Actions**.
4. Cada vez que hagas `git push origin main` (o ejecutes el workflow manualmente desde la pestaña **Actions**), GitHub Actions ejecutará:
   - `npm ci`
   - `npm run build`
   - Subirá `./dist` y lo publicará automáticamente en tu URL de GitHub Pages.

---

### 4.5. Opción B: Despliegue en Vercel

Vercel detecta proyectos Vite automáticamente. Tienes dos formas de hacerlo:

#### Forma 1: Desde el Panel Web de Vercel (Recomendada)
1. Sube tu proyecto a GitHub (paso 4.3).
2. Entra a [vercel.com](https://vercel.com), inicia sesión con tu cuenta de GitHub y haz clic en **Add New… → Project**.
3. Selecciona tu repositorio del simulador y haz clic en **Import**.
4. Verifica que la configuración detectada sea:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Haz clic en **Deploy**. En menos de un minuto tendrás tu URL pública (`https://tu-proyecto.vercel.app`) y cada nuevo `git push` actualizará el sitio automáticamente.

#### Forma 2: Desde la Terminal con Vercel CLI
```bash
# 1. Iniciar sesión en Vercel (se abrirá el navegador)
npx vercel login

# 2. Desplegar a entorno de vista previa
npx vercel

# 3. Desplegar directamente a producción
npx vercel --prod
```
Cuando Vercel CLI pregunte por la configuración del proyecto, confirma `Vite`, comando de build `npm run build` y directorio de salida `dist`.
