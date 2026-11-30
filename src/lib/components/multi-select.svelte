
<script lang="ts">
    import { CheckIcon, PlusIcon, XIcon } from "@lucide/svelte";
    import { Button } from "$lib/components/ui/button";
    import * as Popover from "$lib/components/ui/popover";
    import * as Command from "$lib/components/ui/command";
    import { cn } from "cn";
    import { Badge } from "./ui/badge";

    let {
        options,
        value = $bindable<string[]>([]),
        onchange,
        placeholder = "Assign employees"
    }: {
        options: { label: string; value: string }[];
        value?: string[];
        onchange?: (value: string[]) => void;
        placeholder?: string;
    } = $props();

    let open = $state(false);

    function toggleOption(option: string) {
        const next = value.includes(option)
            ? value.filter((v) => v !== option)
            : [...value, option];
        value = next;
        onchange?.(next);
    }

    function removeOption(option: string) {
        const next = value.filter((v) => v !== option);
        value = next;
        onchange?.(next);
    }
</script>

<div class="flex min-w-0 flex-wrap items-center gap-1.5">

    <!-- Selected employee chips -->
    {#each value as selectedValue (selectedValue)}
        {@const employee = options.find(
            (option) => option.value === selectedValue
        )}

        {#if employee}
            <Badge
                variant="secondary"
                class="gap-1 pl-2 pr-1"
            >
                <span>{employee.label}</span>

                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    class="size-4 rounded-full p-0
                           text-muted-foreground
                           hover:bg-destructive/15
                           hover:text-destructive"
                    aria-label="Remove {employee.label}"
                    onclick={() => removeOption(selectedValue)}
                >
                    <XIcon class="size-3" />
                </Button>
            </Badge>
        {/if}
    {/each}

    <!-- Add employee button and popover -->
    <Popover.Root bind:open>
        <Popover.Trigger>
            <Button
                type="button"
                variant="outline"
                size="icon"
                class="size-7 shrink-0 border-dashed"
                aria-label="Add employees"
                title="Add employees"
            >
                <PlusIcon class="size-4" />
            </Button>
        </Popover.Trigger>

        <Popover.Content class="w-62.5 p-0" align="start" >
            <Command.Root disableInitialScroll>
                <Command.Input placeholder="Search employees..." />

                <Command.List>
                    <Command.Empty>
                        No employees found.
                    </Command.Empty>

                    <Command.Group heading="Employees">
                        {#each options as option (option.value)}
                            <Command.Item
                                value={option.label}
                                onSelect={() => toggleOption(option.value)}
                            >
                                <CheckIcon
                                    class={cn(
                                        "mr-2 size-4",
                                        value.includes(option.value)
                                            ? "opacity-100"
                                            : "opacity-0"
                                    )}
                                />
                                {option.label}
                            </Command.Item>
                        {/each}
                    </Command.Group>
                </Command.List>
            </Command.Root>
        </Popover.Content>
    </Popover.Root>

</div>
