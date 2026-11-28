
import { commands, type Project } from "$lib/bindings";
import { createContext } from "svelte";

export class AppState {
  loading = $state(false);
  error = $state<string | null>(null);

  project = $state<Project | null>(null);
  hasOrganization = $derived((this.project?.organizations?.length ?? 0) > 0);
  selectedOrganizationId = $state<string | null>(null);
  selectedOrganization = $derived(
    this.project?.organizations?.find(
      org => org.id === this.selectedOrganizationId
    )
  );

  constructor() { }

  async load() {
    this.loading = true;
    this.error = null;

    try {
      const loadedProject = await commands.loadProject();
      this.project = loadedProject;

      if (!this.selectedOrganization) {
        this.selectedOrganizationId = loadedProject.organizations?.[0]?.id ?? null;
      }
    } catch (e) {
      this.error = String(e);
    } finally {
      this.loading = false;
    }
  }

  get organizations() {
    return this.project?.organizations ?? [];
  }

  selectOrganization(id: string) {
    if (this.project?.organizations?.some(org => org.id === id)) {
      this.selectedOrganizationId = id;
    }
  }
}

export const [getAppState, setAppState] = createContext<AppState>();
