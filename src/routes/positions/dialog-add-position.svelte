<script lang="ts">
    import { buttonVariants } from "$lib/components/ui/button";
    import Button from "$lib/components/ui/button/button.svelte";
    import * as Dialog from "$lib/components/ui/dialog";
    import * as Field from "$lib/components/ui/field";
    import Input from "$lib/components/ui/input/input.svelte";
    import Label from "$lib/components/ui/label/label.svelte";

    let { open = $bindable(false), onAdd } = $props();
    let positionName = $state("");
    function handleAdd() {
      if (!positionName.trim()) return;
      onAdd(positionName.trim());
      positionName = "";
      open = false;
    }
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-sm">
		<Dialog.Header>
			<Dialog.Title>New Position</Dialog.Title>
			<Dialog.Description>
				Create a new position and add it to the organization. <br>
				You only need to provide the name.
			</Dialog.Description>
		</Dialog.Header>
		<Field.Group>
			<Field.Field>
				<Label for="position-name">Name</Label>
				<Input id="position-name" name="name" bind:value={positionName} />
			</Field.Field>
		</Field.Group>
		<Dialog.Footer>
			<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
				Cancel
			</Dialog.Close>
			<Button onclick={handleAdd} disabled={positionName === ""}>Add</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
