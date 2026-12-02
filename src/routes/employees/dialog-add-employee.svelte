<script lang="ts">
    import DropdownSelector from "$lib/components/dropdown-selector.svelte";
    import { buttonVariants } from "$lib/components/ui/button";
    import Button from "$lib/components/ui/button/button.svelte";
    import * as Dialog from "$lib/components/ui/dialog";
    import * as Field from "$lib/components/ui/field";
    import Input from "$lib/components/ui/input/input.svelte";
    import Label from "$lib/components/ui/label/label.svelte";
    import { getAppState } from "$lib/state.svelte";

    let { open = $bindable(false), onAdd } = $props();
    let appState = getAppState();
    let employeeName = $state("");
    let positionId = $derived(
      (appState.selectedOrganization && appState.selectedOrganization.positions.length > 0)
      ? appState.selectedOrganization.positions[0].id
      : null
    );
    function handleAdd() {
      if (!employeeName.trim()) return;
      onAdd(employeeName.trim(), positionId);
      employeeName = "";
      open = false;
    }
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-sm">
		<Dialog.Header>
			<Dialog.Title>New Employee</Dialog.Title>
			<Dialog.Description>
				Create a new employee and add it to the organization.
			</Dialog.Description>
		</Dialog.Header>
		<Field.Group>
			<Field.Field>
				<Label for="employee-name">Name</Label>
				<Input id="employee-name" name="name" bind:value={employeeName} />
			</Field.Field>
			<Field.Field>
				<Label for="position">Position</Label>
				<DropdownSelector
				    items={appState.selectedOrganization?.positions ?? []}
					selectedId={positionId}
					onSelect={id => positionId = id}
					placeholder="Select a position"
				/>
			</Field.Field>
		</Field.Group>
		<Dialog.Footer>
			<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
				Cancel
			</Dialog.Close>
			<Button onclick={handleAdd} disabled={!employeeName.trim() || !positionId}>Add</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
