# Project-scoped Unsplash launcher

## Problem

The vertical-image refresh instructions call `get-secret` directly. That bypasses the repository's declared Infisical project, environment, and path, and can silently depend on workstation-local fallback state.

## Outcome

Provide one package command that launches the existing image script through install.doctor's `infisical-workload-run`, with only `UNSPLASH_ACCESS_KEY` mapped from Infisical project `b558b4f7-c550-48c6-9d31-3fd596040dcd`, environment `prod`, path `/`.

## Scope

- Add the exact workload manifest and npm command.
- Replace direct `get-secret` instructions for this script.
- Do not change image selection or generated content.

## Acceptance

- `npm run images:vertical` delegates through `infisical-workload-run`.
- The manifest fixes project, environment, path, and the single allowed secret mapping.
- No UNSPLASH instruction invokes `get-secret` or documents an age/local fallback.
