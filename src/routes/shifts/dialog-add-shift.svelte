<script lang="ts">
    import { buttonVariants } from "$lib/components/ui/button";
    import Button from "$lib/components/ui/button/button.svelte";
    import * as Dialog from "$lib/components/ui/dialog";
    import * as Field from "$lib/components/ui/field";
    import Input from "$lib/components/ui/input/input.svelte";
    import Label from "$lib/components/ui/label/label.svelte";

    let { open = $bindable(false), onAdd } = $props();
    let shiftName = $state("");
    let shiftStart = $state("");
    let shiftEnd = $state("");

    function handleAdd() {
      if (!shiftName.trim() || !shiftStart.trim() || !shiftEnd.trim()) return;
      onAdd(shiftName.trim(), shiftStart.trim(), shiftEnd.trim());
      shiftName = ""; shiftStart = ""; shiftEnd = "";
      open = false;
    }
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-sm">
		<Dialog.Header>
			<Dialog.Title>New Shift</Dialog.Title>
			<Dialog.Description>
				Create a new shift and add it to the organization.
			</Dialog.Description>
		</Dialog.Header>
		<Field.Group>
			<Field.Field>
				<Label for="shift-name">Name</Label>
				<Input id="shift-name" name="name" bind:value={shiftName} />
			</Field.Field>
			<div class="flex gap-4">
    			<Field.Field>
    				<Label for="start">Start</Label>
    				<Input id="start" name="start" type="time" bind:value={shiftStart} />
    			</Field.Field>
    			<Field.Field>
    				<Label for="end">End</Label>
    				<Input id="end" name="end" type="time" bind:value={shiftEnd} />
    			</Field.Field>
			</div>
		</Field.Group>
		<Dialog.Footer>
			<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
				Cancel
			</Dialog.Close>
			<Button onclick={handleAdd} disabled={!shiftName.trim() || !shiftStart.trim() || !shiftEnd.trim()}>Add</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
