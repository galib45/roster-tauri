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

    let dateRange = $state<DateRange | undefined>({start: new CalendarDate(2026, 12, 1), end: new CalendarDate(2026, 12, 5)})
    let dates = $derived.by(generateDates);
    let appState = getAppState();
    let shifts = $derived(appState.selectedOrganization ? appState.selectedOrganization?.shifts ?? [] : [])
    let employees = $derived(appState.selectedOrganization ? appState.selectedOrganization?.employees ?? [] : [])
    const employeeOptions = $derived(employees.map((employee) => ({
        label: employee.name,
        value: employee.id,
    })));
    const employeeHourSummary = $derived(
        employees.map((employee) => {
            let totalHours = 0;
            let shiftCounts: Record<string, number> = {};

            for (const date of dates) {
                for (const shift of shifts) {
                    const assignedEmployees = getAssignment(
                        date.toString(),
                        shift.id
                    );

                    if (assignedEmployees.includes(employee.id)) {
                        totalHours += shift.duration ?? 0;
                        shiftCounts[shift.id] =
                            (shiftCounts[shift.id] ?? 0) + 1;
                    }
                }
            }

            return {
                id: employee.id,
                name: employee.name,
                totalHours,
                shiftCounts,
            };
        })
    );

    let assignments = $state<Record<string, Record<string, string[]>>>({});
    function getAssignment(date: string, shiftId: string): string[] {
        return assignments[date]?.[shiftId] ?? [];
    }

    function setAssignment(
        date: string,
        shiftId: string,
        employeeIds: string[]
    ) {
        assignments[date] ??= {};
        assignments[date][shiftId] = employeeIds;
    }

    function generateDates() {
      if (!dateRange) return [];
      if (!dateRange.start || !dateRange.end) return [];

      let dates: CalendarDate[] = [];
      let current = dateRange.start;

      while(current.compare(dateRange.end) <= 0) {
        dates.push(toCalendarDate(current));
        current = current.add({days: 1});
      }
      return dates;
    }

    let addDialogOpen = $state(false);
    function addRoster(name: string, position_id: string, start: string, end: string) {
      let roster = newRoster(name, position_id, start, end);
      if (appState.selectedOrganization) {
        appState.selectedOrganization.rosters.push(roster);
      }
      appState.isDirty = true;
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

                    <!-- <RowActions
                        id={employee.id}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    /> -->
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
