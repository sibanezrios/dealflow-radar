# Dealflow Radar — Qué es y cómo funciona

---

## El problema que resuelve

Latin Leap revisa alrededor de 60 deals al mes. Ese número llega principalmente porque alguien del equipo tiene que salir activamente a buscarlos: revisar aplicaciones, asistir a eventos, pedir referidos. Es trabajo manual que escala mal con un equipo pequeño.

Esta herramienta **no reemplaza el juicio humano** al evaluar una startup. Resuelve el paso anterior: encontrar las startups que merecen ser evaluadas, de forma automática, todos los días, sin que nadie tenga que hacer nada.

El pipeline corre solo, escanea fuentes públicas, filtra lo que no aplica para el fondo, puntúa lo que sí aplica, y publica un dashboard con los resultados ordenados de mayor a menor puntaje. El equipo llega por la mañana y tiene una lista fresca de oportunidades relevantes esperándolos.

---

## De dónde vienen los datos

### Y Combinator (fuente principal)

YC publica una API pública y gratuita con todas sus empresas. Cada empresa tiene nombre, descripción, país, sector, tamaño de equipo y año de batch. La data es limpia y no requiere scraping ni credenciales.

**¿Por qué YC si es una aceleradora americana?** Muchas de las mejores startups de LATAM han pasado por YC — Kavak, Konfío, Treinta, Kushki son ejemplos reales. YC no es solo Silicon Valley: tiene un número importante de fundadores latinoamericanos y es una señal de calidad reconocida en la región.

El filtro de año de batch está en 2021 como mínimo. Empresas de batches más antiguos ya pasaron la etapa de pre-seed/seed donde invierte Latin Leap.

### Product Hunt (fuente opcional)

Con un token gratuito de Product Hunt, la herramienta también escanea productos lanzados con tags de LATAM. Es útil para capturar startups de producto digital que no están en aceleradoras.

### Otras fuentes

La arquitectura está diseñada para agregar fuentes sin tocar el resto del pipeline. Cualquier fuente con una API pública estructurada — otras aceleradoras LATAM, RSS de rondas de financiamiento, directorios de startups — se puede agregar como una clase nueva. El resto del pipeline no cambia.

---

## Qué startups entran y cuáles no

Antes de puntuar cualquier empresa, el pipeline aplica dos filtros automáticos:

1. **País:** solo startups de LATAM hispanohablante. Esto incluye México, Colombia, Argentina, Chile, Perú, Uruguay, Ecuador, Panamá y el resto de países hispanohablantes de la región. Brasil queda fuera — el fondo invierte exclusivamente en LATAM de habla hispana.

2. **Etapa:** solo pre-seed, seed o early-stage. Empresas en Series A o posterior quedan fuera — ya pasaron la etapa donde invierte el fondo.

Lo que pase los dos filtros entra al sistema de puntuación. Lo que no, se descarta antes de gastar recursos.

---

## Cómo se puntúa cada startup

Cada empresa recibe un puntaje de 0 a 100. Las que llegan a **70 o más puntos se marcan como candidatas fuertes** — esas son las que el equipo debería revisar primero.

El puntaje se divide en seis criterios, cada uno con un peso diferente según qué tan bien se puede evaluar en etapa temprana con información pública.

---

### Equipo — 35 puntos

**Qué evalúa:** si el equipo tiene las condiciones para sobrevivir la etapa más difícil de una startup.

**Por qué es el criterio más importante:** en pre-seed, el producto puede cambiar completamente. Lo que no cambia es el equipo. Estudios con más de 800 inversores de venture capital muestran consistentemente que el equipo es el factor más decisivo, por encima del producto, la tecnología o el mercado.

**Qué busca la IA:** co-fundadores (no solo uno), experiencia previa en empresas conocidas de LATAM o globales (Nubank, Rappi, MercadoLibre, Stripe, Google, etc.), señales de que el equipo ya está ejecutando y no solo planeando.

**Señal negativa:** fundador único. No significa que no pueda tener éxito, pero el riesgo de abandono en etapa muy temprana es mucho mayor. El sistema lo marca para que el equipo lo tenga en cuenta.

---

### Mercado — 25 puntos

**Qué evalúa:** si el problema que resuelven es lo suficientemente grande para justificar una inversión de venture capital.

**Por qué importa tanto:** acertar el mercado importa casi tanto como acertar el equipo. Incluso cuando el CEO de una startup es reemplazado en el camino (lo que pasa casi en la mitad de los casos), las empresas con un mercado sólido siguen creciendo.

**Qué busca la IA:** sector con potencial de escala en LATAM (fintech, pagos, marketplaces, salud, logística, B2B SaaS), descripción que apunte a un problema que tienen millones de personas o negocios en la región, modelos de negocio que pueden crecer sin costo lineal.

**Señal negativa:** nichos muy acotados o geografías muy limitadas que no permiten el retorno que busca un fondo de VC.

---

### Ventaja real — 20 puntos

**Qué evalúa:** si tienen algo que un competidor no puede copiar fácilmente en semanas.

