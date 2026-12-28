import type { SkillRequirement } from "./employer-candidates-data";

export type Scenario = { label: string; situation: string };

export function scenariosFor(job: { slug: string; summary: string }): Scenario[] {
  switch (job.slug) {
    case "ai-operations-specialist":
      return [
        {
          label: "Sortowanie zgłoszeń",
          situation:
            "Zespół obsługi ręcznie kieruje zgłoszenia do działów. Część zgłoszeń dotyczy kilku spraw i trafia do niewłaściwej osoby.",
        },
        {
          label: "Dane z faktur",
          situation:
            "Księgowi przepisują kwoty i daty z faktur do arkusza. Faktury mają różne układy, a część skanów jest nieczytelna.",
        },
        {
          label: "Kontrola załączników",
          situation:
            "Przed przyjęciem wniosku zespół sprawdza kompletność załączników. Często brakuje jednego pliku lub ten sam dokument pojawia się dwa razy.",
        },
      ];
    case "ai-product-manager":
      return [
        {
          label: "Weryfikacja dokumentów",
          situation:
            "Zespół finansowy porównuje dane w umowach i fakturach. Klient chce skrócić czas weryfikacji bez zwiększania liczby pomyłek.",
        },
        {
          label: "Rozliczanie wydatków",
          situation:
            "Pracownicy zgłaszają wydatki w arkuszu. Księgowość często odsyła zgłoszenia do poprawy. Zespół może w tym miesiącu przetestować jedno usprawnienie.",
        },
        {
          label: "Obsługa płatności",
          situation:
            "Zespół ręcznie sprawdza statusy przelewów i odpowiada na pytania dostawców. Klient rozważa asystenta AI, ale obawia się błędnych informacji o płatnościach.",
        },
      ];
    default:
      return [
        { label: "Zadanie z oferty", situation: job.summary },
        {
          label: "Rozpoznanie problemu",
          situation: job.summary + " Zespół musi ustalić, co najbardziej utrudnia dziś pracę.",
        },
        {
          label: "Mały pilotaż",
          situation:
            job.summary + " Zespół ma tydzień na sprawdzenie jednego usprawnienia w małej grupie.",
        },
      ];
  }
}

export const formats = {
  "case-study": "Krótka notatka",
  "action-plan": "Lista kroków",
  "process-analysis": "Analiza procesu",
};
const formatInstructions = {
  "case-study": "Napisz krótką notatkę.",
  "action-plan": "Przedstaw odpowiedź w kolejnych krokach.",
  "process-analysis": "Opisz przebieg procesu i zaznacz, gdzie potrzebna jest decyzja człowieka.",
};

export const outputs = {
  recommendation: {
    label: "Rekomendacja",
    format: "case-study",
    instruction: "Uzasadnij wybór i podaj pierwsze działanie.",
  },
  plan: {
    label: "Plan działania",
    format: "action-plan",
    instruction: "Uzasadnij kolejność działań i wskaż, kto za nie odpowiada.",
  },
  measurement: {
    label: "Pomiar efektu",
    format: "case-study",
    instruction: "Wybierz miernik i uzasadnij wybór. Podaj źródło danych i pierwszy krok pomiaru.",
  },
} as const;

const durations = {
  "30": "Ogranicz się do jednej decyzji i jej skutków.",
  "45": "Wskaż główne ryzyko i sposób jego ograniczenia.",
  "60": "Opisz też, jak obsłużysz wyjątek i po czym zdecydujesz o rozszerzeniu pilotażu.",
};

export type TaskSettings = {
  scenario: number;
  output: keyof typeof outputs;
  minutes: keyof typeof durations;
  format: keyof typeof formats | "auto";
  context: string;
  expectations: string;
};

export function defaultSettings(focusId: string): TaskSettings {
  return {
    scenario: 0,
    minutes: "45",
    format: "auto",
    context: "",
    expectations: "",
    output:
      focusId === "measurement"
        ? "measurement"
        : ["delivery", "process"].includes(focusId)
          ? "plan"
          : "recommendation",
  };
}

