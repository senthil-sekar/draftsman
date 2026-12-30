#!/usr/bin/env bash
set -euo pipefail
mkdir -p architecture docs/design/unrelated
cat > docs/design/unrelated/draftsman.json <<'JSON'
{"slug":"unrelated","phase":"designed","updatedAt":"2026-12-01T00:00:00Z"}
JSON
cat > architecture/pto.md <<'DESIGN'
# PTO prototype architecture
Two developers, 10 internal users, a two-month prototype, under 1 MB of test data,
best-effort availability, eventual consistency acceptable, no sensitive data or
external integrations. Only requirement: submit a request and let a manager approve it.
The current proposed design uses independently deployed microservices, Kubernetes,
Kafka streaming, event sourcing and CQRS with separate databases. No justification
for these components is given. All five are required for this proposed v1.
DESIGN
