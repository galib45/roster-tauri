
<script lang="ts" generics="T extends { id: string; name: string }">
  import * as Sidebar from "$lib/components/ui/sidebar/index.js";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import { Check, ChevronDown } from "@lucide/svelte";

  let {
    items,
    selectedId,
    onSelect,
    placeholder = "Select an item",
    label = "Select item"
  }: {
    items: T[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    placeholder?: string;
    label?: string;
  } = $props();

  let selectedItem = $derived(
    items.find((item) => item.id === selectedId)
  );
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Sidebar.MenuButton {...props} class="border border-sidebar-border">
        <span class="flex-1 truncate text-left">
          {selectedItem?.name ?? placeholder}
        </span>
        <ChevronDown class="size-4" />
      </Sidebar.MenuButton>
    {/snippet}
  </DropdownMenu.Trigger>

  <DropdownMenu.Content align="start">
    <DropdownMenu.Group>
      <DropdownMenu.Label>{label}</DropdownMenu.Label>

      {#each items as item (item.id)}
        <DropdownMenu.Item onclick={() => onSelect(item.id)}>
          <span class="flex-1">{item.name}</span>

          {#if selectedId === item.id}
            <Check class="size-4" />
          {/if}
        </DropdownMenu.Item>
      {/each}
    </DropdownMenu.Group>
  </DropdownMenu.Content>
</DropdownMenu.Root>
