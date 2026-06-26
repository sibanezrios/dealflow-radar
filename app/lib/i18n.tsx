"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Lang = "es" | "en" | "de";

export const LANGUAGES: { code: Lang; label: string }[] = [
  { code: "es", label: "ES" },
  { code: "en", label: "EN" },
  { code: "de", label: "DE" },
];

type Dict = Record<string, string>;

const EN: Dict = {
  tab_deals: "Dealflow",
  tab_compare: "Compare",
  tab_method: "Methodology",
  last_run: "Last run",
  hero_sub:
    "AI startups at pre-seed & seed stage across Latin America, ranked by investment fit.",
  stat_scanned: "Startups reviewed",
  stat_onthesis: "Scored",
  stat_matches: "Strong matches",
  stat_uplift: "vs. 60/month baseline",
  stat_sources: "Sources",
  f_search: "Search",
  f_search_ph: "company, sector, country…",
  f_country: "Country",
  f_sector: "Sector",
  f_stage: "Stage",
  f_minfit: "Min score",
  f_thesis: "Strong matches only",
  f_all: "All",
  showing: "Showing {n} of {total} startups",
  no_results: "No startups match these filters.",
  card_why: "See score breakdown →",
  compare: "Compare",
  s_fit: "Score",
  s_thesis: "Strong fit",
  s_below: "Below threshold",
  m_why: "Score breakdown",
  m_add: "+ Add to compare",
  m_in: "✓ In comparison",
  m_open: "Open site →",
  m_ref: "ref ↗",
  c_title: "Compare · {n} startups",
  c_sub:
    "The unique best value in each row is highlighted. Scored against the same thesis rubric.",
  c_read: "Read",
  c_remove: "remove",
  t_selected: "{n} selected",
  t_max: "max",
  t_clear: "Clear",
  r_head: "How we evaluate each startup",
  r_intro:
    "Each startup gets a score from 0 to 100. Those above 70 are the ones we most want to explore.",
  pts: "{n} pts",
  dim_team: "Team",
  dim_market: "Market",
  dim_insight_moat: "Real edge",
  dim_traction: "Traction",
  dim_timing: "Why now",
  dim_reachability: "How we reach them",
  dimd_team:
    "The AI reviews the founders' public profiles: are there co-founders or just one person? Did they work at recognized companies in LATAM or globally? Does the team combine technical and business backgrounds? It also checks whether they've already shipped something — not just a deck.",
  dimd_market:
    "The AI infers market size from the sector and description. If they're solving a problem that affects millions of people or businesses in LATAM — payments, credit, logistics, health, education — it scores high. A very niche or geographically narrow solution scores low.",
  dimd_insight_moat:
    "The AI looks for signs the technology is genuinely theirs: exclusive data they've built up, a custom-trained model, or an operational advantage from years of capturing information others don't have. A startup that 'uses ChatGPT to do X' scores low here; one with its own LATAM user behavior dataset scores high.",
  dimd_traction:
    "The AI checks whether the description mentions active customers, ongoing pilots, registered users, revenue, or waitlists. At very early stage there's almost never anything here — and that's expected. When a signal exists, it's used to differentiate between otherwise similar startups.",
  dimd_timing:
    "The AI looks for mentions of recent changes that make this business possible now and not three years ago: a new regulation, infrastructure that just reached scale in LATAM, or a newly emerged user behavior. If the description gives no clear timing signals, the score is neutral — it doesn't penalize.",
  dimd_reachability:
    "The AI checks where the startup comes from: if it's YC, the fund has access to the alumni network for a direct introduction. If it comes from another accelerator with LATAM ties, that also counts. The criterion captures whether there's a real path to the founders — not just a contact form on their website.",
  me_head: "How it works",
  pipe_intro: "The full pipeline runs automatically in the cloud, start to finish, with no manual step:",
  pipe1_t: "Discover",
  pipe1_b:
    "Scans public startup databases. Today it uses Y Combinator, one of the world's most recognized accelerators — all data published openly, with a significant share of Latin American founders.",
  pipe2_t: "Filter",
  pipe2_b:
    "Automatically discards anything outside the thesis: startups outside Latin America, or at later stages like Series A or beyond.",
  pipe3_t: "Evaluate with AI",
  pipe3_b:
    "Uses Gemini (Google's AI) to review each startup against the fund's criteria. Assigns a score from 0 to 100 with notes explaining the reasoning and red flags where relevant.",
  pipe4_t: "Publish",
  pipe4_b:
    "Updates the dashboard automatically. Results appear sorted by score, with filters by country, sector, and stage.",
  sp_continue: "Continue →",
  sp_click: "or click anywhere",
  footer: "Built for the fund · Dealflow Radar",
  ev_head: "Why these criteria?",
  ev_intro:
    "Each score is backed by real research on what actually makes startups succeed — not just intuition.",
  ev_supports: "Justifies",
  ev1: "A survey of 885 venture investors found that the founding team is the single most decisive factor — above product, technology, or market.",
  ev2: "A real-world AngelList experiment showed investors are guided mainly by who the founders are, not by traction or who leads the round.",
  ev3: "Even though nearly half of CEOs are replaced along the way, companies with a solid market keep growing. This confirms that picking the right market is as important as picking the right team.",
  ev4: "An analysis of over 24,000 founders found that relevant prior experience — not education or credentials — is what best predicts success.",
  an_open: "Analyze a company",
  an_title: "Analyze any company with AI",
  an_sub: "AI researches the web and judges fit against the the fund thesis.",
  an_placeholder: "Company name or website…",
  an_button: "Analyze",
  an_loading: "Researching the web…",
  an_pros: "Pros",
  an_cons: "Cons",
  an_sources: "Sources",
  an_nokey: "Set GEMINI_API_KEY in the environment to enable live AI analysis.",
  an_error: "Couldn't complete the analysis. Please try again.",
  an_save: "Save analysis",
  an_saved: "Saved",
  v_strong: "Strong fit",
  v_promising: "Promising",
  v_pass: "Pass",
  v_unknown: "Unclear",
  sv_head: "Saved analyses",
  sv_sub: "Companies you've analyzed with AI.",
  sv_empty: "No saved analyses yet. Use 'Analyze a company' to get started.",
  sv_delete: "Delete",
  sv_on: "saved",
  cmp_head: "Compare companies",
  cmp_sub:
    "Companies you analyze and save are charted here against the rubric. Add dealflow startups to benchmark them side by side.",
  cmp_add: "+ Add from dealflow…",
  cmp_empty: "Analyze a company and save it to start building your comparison.",
  cmp_pick: "Pick companies above to compare.",
  cmp_radar: "Dimension breakdown",
  cmp_fit: "Fit score",
};

