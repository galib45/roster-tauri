<script lang="ts">
	import { Button } from "$lib/components/ui/button/index.js";
    import { PlusIcon } from "@lucide/svelte";

    import { getAppState } from "$lib/state.svelte";
    import { newEmployee } from "$lib/factory";
    import RowActions from "$lib/components/row-actions.svelte";
    import DialogConfirmDelete from "$lib/components/dialog-confirm-delete.svelte";
    import type { Employee } from "$lib/bindings";
    import DialogAddEmployee from "./dialog-add-employee.svelte";

    let appState = getAppState();

    let addDialogOpen = $state(false);

    function addEmployee(name: string, position_id: string) {
      let employee = newEmployee(name, position_id);
      if (appState.selectedOrganization) {
        appState.selectedOrganization.employees.push(employee);
      }
      appState.isDirty = true;
    }

    let editDialogOpen = $state(false);
    let deleteDialogOpen = $state(false);

    let editingEmployeeId = $state<string | null>(null);
    let deletingEmployeeId = $state<string | null>(null);

    function handleEdit(id: string) {
      editingEmployeeId = id;
      editDialogOpen = true;
    }

    function handleDelete(id: string) {
      deletingEmployeeId = id;
      deleteDialogOpen = true;
    }

    function deleteEmployee(id: string) {
      if (appState.selectedOrganization)
        appState.selectedOrganization.employees = appState.selectedOrganization.employees.filter(emp => emp.id !== id);
      appState.isDirty = true;
    }

    function getEmployee(id: string): Employee | undefined {
      if (!appState.selectedOrganization) return;
      return appState.selectedOrganization.employees.find(emp => emp.id === id);
    }

    function getEmployeeName(id: string): string { return getEmployee(id)?.name ?? "" }

    function handleConfirmDelete() {
      if (!deletingEmployeeId) return;
      deleteEmployee(deletingEmployeeId ?? "");
      deletingEmployeeId = null;
      deleteDialogOpen = false;
    }

</script>

<div class="w-full px-4 space-y-4">
    <div id="page-header" class="w-full flex justify-between h-fit">
        <div>
            <div id="page-title" class="text-xl font-semibold">Employees</div>
            <div id="page-description" class="text-xs my-1">Manage your employees</div>
        </div>
        <div>
            <Button variant="outline" onclick={() => addDialogOpen = true}>
                <PlusIcon class="size-4" /> Add employee
            </Button>
        </div>
    </div>
    {#if appState.selectedOrganization && appState.selectedOrganization.employees.length !== 0}
        <div class="space-y-2">
            {#each appState.selectedOrganization.employees as employee (employee.id)}
                <div class="flex items-center justify-between rounded-md border p-3">
                    <div>
                        <div class="font-medium">{employee.name}</div>
                    </div>

                    <RowActions
                        id={employee.id}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </div>
            {:else}
                <div class="text-sm text-muted-foreground">
                    No employees found.
                </div>
            {/each}
        </div>
    {:else}
        <div>No employees found. Start by adding one.</div>
    {/if}

    <DialogAddEmployee bind:open={addDialogOpen} onAdd={addEmployee} />
    <DialogConfirmDelete
        bind:open={deleteDialogOpen}
        itemType="Employee"
        itemName={getEmployeeName(deletingEmployeeId ?? "")}
        onConfirm={handleConfirmDelete}
    />
</div>
