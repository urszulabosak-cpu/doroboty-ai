import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { initialState, transition, type Action, type State } from "./model";
import { parseState, readState, saveState, STORAGE_KEY, type StoragePort } from "./storage";
import { reportDemoIssue } from "./diagnostics";
function browserStorage(): StoragePort | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function useStore() {
  const [loaded] = useState(() => readState(browserStorage()));
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(() => !navigator.locks);
  const access = useRef<"writer" | "reader" | "unavailable">("unavailable");
  const blocked = useRef(loaded.blocked);
  const conflicted = useRef(false);
  const saved = useRef(loaded.saved);
  const latest = useRef(state);
  useEffect(() => {
    const locks = navigator.locks;
    if (!locks) return;
    let closed = false;
    let release: (() => void) | undefined;
    // Keep storage writes synchronous once this tab has the writer lock.
    void locks
      .request(STORAGE_KEY, { ifAvailable: true }, (lock) => {
        if (closed) return;
        access.current = lock ? "writer" : "reader";
        setReady(true);
        if (lock) return new Promise<void>((resolve) => (release = resolve));
      })
      .catch(() => {
        if (!closed) setReady(true);
      });
    return () => {
      closed = true;
      access.current = "unavailable";
      release?.();
    };
  }, []);
  function flagConflict() {
    conflicted.current = true;
    reportDemoIssue("DR-CONFLICT");
    setIssue(
      "Zapis jest otwarty w innej karcie lub zmienił się od ostatniego wczytania. Wyeksportuj zmiany w ustawieniach, zamknij pozostałe karty prototypu i odśwież stronę.",
    );
  }
  function commit(next: State, replace = false) {
    latest.current = next;
    setState(next);
    setError("");
    if (conflicted.current || (blocked.current && !replace)) return;
    if (access.current === "reader") {
      flagConflict();
      return;
    }
    const storage = browserStorage();
    if (!storage || access.current !== "writer") {
      reportDemoIssue("DR-STORAGE");
      setIssue(
        "Zapis w przeglądarce jest niedostępny. Wyeksportuj zmiany w ustawieniach przed zamknięciem strony.",
      );
      return;
    }
    try {
      if (storage.getItem(STORAGE_KEY) !== saved.current) {
        flagConflict();
        return;
      }
      saved.current = saveState(storage, next);
      blocked.current = false;
      setIssue("");
    } catch (error) {
      reportDemoIssue("DR-STORAGE");
      setIssue(
        error instanceof Error && error.message.startsWith("Dane przekraczają 2 MB")
          ? error.message
          : "Nie udało się zapisać zmian w przeglądarce. Wyeksportuj dane przed zamknięciem strony.",
      );
    }
  }
  function run(action: Action) {
    try {
      commit(transition(latest.current, action));
      return true;
    } catch (e) {
      setError(
        e instanceof Error && e.name !== "ZodError"
          ? e.message
          : "Sprawdź poprawność i długość wprowadzonych danych.",
      );
      return false;
    }
  }
  function importState(raw: string) {
    try {
      const next = parseState(raw);
      commit(next, true);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);
  return {
    ready,
    state,
    issue,
    error,
    original: loaded.original,
    run,
    importState,
    clearError: () => setError(""),
    reset: () => commit(initialState(), true),
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
export function PrototypeProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  if (!store.ready) return <p role="status">Otwieranie prototypu…</p>;
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function usePrototype() {
  const store = useContext(Context);
  if (!store) throw new Error("PrototypeProvider is required");
  return store;
}
