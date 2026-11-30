<script lang="ts">
    import Button from "$lib/components/ui/button/button.svelte";
    import type { DateRange } from "bits-ui";
    import DateRangePicker from "$lib/components/date-range-picker.svelte";
    import { CalendarDate, toCalendarDate } from "@internationalized/date";
    import * as Table from "$lib/components/ui/table";
    import { getAppState } from "$lib/state.svelte";
    import MultiSelect from "$lib/components/multi-select.svelte";
    import * as Tabs from "$lib/components/ui/tabs";
    import { PlusIcon } from "@lucide/svelte";
    import DialogAddRoster from "./dialog-add-roster.svelte";
    import { newRoster } from "$lib/factory";
    import RowActions from "$lib/components/row-actions.svelte";
    import type { Roster } from "$lib/bindings";
    import DialogConfirmDelete from "$lib/components/dialog-confirm-delete.svelte";
    import { goto } from "$app/navigation";

    let appState = getAppState();
    let addDialogOpen = $state(false);
    function addRoster(name: string, position_id: string, start: string, end: string) {
      let roster = newRoster(name, position_id, start, end);
      if (appState.selectedOrganization) {
        appState.selectedOrganization.rosters.push(roster);
      }
      appState.isDirty = true;
    }

    let deleteDialogOpen = $state(false);

    let editingRosterId = $state<string | null>(null);
    let deletingRosterId = $state<string | null>(null);

    function handleEdit(id: string) {
      editingRosterId = id;
      goto(`/rosters/${editingRosterId}`)
    }

    function handleDelete(id: string) {
      deletingRosterId = id;
      deleteDialogOpen = true;
    }

    function deleteRoster(id: string) {
      if (appState.selectedOrganization)
        appState.selectedOrganization.rosters = appState.selectedOrganization.rosters.filter(roster => roster.id !== id);
      appState.isDirty = true;
    }

    function getRoster(id: string): Roster | undefined {
      if (!appState.selectedOrganization) return;
      return appState.selectedOrganization.rosters.find(roster => roster.id === id);
    }

    function getRosterName(id: string): string { return getRoster(id)?.name ?? "" }

    function handleConfirmDelete() {
      if (!deletingRosterId) return;
      deleteRoster(deletingRosterId ?? "");
      deletingRosterId = null;
      deleteDialogOpen = false;
    }
</script>
<div class="w-full min-w-0 px-4 space-y-4">
    <div id="page-header" class="w-full flex justify-between h-fit">
        <div>
            <div id="page-title" class="text-xl font-semibold">Rosters</div>
            <div id="page-description" class="text-xs my-1">Manage your rosters</div>
        </div>
        <div>
            <Button variant="outline" onclick={() => addDialogOpen = true}>
                <PlusIcon class="size-4" /> Add roster
            </Button>
        </div>
    </div>
    {#if appState.selectedOrganization && appState.selectedOrganization.rosters.length !== 0}
        <div class="space-y-2">
            {#each appState.selectedOrganization.rosters as roster (roster.id)}
                <div class="flex items-center justify-between rounded-md border p-3">
                    <div>
                        <div class="font-medium">{roster.name}</div>
                    </div>

                    <RowActions
                        id={roster.id}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </div>
            {:else}
                <div class="text-sm text-muted-foreground">
                    No rosters found.
                </div>
            {/each}
        </div>
    {:else}
        <div>No rosters found. Start by adding one.</div>
    {/if}
</div>
<DialogAddRoster bind:open={addDialogOpen} onAdd={addRoster}/>
<DialogConfirmDelete
    bind:open={deleteDialogOpen}
    itemType="Roster"
    itemName={getRosterName(deletingRosterId ?? "")}
    onConfirm={handleConfirmDelete}
/>
