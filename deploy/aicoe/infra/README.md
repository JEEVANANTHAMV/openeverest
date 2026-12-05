# AiCOE database onboarding (infra + instances)

Applied to namespace `aicoe-databases` (after `redeploy.sh` has installed OpenEverest + providers):

1. `infra.yaml` — MinIO (S3 over self-signed TLS, bucket `db-backups`) and PMM server. Replace `CHANGE_ME_MINIO`
   before applying. MinIO image comes from the internal registry; PMM runs with a root init container because
   its bundled PostgreSQL refuses a group-writable data directory (do not use `fsGroup`).
2. A `BackupStorage` (`aicoe-minio`, class `s3`, `insecureSkipVerify`) and the credentials secrets (see below).
3. `instances.yaml` — pg-prod, pg-qa, pg-gitlab, mysql-prod, mysql-qa. Daily backup, 7 days retention
   (Postgres: `time 7d`; MySQL class only supports `count`, so `count 7` on a daily schedule). Postgres
   preloads `pg_stat_statements` for query analytics (needs one Patroni restart after the first apply).
   Requests are small on purpose: the shared node is ~99% CPU-requested, limits stay generous.
4. `pmm-clients.yaml` — one `pmm-client` Deployment per instance (node + engine metrics + query analytics).
   OpenEverest's own PMM binding needs a `monitoring-pmm` extension controller that is not published, so the
   MonitoringClass stays `Pending`; the standalone clients are used instead.

Data is copied from the legacy servers read-only (pg_dump / mysqldump, big MySQL tables in resumable PK chunks);
nothing on the sources is changed.
