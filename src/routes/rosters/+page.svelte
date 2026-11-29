<script lang="ts">
    import Button from "$lib/components/ui/button/button.svelte";
    import type { DateRange } from "bits-ui";
    import DateRangePicker from "$lib/components/date-range-picker.svelte";
    import { CalendarDate, toCalendarDate } from "@internationalized/date";
    import * as Table from "$lib/components/ui/table";
    import { getAppState } from "$lib/state.svelte";
    import MultiSelect from "$lib/components/multi-select.svelte";
    import * as Tabs from "$lib/components/ui/tabs";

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
</script>
<div class="w-full min-w-0 px-4 space-y-4">
    <div id="page-header" class="w-full h-fit space-y-4">
        <div>
            <div id="page-title" class="text-xl font-semibold">Roster</div>
            <div id="page-description" class="text-xs my-1">Create a new roster</div>
        </div>
        <div class="flex gap-2">
            <DateRangePicker bind:value={dateRange} />
            <!-- <Button onclick={()=>{}} disabled={!dateRange}>
                Generate Table
            </Button> -->
        </div>
    </div>

    {#if dates.length > 0}
    <Tabs.Root value="roster" class="w-full">
        <Tabs.List>
            <Tabs.Trigger value="roster">
                Roster
            </Tabs.Trigger>

            <Tabs.Trigger value="summary">
                Workload Summary
            </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="roster">
            <div class="w-full min-w-0 max-w-max rounded-lg border select-none">
                <div class="w-full overflow-x-auto">
                    <Table.Root class="w-max min-w-max">
                        <Table.Header>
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
            </div>
        </Tabs.Content>

        <Tabs.Content value="summary">
            <div class="space-y-3 max-w-max">
                <div>
                    <h3 class="text-base font-semibold">Workload Summary</h3>
                    <p class="text-xs text-muted-foreground">
                        Total assigned working hours per employee
                    </p>
                </div>

                <div class="rounded-lg border overflow-x-auto">
                    <Table.Root class="w-max min-w-max">
                        <Table.Header>
                            <Table.Row>
                                <Table.Head>Employee</Table.Head>

                                {#each shifts as shift (shift.id)}
                                    <Table.Head class="text-center px-2 py-2">{@html shift.name.split(' ').join('<br>')}</Table.Head>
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
