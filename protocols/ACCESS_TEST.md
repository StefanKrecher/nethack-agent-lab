# Repository access test

This is a non-gameplay preflight. Existing ChatGPT GitHub access does not prove Dot access.
1. Verify account/repository and branch, read AGENTS.md and report an actual revision identifier if exposed. If the GitHub plugin cannot access the repository with write permissions, ask Stefan to grant it through GitHub App settings; don't request a token.
2. Read state/current_run.json and config/experiment.json; confirm existing status and do not reset it.
3. On the authorized branch, create state/access-test.md containing a fresh non-secret random marker, UTC timestamp and account label, using a commit message beginning "test:". If already exists, read its revision and append a new marker only.
4. Re-read from remote (not just the local buffer), verify marker and commit/revision. Do not overwrite another writer's update. An inaccessible write means fail. Keep the audit file; no destructive test required.
5. If direct GitHub connector doesn't provide writes, report the capability precisely. Cloud browser may be a fallback with legitimate sign-in; do not upload credentials or bypass controls. Separate Codex task only with new permission.
6. Report READ pass/fail, WRITE pass/fail, READBACK pass/fail, repository/branch and revision, and required user action. No game moves until the procedure passes or Stefan explicitly chooses an alternative verified persistence arrangement.

v3.1: read control files at the owner-approved main SHA; append access-test.md on runtime only. An existing initialized checkpoint must not be reset. Verify the runtime commit's CI; no main write test and no gameplay.
