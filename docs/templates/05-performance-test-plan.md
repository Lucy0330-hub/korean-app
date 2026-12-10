# Performance Test Plan: [Release / API name]

| Field | Value |
|---|---|
| Epic / Story | KOR-___ |
| Author | |
| Tools | JMeter (API), Lighthouse CI (frontend), Grafana + InfluxDB (monitoring) |
| Last updated | YYYY-MM-DD |

---

## 1. Objective
_What question should this test answer? Example: Does the SRS review API keep p95 < 500 ms with 50 concurrent learners?_

## 2. Scope

| Endpoint / page | Method | Notes |
|---|---|---|
| `/api/cards/due` | GET | Fetch cards due for review |
| `/api/reviews` | POST | Save a review result |
| `/api/ai/correct` | POST | **Pointed at the mock**, never the real AI |
| | | |

## 3. Environment
- **Local only** or a GitHub Actions runner: `next build && next start` + `supabase start`
- **Never** load test Vercel, Supabase cloud or the AI API
- Load generator machine specs (CPU, RAM):
- `AI_PROVIDER=mock`

## 4. Test types

| Type | Virtual users | Ramp-up | Duration | When |
|---|---|---|---|---|
| Smoke | 5 | 10 s | 30 s | Every PR |
| Load | 50 | 2 min | 10 min | Nightly |
| Stress | 50 → 300 (stepped) | 50 users / 2 min | Until failure | Manual |
| Spike | 10 → 200 → 10 | Instant | 5 min | Manual |
| Soak | 30 | 2 min | 1 h | Manual |

## 5. Workload model

| Action | Share | Think time |
|---|---|---|
| Open review page + fetch cards | 50% | 2–5 s |
| Submit review result | 40% | 1–3 s |
| AI sentence correction (mocked) | 10% | 5–10 s |

## 6. Thresholds (SLA)

| Metric | Threshold |
|---|---|
| Response time p95 | < 500 ms |
| Response time p99 | < 1000 ms |
| Error rate | < 1% |
| Throughput | ≥ ___ req/s |
| Lighthouse Performance | ≥ 85 |
| LCP | < 2.5 s |

## 7. Test data
- Number of test users: ___ (created by `seed.ts`)
- JMeter CSV file: `tests/perf/data/users.csv` (no real personal data)

## 8. JMeter configuration
- Test plan file: `tests/perf/api-load.jmx`
- Thread Group: Concurrency / Stepping Thread Group (Custom Thread Groups plugin)
- Base URL via property: `${__P(BASE_URL)}`
- Run command:
  ```bash
  jmeter -n -t tests/perf/api-load.jmx -JBASE_URL=http://localhost:3000 -l results.jtl -e -o reports/perf
  ```
- Backend Listener → InfluxDB → Grafana for real-time dashboards

## 9. Monitoring during the run
- Grafana: response time, throughput, errors
- Local Supabase Studio → Query Performance: slow queries
- Activity Monitor / `docker stats`: CPU, RAM

## 10. Results

| Run | Date | Type | Users | p95 (ms) | p99 (ms) | Errors (%) | Throughput (req/s) | Pass? |
|---|---|---|---|---|---|---|---|---|
| #1 | | | | | | | | |

HTML report link:

## 11. Analysis and recommendations
- Bottlenecks found:
- Root cause (missing index, N+1 queries, ...):
- Follow-up actions (create Jira issues):
