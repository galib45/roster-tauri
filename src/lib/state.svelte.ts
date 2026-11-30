
import { commands, type Assignment, type Project } from "$lib/bindings";
import { createContext } from "svelte";

export class AppState {
  loading = $state(false);
  saving = $state(false);
  error = $state<string | null>(null);
  isDirty = $state(false);
  closeDialogOpen = $state(false);

  project = $state<Project | null>(null);
  organizations = $derived(this.project?.organizations ?? []);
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

      this.selectedOrganizationId = loadedProject.organizations?.[0]?.id ?? null;
    } catch (e) {
      this.error = String(e);
    } finally {
      this.loading = false;
    }
  }

  async save() {
    if (this.project) {
      try {
        const project = $state.snapshot(this.project);
        console.log(JSON.stringify(project));
        await commands.saveProject(project);
        this.isDirty = false;
      } catch (e) {
        this.error = String(e);
      } finally {
        this.saving = false;
      }
    }
  }

  selectOrganization(id: string) {
    if (this.project?.organizations?.some(org => org.id === id)) {
      this.selectedOrganizationId = id;
    }
  }

  setAssignment(rosterId: string, date: string, shift_id: string, employee_ids: string[]) {
    if (!this.selectedOrganization) return;
    let roster = this.selectedOrganization.rosters.find(roster => roster.id === rosterId);
    if (!roster) return;

    const existing = roster.assignments.find(a => a.date === date && a.shift_id === shift_id);
    if (existing) {
      if (employee_ids.length === 0) {
        roster.assignments = roster.assignments.filter(a => a !== existing);
      } else {
        existing.employee_ids = employee_ids;
      }
    } else if (employee_ids.length > 0) {
      roster.assignments.push({ date, shift_id, employee_ids });
    }

    this.isDirty = true;
  }
}

export const [getAppState, setAppState] = createContext<AppState>();
