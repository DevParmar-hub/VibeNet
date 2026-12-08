@"
# Benchmarks

Machine: <your CPU / RAM>. Data: 10,000 users, 100,000 posts. Bench users (seed_user_0 to 9) follow 500 accounts each, all other users follow 50. Load: k6 ramps to 50 virtual users over 80 seconds, no think time.

## Feed, query-on-read (baseline)
| scope     | followed/user | req/s | avg ms | p95 ms | max ms | failed |
|-----------|---------------|-------|--------|--------|--------|--------|
| following | 500           | 297   | 84.6   | 207    | 446    | 0%     |
| all       | n/a           | 400   | 62.9   | 137    | 476    | 0%     |
| following | 5000          |       |        |        |        |        |

Notes:
- Single runs on one laptop; k6, the API and MongoDB share the same CPU, so compare scopes, not absolute values.
- At this scale the plain query is already fast (both p95 well under the 500 ms threshold, 0% failures).
- The 5,000-follows row is still to be measured; it decides whether Redis timelines are worth building.
"@ | Set-Content docs\benchmarks.md -Encoding utf8