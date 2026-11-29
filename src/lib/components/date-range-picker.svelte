<script lang="ts">
 import CalendarIcon from "@lucide/svelte/icons/calendar";
 import {
  type DateValue,
  DateFormatter,
  getLocalTimeZone,
 } from "@internationalized/date";
 import { Button } from "$lib/components/ui/button/index.js";
 import * as Popover from "$lib/components/ui/popover/index.js";
 import RangeCalendar from "./ui/range-calendar/range-calendar.svelte";
 import type { DateRange } from "bits-ui";
 import * as Field from "$lib/components/ui/field";

 const df = new DateFormatter("en-GB", {
  dateStyle: "medium",
 });

 let { value = $bindable() }: { value?: DateRange } = $props();
</script>

<Field.Field class="w-60">
	<!-- <Field.Label for="date-picker-range">Date Picker Range</Field.Label> -->
	<Popover.Root>
		<Popover.Trigger id="date-picker-range">
			{#snippet child({ props })}
				<Button {...props} variant="outline" class="justify-start px-2.5 font-normal">
					<CalendarIcon data-icon="inline-start" />
					{#if value?.start}
						{#if value.end}
							{df.format(value.start.toDate(getLocalTimeZone()))} - {df.format(
								value.end.toDate(getLocalTimeZone())
							)}
						{:else}
							{df.format(value.start.toDate(getLocalTimeZone()))}
						{/if}
					{:else}
						<span>Pick a date range</span>
					{/if}
				</Button>
			{/snippet}
		</Popover.Trigger>
		<Popover.Content class="w-auto p-0" align="start">
			<RangeCalendar bind:value />
		</Popover.Content>
	</Popover.Root>
</Field.Field>
