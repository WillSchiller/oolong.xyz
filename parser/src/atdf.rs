use crate::*;

const MISSING_COORD: i16 = -32768;

pub(crate) fn is_atdf(data: &[u8]) -> bool {
    strip_bom(data).starts_with(b"FAR:")
}

fn strip_bom(data: &[u8]) -> &[u8] {
    data.strip_prefix(b"\xEF\xBB\xBF").unwrap_or(data)
}

fn is_eol(b: u8) -> bool {
    b == b'\n' || b == b'\r'
}

// A record ends at a line break, unless the next line starts with a space (continuation).
// Returns bytes consumed; an unfinished record stays in the caller's buffer until more data or eof.
pub(crate) fn process_atdf(data: &[u8], state: &mut ParserState, eof: bool) -> usize {
    let mut pos = 0;
    loop {
        let start = pos;
        let mut i = pos;
        let mut record = Vec::new();
        let mut line_start = pos;
        let end = loop {
            while i < data.len() && !is_eol(data[i]) { i += 1; }
            record.extend_from_slice(&data[line_start..i]);
            let mut j = i;
            while j < data.len() && is_eol(data[j]) { j += 1; }
            if j >= data.len() {
                if !eof { return start; }
                break j;
            }
            if data[j] == b' ' && j > i {
                line_start = j + 1;
                i = line_start;
                continue;
            }
            break j;
        };
        if !record.is_empty() {
            handle_record(strip_bom(&record), state);
        }
        pos = end;
        if pos >= data.len() { return pos; }
    }
}

fn handle_record(line: &[u8], state: &mut ParserState) {
    if line.len() < 4 || line[3] != b':' { return; }
    let line = String::from_utf8_lossy(line);
    let rec_type = &line[..3];

    if rec_type == "FAR" {
        state.atdf_sep = line.as_bytes().get(5).copied().unwrap_or(b'|');
    }
    let sep = if state.atdf_sep == 0 { '|' } else { state.atdf_sep as char };
    let f: Vec<&str> = line[4..].split(sep).collect();
    let get = |i: usize| f.get(i).copied().unwrap_or("").trim_end();

    state.record_count += 1;

    match rec_type {
        "MIR" => {
            state.lot_id = get(0).to_string();
            state.job_name = get(2).to_string();
        }
        "WIR" => {
            state.wafer_id = get(3).to_string();
            state.wafer_row_start = state.rows.len();
        }
        "WRR" => {
            // WRR comes after the wafer's PRRs and its wafer ID supersedes the WIR's
            let wafer_id = get(3);
            if !wafer_id.is_empty() {
                state.wafer_id = wafer_id.to_string();
                let start = state.wafer_row_start.min(state.rows.len());
                for row in &mut state.rows[start..] {
                    row.wafer_id = wafer_id.to_string();
                }
            }
        }
        "PIR" => record_pir(state, int(get(1)) as u8),
        "PTR" => {
            let not_executed = get(5).contains('N');
            let result = if not_executed { None } else { float(get(3)) };
            record_ptr(
                state,
                int(get(0)) as u32,
                int(get(2)) as u8,
                get(6),
                result,
                get(4) != "F",
                get(9).trim().to_string(),
                float(get(10)),
                float(get(11)),
            );
        }
        "MPR" => {
            let results: Vec<f32> = get(4).split(',').filter_map(float).collect();
            record_mpr(
                state,
                int(get(0)) as u32,
                int(get(2)) as u8,
                get(7),
                &results,
                get(5) != "F",
                !get(6).contains('N'),
            );
        }
        "HBR" => record_bin_name(&mut state.hbin_names, int(get(2)) as u16, get(5)),
        "SBR" => record_bin_name(&mut state.sbin_names, int(get(2)) as u16, get(5)),
        "FTR" => record_ftr(state, int(get(0)) as u32, int(get(2)) as u8, get(3) != "F"),
        "PRR" => {
            let coord = |s: &str| s.trim().parse::<i16>().unwrap_or(MISSING_COORD);
            record_prr(
                state,
                int(get(1)) as u8,
                get(2).to_string(),
                get(4) != "F",
                int(get(5)) as u16,
                int(get(6)) as u16,
                coord(get(7)),
                coord(get(8)),
                float(get(11)).unwrap_or(0.0),
            );
        }
        _ => {}
    }
}

fn int(s: &str) -> i64 {
    s.trim().parse().unwrap_or(0)
}

fn float(s: &str) -> Option<f32> {
    s.trim().parse().ok()
}

#[cfg(test)]
mod tests {
    use super::*;

    const SAMPLE: &str = "FAR:A|4|2|U
MIR:LOT42|PARTX|JOB_A|node1|J750|8:00:00 1-JAN-2024|8:01:00 1-JAN-2024|op|P|1
WIR:1|8:02:00 1-JAN-2024|
PIR:1|1
PIR:1|2
PTR:100|1|1|1.25|P||Vdd leak|||mA|0.5|2.0
PTR:100|1|2|2.75|F|H
PTR:101|1|1|3.3|P||Vout|||V|3.0
 |3.6
PTR:101|1|2||P|N
MPR:200|1|1||1.5,2.5,3.5|P||Rds
MPR:200|1|2||1.0,2.0,3.0|F||Rds
FTR:300|1|1|P
FTR:300|1|2|F
PRR:1|1|D1|5|P|1|1|-3|7|||12.5
PRR:1|2|D2|5|F|5|42|4|-2
WRR:1|8:05:00 1-JAN-2024|2|W07
HBR:1|1|5|1|F|
HBR:||5|1|F|LEAK
SBR:||42|1|F|Vdd, high
SBR:||1|1|P|PASS
";

