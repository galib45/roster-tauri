<script lang="ts">
    import { buttonVariants } from "$lib/components/ui/button";
    import Button from "$lib/components/ui/button/button.svelte";
    import * as Dialog from "$lib/components/ui/dialog";
    import * as Field from "$lib/components/ui/field";
    import Input from "$lib/components/ui/input/input.svelte";
    import Label from "$lib/components/ui/label/label.svelte";

    let { open = $bindable(false), onAdd } = $props();
    let organizationName = $state("");
    function handleAdd() {
      if (!organizationName.trim()) return;
      onAdd(organizationName.trim());
      organizationName = "";
      open = false;
    }
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-sm">
		<Dialog.Header>
			<Dialog.Title>New Organization</Dialog.Title>
			<Dialog.Description>
				Create a new organization and add it to the project. <br>
				You only need to provide the name.
			</Dialog.Description>
		</Dialog.Header>
		<Field.Group>
			<Field.Field>
				<Label for="organization-name">Name</Label>
				<Input id="organization-name" name="name" bind:value={organizationName} />
			</Field.Field>
		</Field.Group>
		<Dialog.Footer>
			<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
				Cancel
			</Dialog.Close>
			<Button onclick={handleAdd} disabled={organizationName === ""}>Add</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
