<script lang="ts">
  import './layout.css';
  import { ModeWatcher } from "mode-watcher";
  import * as Sidebar from "$lib/components/ui/sidebar/index.js";
  import AppSidebar from "$lib/components/app-sidebar.svelte";

  import { AppState, setAppState } from "$lib/state.svelte";
  import { onMount } from 'svelte';
  import { Button } from '$lib/components/ui/button';
  import { getCurrentWindow } from '@tauri-apps/api/window';
    import DialogConfirmExit from '$lib/components/dialog-confirm-exit.svelte';

  let appState = new AppState;
  setAppState(appState);
  onMount(() => {
     appState.load();

     let unlisten: (() => void) | undefined
     let disposed = false;

     getCurrentWindow().onCloseRequested(event => {
       console.log(event, appState.isDirty);
       if (appState.isDirty) {
        event.preventDefault();
        appState.closeDialogOpen = true;
      }
    }).then(fn => {
      if (disposed) fn();
      else unlisten = fn;
    });

     return () => {
       disposed = true;
       unlisten?.();
     }
  });

  function onSaveClick() {
    appState.save().then(() => {
      if (appState.savingError == null) {
        appState.closeDialogOpen = false;
        getCurrentWindow().destroy();
      }
    }).catch(e => {
      console.log(e);
    })
  }

  function onDiscardClick() {
    appState.closeDialogOpen = false;
    getCurrentWindow().destroy();
  }

  const { children } = $props();
</script>

<ModeWatcher />
<Sidebar.Provider>
 <AppSidebar />
 <main class="flex h-svh min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background py-4">
    <!-- <Sidebar.Trigger class="fixed left-(--sidebar-width) top-0 z-50 rounded-r-md border border-l-0 bg-background/90 shadow-md backdrop-blur-md" /> -->
    {#if appState.loading}
        <p>Loading project...</p>
    {:else if appState.loadingError}
        <div class="text-center w-full space-y-2">
            <p class="text-destructive">Error loading the project: {appState.loadingError}</p>
            <Button onclick={appState.load}>Retry</Button>
        </div>
    {:else if appState.savingError}
        <div class="text-center w-full space-y-2">
            <p class="text-destructive">Error saving the project: {appState.savingError}</p>
            <Button onclick={appState.save}>Retry</Button>
        </div>
    {:else}
        <div class="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
            {@render children?.()}
        </div>
    {/if}
 </main>
</Sidebar.Provider>
<DialogConfirmExit bind:open={appState.closeDialogOpen} onSaveClick={onSaveClick} onDiscardClick={onDiscardClick} />
