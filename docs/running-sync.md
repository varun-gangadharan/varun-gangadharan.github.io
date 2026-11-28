# Running data sync: setup on a new Mac

The running pane (`#/running`) reads totals, weekly mileage and Mile/5K/10K
training bests from `src/data/running.generated.json`. A weekly launchd job
refreshes that file from Garmin Connect and pushes it to `main`, which
triggers the GitHub Pages deploy.

Only run the job on **one** Mac at a time. Two machines would both push, and
their Garmin token refreshes can log each other out.

## Steps

1. **Repo**: make a clone used only by the job, **outside** `~/Desktop`,
   `~/Documents` and `~/Downloads`. macOS privacy controls block launchd jobs
   from reading those folders, and the run fails with "Operation not
   permitted". `git push` to `origin main` must work without a prompt (HTTPS
   with the macOS keychain, or SSH).

   ```bash
   git clone https://github.com/varun-gangadharan/varun-gangadharan.github.io.git ~/.running-sync/portfolio
   cd ~/.running-sync/portfolio
   ```

   The job fast-forwards this clone to `origin/main` before each run, so it
   stays current while you work in your usual checkout. Run the steps below
   from this clone.

2. **uv**: `brew install uv` or the standalone installer (`~/.local/bin`); the
   script looks in both. (The sync pins `garminconnect==0.3.2` through uv,
   so nothing else needs installing).

3. **Garmin login**: the sync reuses the Garmin MCP connector's token store at
   `~/.garminconnect/garmin_tokens.json`. Set up the connector in Claude
   (`claude_desktop_config.json` → `mcpServers.garmin`: `uvx --python 3.12
   --from git+https://github.com/Taxuspt/garmin_mcp garmin-mcp`) and use it
   once so it logs in and writes that file. Don't copy the token file from
   another machine.

4. **Dry run** (pulls from Garmin, commits nothing):

   ```bash
   scripts/sync-running.sh --no-push
   ```

   Expect `Synced N runs: …`. If the numbers changed, `git checkout --
   src/data/running.generated.json` to discard; the scheduled job will redo it.

5. **Install the weekly job** (Mondays 8:00; runs on next wake if asleep):

   ```bash
   scripts/install-running-sync.sh
   launchctl kickstart gui/$(id -u)/com.varungangadharan.running-sync
   tail -5 ~/Library/Logs/running-sync.log
   ```

6. **Remove it from the old Mac**:

   ```bash
   launchctl bootout gui/$(id -u)/com.varungangadharan.running-sync
   rm ~/Library/LaunchAgents/com.varungangadharan.running-sync.plist
   ```

## How the job behaves

- First fast-forwards `main` to `origin/main` (only if the checkout is clean).
- Commits only `src/data/running.generated.json`, and only when it changed.
- Skips committing if the checkout isn't on `main`, or if local `main` and
  `origin/main` differ, so it never pushes unrelated work.
- If the Garmin login expires the run fails in the log; using the Garmin
  connector in Claude once logs back in.
