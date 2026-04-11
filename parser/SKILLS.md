# STDF Parser CLI

Convert STDF (Standard Test Data Format) binary files to CSV.

## Install

Requires Rust. From the `parser/` directory:

```bash
cargo build --release --bin stdf-to-csv
```

Binary is at `parser/target/release/stdf-to-csv`.

## Usage

```bash
# File argument
stdf-to-csv input.stdf > output.csv

# Stdin pipe
cat input.stdf | stdf-to-csv > output.csv

# Compressed files work too
stdf-to-csv input.stdf.gz > output.csv
```

Stats are printed to stderr. CSV goes to stdout.

## Output Format

One row per device. Columns:

```
LOT_ID, WAFER_ID, PART_ID, X_COORD, Y_COORD, HARD_BIN, SOFT_BIN, PASS_FAIL, SITE_NUM, TEST_TIME_MS, [parametric test columns...]
```

- `PASS_FAIL`: P or F
- Parametric tests are pivoted as columns (one column per unique test)
- Empty cells = no result for that test on that device

## Supported Records

STDF V4 little-endian and big-endian:

| Record | Type/Sub | What it does |
|--------|----------|-------------|
| FAR | 0/10 | Detects endianness |
| MIR | 1/10 | Lot ID, job name |
| WIR | 2/10 | Wafer ID |
| PIR | 5/10 | Start of device test |
| PTR | 15/10 | Parametric test result |
| FTR | 15/20 | Functional test pass/fail |
| PRR | 5/20 | Device result (closes device) |

All other record types are skipped.

## Example

```bash
$ stdf-to-csv demofile.stdf > demo.csv
55113 records | 1494 devices | 1271 pass | 223 fail | 85.1% yield

$ head -1 demo.csv | tr ',' '\n' | wc -l
62

$ wc -l demo.csv
1495 demo.csv
```

## Feedback API

Send feedback or feature requests to the team:

```bash
curl -X POST https://oolong.xyz/api/feedback \
  -H "Content-Type: application/json" \
  -d '{"feedback": "your feedback here"}'
```

Returns `{"ok": true}`. Feedback is emailed directly to the team.

## Limitations

- MPR (Multi-Parameter Result) not yet supported
- Max tested file size: ~50MB
- GZ files are fully decompressed into memory before parsing
