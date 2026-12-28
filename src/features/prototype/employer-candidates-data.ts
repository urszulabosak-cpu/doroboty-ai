import type { Application } from "./model";
import people from "./data/people.json" with { type: "json" };

export type CandidatePreview = Pick<
  Application,
  "id" | "jobId" | "jobTitle" | "candidateName" | "cv" | "answer" | "summary" | "stage"
> & { sample?: boolean };

// Synthetic employer-only examples: they demonstrate a fuller applicant pool without
// changing the shared application records or introducing real candidate data.
export const employerDemoApplications: CandidatePreview[] = [
  {
    id: "sample-zofia-ai-pm",
    jobId: "20000000-0000-4000-8000-000000000001",
    jobTitle: "AI Product Manager",
    candidateName: "Zofia Kaczmarek",
    cv: "Zofia Kaczmarek — Product Manager\n2022–2026: rozwój narzędzi finansowych B2B. Przeprowadziłam 8 rozmów z użytkownikami, przygotowałam dwa eksperymenty i pilotaż klasyfikacji dokumentów. Po pilotażu ręczna weryfikacja zajmowała o 18% mniej czasu. Współpraca z designem, data i engineering.",
    answer:
      "W pilotażu ograniczyłam zakres do jednego typu dokumentu. Najpierw porównałam obecny proces z potrzebami użytkowników, a potem wspólnie z zespołem ustaliłam kryteria kontynuacji.",
    summary:
      "Zofia połączyła rozmowy z użytkownikami z pilotażem dla jednego typu dokumentu. Z zespołem ustaliła warunki dalszych prac.",
    stage: "submitted",
  },
  {
    id: "sample-pawel-ai-pm",
    jobId: "20000000-0000-4000-8000-000000000001",
    jobTitle: "AI Product Manager",
    candidateName: "Paweł Lewandowski",
    cv: "Paweł Lewandowski — Operations Lead\n2020–2026: mapowanie procesów w trzech zespołach obsługi. Koordynowałem pilotaż klasyfikacji zgłoszeń z dostawcą AI i opisywałem wyjątki dla operatorów. Nie podano porównywalnego pomiaru efektu.",
    answer:
      "W pilotażu najbardziej ryzykowne były zgłoszenia z niepełnymi danymi. Zaczęlibyśmy od ręcznego przeglądu wyjątków i jasnej ścieżki przekazania ich człowiekowi.",
    summary:
      "Paweł koordynował pilotaż z dostawcą AI. Wskazał ryzyko związane z niepełnymi danymi w zgłoszeniach.",
    stage: "submitted",
  },
  {
    id: "sample-lena-ai-pm",
    jobId: "20000000-0000-4000-8000-000000000001",
    jobTitle: "AI Product Manager",
    candidateName: "Lena Wójcik",
    cv: "Lena Wójcik — Product Analyst\n2021–2026: analiza przepływów w produktach B2B, 6 rozmów z klientami i ocena 120 syntetycznych przykładów odpowiedzi asystenta. Przygotowałam dashboard jakości z zespołem danych. W CV nie opisano prowadzenia wdrożenia.",
    answer:
      "Rozdzieliłabym pominięcia, błędne uzupełnienia i poprawne odpowiedzi. Każdy typ wymaga osobnego kryterium, bo jeden wynik średni może ukryć ryzykowną klasę błędów.",
    summary:
      "Lena analizowała odpowiedzi asystenta. Wyjaśnia, kiedy średni wynik może ukryć poważny błąd.",
    stage: "submitted",
  },
  {
    id: "sample-michal-ai-pm",
    jobId: "20000000-0000-4000-8000-000000000001",
    jobTitle: "AI Product Manager",
    candidateName: "Michał Dąbrowski",
    cv: "Michał Dąbrowski — Product Owner\n2019–2026: prowadzenie backlogu w produktach SaaS. Uzgadniałem zakres z klientami i zespołem wdrożeniowym, a następnie śledziłem terminowość realizacji. Opis nie zawiera przykładów badań użytkowników ani pomiaru efektu.",
    answer:
      "Przed wyborem rozwiązania uzgodniłbym z zespołem, które zależności blokują wdrożenie. W pierwszej kolejności ograniczyłbym zakres i sprawdził go na jednym procesie.",
    summary:
      "Michał uzgadniał zakres prac z klientami. Proponuje najpierw ustalić, co blokuje wdrożenie, i sprawdzić jeden proces.",
    stage: "submitted",
  },
  {
    id: "sample-anna-operations",
    jobId: "20000000-0000-4000-8000-000000000004",
    jobTitle: "AI Operations Specialist",
    candidateName: "Anna Kowalska",
    cv: "Anna Kowalska — Operations Product Manager\n2022–2026: badania z 18 użytkownikami i wdrożenie asystenta do zgłoszeń. Skrócenie czasu obsługi o 30%. Współpraca z analityką produktu i zespołami technicznymi.",
    answer:
      "Zanim automatyzowałabym proces, spisałabym wyjątki i miejsca, w których operator musi podjąć decyzję. W pilotażu porównałabym czas obsługi i liczbę poprawek.",
    summary:
      "Anna opisuje wdrożenie asystenta i współpracę z zespołem technicznym. W pilotażu chce mierzyć czas obsługi oraz liczbę poprawek.",
    stage: "submitted",
  },
  {
    id: "sample-pawel-operations",
    jobId: "20000000-0000-4000-8000-000000000004",
    jobTitle: "AI Operations Specialist",
    candidateName: "Paweł Lewandowski",
    cv: "Paweł Lewandowski — Operations Lead\n2020–2026: mapowanie procesów w trzech zespołach obsługi. Koordynowałem pilotaż klasyfikacji zgłoszeń i opisywałem wyjątki wymagające ręcznej obsługi.",
    answer:
      "Każdy wyjątek powinien mieć właściciela i jasną ścieżkę ręcznej obsługi. Zacząłbym od zmapowania najczęstszych przyczyn poprawek.",
    summary:
      "Paweł koordynował pilotaż klasyfikacji zgłoszeń. Proponuje przypisać każdemu wyjątkowi osobę odpowiedzialną za jego obsługę.",
    stage: "submitted",
  },
  {
    id: "sample-lena-operations",
    jobId: "20000000-0000-4000-8000-000000000004",
    jobTitle: "AI Operations Specialist",
    candidateName: "Lena Wójcik",
    cv: "Lena Wójcik — Product Analyst\n2021–2026: analiza przepływów B2B i ocena 120 syntetycznych przykładów odpowiedzi asystenta. Przygotowałam dashboard jakości z zespołem danych.",
    answer:
      "Monitorowałabym pominięcia i błędne uzupełnienia osobno. Jeśli wzrośnie ryzyko błędu, operator powinien móc wrócić do wcześniejszej ścieżki.",
    summary:
      "Lena oceniła 120 przykładowych odpowiedzi asystenta. Przy wzroście ryzyka błędu proponuje powrót do poprzedniego sposobu obsługi.",
    stage: "submitted",
  },
  {
    id: "sample-emilia-operations",
    jobId: "20000000-0000-4000-8000-000000000004",
    jobTitle: "AI Operations Specialist",
    candidateName: "Emilia Szymańska",
    cv: "Emilia Szymańska — Process Analyst\n2022–2026: analiza pracy zespołów finansowych, dokumentowanie ręcznych kroków i wyjątków oraz przygotowanie instrukcji operacyjnych. Współpracowałam z zespołem automatyzacji przy pilotażu ekstrakcji danych z faktur.",
    answer:
      "Najpierw ustaliłabym, które dane wymagają sprawdzenia przez człowieka i jak zgłaszane są błędy. Dopiero potem porównałabym dwa warianty procesu na tych samych przykładach.",
    summary:
      "Emilia dokumentowała pracę zespołów finansowych. Proponuje porównać dwa warianty procesu na tych samych przykładach.",
    stage: "submitted",
  },
];