const ES: Dict = {
  tab_deals: "Dealflow",
  tab_compare: "Comparar",
  tab_method: "Metodología",
  last_run: "Última actualización",
  hero_sub:
    "Startups de IA en etapa temprana en América Latina, ordenadas por qué tan bien encajan con la estrategia de inversión.",
  stat_scanned: "Startups revisadas",
  stat_onthesis: "Evaluadas",
  stat_matches: "Candidatas fuertes",
  stat_uplift: "vs. 60 por mes sin radar",
  stat_sources: "Fuentes",
  f_search: "Buscar",
  f_search_ph: "empresa, sector, país…",
  f_country: "País",
  f_sector: "Sector",
  f_stage: "Etapa",
  f_minfit: "Puntaje mínimo",
  f_thesis: "Solo candidatas fuertes",
  f_all: "Todas",
  showing: "Mostrando {n} de {total} startups",
  no_results: "Ninguna startup coincide con estos filtros.",
  card_why: "Ver desglose →",
  compare: "Comparar",
  s_fit: "Puntaje",
  s_thesis: "Candidata fuerte",
  s_below: "No califica aún",
  m_why: "Desglose del puntaje",
  m_add: "+ Agregar a comparación",
  m_in: "✓ En comparación",
  m_open: "Ver sitio →",
  m_ref: "fuente ↗",
  c_title: "Comparando {n} startups",
  c_sub:
    "El mejor valor de cada fila aparece resaltado. Todas evaluadas con la misma rúbrica.",
  c_read: "Nota",
  c_remove: "quitar",
  t_selected: "{n} seleccionadas",
  t_max: "máx",
  t_clear: "Limpiar",
  r_head: "Cómo evaluamos cada startup",
  r_intro:
    "Cada startup recibe un puntaje de 0 a 100. Las que superan 70 son las que más nos interesan explorar.",
  pts: "{n} pts",
  dim_team: "Equipo",
  dim_market: "Mercado",
  dim_insight_moat: "Ventaja real",
  dim_traction: "Tracción",
  dim_timing: "Por qué ahora",
  dim_reachability: "Facilidad de contacto",
  dimd_team:
    "La IA revisa la descripción pública de los fundadores: ¿hay co-fundadores o solo uno? ¿trabajaron antes en empresas conocidas en LATAM o a nivel global? ¿el equipo combina perfil técnico y comercial? También mira si ya tienen algo lanzado — no solo una idea en presentación.",
  dimd_market:
    "La IA infiere el tamaño de mercado a partir del sector y la descripción. Si resuelven un problema que tienen millones de personas o negocios en LATAM — pagos, crédito, logística, salud, educación — puntúa alto. Si la solución es para un nicho muy acotado o geográficamente limitado, puntúa bajo.",
  dimd_insight_moat:
    "La IA busca señales de que la tecnología es genuinamente suya: datos exclusivos que acumularon, modelos entrenados propios, o una ventaja operacional que viene de años capturando información que otros no tienen. Una startup que 'usa ChatGPT para hacer X' puntúa bajo aquí; una con su propia base de datos de comportamiento de usuarios LATAM puntúa alto.",
  dimd_traction:
    "La IA revisa si la descripción menciona clientes activos, pilotos en marcha, usuarios registrados, ingresos o listas de espera. En etapa muy temprana casi no hay nada aquí — y es normal. Cuando existe alguna señal, sirve para diferenciar entre startups similares en todo lo demás.",
  dimd_timing:
    "La IA busca menciones de cambios recientes que hagan posible este negocio ahora y no hace tres años: una ley nueva, infraestructura digital que acaba de masificarse en LATAM, o un comportamiento de usuario que emergió recientemente. Si la descripción no da pistas claras, el puntaje es neutro — no penaliza.",
  dimd_reachability:
    "La IA mira de dónde viene la startup: si es de YC, the fund tiene acceso a la red de alumni para una introducción directa. Si viene de otra aceleradora con vínculos en LATAM, también suma. El criterio captura si hay un camino real para llegar a los fundadores — no solo un formulario de contacto en su web.",
  me_head: "Cómo funciona",
  pipe_intro: "El proceso completo corre en la nube, de principio a fin, sin intervención manual:",
  pipe1_t: "Busca",
  pipe1_b:
    "Consulta fuentes públicas de startups. Hoy usa Y Combinator, una de las aceleradoras más reconocidas del mundo, que publica todos sus datos en abierto y tiene una cantidad importante de fundadores latinoamericanos.",
  pipe2_t: "Filtra",
  pipe2_b:
    "Descarta automáticamente todo lo que no encaja con la tesis: startups fuera de América Latina, o en etapas avanzadas como Series A o posterior.",
  pipe3_t: "Evalúa con IA",
  pipe3_b:
    "Usa Gemini, la IA de Google, para revisar cada startup contra los criterios del fondo. Asigna un puntaje de 0 a 100 con notas que explican por qué y señales de alerta si las hay.",
  pipe4_t: "Publica",
  pipe4_b:
    "Actualiza el dashboard automáticamente. Los resultados aparecen ordenados de mayor a menor puntaje, con filtros por país, sector y etapa.",
  sp_continue: "Continuar →",
  sp_click: "o haz clic en cualquier lugar",
  footer: "Hecho para the fund · Dealflow Radar",
  ev_head: "¿Por qué estos criterios?",
  ev_intro:
    "Los puntajes no son arbitrarios — cada criterio está respaldado por estudios reales sobre qué hace que una startup triunfe.",
  ev_supports: "Justifica",
  ev1: "En una encuesta a 885 inversionistas de venture capital, el equipo fundador fue el factor más decisivo — por encima del producto, la tecnología o el mercado.",
  ev2: "Un experimento con datos reales de AngelList mostró que los inversionistas se guían principalmente por quiénes son los fundadores, no por cuántos usuarios tienen o quién lidera la ronda.",
  ev3: "Aunque casi la mitad de los CEOs son reemplazados en el camino, las empresas con un mercado sólido siguen creciendo. Esto confirma que elegir el mercado correcto es tan importante como elegir al equipo.",
  ev4: "Un análisis de más de 24.000 fundadores encontró que la experiencia previa relevante — no la educación ni los títulos — es lo que mejor predice el éxito.",
  an_open: "Analizar una empresa",
  an_title: "Analiza cualquier empresa con IA",
  an_sub: "La IA investiga en la web y evalúa qué tan bien encaja con la estrategia de the fund.",
  an_placeholder: "Nombre de la empresa o sitio web…",
  an_button: "Analizar",
  an_loading: "Investigando en la web…",
  an_pros: "A favor",
  an_cons: "En contra",
  an_sources: "Fuentes",
  an_nokey: "Configura GEMINI_API_KEY para activar el análisis con IA.",
  an_error: "No se pudo completar el análisis. Intenta de nuevo.",
  an_save: "Guardar análisis",
  an_saved: "Guardado",
  v_strong: "Encaja muy bien",
  v_promising: "Prometedora",
  v_pass: "No califica",
  v_unknown: "Sin información suficiente",
  sv_head: "Análisis guardados",
  sv_sub: "Empresas que analizaste con IA.",
  sv_empty: "Aún no hay análisis guardados. Usa 'Analizar una empresa' para empezar.",
  sv_delete: "Eliminar",
  sv_on: "guardado",
  cmp_head: "Comparar empresas",
  cmp_sub:
    "Las empresas que analizas y guardas aparecen aquí. Agrega startups del dealflow para compararlas.",
  cmp_add: "+ Agregar startup…",
  cmp_empty: "Analiza una empresa y guárdala para empezar a comparar.",
  cmp_pick: "Elige empresas arriba para comparar.",
  cmp_radar: "Desglose por dimensión",
  cmp_fit: "Puntaje",
};

