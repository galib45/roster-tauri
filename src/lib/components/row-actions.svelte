<script lang="ts">
    import { Button } from "$lib/components/ui/button";
    import { PencilIcon, TrashIcon } from "@lucide/svelte";

    let { id, onEdit, onDelete } = $props();
</script>

<div class="flex justify-end gap-1">
    <Button
        variant="ghost"
        size="icon"
        onclick={() => onEdit(id)}
        aria-label="Edit"
    >
        <PencilIcon class="size-4" />
    </Button>

    <Button
        variant="ghost"
        size="icon"
        onclick={() => onDelete(id)}
        aria-label="Delete"
    >
        <TrashIcon class="size-4" />
    </Button>
</div>
