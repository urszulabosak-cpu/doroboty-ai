import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Search,
  Users,
} from "lucide-react";
import { BackLink } from "@/components/back-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { Stage } from "./model";
import { currentPerson, stageLabels } from "./model";
import { PageTitle } from "./shell";
import { usePrototype } from "./store";
import { EmployerComparison } from "./employer-comparison";
import {
  employerDemoApplications,
  requirementsByJob,
  type CandidatePreview,
  type SkillRequirement,
} from "./employer-candidates-data";
import { TaskSetup, TaskCriteria, TaskPreview } from "./employer-task-steps";
import {
  defaultSettings,
  makeAssessmentCriteria,
  reviewCriteria,
  scenariosFor,
  sectionLabels,
  suggestTask,
  taskFields,
  type AssessmentCriterion,
  type TaskContent,
} from "./employer-task";

type Step = "offers" | "summary" | "setup" | "criteria" | "preview" | "recipients" | "sent";
const fallbackRequirements: SkillRequirement[] = [
  {
    id: "role-signal",
    label: "Umiejętność związana z rolą",
    description: "Przykład działania opisanego w aplikacji.",
  },
  {
    id: "decision",
    label: "Decyzje i uzasadnienie",
    description: "Jak kandydat dobiera podejście do problemu.",
  },
  {
    id: "outcome",
    label: "Rezultat i pomiar",
    description: "Jak sprawdza wynik pracy.",
  },
];

function stageName(stage: Stage) {
  return stageLabels[stage];
}

function recipientCountText(count: number) {
  if (count === 1) return "1 osoba wybrana";
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;
  const usesPluralForm =
    lastDigit >= 2 && lastDigit <= 4 && !(lastTwoDigits >= 12 && lastTwoDigits <= 14);
  return usesPluralForm ? `${count} osoby wybrane` : `${count} osób wybranych`;
}

export function EmployerCandidatesPage() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState("");
  const offer = params.get("oferta");
  return <CandidatesFlow key={offer} offer={offer} query={query} setQuery={setQuery} />;
}