**Por qué Latin Leap le da 20 puntos:** el fondo invierte en tecnología. La distinción clave es entre una startup que *usa* IA como herramienta (cualquiera puede hacerlo con una API) versus una que tiene una ventaja de datos o tecnología que es genuinamente difícil de replicar. Un GPT wrapper tiene cero ventaja competitiva. Una empresa con datos propietarios de sus usuarios, o un modelo entrenado en data exclusiva, tarda años en ser igualada.

**Qué busca la IA:** menciones de datos exclusivos, modelos propios entrenados, algoritmos desarrollados internamente, o ventajas operacionales que vienen de años acumulando información que otros no tienen.

**Señal negativa:** cualquier mención de "ChatGPT wrapper" o similar.

---

### Tracción — 10 puntos

**Qué evalúa:** si hay alguna señal de que el mercado ya está respondiendo.

**Por qué solo el 10%:** en pre-seed, la tracción casi no existe por definición. Pedirla como criterio central eliminaría al 90% de las empresas que son legítimas para el fondo. Se usa como señal de desempate cuando dos startups son similares en todo lo demás.

**Qué busca la IA:** clientes activos mencionados, pilotos en marcha, usuarios registrados, ingresos aunque sean pequeños, listas de espera, equipo que ya crece más allá de los fundadores.

---

### Por qué ahora — 5 puntos

**Qué evalúa:** si existe un catalizador externo que hace que este momento sea el correcto para que esta empresa exista.

**Por qué solo el 5%:** el timing es importante pero es lo más difícil de evaluar con solo la descripción pública de una startup. El equipo humano es quien mejor puede evaluarlo en una conversación directa.

**Qué busca la IA:** menciones de cambios regulatorios recientes, infraestructura digital que acaba de masificarse en LATAM, o comportamientos nuevos de usuarios que abren la oportunidad ahora y no hace tres años.

---

### Facilidad de contacto — 5 puntos

**Qué evalúa:** si existe una vía concreta para que Latin Leap llegue a los fundadores.

**Por qué existe este criterio:** en venture capital, el contacto frío convierte muy mal. Una introducción a través de alguien en común tiene mucho más probabilidad de resultar en una reunión real. Las startups de YC tienen automáticamente acceso via la red de alumni del fondo.

**Qué busca la IA:** si la startup viene de YC (acceso por red compartida), si viene de otra aceleradora con vínculos en LATAM, si tiene canales de contacto directos y activos.

---

## Cómo funciona la automatización

```
Pipeline automático (se dispara diariamente)
  │
  ├── Recolecta startups de YC y Product Hunt
  │
  ├── Elimina duplicados por nombre
  │
  ├── Filtra: solo América Latina, solo pre-seed/seed
  │
  ├── Puntúa cada startup con Gemini (IA de Google)
  │       → 6 criterios, 0–100 puntos, con notas que explican cada score
  │       → Si no hay API key: usa puntuación automática por palabras clave
  │
  └── Publica los resultados en el dashboard
```

Nadie tiene que hacer nada. El pipeline corre, el dashboard se actualiza.

---

## Por qué Gemini para el scoring

Gemini es la IA de Google. Se usa para dos cosas:

**1. Puntuar startups del pipeline:** Gemini recibe la descripción de cada startup y devuelve un puntaje por los 6 criterios con notas que explican por qué. Esto corre automáticamente, sin supervisión.

**2. Analizar empresas en tiempo real:** el botón "Analizar una empresa" en el dashboard permite investigar cualquier startup — incluso las que no están en la lista. Gemini la busca en internet y devuelve un análisis completo con fuentes.

La herramienta usa 5 API keys en rotación para no quedarse sin cuota. Si todas están al límite, el análisis se pausa y se intenta de nuevo en el siguiente ciclo.

---

## Cómo usar el dashboard

**Pestaña Dealflow:** lista de startups ordenadas de mayor a menor puntaje. Las marcadas como "candidata fuerte" (70+) son las prioritarias. Los filtros permiten reducir por país, sector, etapa o puntaje mínimo.

**Pestaña Comparar:** muestra en paralelo dos o más empresas con sus puntajes por criterio y un gráfico radar. Útil para decidir entre opciones similares. También aparecen los análisis guardados con el botón "Analizar una empresa".

**Pestaña Metodología:** explica en detalle cómo se evalúa cada criterio, qué evidencia académica respalda el modelo, y cómo funciona el pipeline paso a paso.

---

## Limitaciones importantes

- **Las descripciones de las startups son cortas.** YC y Product Hunt publican solo una o dos frases por empresa. El scoring hace lo mejor que puede con eso, pero una empresa con descripción pobre puede recibir un puntaje bajo injustamente.

- **Un puntaje alto es una señal, no una garantía.** Un 85 significa que vale la pena agendar una llamada, no que es buena inversión. El juicio final siempre es del equipo.

- **La tesis está fija en el código.** Si Latin Leap cambia su enfoque (por ejemplo, si deja de priorizar AI/data, o si empieza a mirar Series A), los criterios y los pesos habría que ajustarlos.
