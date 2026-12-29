import { useId, useRef, useState, type Ref } from "react";
import { Link } from "react-router";
import { ArrowRight, ChevronDown, Minus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  getEvidence,
  interviewQuestions,
  recommendFocus,
  type CandidatePreview,
  type SkillEvidence,
  type SkillRequirement,
} from "./employer-candidates-data";

function CandidateProfile({ application }: { application: CandidatePreview }) {
  const name = application.candidateName;
  const label = `Zobacz profil — ${name}`;
  if (!application.sample) {
    return (
      <Link to={`/app/kandydaci/${application.id}`} aria-label={label}>
        Zobacz profil
      </Link>
    );
  }
  return (
    <Dialog>
      <DialogTrigger aria-label={label}>Zobacz profil</DialogTrigger>
      <DialogContent className="employer-profile-dialog">
        <DialogTitle>{name}</DialogTitle>
        <DialogDescription>{application.jobTitle} · Przykładowe zgłoszenie</DialogDescription>
        <h3>CV</h3>
        <p>{application.cv}</p>
        <h3>Odpowiedź w formularzu</h3>
        <p>{application.answer}</p>
      </DialogContent>
    </Dialog>
  );
}

function EvidenceCell({ evidence }: { evidence?: SkillEvidence }) {
  if (!evidence) return <span className="employer-gap">Bez analizy</span>;
  return (
    <>
      {evidence.text}
      {evidence.gap && (
        <span className="employer-gap">
          <Minus aria-hidden="true" size={14} />
          {evidence.gap}
        </span>
      )}
    </>
  );
}

