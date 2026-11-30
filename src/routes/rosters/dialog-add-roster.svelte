<script lang="ts">
    import DateRangePicker from "$lib/components/date-range-picker.svelte";
    import DropdownSelector from "$lib/components/dropdown-selector.svelte";
    import { buttonVariants } from "$lib/components/ui/button";
    import Button from "$lib/components/ui/button/button.svelte";
    import * as Dialog from "$lib/components/ui/dialog";
    import * as Field from "$lib/components/ui/field";
    import Input from "$lib/components/ui/input/input.svelte";
    import Label from "$lib/components/ui/label/label.svelte";
    import { newRoster } from "$lib/factory";
    import { getAppState } from "$lib/state.svelte";
    import type { DateRange } from "bits-ui";

    let { open = $bindable(false), onAdd } = $props();
    let appState = getAppState();

    let rosterName = $state("");
    let positionId = $state(
      (appState.selectedOrganization && appState.selectedOrganization.positions.length > 0)
      ? appState.selectedOrganization.positions[0].id
      : null
    );
    let dateRange = $state<DateRange | undefined>(undefined);

    function handleAdd() {
      if (!rosterName.trim() || !positionId || !dateRange || !dateRange.start || !dateRange.end) return;
      onAdd(rosterName, positionId, dateRange?.start?.toString(), dateRange?.end?.toString());
      rosterName = ""; dateRange = undefined;
      open = false;
    }

    function isValid(): boolean {
      if (!rosterName.trim()) return false;
      if (!positionId) return false;
      if (!dateRange || !dateRange.start || !dateRange.end) return false;
      return true;
    }
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-sm">
		<Dialog.Header>
			<Dialog.Title>New roster</Dialog.Title>
			<Dialog.Description>
				Create a new roster and add it to the organization.
			</Dialog.Description>
		</Dialog.Header>
		<Field.Group>
			<Field.Field>
				<Label>Name</Label>
				<Input bind:value={rosterName} />
			</Field.Field>
			<Field.Field>
				<Label>Position</Label>
				<DropdownSelector
				    items={appState.selectedOrganization?.positions ?? []}
					selectedId={positionId}
					onSelect={id => positionId = id}
					placeholder="Select a position"
				/>
			</Field.Field>
			<Field.Field>
    			<Label>Date Range</Label>
    			<DateRangePicker bind:value={dateRange} />
			</Field.Field>
		</Field.Group>
		<Dialog.Footer>
			<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
				Cancel
			</Dialog.Close>
			<Button onclick={handleAdd} disabled={!isValid()}>Add</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
