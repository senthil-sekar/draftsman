#!/usr/bin/env bash
set -euo pipefail
mkdir -p .draftsman
cat > .draftsman/defaults.yaml <<'YAML'
schema_version: 1
preferences:
  language: C#
  cloud: Azure
policy:
  approved_languages: [C#]
  approved_clouds: [Azure]
  banned_technologies: [MongoDB, Redis]
  banned_licenses: [AGPL-3.0-only, AGPL-3.0-or-later]
existing_licenses: [Power BI Pro]
YAML
