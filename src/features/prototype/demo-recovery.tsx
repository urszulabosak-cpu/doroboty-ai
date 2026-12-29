import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export class DemoRecovery extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="prototype-section">
        <div className="page-heading">
          <h1>Nie udało się otworzyć prototypu</h1>
        </div>
        <section className="prototype-panel prototype-form">
          <p role="alert">
            Spróbuj wczytać stronę ponownie. Jeśli problem wróci, podaj prowadzącemu kod DR-RENDER.
          </p>
          <Button onClick={() => window.location.reload()}>Wczytaj ponownie</Button>
        </section>
      </main>
    );
  }
}
