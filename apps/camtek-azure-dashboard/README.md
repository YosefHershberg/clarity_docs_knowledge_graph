# Camtek Azure dashboard

A local, read-only view of Camtek's Azure DevOps project (AzCamtek / Falcon).

## Start
Double-click `start.cmd`. The first start installs and builds the app; after that it opens in a few seconds at
http://localhost:3141. Close the terminal window to stop it.

After changing the code, run `npm run build` once, or use `npm run dev` while working.

## Key
The app reads `AZURE_DEVOPS_TOKEN` from `Downloads\.env` in your user folder on every load. It never stores, logs or
sends the key to the browser. To use another file, set the environment variable `AZURE_ENV_FILE` to its full path.

## Safety
- Azure is live. The app only calls Azure's two query endpoints (`wiql`, `workitemsbatch`) and has no code that writes.
- The server listens on this computer only (127.0.0.1).

## What the numbers mean
- **In work:** status Active, In Progress or Reopened. Status names are used because Azure's own categories are wrong
  here (Backlog counts as "Removed").
- **Overdue:** in work, with a target date before today (Israel time).
- **Open bugs and issues:** not Resolved, Closed, Done, Completed, Removed or Rejected.
- Times use **Status since**, not "last changed", because the Clarity sync account touches most items.
- Data is kept for 5 minutes. **Refresh** reads it again from Azure.

Not shown: code, pull requests and builds (the key has no access to them), test cases, code reviews and older item types.