const DE: Dict = {
  tab_deals: "Dealflow",
  tab_compare: "Vergleich",
  tab_method: "Methodik",
  last_run: "Letzter Lauf",
  hero_sub:
    "Pre-Seed- & Seed-KI-Startups in Lateinamerika, nach Thesen-Fit sortiert.",
  stat_scanned: "Gescannt",
  stat_onthesis: "Thesenkonform",
  stat_matches: "Thesen-Treffer 70+",
  stat_uplift: "vs. 60/Monat Baseline",
  stat_sources: "Quellen",
  f_search: "Suche",
  f_search_ph: "Firma, Sektor, These…",
  f_country: "Land",
  f_sector: "Sektor",
  f_stage: "Phase",
  f_minfit: "Min. Fit",
  f_thesis: "Thesen-Treffer 70+",
  f_all: "Alle",
  showing: "{n} von {total} Startups",
  no_results: "Keine Startups passen zu diesen Filtern.",
  card_why: "Warum diese Bewertung →",
  compare: "Vergleichen",
  s_fit: "Bewertung",
  s_thesis: "Thesen-Treffer",
  s_below: "Unter 70",
  m_why: "Warum diese Bewertung",
  m_add: "+ Zum Vergleich",
  m_in: "✓ Im Vergleich",
  m_open: "Seite öffnen →",
  m_ref: "Quelle ↗",
  c_title: "Vergleich · {n} Startups",
  c_sub:
    "Der eindeutig beste Wert je Zeile ist hervorgehoben. Mit derselben Thesen-Rubrik bewertet.",
  c_read: "Notiz",
  c_remove: "entfernen",
  t_selected: "{n} ausgewählt",
  t_max: "max",
  t_clear: "Leeren",
  r_head: "Wie jeder Deal bewertet wird",
  r_intro:
    "Jedes Startup wird von 0–100 gegen die veröffentlichte Pre-Seed-These von the fund bewertet. 70+ ist ein Treffer, der die Zeit des Teams wert ist.",
  pts: "{n} Pkt",
  dim_team: "Team",
  dim_market: "Markt",
  dim_insight_moat: "Insight & KI/Daten-Moat",
  dim_traction: "Traktion",
  dim_timing: "Warum jetzt",
  dim_reachability: "Erreichbarkeit",
  dimd_team:
    "Der wichtigste Prädiktor im Pre-Seed. Mitgründer statt Solo, Founder–Market-Fit, Ex-Operatoren bekannter LATAM-Firmen, Umsetzungstempo.",
  dimd_market:
    "Braucht einen realistischen Weg zu 100 Mio.+ ARR in einem großen, wachsenden LATAM-Markt. Hier scheitern die meisten Deals.",
  dimd_insight_moat:
    "Ein erarbeitetes Geheimnis plus ein proprietärer KI/Daten-Vorteil — kein dünner GPT-Wrapper.",
  dimd_traction:
    "Tiefe der Kundenentdeckung, Pilotprojekte, Warteliste oder früher Umsatz Richtung Product-Market-Fit.",
  dimd_timing: "Ein regulatorischer, infrastruktureller oder Verhaltens-Auslöser.",
  dimd_reachability:
    "Ein glaubwürdiger warmer Intro-Weg — ein Deal, den man nicht erreicht, ist kein Dealflow.",
  me_head: "So funktioniert es",
  pipe_intro: "Die gesamte Pipeline läuft vollautomatisch in der Cloud, von Anfang bis Ende:",
  pipe1_t: "Suchen",
  pipe1_b:
    "Scannt öffentliche Startup-Datenbanken. Heute nutzt es Y Combinator, einen der bekanntesten Acceleratoren weltweit — alle Daten offen publiziert, mit bedeutendem Anteil lateinamerikanischer Gründer.",
  pipe2_t: "Filtern",
  pipe2_b:
    "Wirft automatisch alles heraus, was nicht zur These passt: Startups außerhalb Lateinamerikas oder spätere Phasen wie Series A oder danach.",
  pipe3_t: "Bewerten mit KI",
  pipe3_b:
    "Nutzt Gemini (Googles KI), um jedes Startup gegen die Fondskriterien zu prüfen. Vergibt eine Punktzahl von 0 bis 100 mit Begründung und Warnhinweisen, wo nötig.",
  pipe4_t: "Veröffentlichen",
  pipe4_b:
    "Aktualisiert das Dashboard automatisch. Ergebnisse erscheinen nach Score sortiert, mit Filtern nach Land, Sektor und Phase.",
  sp_continue: "Weiter →",
  sp_click: "oder klicke irgendwohin",
  footer: "Erstellt für the fund · Dealflow Radar",
  ev_head: "Wissenschaftliche Basis",
  ev_intro:
    "Die Gewichtung ist keine Meinung — sie spiegelt peer-reviewte Forschung darüber wider, wie Investoren tatsächlich entscheiden.",
  ev_supports: "Stützt",
  ev1: "Umfrage unter 885 VCs: Das Team zählt mehr als Produkt oder Technologie — bei Auswahl und Ergebnis.",
  ev2: "Randomisiertes Experiment bei AngelList: Investoren reagieren stark auf das Gründerteam, nicht auf Traktion oder bestehende Lead-Investoren.",
  ev3: "44% der CEOs werden bis zum IPO ersetzt, während die Geschäftslinie stabil bleibt — am Rand auch den Markt gewichten.",
  ev4: "Meta-Analyse von 70 Stichproben (N≈24.733): Das Humankapital der Gründer sagt den Erfolg voraus — am stärksten bei erworbenen Fähigkeiten und aufgabenbezogener Erfahrung.",
  an_open: "Firma analysieren",
  an_title: "Beliebige Firma mit KI analysieren",
  an_sub: "Die KI recherchiert im Web und bewertet den Fit zur Latin-Leap-These.",
  an_placeholder: "Firmenname oder Website…",
  an_button: "Analysieren",
  an_loading: "Recherchiere im Web…",
  an_pros: "Pro",
  an_cons: "Contra",
  an_sources: "Quellen",
  an_nokey: "Setze GEMINI_API_KEY in der Umgebung, um die KI-Analyse zu aktivieren.",
  an_error: "Analyse fehlgeschlagen. Bitte erneut versuchen.",
  an_save: "Analyse speichern",
  an_saved: "Gespeichert",
  v_strong: "Starker Fit",
  v_promising: "Vielversprechend",
  v_pass: "Pass",
  v_unknown: "Unklar",
  sv_head: "Gespeicherte Analysen",
  sv_sub: "Unternehmen, die du mit KI analysiert hast.",
  sv_empty: "Noch keine gespeicherten Analysen. Nutze 'Firma analysieren' um loszulegen.",
  sv_delete: "Löschen",
  sv_on: "gespeichert",
  cmp_head: "Unternehmen vergleichen",
  cmp_sub:
    "Analysierte und gespeicherte Unternehmen werden hier gegen die Rubrik dargestellt. Füge Dealflow-Startups hinzu, um sie direkt zu vergleichen.",
  cmp_add: "+ Aus Dealflow hinzufügen…",
  cmp_empty: "Analysiere ein Unternehmen und speichere es, um deinen Vergleich aufzubauen.",
  cmp_pick: "Wähle oben Unternehmen zum Vergleichen.",
  cmp_radar: "Dimensions-Aufschlüsselung",
  cmp_fit: "Fit-Score",
};