function CandidatesFlow({
  offer,
  query,
  setQuery,
}: {
  offer: string | null;
  query: string;
  setQuery: (value: string) => void;
}) {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const ownJobs = state.jobs.filter((job) => job.companyId === person.companyId);
  const ownJobIds = new Set(ownJobs.map((job) => job.id));
  const candidates: CandidatePreview[] = [
    ...state.applications
      .filter((application) => application.companyId === person.companyId)
      .map((application) => ({ ...application, sample: false })),
    ...employerDemoApplications
      .filter((application) => ownJobIds.has(application.jobId))
      .map((application) => ({ ...application, sample: true })),
  ];
  const groups = ownJobs
    .map((item) => ({
      job: item,
      applications: candidates.filter((application) => application.jobId === item.id),
    }))
    .filter((group) => group.applications.length > 0);
  const group = groups.find(({ job }) => job.slug === offer);
  const job = group?.job;
  const jobApplications = group?.applications ?? [];
  const [step, setStep] = useState<Step>(job ? "summary" : "offers");
  const [focusId, setFocusId] = useState("");
  const [settings, setSettings] = useState(() => defaultSettings(""));
  const [customized, setCustomized] = useState<Partial<TaskContent>>({});
  const [assessmentCriteria, setAssessmentCriteria] = useState<AssessmentCriterion[]>([]);
  const [showCriteriaToCandidate, setShowCriteriaToCandidate] = useState(true);
  const [recipientIds, setRecipientIds] = useState<string[]>([]);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const requirements = job ? (requirementsByJob[job.slug] ?? fallbackRequirements) : [];
  const focus = requirements.find((item) => item.id === focusId) ?? requirements[0];
  const scenarios = job ? scenariosFor(job) : [];
  const suggestion =
    job && focus ? suggestTask(focus, scenarios[settings.scenario], settings) : null;
  const draft = suggestion && {
    focus: focus.label,
    format: suggestion.format,
    minutes: settings.minutes,
    content: { ...suggestion.content, ...customized },
  };
  const taskText = draft
    ? [
        [job?.title, focus.label, draft.format, `${draft.minutes} min`].join(" · "),
        ...taskFields.map((field) => sectionLabels[field] + "\n" + draft.content[field]),
      ].join("\n\n")
    : "";
  const criteriaAreReady = reviewCriteria(assessmentCriteria).ready;
  const wizardSteps: Step[] = ["summary", "setup", "criteria", "preview", "recipients"];

  function saveContent(content: TaskContent) {
    if (!suggestion) return;
    const edits: Partial<TaskContent> = {};
    for (const field of taskFields) {
      if (content[field] !== suggestion.content[field]) edits[field] = content[field];
    }
    setCustomized(edits);
  }

  useEffect(() => {
    if (step !== "offers") stepHeadingRef.current?.focus();
  }, [step]);

  const visibleGroups = groups.filter((group) => {
    if (!query.trim()) return true;
    const search = query.trim().toLocaleLowerCase("pl");
    return (
      group.job.title.toLocaleLowerCase("pl").includes(search) ||
      group.applications.some((application) =>
        application.candidateName.toLocaleLowerCase("pl").includes(search),
      )
    );
  });

  function startTask(skill: SkillRequirement) {
    if (skill.id !== focusId) {
      setFocusId(skill.id);
      setSettings(defaultSettings(skill.id));
      setAssessmentCriteria(makeAssessmentCriteria(skill));
      setCustomized({});
    }
    setStep("setup");
  }

  function updateRecipient(id: string, checked: boolean) {
    setRecipientIds((current) =>
      checked ? [...new Set([...current, id])] : current.filter((item) => item !== id),
    );
  }

  function sendTask() {
    if (recipientIds.length === 0 || !taskText.trim() || !criteriaAreReady) return;
    setStep("sent");
  }

  const currentStepIndex = Math.max(0, wizardSteps.indexOf(step));

  return (
    <section className="prototype-section employer-candidates-page" data-step={step}>
      <PageTitle>{step === "sent" ? "Zadanie przygotowane" : "Kandydaci"}</PageTitle>

      {step === "offers" && (
        <>
          <p className="employer-candidates-lede">
            Przeglądaj aplikacje według oferty i sprawdź, jakie przykłady umiejętności kandydaci
            opisali przed rozmową.
          </p>
          <label className="employer-search-field">
            <span>Szukaj oferty lub kandydata</span>
            <span className="employer-search-control">
              <Search aria-hidden="true" />
              <Input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="np. AI Product Manager"
              />
            </span>
          </label>
          {visibleGroups.length ? (
            <div className="employer-offer-groups">
              {visibleGroups.map(({ job: item, applications }) => (
                <article className="prototype-panel employer-offer-group" key={item.id}>
                  <div className="employer-offer-heading">
                    <span className="employer-offer-icon" aria-hidden="true">
                      <BriefcaseBusiness />
                    </span>
                    <div className="employer-offer-heading-copy">
                      <p className="employer-overline">
                        {state.companies.find((company) => company.id === item.companyId)?.name}
                      </p>
                      <h2>{item.title}</h2>
                      <p className="employer-offer-facts">
                        {applications.length}{" "}
                        {applications.length === 1
                          ? "kandydat"
                          : applications.length < 5
                            ? "kandydatów"
                            : "kandydatów"}
                        <span aria-hidden="true">·</span>
                        {item.publicationStatus === "published"
                          ? "Oferta opublikowana"
                          : "Oferta w wersji roboczej"}
                      </p>
                    </div>
                  </div>
                  <div
                    className="employer-offer-preview"
                    aria-label={`Przykładowi kandydaci do oferty ${item.title}`}
                  >
                    {applications.slice(0, 4).map((application) =>
                      application.sample ? (
                        <span className="employer-candidate-name-chip" key={application.id}>
                          {application.candidateName}
                        </span>
                      ) : (
                        <Link
                          className="employer-candidate-name-chip"
                          key={application.id}
                          to={`/app/kandydaci/${application.id}`}
                        >
                          {application.candidateName}
                        </Link>
                      ),
                    )}
                    {applications.length > 4 && (
                      <span className="employer-candidate-name-chip employer-more-candidates">
                        +{applications.length - 4} kolejnych
                      </span>
                    )}
                  </div>
                  <div className="employer-offer-action">
                    <Link
                      className={buttonVariants({ variant: "outline" })}
                      to={`?oferta=${encodeURIComponent(item.slug)}`}
                    >
                      Zobacz kandydatów <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="prototype-panel employer-empty-state">
              <Users aria-hidden="true" />
              <h2>{groups.length ? "Nie znaleziono kandydatów" : "Brak aplikacji do ofert"}</h2>
              <p>
                {groups.length
                  ? "Zmień frazę wyszukiwania lub wyczyść pole, aby wrócić do wszystkich ofert."
                  : "Gdy kandydaci aplikują na Twoje oferty, pojawią się tutaj w osobnych grupach."}
              </p>
              {query && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus();
                  }}
                >
                  Wyczyść wyszukiwanie
                </Button>
              )}
            </div>
          )}
        </>
      )}

      {job && step !== "offers" && step !== "sent" && (
        <>
          <div className="employer-step-toolbar">
            <BackLink to="/app/kandydaci">Wróć do ofert</BackLink>
            <p>{job.title}</p>
          </div>
          <ol className="employer-task-steps" aria-label="Kroki tworzenia zadania">
            {["Kandydaci", "Zakres", "Kryteria", "Podgląd", "Odbiorcy"].map((label, index) => (
              <li key={label} aria-current={index === currentStepIndex ? "step" : undefined}>
                <span>{index + 1}</span>
                {label}
              </li>
            ))}
          </ol>
        </>
      )}

      {job && step === "summary" && (
        <EmployerComparison
          applications={jobApplications}
          requirements={requirements}
          initialFocusId={focusId}
          jobTitle={job.title}
          headingRef={stepHeadingRef}
          onContinue={startTask}
        />
      )}

      {job && draft && step === "setup" && (
        <TaskSetup
          headingRef={stepHeadingRef}
          scenarios={scenarios}
          settings={settings}
          change={(patch) => setSettings({ ...settings, ...patch })}
          draft={draft}
          customized={customized}
          restore={(field) => {
            const edits = { ...customized };
            delete edits[field];
            setCustomized(edits);
          }}
          back={() => setStep("summary")}
          next={() => setStep("criteria")}
        />
      )}

      {job && step === "criteria" && (
        <TaskCriteria
          headingRef={stepHeadingRef}
          criteria={assessmentCriteria}
          change={setAssessmentCriteria}
          back={() => setStep("setup")}
          next={() => setStep("preview")}
        />
      )}

      {job && draft && step === "preview" && (
        <TaskPreview
          headingRef={stepHeadingRef}
          draft={draft}
          save={saveContent}
          criteria={assessmentCriteria}
          visible={showCriteriaToCandidate}
          setVisible={setShowCriteriaToCandidate}
          back={() => setStep("criteria")}
          next={() => setStep("recipients")}
        />
      )}

      {job && step === "recipients" && (
        <div className="employer-flow-content">
          <div className="employer-section-heading">
            <div>
              <p className="employer-overline">Etap 5 z 5 · Jedna oferta · jedno zadanie</p>
              <h2 ref={stepHeadingRef} tabIndex={-1}>
                Wybierz kandydatów
              </h2>
              <p>Zaznaczone osoby dostaną identyczną treść. Wysyłka jest symulowana.</p>
            </div>
            <div className="employer-count-badge" role="status" aria-atomic="true">
              <Users aria-hidden="true" /> {recipientCountText(recipientIds.length)}
            </div>
          </div>
          <div className="prototype-panel employer-recipient-panel">
            <div className="employer-recipient-toolbar">
              <p>
                {job.title} · {jobApplications.length} kandydatów
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setRecipientIds(
                    recipientIds.length === jobApplications.length
                      ? []
                      : jobApplications.map((application) => application.id),
                  )
                }
              >
                {recipientIds.length === jobApplications.length
                  ? "Wyczyść wybór"
                  : "Zaznacz wszystkich"}
              </Button>
            </div>
            <ul className="employer-recipient-list">
              {jobApplications.map((application) => {
                const checked = recipientIds.includes(application.id);
                return (
                  <li key={application.id}>
                    <label className="employer-recipient-option">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(value) => updateRecipient(application.id, value === true)}
                      />
                      <span className="employer-recipient-copy">
                        <strong>{application.candidateName}</strong>
                        <span>{application.summary}</span>
                      </span>
                      <span className="employer-recipient-stage">
                        {stageName(application.stage)}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <div className="employer-actions-row">
              <Button variant="outline" onClick={() => setStep("preview")}>
                <ArrowLeft aria-hidden="true" /> Wróć do zadania
              </Button>
              <Button
                disabled={recipientIds.length === 0 || !taskText.trim() || !criteriaAreReady}
                onClick={sendTask}
              >
                Wyślij zadanie · {recipientIds.length}
              </Button>
            </div>
          </div>
        </div>
      )}

      {job && step === "sent" && (
        <div className="employer-flow-content">
          <div className="prototype-panel employer-send-confirmation">
            <span className="employer-confirmation-icon">
              <CheckCircle2 aria-hidden="true" />
            </span>
            <p className="employer-overline">Gotowe w prototypie</p>
            <h2 ref={stepHeadingRef} tabIndex={-1}>
              Zadanie przygotowane dla {recipientIds.length}{" "}
              {recipientIds.length === 1 ? "kandydata" : "kandydatów"}
            </h2>
            <p>
              To potwierdzenie jest częścią symulacji. Żadne wiadomości nie zostały wysłane poza
              prototyp.
            </p>
            <div className="employer-confirmation-details">
              <section>
                <h3>Odbiorcy</h3>
                <ul>
                  {jobApplications
                    .filter((application) => recipientIds.includes(application.id))
                    .map((application) => (
                      <li key={application.id}>{application.candidateName}</li>
                    ))}
                </ul>
              </section>
              <section>
                <h3>Wspólne zadanie · {job.title}</h3>
                <pre>{taskText}</pre>
                <h3>Wspólna rubryka oceny</h3>
                <ul>
                  {assessmentCriteria.map((criterion) => (
                    <li key={criterion.id}>
                      {criterion.name} · {criterion.weight}% — {criterion.evidence}
                    </li>
                  ))}
                </ul>
                <p className="employer-helper-text">
                  Skala 1–4 · kryteria {showCriteriaToCandidate ? "widoczne" : "niewidoczne"} dla
                  kandydatów · ocena ręczna
                </p>
              </section>
            </div>
            <div className="employer-actions-row">
              <Button variant="outline" onClick={() => setStep("recipients")}>
                <ArrowLeft aria-hidden="true" /> Zmień odbiorców
              </Button>
              <Link className={buttonVariants()} to="/app/kandydaci">
                Wróć do kandydatów
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