export type SkillRequirement = { id: string; label: string; description: string };
// An example and a missing detail can coexist, e.g. a dashboard without a measured outcome.
export type SkillEvidence =
  | { text: string; source: "cv" | "answer"; gap?: string }
  | { text?: never; source?: never; gap: string };

export const requirementsByJob: Record<string, SkillRequirement[]> = {
  "ai-product-manager": [
    {
      id: "discovery",
      label: "Discovery i problem framing",
      description: "Rozumienie pracy użytkownika i wyboru problemu.",
    },
    {
      id: "experiment",
      label: "Eksperyment i priorytety",
      description: "Ograniczenie zakresu i sprawdzenie rozwiązania.",
    },
    {
      id: "measurement",
      label: "Metryki i efekt",
      description:
        "Poproś o wybór miary sukcesu i wyjaśnienie, po czym poznać, że warto rozszerzyć pilotaż.",
    },
    {
      id: "delivery",
      label: "Współpraca i wdrożenie",
      description: "Praca z designem, engineeringiem i wdrożeniami.",
    },
  ],
  "ai-operations-specialist": [
    {
      id: "process",
      label: "Mapowanie procesu",
      description: "Widoczność kroków, wyjątków i pracy operatora.",
    },
    {
      id: "quality",
      label: "Jakość i wyjątki",
      description: "Kontrola błędów oraz możliwość ręcznej korekty.",
    },
    {
      id: "automation",
      label: "Automatyzacja",
      description: "Dobór bezpiecznego zakresu pilotażu.",
    },
    {
      id: "measurement",
      label: "Pomiar efektu",
      description:
        "Sprawdź, jak kandydaci ocenią, czy automatyzacja skraca czas obsługi bez zwiększania liczby poprawek.",
    },
  ],
};

