<script lang="ts">
	import { Button } from "$lib/components/ui/button/index.js";
    import { PlusIcon } from "@lucide/svelte";

    import { getAppState } from "$lib/state.svelte";
    import { newPosition } from "$lib/factory";
    import RowActions from "$lib/components/row-actions.svelte";
    import DialogConfirmDelete from "$lib/components/dialog-confirm-delete.svelte";
    import type { Position } from "$lib/bindings";
    import DialogAddPosition from "./dialog-add-position.svelte";

    let appState = getAppState();

    let addDialogOpen = $state(false);

    function addPosition(name: string) {
      let position = newPosition(name);
      if (appState.selectedOrganization) {
        appState.selectedOrganization.positions.push(position);
      }
      appState.isDirty = true;
    }

    let editDialogOpen = $state(false);
    let deleteDialogOpen = $state(false);

    let editingPositionId = $state<string | null>(null);
    let deletingPositionId = $state<string | null>(null);

    function handleEdit(id: string) {
      editingPositionId = id;
      editDialogOpen = true;
    }

    function handleDelete(id: string) {
      deletingPositionId = id;
      deleteDialogOpen = true;
    }

    function deletePosition(id: string) {
      if (appState.selectedOrganization)
        appState.selectedOrganization.positions = appState.selectedOrganization.positions.filter(pos => pos.id !== id);
      appState.isDirty = true;
    }

    function getPosition(id: string): Position | undefined {
      return appState.selectedOrganization?.positions.find(pos => pos.id === id);
    }

    function getPositionName(id: string): string { return getPosition(id)?.name ?? "" }

    function handleConfirmDelete() {
      deletePosition(deletingPositionId ?? "");
      deleteDialogOpen = false;
    }

</script>

<div class="w-full px-4 space-y-4">
    <div id="page-header" class="w-full flex justify-between h-fit">
        <div>
            <div id="page-title" class="text-xl font-semibold">Positions</div>
            <div id="page-description" class="text-xs my-1">Manage your positions</div>
        </div>
        <div>
            <Button variant="outline" onclick={() => addDialogOpen = true}>
                <PlusIcon class="size-4" /> Add position
            </Button>
        </div>
    </div>
    {#if appState.selectedOrganization?.positions.length !== 0}
        <div class="space-y-2">
            {#each appState.selectedOrganization?.positions as position (position.id)}
                <div class="flex items-center justify-between rounded-md border p-3">
                    <div>
                        <div class="font-medium">{position.name}</div>
                    </div>

                    <RowActions
                        id={position.id}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </div>
            {:else}
                <div class="text-sm text-muted-foreground">
                    No positions found.
                </div>
            {/each}
        </div>
    {:else}
        <div>No positions found. Start by adding one.</div>
    {/if}

    <DialogAddPosition bind:open={addDialogOpen} onAdd={addPosition} />
    <DialogConfirmDelete
        bind:open={deleteDialogOpen}
        itemType="Position"
        itemName={() => getPositionName(deletingPositionId ?? "")}
        onConfirm={handleConfirmDelete}
    />
</div>
