<script lang="ts">
    import { page } from "$app/state";
    import DateRangePicker from "$lib/components/date-range-picker.svelte";
    import MultiSelect from "$lib/components/multi-select.svelte";
    import Button from "$lib/components/ui/button/button.svelte";
    import * as Table from "$lib/components/ui/table";
    import * as Tabs from "$lib/components/ui/tabs";
    import { getAppState } from "$lib/state.svelte";
    import { parseDate, toCalendarDate, type CalendarDate } from "@internationalized/date";
    import type { DateRange } from "bits-ui";

    let appState = getAppState();
    let rosterId = $derived(page.params.rosterId);
    let roster = $derived(appState.selectedOrganization?.rosters.find(roster => roster.id === rosterId))

    let dateRange = $derived.by(() => {
      if (!roster || !roster.start || !roster.end) return;
      return {
        start: parseDate(roster.start),
        end: parseDate(roster.end)
      };
    });
    let dates = $derived.by(generateDates);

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

    let shifts = $derived(appState.selectedOrganization ? appState.selectedOrganization?.shifts ?? [] : [])
    let employees = $derived(appState.selectedOrganization ? appState.selectedOrganization?.employees.filter(emp => emp.position_id === roster?.position_id) ?? [] : [])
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

    // let assignments = $state<Record<string, Record<string, string[]>>>({});
    let assignments = $derived(roster?.assignments);
    function getAssignment(date: string, shiftId: string): string[] {
        // return assignments[date]?.[shiftId] ?? [];
        if (!assignments) return [];
        return assignments.find(asn => asn.date === date && asn.shift_id === shiftId)?.employee_ids ?? [];
    }

    function setAssignment(
        date: string,
        shiftId: string,
        employeeIds: string[]
    ) {
        // assignments[date] ??= {};
        // assignments[date][shiftId] = employeeIds;
        if (!rosterId) return;
        appState.setAssignment(rosterId, date, shiftId, employeeIds);
    }

</script>
<!-- <DateRangePicker bind:value={dateRange} /> -->
<div class="flex h-full min-h-0 w-full flex-col px-4">
    {#if roster}
    <div id="page-header" class="w-full flex justify-between h-fit pb-2">
        <div class="space-y-1">
            <div id="page-title" class="text-xl font-semibold">{roster.name}</div>
            <div id="page-title" class="text-muted-foreground">
                {appState.selectedOrganization?.positions.find(pos => pos.id === roster.position_id)?.name}
            </div>
            <div id="page-description" class="text-xs my-1">
                {parseDate(roster.start).toDate("UTC").toLocaleDateString("en-GB", {
                  dateStyle: "medium",
                  timeZone: "UTC"
                })}
                -
                {parseDate(roster.end).toDate("UTC").toLocaleDateString("en-GB", {
                  dateStyle: "medium",
                  timeZone: "UTC"
                })}
            </div>
        </div>
        <!-- <div>
            <Button onclick={() => {}}>
                Save roster
            </Button>
        </div> -->
    </div>
    {/if}
    {#if dates.length > 0}
    <Tabs.Root value="roster" class="flex min-h-0 w-full flex-1 flex-col">
        <Tabs.List class="shrink-0">
            <Tabs.Trigger value="roster">
                Roster
            </Tabs.Trigger>

            <Tabs.Trigger value="summary">
                Workload Summary
            </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="roster" class="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div
                    class="flex min-h-0 w-fit max-w-full flex-col overflow-hidden rounded-lg border select-none
                           *:data-[slot=table-container]:min-h-0
                           *:data-[slot=table-container]:flex-1
                           *:data-[slot=table-container]:overflow-auto"
                >
                <Table.Root class="w-max min-w-max">
                    <Table.Header class="sticky top-0 z-10 bg-background">
                        <Table.Row>
                            <Table.Head class="whitespace-nowrap px-2 py-2">Date</Table.Head>
                            <Table.Head class="whitespace-nowrap px-2 py-2">Weekday</Table.Head>

                            {#each shifts as shift (shift.id)}
                                <Table.Head class="whitespace-nowrap px-4 py-2">
                                    <div class="flex items-center justify-between gap-2">
                                        <div class="flex items-center gap-2">
                                            <span>{shift.name}</span>
                                        </div>
                                    </div>
                                </Table.Head>
                            {/each}
                        </Table.Row>
                    </Table.Header>

                    <Table.Body>
                        {#each dates as date}
                            <Table.Row>
                                <Table.Cell class="font-medium whitespace-nowrap px-2 py-2">
                                    {date.toDate("UTC").toLocaleDateString("en-GB", {
                                        dateStyle: "medium",
                                        timeZone: "UTC"
                                    })}
                                </Table.Cell>

                                <Table.Cell class="text-muted-foreground whitespace-nowrap px-2 py-2">
                                    {date.toDate("UTC").toLocaleDateString("en-US", {
                                        weekday: "long",
                                        timeZone: "UTC"
                                    })}
                                </Table.Cell>

                                {#each shifts as shift (shift.id)}
                                    <Table.Cell class="whitespace-nowrap px-4 py-2">
                                        <MultiSelect
                                            options={employeeOptions}
                                            value={getAssignment(date.toString(), shift.id)}
                                            onchange={(value) => setAssignment(date.toString(), shift.id, value)}
                                        />
                                    </Table.Cell>
                                {/each}

                            </Table.Row>
                        {/each}
                    </Table.Body>
                </Table.Root>
            </div>
        </Tabs.Content>

        <Tabs.Content value="summary" class="min-h-0 flex-1 overflow-auto">
            <div class="space-y-3 max-w-max">
                <div class="rounded-lg border overflow-x-auto">
                    <Table.Root class="w-max min-w-max">
                        <Table.Header>
                            <Table.Row>
                                <Table.Head>Employee</Table.Head>

                                {#each shifts as shift (shift.id)}
                                    <Table.Head class="text-center px-2 py-2">
                                        {#each shift.name.split(' ') as word}<span class="block">{word}</span>{/each}
                                    </Table.Head>
                                {/each}

                                <Table.Head class="text-right px-2 py-2">
                                    Total Hours
                                </Table.Head>
                            </Table.Row>
                        </Table.Header>

                        <Table.Body>
                            {#each employeeHourSummary as employee (employee.id)}
                                <Table.Row>
                                    <Table.Cell class="font-medium">
                                        {employee.name}
                                    </Table.Cell>

                                    {#each shifts as shift (shift.id)}
                                        <Table.Cell class="text-center">
                                            {employee.shiftCounts[shift.id] ?? 0}
                                        </Table.Cell>
                                    {/each}

                                    <Table.Cell class="text-right font-semibold">
                                        {employee.totalHours} h
                                    </Table.Cell>
                                </Table.Row>
                            {/each}
                        </Table.Body>
                    </Table.Root>
                </div>
            </div>
        </Tabs.Content>
    </Tabs.Root>
    {/if}
</div>