const evidenceByApplication: Record<string, Record<string, SkillEvidence>> = {
  "application-example": {
    discovery: { source: "cv", text: "Warsztaty z użytkownikami" },
    experiment: { gap: "Brak opisu wyboru pilotażu" },
    measurement: { source: "cv", text: "Czas odpowiedzi krótszy o 25%" },
    delivery: { source: "cv", text: "Praca z zespołem wdrożeniowym" },
  },
  "sample-zofia-ai-pm": {
    discovery: { source: "cv", text: "8 rozmów z użytkownikami narzędzi finansowych" },
    experiment: { source: "cv", text: "Dwa eksperymenty i pilotaż klasyfikacji dokumentów" },
    measurement: { source: "cv", text: "Czas ręcznej weryfikacji krótszy o 18%" },
    delivery: { source: "answer", text: "Wspólne ustalenie warunków kontynuacji pilotażu" },
  },
  "sample-pawel-ai-pm": {
    discovery: { source: "cv", text: "Mapowanie procesów w trzech zespołach obsługi" },
    experiment: { source: "cv", text: "Koordynacja pilotażu klasyfikacji zgłoszeń" },
    measurement: { gap: "Brak wyniku liczbowego" },
    delivery: { source: "cv", text: "Współpraca z dostawcą AI i operatorami" },
  },
  "sample-lena-ai-pm": {
    discovery: { source: "cv", text: "6 rozmów z klientami" },
    experiment: { source: "cv", text: "Ocena 120 przykładowych odpowiedzi asystenta" },
    measurement: { source: "cv", text: "Dashboard jakości", gap: "Brak wyniku liczbowego" },
    delivery: { source: "cv", text: "Praca z zespołem danych", gap: "Brak opisu wdrożenia" },
  },
  "sample-michal-ai-pm": {
    discovery: { gap: "Brak przykładu badań z użytkownikami" },
    experiment: { source: "answer", text: "Proponuje ograniczyć pilotaż do jednego procesu" },
    measurement: { gap: "Brak wyniku liczbowego" },
    delivery: { source: "cv", text: "Uzgadnianie zakresu z klientami i zespołem wdrożeniowym" },
  },
  "sample-anna-operations": {
    process: { source: "answer", text: "Proponuje spisać wyjątki i decyzje operatora" },
    quality: { gap: "Brak przykładu obsługi błędu" },
    automation: { source: "cv", text: "Wdrożenie asystenta do obsługi zgłoszeń" },
    measurement: { source: "cv", text: "Czas obsługi krótszy o 30%" },
  },
  "sample-pawel-operations": {
    process: { source: "cv", text: "Mapowanie procesów w trzech zespołach" },
    quality: { source: "answer", text: "Proponuje przekazywać wyjątki do ręcznej obsługi" },
    automation: { source: "cv", text: "Pilotaż klasyfikacji zgłoszeń" },
    measurement: { gap: "Brak wyniku liczbowego" },
  },
  "sample-lena-operations": {
    process: { source: "cv", text: "Analiza przepływów w produktach B2B" },
    quality: {
      source: "answer",
      text: "Proponuje osobno śledzić pominięcia i błędne uzupełnienia",
    },
    automation: { gap: "Brak opisu wdrożenia automatyzacji" },
    measurement: { source: "cv", text: "Dashboard jakości", gap: "Brak wyniku liczbowego" },
  },
  "sample-emilia-operations": {
    process: { source: "cv", text: "Dokumentowanie ręcznych kroków i wyjątków" },
    quality: { source: "answer", text: "Proponuje kontrolę danych i zgłaszanie błędów" },
    automation: { source: "cv", text: "Pilotaż odczytu danych z faktur" },
    measurement: { gap: "Brak wyniku liczbowego" },
  },
};

