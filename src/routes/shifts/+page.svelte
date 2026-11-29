<script lang="ts">
import { page } from "$app/state";
    import Button from "$lib/components/ui/button/button.svelte";
    import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from "@lucide/svelte";
    import DialogAddShift from "./dialog-add-shift.svelte";
    import { newShift } from "$lib/factory";
    import { getAppState } from "$lib/state.svelte";
    import RowActions from "$lib/components/row-actions.svelte";
    import type { Shift } from "$lib/bindings";
    import DialogConfirmDelete from "$lib/components/dialog-confirm-delete.svelte";

    let appState = getAppState();
    let addDialogOpen = $state(false)

    function addShift(name: string, start: string, end: string) {
      let shift = newShift(name, start, end);
      if (appState.selectedOrganization) appState.selectedOrganization.shifts.push(shift);
      appState.isDirty = true;
    }

    function moveShift(index: number, direction: -1 | 1) {
      const shifts = appState.selectedOrganization?.shifts;
      if (!shifts) return;

      const targetIndex = index + direction;

      if (targetIndex < 0 || targetIndex >= shifts.length) return;

      // Swap positions
      [shifts[index], shifts[targetIndex]] =
          [shifts[targetIndex], shifts[index]];

      appState.isDirty = true;
    }

    let editDialogOpen = $state(false);
    let deleteDialogOpen = $state(false);

    let editingShiftId = $state<string | null>(null);
    let deletingShiftId = $state<string | null>(null);

    function handleEdit(id: string) {
      editingShiftId = id;
      editDialogOpen = true;
    }

    function handleDelete(id: string) {
      deletingShiftId = id;
      deleteDialogOpen = true;
    }

    function deleteShift(id: string) {
      if (appState.selectedOrganization)
        appState.selectedOrganization.shifts = appState.selectedOrganization.shifts.filter(shift => shift.id !== id);
      appState.isDirty = true;
    }

    function getShift(id: string): Shift | undefined {
      return appState.selectedOrganization?.shifts.find(shift => shift.id === id);
    }

    function getShiftName(id: string): string { return getShift(id)?.name ?? "" }

    function handleConfirmDelete() {
      deleteShift(deletingShiftId ?? "");
      deleteDialogOpen = false;
    }

</script>
<div class="w-full px-4 space-y-4">
    <div id="page-header" class="w-full flex justify-between h-fit">
        <div>
            <div id="page-title" class="text-xl font-semibold">Shifts</div>
            <div id="page-description" class="text-xs my-1">Manage your shifts</div>
        </div>
        <div>
            <Button variant="outline" onclick={() => addDialogOpen = true}>
                <PlusIcon class="size-4" /> Add shift
            </Button>
        </div>
    </div>
    {#if appState.selectedOrganization?.shifts.length !== 0}
        <div class="space-y-2">
            {#each appState.selectedOrganization?.shifts as shift, index (shift.id)}
                <div class="flex items-center justify-between rounded-md border p-3">
                    <div>
                        <div class="font-medium">{shift.name}</div>
                        <div class="text-sm text-muted-foreground">
                            {shift.start} to {shift.end} ·
                            {shift.duration} hours
                        </div>
                    </div>
                    <div class="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            disabled={index === 0}
                            aria-label="Move shift up"
                            onclick={() => moveShift(index, -1)}
                        >
                            <ArrowUpIcon class="size-4" />
                        </Button>

                        <Button
                            variant="ghost"
                            size="icon"
                            disabled={index === appState.selectedOrganization!.shifts.length - 1}
                            aria-label="Move shift down"
                            onclick={() => moveShift(index, 1)}
                        >
                            <ArrowDownIcon class="size-4" />
                        </Button>
                        <RowActions
                            id={shift.id}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    </div>


                </div>
            {:else}
                <div class="text-sm text-muted-foreground">
                    No shifts found.
                </div>
            {/each}
        </div>
    {:else}
        <div>No shifts found. Start by adding one.</div>
    {/if}
</div>

<DialogAddShift bind:open={addDialogOpen} onAdd={addShift} />
<DialogConfirmDelete
    bind:open={deleteDialogOpen}
    itemType="Position"
    itemName={getShiftName(deletingShiftId ?? "")}
    onConfirm={handleConfirmDelete}
/>
