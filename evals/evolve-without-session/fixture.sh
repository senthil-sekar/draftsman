#!/usr/bin/env bash
set -euo pipefail
mkdir -p app infra
cat > pyproject.toml <<'PYPROJECT'
[project]
name = "asset-tracker"
version = "1.0.0"
requires-python = ">=3.12"
dependencies = ["fastapi", "sqlalchemy", "psycopg[binary]"]
PYPROJECT
cat > infra/main.tf <<'TF'
provider "aws" { region = "us-east-1" }
resource "aws_db_instance" "assets" {
  engine = "postgres"
  allocated_storage = 20
}
resource "aws_ecs_service" "app" {
  name = "asset-tracker"
  launch_type = "FARGATE"
  desired_count = 1
}
TF
cat > app/main.py <<'PYTHON'
from fastapi import FastAPI
app = FastAPI(title="Asset tracker")
@app.get("/assets/{asset_id}")
def get_asset(asset_id: str):
    return {"id": asset_id}
PYTHON
cat > SYSTEM.md <<'MAP'
# Asset tracker
One FastAPI application on ECS Fargate owns asset records in PostgreSQL (RDS).
No other services or data stores. It exposes GET /assets/{asset_id}.
MAP
