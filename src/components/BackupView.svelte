<script>
  import Icon from './Icon.svelte';
  import { app, backupDue, snoozeNudge, downloadBackup, shareBackup, importFile, loadStarter } from '../lib/store.svelte.js';
  import { nudgeText } from '../lib/logic.js';

  const due = $derived(backupDue());
  const hasRoutines = $derived(app.data.routines.length > 0);
</script>

<div class="view" id="view-backup" role="tabpanel" aria-labelledby="t-backup">
  <h1 class="vh">Backup</h1>

  {#if due}
    <div class="nudge" role="status">
      <Icon name="clock" size={20} />
      <div class="nt"><b>Time for a backup?</b><span>{nudgeText(app.nudge, Date.now())}</span></div>
      <div class="f">
        <button type="button" class="btn sm" onclick={downloadBackup}>Export now</button>
        <button type="button" class="btn sm" onclick={snoozeNudge}>Snooze 14 days</button>
      </div>
    </div>
  {/if}

  <section class="sec">
    <div class="rowhead"><h2>Export</h2><span class="chip">JSON · version 1</span></div>
    <p class="empty">One file holds routines, custom tasks, completion history, excused sessions and day notes. Keep it somewhere you can find it.</p>
    <div class="f">
      <button type="button" class="btn pri" onclick={downloadBackup}>Download backup</button>
      <button type="button" class="btn" onclick={shareBackup}>Share backup</button>
    </div>
  </section>

  <section class="sec">
    <div class="rowhead"><h2>Import</h2><span class="chip">Max 5 MB</span></div>
    <p class="empty">Replaces current data after confirmation. Nothing is uploaded.</p>
    <div class="f imp">
      <label class="btn pick">
        Choose file
        <input type="file" id="backup-file" accept="application/json,.json" onchange={(e) => { const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''; importFile(f); }} />
      </label>
      <span class="empty" role="status">{app.backupMsg}</span>
    </div>
  </section>

  <section class="sec">
    <div class="rowhead"><h2>Starter schedule</h2></div>
    <p class="empty">Replaces every routine with the built-in starter schedule. Custom tasks and completion history are kept.</p>
    <button type="button" class="btn" onclick={loadStarter}>{hasRoutines ? 'Restore starter schedule' : 'Load starter schedule'}</button>
  </section>
</div>

<style>
  .nudge {
    display: flex; align-items: center; gap: var(--sp-3); flex-wrap: wrap;
    margin-top: var(--sp-4); padding: var(--sp-3) var(--sp-4);
    border: var(--glass-edge); border-radius: var(--r-md); background: var(--mat-regular);
  }
  .nudge :global(svg) { color: var(--warn); flex: none; }
  .nt { flex: 1; min-width: 200px; } .nt b { display: block; font-weight: 600; } .nt span { color: var(--tx2); font-size: 13px; }
  .rowhead { display: flex; align-items: baseline; justify-content: space-between; gap: var(--sp-3); flex-wrap: wrap; margin-bottom: var(--sp-2); }
  .rowhead h2 { font-size: 15px; font-weight: 600; }
  .sec .f, .sec > .btn { margin-top: var(--sp-3); }
  .imp { gap: var(--sp-3); }
</style>