const instructions: Record<string, string> = {
  discovery:
    "Jak sprawdzisz, z czym użytkownicy mają największy problem? Podaj pytanie do użytkownika i wyjaśnij, jak odpowiedź wpłynie na zakres pilotażu.",
  experiment: "Zaproponuj mały eksperyment. Podaj hipotezę i wybierz grupę, z którą ją sprawdzisz.",
  measurement:
    "Jak sprawdzisz, czy automatyzacja pomaga zespołowi? Opisz, jak porównasz wynik z sytuacją przed zmianą. Co zrobisz, jeśli czas obsługi spadnie, ale wzrośnie liczba poprawek?",
  delivery:
    "Zaplanuj pierwszy etap wdrożenia. Wskaż, z kim trzeba uzgodnić decyzje i od czego zależy start.",
  process: "Rozpisz etapy pracy zespołu. Wskaż wąskie gardło i wybierz jeden etap do usprawnienia.",
  quality:
    "Wskaż dwa możliwe błędy. Jak je wykryjesz i kiedy przekażesz sprawę człowiekowi do korekty?",
  automation:
    "Wybierz krok do automatyzacji. Jakich danych potrzebujesz i które przypadki powinien sprawdzić człowiek?",
};
const evidence: Record<string, string> = {
  discovery: "Łączy pytanie do użytkownika z decyzją o zakresie pilotażu.",
  experiment: "Formułuje hipotezę i dobiera grupę, z którą można ją sprawdzić.",
  measurement: "Porównuje wynik z punktem wyjścia i wyjaśnia, skąd weźmie dane.",
  delivery: "Wskazuje osoby potrzebne do wdrożenia i zależności między ich działaniami.",
  process: "Rozpisuje etapy pracy i wskazuje, co spowalnia obsługę.",
  quality: "Rozpoznaje możliwe błędy i wyjaśnia, kiedy potrzebna jest ręczna korekta.",
  automation: "Wybiera krok do automatyzacji i wskazuje przypadki wymagające decyzji człowieka.",
};

export const sectionLabels = {
  situation: "Sytuacja",
  prompt: "Zadanie",
  output: "Co przygotować",
  rules: "Zasady",
};
export type TaskField = keyof typeof sectionLabels;
export type TaskContent = Record<TaskField, string>;
export const taskFields = Object.keys(sectionLabels) as TaskField[];

export function suggestTask(focus: SkillRequirement, scenario: Scenario, settings: TaskSettings) {
  const output = outputs[settings.output];
  const format = settings.format === "auto" ? output.format : settings.format;
  const prompt =
    instructions[focus.id] ?? "Wybierz jedno zadanie z tej roli i zaproponuj, jak je wykonasz.";
  const check =
    focus.id === "measurement" || settings.output === "measurement"
      ? ""
      : "Podaj jedną miarę sukcesu.";
  const content: TaskContent = {
    situation: [scenario.situation, settings.context.trim()].filter(Boolean).join("\n\n"),
    prompt: [prompt, durations[settings.minutes]].join(" "),
    output: [formatInstructions[format], output.instruction, check, settings.expectations.trim()]
      .filter(Boolean)
      .join(" "),
    rules:
      "To fikcyjna sytuacja. Korzystaj tylko z podanych informacji. Pomiń dane klientów i materiały poufne.",
  };
  return { format: formats[format], content };
}

export type AssessmentCriterion = {
  id: string;
  name: string;
  evidence: string;
  weight: string;
};

export function makeAssessmentCriteria(focus: SkillRequirement): AssessmentCriterion[] {
  return [
    {
      id: `focus-${focus.id}`,
      name: focus.label,
      evidence:
        evidence[focus.id] ?? "Wskazuje istotne informacje i łączy je z wybranym podejściem.",
      weight: "35",
    },
    {
      id: "decision-rationale",
      name: "Uzasadnienie decyzji",
      evidence: "Wyjaśnia, dlaczego proponuje ten sposób działania i jakie przyjmuje założenia.",
      weight: "25",
    },
    {
      id: "feasible-plan",
      name: "Wykonalny plan",
      evidence: "Wskazuje konkretny pierwszy krok i uwzględnia ograniczenia zespołu.",
      weight: "25",
    },
    {
      id: "measurement",
      name: focus.id === "measurement" ? "Kontrola jakości" : "Miernik i weryfikacja",
      evidence:
        focus.id === "measurement"
          ? "Proponuje reakcję na wzrost liczby poprawek mimo krótszego czasu obsługi."
          : "Określa, jaki wynik sprawdzi i po czym rozpozna poprawę.",
      weight: "15",
    },
  ];
}

export function validWeight(value: string) {
  return /^(?:[1-9]\d?|100)$/.test(value);
}

export function reviewCriteria(criteria: AssessmentCriterion[]) {
  const total = criteria.reduce(
    (sum, item) => sum + (validWeight(item.weight) ? Number(item.weight) : 0),
    0,
  );
  const invalidWeight = criteria.some((item) => !validWeight(item.weight));
  const missingText = criteria.some((item) => !item.name.trim() || !item.evidence.trim());
  const message = invalidWeight
    ? "Popraw zaznaczone wagi. Suma obejmuje tylko poprawne wartości."
    : total < 100
      ? `Brakuje ${100 - total} pkt proc. do 100%.`
      : total > 100
        ? `Zmniejsz wagi łącznie o ${total - 100} pkt proc.`
        : missingText
          ? "Uzupełnij nazwę i opis każdego kryterium."
          : "";
  return { total, message, ready: !message && criteria.length > 0 && criteria.length <= 6 };
}