const DICT: Record<Lang, Dict> = { en: EN, es: ES, de: DE };

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = "ll-lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Lang | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration-safe: SSR renders default, client adopts stored choice after mount
    if (stored && stored in DICT) setLangState(stored);
  }, []);

  function setLang(next: Lang) {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }

  function t(key: string, params?: Record<string, string | number>) {
    let value = DICT[lang][key] ?? DICT.en[key] ?? key;
    if (params) {
      for (const [name, replacement] of Object.entries(params)) {
        value = value.replace(`{${name}}`, String(replacement));
      }
    }
    return value;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useT(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useT must be used within LanguageProvider");
  return context;
}

export function useTranslatedText(text: string): string {
  const { lang } = useT();
  const [output, setOutput] = useState(text);

  useEffect(() => {
    let active = true;
    async function run() {
      if (!text || lang === "en") {
        if (active) setOutput(text);
        return;
      }
      const { translateText } = await import("./translate");
      const translated = await translateText(text, lang);
      if (active) setOutput(translated);
    }
    run();
    return () => {
      active = false;
    };
  }, [text, lang]);

  return output;
}

export function useTranslatedTexts(texts: string[]): string[] {
  const { lang } = useT();
  const [outputs, setOutputs] = useState<string[]>(texts);
  const joined = texts.join("\x00");

  useEffect(() => {
    let active = true;
    async function run() {
      if (lang === "en") {
        if (active) setOutputs(texts);
        return;
      }
      const { translateText } = await import("./translate");
      const translated = await Promise.all(texts.map((t) => (t ? translateText(t, lang) : Promise.resolve(t))));
      if (active) setOutputs(translated);
    }
    run();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joined, lang]);

  return outputs;
}
