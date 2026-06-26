\begin{titlepage}
\null
\vfill
\begin{center}

{\Huge\textbf{Dealflow Radar}}

\vspace{0.8cm}

{\Large Latin Leap}

\vspace{3cm}

{\large Sara Nicolle Iba\~nez Rios}

\vspace{0.4cm}

{\normalsize 25 de junio 2026}

\end{center}
\vfill
\end{titlepage}

\newpage

## De qué se trata Dealflow Radar

Dealflow Radar es una herramienta que automatiza el proceso de identificación de startups relevantes para Latin Leap, filtrándolas y evaluándolas según la tesis de inversión del fondo.

---

## Qué problema resuelve

Identificar startups en etapa temprana que encajen con la tesis de un fondo es un proceso que normalmente requiere revisión manual: hay que buscar en múltiples fuentes, leer descripciones, descartar lo que no aplica, y priorizar lo que sí.

Esta herramienta **automatiza ese proceso de descubrimiento**. No reemplaza el juicio al evaluar una startup, ya que eso siempre requiere una conversación directa. Lo que hace es asegurarse de que las oportunidades relevantes aparezcan en un solo lugar, ordenadas por relevancia, sin esfuerzo manual.

El pipeline corre solo cada mañana, escanea fuentes públicas, filtra lo que no aplica según la tesis del fondo, puntúa lo que sí aplica, y publica los resultados en un dashboard.

---

## De dónde vienen los datos

### Y Combinator

YC publica una base de datos pública y gratuita con todas sus empresas: nombre, descripción, país, sector y tamaño de equipo. No requiere scraping ni credenciales especiales.

**¿Por qué YC y no otra fuente?** YC fue elegida porque combina tres condiciones que pocas fuentes tienen a la vez: datos públicos y estructurados, actualización continua, y un volumen significativo de startups latinoamericanas. Kavak, Konfío, Treinta y Kushki son ejemplos de startups LATAM que pasaron por YC. Para un fondo con foco en la región, es una de las fuentes con mayor densidad de deals relevantes disponibles sin fricción.

Solo se toman en cuenta batches desde 2021 en adelante. Empresas de batches más antiguos ya pasaron la etapa temprana donde invierte Latin Leap.

### Agregar más fuentes

La arquitectura está diseñada para incorporar nuevas fuentes sin modificar el resto del sistema. Cualquier directorio de startups, RSS de rondas de financiamiento, u otra aceleradora LATAM se puede integrar como una pieza independiente.

---

## Qué pasa antes de puntuar: los filtros

Antes de evaluar una empresa, el pipeline aplica dos filtros automáticos:

1. **País:** solo startups de América Latina.
2. **Etapa:** solo pre-seed, seed o early-stage. Series A o posterior quedan fuera.

Todo lo que no pase estos dos filtros se descarta. Lo que pase entra al sistema de puntuación.

---

## Cómo se evalúa cada startup

Cada empresa recibe un **puntaje de 0 a 100**. Las que llegan a **70 puntos o más se marcan como candidatas fuertes**.

El puntaje se divide en seis criterios. El peso de cada uno no es arbitrario: refleja lo que la evidencia académica dice sobre qué hace que una startup temprana tenga éxito.

---

### 1. Equipo - 35 puntos

**Qué evalúa:** si el equipo tiene las condiciones para sobrevivir la etapa más difícil de una startup.

**Por qué es el criterio más importante:** en pre-seed, el producto puede cambiar completamente. Lo que no cambia es el equipo. Una encuesta a más de 800 inversores de venture capital mostró que el equipo es el factor más decisivo, por encima del producto, la tecnología o el mercado.

**Qué mira la IA:**

- ¿Hay co-fundadores o solo una persona?
- ¿Trabajaron antes en empresas conocidas (Nubank, Rappi, MercadoLibre, Google, Stripe)?
- ¿El equipo combina perfil técnico y perfil comercial?
- ¿Ya tienen algo lanzado, o solo una idea en presentación?

> Un fundador solo no descalifica a la empresa, pero el riesgo de abandono en etapa muy temprana es mayor. El sistema lo marca para tenerlo en cuenta.

---

### 2. Mercado - 25 puntos

**Qué evalúa:** si el problema que resuelven es lo suficientemente grande para justificar una inversión de venture capital.

**Por qué importa tanto:** acertar el mercado importa casi tanto como acertar el equipo. Estudios muestran que incluso cuando el CEO de una startup es reemplazado en el camino, lo que ocurre casi en la mitad de los casos, las empresas con un mercado sólido siguen creciendo.

**Qué mira la IA:**