    fn csv_rows(r: &ParseResult) -> Vec<Vec<String>> {
        r.csv.lines().map(|l| l.split(',').map(String::from).collect()).collect()
    }

    #[test]
    fn parses_sample() {
        let r = do_parse(SAMPLE.as_bytes());
        assert!(r.success);
        assert_eq!(r.device_count, 2);
        assert_eq!(r.pass_count, 1);
        assert_eq!(r.lot_id, "LOT42");
        assert_eq!(r.wafer_id, "W07");

        let rows = csv_rows(&r);
        assert_eq!(rows[0], vec![
            "LOT_ID","WAFER_ID","PART_ID","X_COORD","Y_COORD","HARD_BIN","HARD_BIN_NAME","SOFT_BIN","SOFT_BIN_NAME","PASS_FAIL","SITE_NUM","TEST_TIME_MS",
            "Vdd leak","Vout","FTR_300","Rds_0","Rds_1","Rds_2",
        ].iter().map(|s| s.to_string()).collect::<Vec<_>>());
        assert_eq!(rows[1][11..14], ["UNITS","mA","V"]);
        assert_eq!(rows[2][11..14], ["LO_LIMIT","0.5","3"]);
        assert_eq!(rows[3][11..14], ["HI_LIMIT","2","3.6"]);
        assert_eq!(rows[4], ["LOT42","W07","D1","-3","7","1","","1","PASS","P","1","12.500","1.25","3.3","","1.5","2.5","3.5"]);
        assert_eq!(r.csv.lines().nth(5).unwrap(), "LOT42,W07,D2,4,-2,5,LEAK,42,\"Vdd, high\",F,2,0.000,2.75,,,1,2,3");
    }

    #[test]
    fn missing_coords_use_stdf_sentinel() {
        let r = do_parse(b"FAR:A|4|2\nMIR:L|P|J|n|t|||o|P|1\nPIR:1|1\nPRR:1|1|D|0|P|1\n");
        assert_eq!(csv_rows(&r)[1][3..5], ["-32768", "-32768"]);
    }

    #[test]
    fn custom_separator_and_crlf() {
        let r = do_parse(b"FAR:A~4~2\r\nMIR:LOTZ~P~J\r\nPIR:1~1\r\nPTR:1~1~1~5.5~P~~T1\r\nPRR:1~1~D~1~P~1~1~0~0\r\n");
        assert_eq!(r.lot_id, "LOTZ");
        assert_eq!(r.device_count, 1);
        assert_eq!(csv_rows(&r)[1][12], "5.5");
    }

    #[test]
    fn streaming_matches_single_shot_at_every_chunk_size() {
        let single = do_parse(SAMPLE.as_bytes());
        for size in [1, 2, 3, 7, 37, 4096] {
            let mut p = StdfStreamParser::new();
            for chunk in SAMPLE.as_bytes().chunks(size) {
                p.feed(chunk);
            }
            let streamed: ParseResult = serde_json::from_str(&p.finish()).unwrap();
            assert_eq!(single.csv, streamed.csv, "chunk size {}", size);
            assert_eq!(single.record_count, streamed.record_count, "chunk size {}", size);
        }
    }

    #[test]
    fn gzipped_atdf() {
        use std::io::Write;
        let mut enc = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::default());
        enc.write_all(SAMPLE.as_bytes()).unwrap();
        let gz = enc.finish().unwrap();
        assert_eq!(do_parse(&gz).csv, do_parse(SAMPLE.as_bytes()).csv);
    }

    #[test]
    fn spec_continuation_example_joins_mid_field() {
        let mut state = ParserState::default();
        process_atdf(b"FAR:A|4|2\nMIR:LO\n T42|PART|JOB\n", &mut state, true);
        assert_eq!(state.lot_id, "LOT42");
        assert_eq!(state.job_name, "JOB");
        assert_eq!(state.record_count, 2);
    }

    // Same lot exported to both formats by wafertools/tsmap; its ATDF PRRs omit test time
    #[test]
    fn real_atdf_matches_its_stdf_twin() {
        let a = do_parse(&std::fs::read("../test-data/HY-LOT-04.atdf").unwrap());
        let s = do_parse(&std::fs::read("../test-data/HY-LOT-04.stdf").unwrap());
        assert_eq!(a.device_count, 2210);
        assert_eq!(a.device_count, s.device_count);
        assert_eq!(a.pass_count, s.pass_count);
        let drop_time = |csv: &str| csv.lines()
            .map(|l| l.split(',').enumerate().filter(|(i, _)| *i != 11).map(|(_, c)| c).collect::<Vec<_>>().join(","))
            .collect::<Vec<_>>();
        assert_eq!(drop_time(&a.csv), drop_time(&s.csv));
    }

    #[test]
    fn spec_sample_with_every_record_type() {
        let r = do_parse(&std::fs::read("../test-data/galaxysemi-spec-sample.atdf").unwrap());
        assert_eq!(r.lot_id, "A3002B");
        assert_eq!(r.device_count, 1);
        let row = r.csv.lines().nth(4).unwrap();
        assert_eq!(row, "A3002B,W01,13,-2,7,0,,17,,F,1,644.000,,");
    }
}
