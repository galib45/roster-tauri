<script lang="ts">
    import * as Dialog from "$lib/components/ui/dialog/index.js";
	import * as Field from "$lib/components/ui/field/index.js";
	import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import { Label } from "$lib/components/ui/label/index.js";
    import { PlusIcon } from "@lucide/svelte";

    import { getAppState } from "$lib/state.svelte";
    import { newOrganization } from "$lib/factory";
    import RowActions from "$lib/components/row-actions.svelte";
    import DialogAddOrganization from "./dialog-add-organization.svelte";
    import DialogConfirmDelete from "$lib/components/dialog-confirm-delete.svelte";
    import type { Organization } from "$lib/bindings";

    let appState = getAppState();

    let dialogOpen = $state(false);

    function addOrganization(name: string) {
      let organization = newOrganization(name);
      if (appState.project) {
        appState.project.organizations = [
          ...appState.project.organizations,
          organization,
        ];
      }
      appState.selectedOrganizationId ??= organization.id;
      appState.isDirty = true;
    }

    let editDialogOpen = $state(false);
    let deleteDialogOpen = $state(false);

    let editingOrganizationId = $state<string | null>(null);
    let deletingOrganizationId = $state<string | null>(null);

    function handleEdit(id: string) {
      editingOrganizationId = id;
      editDialogOpen = true;
    }

    function handleDelete(id: string) {
      deletingOrganizationId = id;
      deleteDialogOpen = true;
    }

    function deleteOrgnization(id: string) {
      if (appState.project) appState.project.organizations = appState.organizations.filter(org => org.id !== id);
      if (appState.selectedOrganizationId === id) {
        appState.selectedOrganizationId = appState.hasOrganization ? appState.organizations?.[0].id : null;
      }
      appState.isDirty = true;
    }

    function getOrganization(id: string): Organization | undefined {
      return appState.organizations.find(org => org.id === id);
    }

    function getOrganizationName(id: string): string { return getOrganization(id)?.name ?? "" }

    function handleConfirmDelete() {
      if (!deletingOrganizationId) return;
      deleteOrgnization(deletingOrganizationId);
      deletingOrganizationId = null;
      deleteDialogOpen = false;
    }

</script>

<div class="w-full px-4 space-y-4">
    <div id="page-header" class="w-full flex justify-between h-fit">
        <div>
            <div id="page-title" class="text-xl font-semibold">Organizations</div>
            <div id="page-description" class="text-xs my-1">Manage your organizations</div>
        </div>
        <div>
            <Button variant="outline" onclick={() => dialogOpen = true}>
                <PlusIcon class="size-4" /> Add organization
            </Button>
        </div>
    </div>
    {#if appState.hasOrganization}
        <div class="space-y-2">
            {#each appState.organizations as organization (organization.id)}
                <div class="flex items-center justify-between rounded-md border p-3">
                    <div>
                        <div class="font-medium">{organization.name}</div>
                        <div class="text-sm text-muted-foreground">
                            {organization.positions.length} positions ·
                            {organization.employees.length} employees ·
                            {organization.shifts.length} shifts ·
                            {organization.roster_templates.length} roster templates
                        </div>
                    </div>

                    <RowActions
                        id={organization.id}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </div>
            {:else}
                <div class="text-sm text-muted-foreground">
                    No organizations found.
                </div>
            {/each}
        </div>
    {:else}
        <div>No organizations found. Start by adding one.</div>
    {/if}

    <DialogAddOrganization bind:open={dialogOpen} onAdd={addOrganization} />
    <DialogConfirmDelete
        bind:open={deleteDialogOpen}
        itemType="Organization"
        itemName={getOrganizationName(deletingOrganizationId ?? "")}
        onConfirm={handleConfirmDelete}
    />
</div>