- ¿El sector tiene potencial de escala en LATAM? (fintech, pagos, logística, salud, educación, B2B)
- ¿El problema afecta a millones de personas o negocios en la región?
- ¿El modelo de negocio puede crecer sin que los costos crezcan al mismo ritmo?

> La pregunta clave es: ¿puede llegar a mover más de 100 millones de dólares al año?

---

### 3. Ventaja real - 20 puntos

**Qué evalúa:** si tienen algo que un competidor no puede copiar fácilmente en semanas.

**Por qué tiene tanto peso:** la distinción clave es entre una startup que usa IA como herramienta cualquiera versus una que tiene una ventaja de datos o tecnología genuinamente difícil de replicar. Usar la API de ChatGPT para hacer algo no es una ventaja competitiva. Una empresa que lleva años acumulando datos de comportamiento de sus usuarios en LATAM, o que tiene un modelo entrenado con esa data, tarda años en ser igualada.

**Qué mira la IA:**

- ¿Mencionan datos exclusivos que han acumulado?
- ¿Tienen modelos propios entrenados?
- ¿Hay una ventaja operacional que viene de años de ejecución?

> Señal negativa clara: "usamos ChatGPT para hacer X" sin nada más.

---

### 4. Tracción - 10 puntos

**Qué evalúa:** si hay alguna señal de que el mercado ya está respondiendo.

**Por qué solo el 10%:** en pre-seed, la tracción casi no existe por definición. Si fuera un criterio central, eliminaríamos la mayoría de las empresas legítimas para el fondo. Se usa como señal de desempate cuando dos startups son similares en todo lo demás.

**Qué mira la IA:** clientes activos mencionados, pilotos en marcha, usuarios registrados, ingresos aunque sean pequeños, listas de espera.

---

### 5. Por qué ahora - 5 puntos

**Qué evalúa:** si existe un catalizador externo que hace que este momento sea el correcto para que esta empresa exista.

**Por qué solo el 5%:** el timing es importante pero es lo más difícil de evaluar con solo la descripción pública de una startup. Una conversación directa con los fundadores permite evaluarlo mejor.

**Qué mira la IA:** cambios regulatorios recientes, infraestructura digital que acaba de masificarse en LATAM, comportamientos nuevos de usuarios que abren la oportunidad ahora y no hace tres años.

> Si la descripción no da pistas claras de timing, el puntaje es neutro y no penaliza.

---

### 6. Facilidad de contacto - 5 puntos

**Qué evalúa:** si existe una vía concreta para llegar a los fundadores.

**Por qué existe este criterio:** en venture capital, el contacto frío convierte muy mal. Una introducción a través de alguien en común tiene mucho más probabilidad de resultar en una reunión real.

**Qué mira la IA:**

- ¿Viene de YC? Latin Leap tiene acceso a la red de alumni para una introducción directa.
- ¿Viene de otra aceleradora con vínculos en LATAM? También suma.

> Un deal al que no se puede llegar no es dealflow.

---

## Cómo funciona la automatización

El proceso se ejecuta automáticamente todos los días a las 11:00 UTC:

1. **Recolecta** startups de Y Combinator.
2. **Elimina duplicados** por nombre de empresa.
3. **Filtra** y descarta todo lo que esté fuera de América Latina o en etapa avanzada.
4. **Puntúa** cada startup con Gemini (IA de Google): 6 criterios, puntaje de 0 a 100, con notas que explican el razonamiento y señales de alerta donde las hay.
5. **Publica** los resultados en el dashboard, ordenados de mayor a menor puntaje.

El proceso completo es automático y no requiere intervención manual.

---

## Cómo usar el dashboard

**Pestaña Dealflow**
Lista de startups ordenadas de mayor a menor puntaje. Las marcadas como "candidata fuerte" son las prioritarias (70+ puntos). Los filtros permiten reducir por país, sector, etapa o puntaje mínimo.

**Pestaña Comparar**
Muestra en paralelo dos o más empresas con sus puntajes por criterio y un gráfico radar. Útil para decidir entre opciones similares.

**Pestaña Metodología**
Explica en detalle cómo se evalúa cada criterio, qué evidencia académica respalda el modelo, y cómo funciona el pipeline paso a paso.

---

## Analizar cualquier empresa con IA

Más allá de las startups del pipeline, el dashboard tiene un botón "Analizar una empresa": se escribe el nombre o la web de cualquier startup, y la IA la investiga en internet y devuelve:

- Puntaje de 0 a 100
- Pros y contras según la tesis de Latin Leap
- Fuentes usadas para el análisis

Se puede guardar el resultado y agregar la empresa a la vista de comparación.

---

*Dealflow Radar · Latin Leap*
