# Evaluation results

- Model: `gemini-3.5-flash-lite`
- Date: 2026-12-26
- 20 resume/job pairs x 3 repeats = 60 runs, up to 3 attempts each, 1 at a time

| Measure | Result |
|---|---|
| Runs that produced a valid report (after retries) | 100.0% |
| Runs that worked on the first try | 93.3% |
| Average attempts per run | 1.08 |
| Time per report: median / 95th percentile / slowest | 4.3 s / 10.0 s / 14.1 s |
| Tokens per report (input / output) | 547 / 1,082 |
| Cost per report | $0.00447 |
| Score change when the same input is run again (std. deviation, points): average / median / worst | 0.7 / 0.0 / 5.8 |
| "Strong fit" pairs scoring at least 65 | 3 of 3 |
| "Weak fit" pairs scoring at most 40 | 9 of 9 |
| A strong-fit job scores higher than a weak-fit job for the same resume | 4 of 4 comparisons |

## Score for every pair

| Resume | Job | Expected fit | Mean score | Std. dev. | Min - max |
|---|---|---|---|---|---|
| backend | backend | strong | 87.0 | 1.7 | 85 - 88 |
| backend | frontend | partial | 35.0 | 0.0 | 35 - 35 |
| backend | ml | partial | 35.0 | 0.0 | 35 - 35 |
| backend | devops | partial | 45.0 | 0.0 | 45 - 45 |
| frontend | backend | partial | 38.3 | 5.8 | 35 - 45 |
| frontend | frontend | strong | 88.7 | 1.2 | 88 - 90 |
| frontend | ml | weak | 15.0 | 0.0 | 15 - 15 |
| frontend | devops | weak | 25.0 | 0.0 | 25 - 25 |
| ml | backend | partial | 41.7 | 5.8 | 35 - 45 |
| ml | frontend | weak | 15.0 | 0.0 | 15 - 15 |
| ml | ml | strong | 88.0 | 0.0 | 88 - 88 |
| ml | devops | weak | 35.0 | 0.0 | 35 - 35 |
| fullstack | backend | partial | 85.0 | 0.0 | 85 - 85 |
| fullstack | frontend | partial | 75.0 | 0.0 | 75 - 75 |
| fullstack | ml | weak | 35.0 | 0.0 | 35 - 35 |
| fullstack | devops | partial | 45.0 | 0.0 | 45 - 45 |
| nontech | backend | weak | 15.0 | 0.0 | 15 - 15 |
| nontech | frontend | weak | 25.0 | 0.0 | 25 - 25 |
| nontech | ml | weak | 25.0 | 0.0 | 25 - 25 |
| nontech | devops | weak | 15.0 | 0.0 | 15 - 15 |

## How to read this

- The 5 resumes and 4 job descriptions are made-up samples in `Backend/eval/fixtures`. Which pairs should be a strong or weak fit is my own judgement, so the "sanity" rows are a rough check, not a proof of accuracy.
- Small sample: 20 pairs. Treat the numbers as indications, and rerun with more repeats for steadier figures.
- Time and cost are measured per report, including every retry. Failed attempts are paid for too, so they are counted.