function CandidateAnalysis({
  application,
  requirements,
  evidence,
}: {
  application: CandidatePreview;
  requirements: SkillRequirement[];
  evidence: Record<string, SkillEvidence>;
}) {
  const examples = requirements.filter(({ id }) => evidence[id]?.source);
  const gaps = requirements.filter(({ id }) => evidence[id]?.gap);
  return (
    <div className="employer-analysis">
      <div>
        <h4>Podsumowanie</h4>
        <p>{application.summary}</p>
      </div>
      <div>
        <h4>Mocne strony i źródła</h4>
        <ul>
          {examples.map(({ id }) => (
            <li key={id}>
              {evidence[id].text}{" "}
              <span>({evidence[id].source === "cv" ? "CV" : "odpowiedź w formularzu"})</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h4>O co zapytać na rozmowie?</h4>
        {gaps.length > 0 ? (
          gaps.map(({ id }) => (
            <p key={id}>
              <strong>{evidence[id].gap}</strong>
              {interviewQuestions[id]}
            </p>
          ))
        ) : (
          <p>
            <strong>Wkład w projekt</strong>Która decyzja należała do Ciebie i jak wpłynęła na wynik
            projektu?
          </p>
        )}
      </div>
    </div>
  );
}

function CandidateRows({
  application,
  requirements,
  selectedId,
}: {
  application: CandidatePreview;
  requirements: SkillRequirement[];
  selectedId: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const evidence = getEvidence(application);
  const hasAnalysis = evidence && requirements.some(({ id }) => evidence[id]);
  const toggleLabel = expanded ? "Ukryj analizę" : "Pokaż analizę";
  return (
    <tbody>
      <tr className="employer-comparison-row">
        <th scope="row">
          <h3>{application.candidateName}</h3>
          <div className="employer-row-actions">
            <CandidateProfile application={application} />
            {hasAnalysis && (
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                aria-label={`${toggleLabel} — ${application.candidateName}`}
                onClick={() => setExpanded(!expanded)}
              >
                {toggleLabel} <ChevronDown size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </th>
        {hasAnalysis ? (
          requirements.map(({ id, label }) => (
            <td key={id} data-selected={id === selectedId}>
              <span className="employer-card-label">{label}</span>
              <div>
                <EvidenceCell evidence={evidence[id]} />
              </div>
            </td>
          ))
        ) : (
          <td colSpan={requirements.length} className="employer-unreviewed">
            To zgłoszenie nie ma jeszcze analizy. Materiały znajdziesz w profilu.
          </td>
        )}
      </tr>
      {hasAnalysis && (
        <tr id={panelId} hidden={!expanded}>
          <td colSpan={requirements.length + 1}>
            {expanded && (
              <CandidateAnalysis
                application={application}
                requirements={requirements}
                evidence={evidence}
              />
            )}
          </td>
        </tr>
      )}
    </tbody>
  );
}

export function EmployerComparison({
  applications,
  requirements,
  initialFocusId,
  jobTitle,
  headingRef,
  onContinue,
}: {
  applications: CandidatePreview[];
  requirements: SkillRequirement[];
  initialFocusId: string;
  jobTitle: string;
  headingRef: Ref<HTMLHeadingElement>;
  onContinue: (skill: SkillRequirement) => void;
}) {
  const suggestion = recommendFocus(requirements, applications);
  const [selectedId, setSelectedId] = useState(initialFocusId);
  const selectedRadio = useRef<HTMLInputElement>(null);
  const selected =
    requirements.find(({ id }) => id === selectedId) ?? suggestion?.skill ?? requirements[0];

  return (
    <div className="employer-comparison">
      {suggestion && (
        <section
          className="prototype-panel employer-recommendation"
          aria-label="Rekomendacja dla tej oferty"
        >
          <span className="employer-focus-icon" aria-hidden="true">
            <Sparkles />
          </span>
          <div>
            <p className="employer-overline">Proponowany temat zadania</p>
            <h2 ref={headingRef} tabIndex={-1}>
              {suggestion.skill.label}
            </h2>
            <p>{suggestion.reason}</p>
            {suggestion.total < applications.length && (
              <p>
                Analiza obejmuje {suggestion.total} z {applications.length} zgłoszeń.
              </p>
            )}
          </div>
          <Button variant="outline" onClick={() => onContinue(suggestion.skill)}>
            Użyj rekomendacji <ArrowRight aria-hidden="true" />
          </Button>
        </section>
      )}

      <section
        className="prototype-panel employer-comparison-sheet"
        aria-labelledby="comparison-title"
      >
        <div className="employer-comparison-heading">
          <h2 id="comparison-title" ref={suggestion ? undefined : headingRef} tabIndex={-1}>
            Porównanie kompetencji
          </h2>
          <p id="comparison-hint">Wybierz jedną umiejętność, którą chcesz sprawdzić w zadaniu.</p>
        </div>
        <fieldset aria-describedby="comparison-hint">
          <legend className="sr-only">Obszar zadania</legend>
          <table className="employer-candidate-table">
            <caption className="sr-only">Porównanie kandydatów do oferty {jobTitle}</caption>
            <thead>
              <tr>
                <th scope="col">Kandydaci ({applications.length})</th>
                {requirements.map(({ id, label }) => (
                  <th scope="col" key={id} data-selected={id === selected.id}>
                    <label>
                      <input
                        ref={id === selected.id ? selectedRadio : undefined}
                        type="radio"
                        name="task-focus"
                        value={id}
                        checked={id === selected.id}
                        onChange={() => setSelectedId(id)}
                      />
                      {label}
                    </label>
                  </th>
                ))}
              </tr>
            </thead>
            {applications.map((application) => (
              <CandidateRows
                key={application.id}
                application={application}
                requirements={requirements}
                selectedId={selected.id}
              />
            ))}
          </table>
        </fieldset>
        <p className="employer-gap-note">
          Brak przykładu w zgłoszeniu nie oznacza braku umiejętności.
        </p>
        <div className="employer-focus-action">
          <div>
            <p className="employer-overline">Wybrany obszar zadania</p>
            <strong role="status" aria-atomic="true">
              {selected.label}
            </strong>
            <button
              type="button"
              className="employer-focus-change"
              aria-label="Zmień obszar zadania"
              onClick={() => {
                selectedRadio.current?.focus({ preventScroll: true });
                selectedRadio.current?.scrollIntoView({ block: "center" });
              }}
            >
              Zmień
            </button>
          </div>
          <Button onClick={() => onContinue(selected)}>
            Utwórz zadanie <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </section>
    </div>
  );
}
