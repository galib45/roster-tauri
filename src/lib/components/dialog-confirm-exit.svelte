<script lang="ts">
	import * as Dialog from "$lib/components/ui/dialog/index.js";
	import { Button, buttonVariants } from "$lib/components/ui/button/index.js";

	let { open = $bindable(false), onSaveClick, onDiscardClick } = $props();
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-sm">
		<Dialog.Header>
			<Dialog.Title>Save Changes</Dialog.Title>
			<Dialog.Description>
				Project modified, save changes?
			</Dialog.Description>
		</Dialog.Header>

		<Dialog.Footer>
			<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
				Cancel
			</Dialog.Close>
			<Button variant="destructive" onclick={onDiscardClick}>Discard</Button>
			<Button onclick={onSaveClick}>Save changes</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