const originalCandidate = people.find(({ id }) => id === "candidate-marek");

export function getEvidence(application: CandidatePreview) {
  // An imported application can reuse a fixture ID with different materials.
  if (application.sample) return evidenceByApplication[application.id];
  if (
    application.id === "application-example" &&
    application.cv === originalCandidate?.cv &&
    application.candidateName === originalCandidate.name
  )
    return evidenceByApplication[application.id];
  return undefined;
}

export const interviewQuestions: Record<string, string> = {
  discovery: "Jak sprawdzasz z użytkownikami, czy wybrany problem jest dla nich istotny?",
  experiment: "Jak wybrać pierwszy proces do pilotażu? Jakie inne warianty warto rozważyć?",
  measurement: "Co porównasz przed zmianą i po niej, żeby ocenić jej wpływ na czas i jakość pracy?",
  delivery: "Które decyzje przy wdrażaniu zmian zwykle należą do Ciebie, a które do zespołu?",
  quality: "Co powinno się wydarzyć, gdy asystent przypisze zgłoszenie do błędnej kategorii?",
  automation: "Jak przejdziesz od oceny przykładowych odpowiedzi do wdrożenia asystenta w zespole?",
};

export function recommendFocus(requirements: SkillRequirement[], applications: CandidatePreview[]) {
  const evidence = applications.map(getEvidence);
  const topics = requirements.map((skill) => {
    const entries = evidence.map((row) => row?.[skill.id]).filter((item) => item !== undefined);
    const missing = entries.filter((entry) => entry.gap).length;
    return { skill, missing, total: entries.length };
  });
  const topic = topics
    .filter(({ missing }) => missing > 0)
    .sort((a, b) => b.missing - a.missing)[0];
  if (!topic) return undefined;
  const { skill, missing, total } = topic;
  let observation = `W ${missing} z ${total} zgłoszeń brakuje szczegółów z tego obszaru.`;
  if (skill.id === "measurement") {
    const automation = topics.find(({ skill }) => skill.id === "automation");
    const results = total - missing;
    observation = `Wynik liczbowy podano w ${results} z ${total} zgłoszeń.`;
    if (automation?.total === total && automation.missing < missing) {
      observation = `W ${total - automation.missing} z ${total} zgłoszeń opisano pilotaż lub wdrożenie, ale tylko w ${results === 1 ? "jednym" : results} podano wynik liczbowy.`;
    }
  }
  return { skill, reason: `${observation} ${skill.description}`, total };
}
