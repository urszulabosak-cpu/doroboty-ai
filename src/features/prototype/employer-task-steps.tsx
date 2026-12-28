import { useRef, useState, type Ref, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock3,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip } from "@base-ui/react/tooltip";
import {
  formats,
  outputs,
  sectionLabels,
  taskFields,
  validWeight,
  reviewCriteria,
  type TaskSettings,
  type TaskContent,
  type TaskField,
  type Scenario,
  type AssessmentCriterion,
} from "./employer-task";

type Navigation = {
  headingRef: Ref<HTMLHeadingElement>;
  back: () => void;
  next: () => void;
};

function StepFrame({
  headingRef,
  title,
  hint,
  shortcut,
  back,
  backLabel,
  next,
  nextLabel,
  blocked,
  editing,
  children,
}: Navigation & {
  title: string;
  hint: string;
  shortcut?: ReactNode;
  backLabel: string;
  nextLabel: string;
  blocked?: boolean;
  editing?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="employer-flow-content employer-builder">
      <div className="employer-section-heading">
        <div>
          <h2 tabIndex={-1} ref={headingRef}>
            {title}
          </h2>
          <p>{hint}</p>
        </div>
        {shortcut}
      </div>
      {children}
      <div className="employer-actions-row employer-step-actions">
        <Button variant="outline" onClick={back} disabled={editing}>
          <ArrowLeft aria-hidden="true" />
          {backLabel}
        </Button>
        <Button onClick={next} disabled={blocked || editing}>
          {nextLabel}
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function Choices<T extends string | number>({
  name,
  legend,
  options,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="employer-choices">
      <legend>{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type Draft = {
  focus: string;
  content: TaskContent;
  format: string;
  minutes: TaskSettings["minutes"];
};

function TaskBody({
  content,
  customized,
  restore,
}: {
  content: TaskContent;
  customized?: Partial<TaskContent>;
  restore?: (field: TaskField) => void;
}) {
  return (
    <dl className="employer-draft">
      {taskFields.map((field) => (
        <div key={field}>
          <dt>{sectionLabels[field]}</dt>
          <dd>{content[field]}</dd>
          {customized?.[field] && restore && (
            <dd className="employer-custom-note">
              Twoja wersja
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  restore(field);
                  document.getElementById("sketch-title")?.focus();
                }}
                aria-label={`Przywróć propozycję dla sekcji ${sectionLabels[field]}`}
              >
                Przywróć propozycję
              </Button>
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}

function DraftMeta({ format, minutes }: Pick<Draft, "format" | "minutes">) {
  return (
    <p className="employer-draft-meta">
      <Clock3 aria-hidden="true" size={16} /> {minutes} min · {format}
    </p>
  );
}

export function TaskSetup({
  scenarios,
  settings,
  change,
  draft,
  customized,
  restore,
  ...navigation
}: Navigation & {
  scenarios: Scenario[];
  settings: TaskSettings;
  change: (updates: Partial<TaskSettings>) => void;
  draft: Draft;
  customized: Partial<TaskContent>;
  restore: (field: TaskField) => void;
}) {
  const draftHeading = useRef<HTMLHeadingElement>(null);
  return (
    <StepFrame
      {...navigation}
      title={`Zakres zadania · ${draft.focus}`}
      hint="Szkic jest gotowy. Możesz zmienić ustawienia lub od razu przejść do kryteriów."
      shortcut={
        <Button
          className="employer-jump"
          size="sm"
          variant="outline"
          onClick={() => {
            draftHeading.current?.focus({ preventScroll: true });
            draftHeading.current?.scrollIntoView({ block: "start" });
          }}
        >
          Pokaż szkic <ChevronDown aria-hidden="true" />
        </Button>
      }
      backLabel="Wróć do kandydatów"
      nextLabel="Dalej do kryteriów"
    >
      <div className="employer-builder-grid employer-setup-grid">
        <section className="prototype-panel employer-setup" aria-label="Ustawienia zadania">
          <Choices
            name="scenario"
            legend="Scenariusz zadania"
            options={scenarios.map(({ label }, value) => ({ value, label }))}
            value={settings.scenario}
            onChange={(scenario) => change({ scenario })}
          />
          <Choices
            name="output"
            legend="Co ma przygotować kandydat?"
            options={(Object.keys(outputs) as TaskSettings["output"][]).map((value) => ({
              value,
              label: outputs[value].label,
            }))}
            value={settings.output}
            onChange={(output) => change({ output })}
          />
          <Choices
            name="minutes"
            legend="Czas na wykonanie"
            options={(["30", "45", "60"] as const).map((value) => ({
              value,
              label: value + " min",
            }))}
            value={settings.minutes}
            onChange={(minutes) => change({ minutes })}
          />
          <details className="employer-disclosure">
            <summary>
              <ChevronDown aria-hidden="true" size={17} />
              Dostosuj format i dodaj szczegóły
            </summary>
            <div className="employer-extra-fields">
              <label>
                Forma odpowiedzi
                <span className="employer-format-select">
                  <select
                    value={settings.format}
                    onChange={(event) =>
                      change({ format: event.target.value as TaskSettings["format"] })
                    }
                  >
                    <option value="auto">
                      Automatycznie · {formats[outputs[settings.output].format]}
                    </option>
                    {Object.entries(formats).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={18} aria-hidden="true" />
                </span>
              </label>
              <label>
                Dodatkowy kontekst (opcjonalnie)
                <Textarea
                  rows={2}
                  value={settings.context}
                  onChange={(event) => change({ context: event.target.value })}
                />
              </label>
              <label>
                Dodatkowe wymagania (opcjonalnie)
                <Textarea
                  rows={2}
                  value={settings.expectations}
                  onChange={(event) => change({ expectations: event.target.value })}
                />
              </label>
            </div>
          </details>
        </section>
        <section className="prototype-panel employer-paper" aria-labelledby="sketch-title">
          <div className="employer-panel-heading">
            <h3 ref={draftHeading} id="sketch-title" tabIndex={-1}>
              Szkic zadania
            </h3>
            <DraftMeta {...draft} />
          </div>
          <span className="sr-only" role="status">
            Wybrano {scenarios[settings.scenario].label}, {outputs[settings.output].label},{" "}
            {draft.format}, {draft.minutes} min.
          </span>
          {Object.keys(customized).length > 0 && (
            <p className="employer-caution">
              Sekcje oznaczone „Twoja wersja” zachowują Twoje poprawki. Przywróć propozycję, aby
              znów zmieniały się automatycznie.
            </p>
          )}
          <TaskBody content={draft.content} customized={customized} restore={restore} />
        </section>
      </div>
    </StepFrame>
  );
}

function HelpTooltip({ label, children }: { label: string; children: string }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        type="button"
        className="employer-help-trigger"
        aria-label={`Wyjaśnienie — ${label}`}
      >
        <span aria-hidden="true">?</span>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="top" sideOffset={8} className="z-50">
          <Tooltip.Popup className="employer-help-tooltip">{children}</Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function ScaleGuide() {
  return (
    <details className="employer-disclosure">
      <summary>
        <ChevronDown aria-hidden="true" size={17} />
        Jak oceniać odpowiedzi w skali 1–4?
      </summary>
      <ol className="employer-scale">
        <li>
          <strong>1 · Brak przykładu</strong>Odpowiedź pomija ten element.
        </li>
        <li>
          <strong>2 · Częściowo</strong>Brakuje szczegółów lub uzasadnienia.
        </li>
        <li>
          <strong>3 · Spełnia</strong>Odpowiedź zawiera to, czego oczekujesz.
        </li>
        <li>
          <strong>4 · W pełni uzasadnia</strong>Uwzględnia też ograniczenia i konsekwencje decyzji.
        </li>
      </ol>
      <p>
        Oceń każde kryterium, pomnóż ocenę przez wagę i dodaj wyniki. Przykładowo 4 punkty przy
        wadze 25% dają 1 punkt do końcowego wyniku w skali 1–4.
      </p>
    </details>
  );
}

export function TaskCriteria({
  criteria,
  change,
  ...navigation
}: Navigation & {
  criteria: AssessmentCriterion[];
  change: (criteria: AssessmentCriterion[]) => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const { total, message, ready } = reviewCriteria(criteria);
  function update(id: string, patch: Partial<AssessmentCriterion>) {
    change(criteria.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }
  function distribute() {
    const weight = Math.floor(100 / criteria.length);
    const extra = 100 % criteria.length;
    change(
      criteria.map((item, index) => ({ ...item, weight: String(weight + Number(index < extra)) })),
    );
  }
  function add() {
    const id = crypto.randomUUID();
    change([...criteria, { id, name: "", weight: "", evidence: "" }]);
    setEditing(id);
  }
  function remove(index: number) {
    const remaining = criteria.filter((_, i) => i !== index);
    change(remaining);
    setEditing(null);
    const next = remaining[Math.min(index, remaining.length - 1)];
    requestAnimationFrame(() => document.getElementById("edit-" + next.id)?.focus());
  }
  return (
    <StepFrame
      {...navigation}
      title="Kryteria oceny"
      hint="Każdą odpowiedź ocenisz według tych samych kryteriów. Większa waga oznacza większy wpływ na wynik."
      backLabel="Wróć do zakresu"
      nextLabel="Dalej do podglądu"
      blocked={!ready}
    >
      <section className="prototype-panel employer-criteria-panel" aria-label="Wspólne kryteria">
        <div className="employer-weight-summary">
          <div role="status" aria-atomic="true">
            {total === 100 && ready && <Check size={18} aria-hidden="true" />}
            <strong>Suma wag {total}%</strong>
            {message && <span>{message}</span>}
          </div>
          <div className="employer-weight-tools">
            <Button variant="outline" size="sm" onClick={distribute}>
              Rozdziel wagi równo
            </Button>
            <HelpTooltip label="Równe wagi">
              Dzielimy 100% między wszystkie kryteria. Przy zaokrągleniu pierwsze kryteria dostają
              po dodatkowym punkcie procentowym.
            </HelpTooltip>
          </div>
        </div>
        <div className="employer-row-labels" aria-hidden="true">
          <span>Kryterium i opis dobrej odpowiedzi</span>
          <span>Waga</span>
        </div>
        <ul className="employer-criteria-list">
          {criteria.map((item, index) => {
            const open = editing === item.id;
            const name = item.name.trim() || `Kryterium ${index + 1}`;
            const missing = !item.name.trim() || !item.evidence.trim();
            return (
              <li key={item.id}>
                <div className="employer-criterion-row">
                  <div>
                    <strong>{name}</strong>
                    <p>{item.evidence.trim() || "Dodaj opis dobrej odpowiedzi."}</p>
                    {!open && missing && (
                      <p className="employer-inline-error">Uzupełnij nazwę i opis.</p>
                    )}
                  </div>
                  <label className="employer-weight">
                    <span>Waga</span>
                    <Input
                      type="text"
                      inputMode="numeric"
                      aria-describedby={
                        !validWeight(item.weight) ? "weight-error-" + item.id : undefined
                      }
                      aria-label={`Waga w procentach — ${name}`}
                      aria-invalid={!validWeight(item.weight)}
                      value={item.weight}
                      onChange={(event) => update(item.id, { weight: event.target.value })}
                    />
                    <span aria-hidden="true">%</span>
                  </label>
                  <Button
                    variant="ghost"
                    size="sm"
                    id={"edit-" + item.id}
                    aria-expanded={open}
                    aria-controls={"fields-" + item.id}
                    aria-label={`${open ? "Zwiń" : "Edytuj"} — ${name}`}
                    onClick={() => setEditing(open ? null : item.id)}
                  >
                    {open ? <ChevronUp aria-hidden="true" /> : <Pencil aria-hidden="true" />}
                    {open ? "Zwiń" : "Edytuj"}
                  </Button>
                </div>
                {!validWeight(item.weight) && (
                  <p className="employer-inline-error" id={"weight-error-" + item.id}>
                    Podaj wagę w pełnych procentach od 1 do 100.
                  </p>
                )}
                <div id={"fields-" + item.id} hidden={!open}>
                  {open && (
                    <div className="employer-criterion-fields">
                      <label>
                        Nazwa kryterium
                        <Input
                          autoFocus
                          required
                          value={item.name}
                          aria-invalid={!item.name.trim()}
                          onChange={(event) => update(item.id, { name: event.target.value })}
                        />
                      </label>
                      <label>
                        Co powinna zawierać dobra odpowiedź?
                        <Textarea
                          rows={2}
                          required
                          aria-invalid={!item.evidence.trim()}
                          value={item.evidence}
                          placeholder="Np. Porównuje czas obsługi przed zmianą i po niej."
                          onChange={(event) => update(item.id, { evidence: event.target.value })}
                        />
                      </label>
                      <div className="employer-edit-actions">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={criteria.length === 1}
                          onClick={() => remove(index)}
                        >
                          <Trash2 aria-hidden="true" />
                          Usuń kryterium
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={missing}
                          onClick={() => {
                            setEditing(null);
                            document.getElementById("edit-" + item.id)?.focus();
                          }}
                        >
                          Zakończ edycję
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="employer-criteria-tools">
          <Button size="sm" variant="outline" disabled={criteria.length >= 6} onClick={add}>
            <Plus aria-hidden="true" />
            Dodaj kryterium
          </Button>
          <span>{criteria.length} z 6</span>
        </div>
        <ScaleGuide />
        {message && <p className="employer-review-error">{message}</p>}
      </section>
    </StepFrame>
  );
}

export function TaskPreview({
  draft,
  save,
  criteria,
  visible,
  setVisible,
  ...navigation
}: Navigation & {
  draft: Draft;
  save: (content: TaskContent) => void;
  criteria: AssessmentCriterion[];
  visible: boolean;
  setVisible: (value: boolean) => void;
}) {
  const [editing, setEditing] = useState<TaskContent | null>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const empty = editing && taskFields.some((field) => !editing[field].trim());
  function close() {
    setEditing(null);
    requestAnimationFrame(() => editRef.current?.focus());
  }
  return (
    <StepFrame
      {...navigation}
      title={`Podgląd zadania · ${draft.focus}`}
      hint="Wszystkie wybrane osoby otrzymają tę samą treść. W następnym kroku wybierzesz odbiorców."
      backLabel="Wróć do kryteriów"
      nextLabel="Wybierz odbiorców"
      editing={!!editing}
    >
      <div className="employer-builder-grid">
        <section className="prototype-panel employer-paper" aria-labelledby="candidate-view">
          <div className="employer-panel-heading">
            <h3 id="candidate-view">{editing ? "Edycja zadania" : "Treść dla kandydatów"}</h3>
            {!editing && (
              <Button
                ref={editRef}
                size="sm"
                variant="outline"
                onClick={() => setEditing(draft.content)}
              >
                <Pencil aria-hidden="true" />
                Edytuj treść
              </Button>
            )}
          </div>
          <DraftMeta {...draft} />
          {editing ? (
            <form
              className="employer-extra-fields"
              onSubmit={(event) => {
                event.preventDefault();
                if (empty) return;
                save(editing);
                close();
              }}
            >
              {taskFields.map((field) => (
                <label key={field}>
                  {sectionLabels[field]}
                  <Textarea
                    required
                    autoFocus={field === "situation"}
                    rows={3}
                    value={editing[field]}
                    aria-invalid={!editing[field].trim()}
                    onChange={(event) => setEditing({ ...editing, [field]: event.target.value })}
                  />
                </label>
              ))}
              <p role="status">
                {empty
                  ? "Uzupełnij puste pola, aby zapisać zmiany."
                  : "Zapisz lub anuluj zmiany, aby przejść dalej."}
              </p>
              <div className="employer-edit-actions">
                <Button type="button" variant="outline" onClick={close}>
                  Anuluj
                </Button>
                <Button type="submit" disabled={!!empty}>
                  Zapisz zmiany
                </Button>
              </div>
            </form>
          ) : (
            <TaskBody content={draft.content} />
          )}
        </section>
        <section className="prototype-panel employer-rubric-review" aria-label="Kryteria oceny">
          <div className="employer-panel-heading">
            <h3>Kryteria oceny</h3>
            <Button size="sm" variant="ghost" disabled={!!editing} onClick={navigation.back}>
              <Pencil aria-hidden="true" />
              Edytuj kryteria
            </Button>
          </div>
          <div className="employer-visibility">
            <label className="employer-rubric-toggle">
              <Checkbox checked={visible} onCheckedChange={(value) => setVisible(value === true)} />
              Pokaż kryteria i wagi kandydatom
            </label>
            <p role="status">
              {visible
                ? "Kandydaci zobaczą poniższą listę razem z zadaniem."
                : "Tylko Ty widzisz tę listę. Kandydaci otrzymają samo zadanie."}
            </p>
          </div>
          <ul>
            {criteria.map((item) => (
              <li key={item.id}>
                <strong>{item.name}</strong>
                <strong>{item.weight}%</strong>
                <p>{item.evidence}</p>
              </li>
            ))}
          </ul>
          <p className="employer-draft-meta">Ocena ręczna · Skala 1–4</p>
        </section>
      </div>
    </StepFrame>
  );
}
