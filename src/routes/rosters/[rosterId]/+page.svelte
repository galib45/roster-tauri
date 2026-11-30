<script lang="ts">
    import DateRangePicker from "$lib/components/date-range-picker.svelte";

</script>
<DateRangePicker bind:value={dateRange} />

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
