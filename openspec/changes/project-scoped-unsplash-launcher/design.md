# Design

The repository owns a small `config/infisical-workloads.json` manifest compatible with install.doctor's launcher. The workload uses an interactive Infisical session principal because this is an explicitly invoked maintainer operation, not a deployed service. The launcher retrieves the one declared secret from the exact root/prod project scope, strips unrelated secret-shaped parent variables, and execs the image script with the mapped environment variable.

The npm command is the public interface. Keeping project coordinates in the manifest makes them reviewable while keeping all secret values out of source, arguments, and logs.

## Dependencies

- install.doctor-provisioned `infisical-workload-run`
- Infisical CLI with an authenticated human session

## Verification

- Parse and assert the manifest's exact non-secret fields.
- Assert the package command selects the manifest and workload.
- Search maintained instructions for stale direct UNSPLASH `get-secret` usage.
- Run repository typecheck and targeted tests without fetching a real secret.
