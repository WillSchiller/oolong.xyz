use wasm_bindgen::prelude::*;
use serde::Serialize;
use std::collections::BTreeMap;
use std::io::Read;

mod atdf;

#[derive(Default, Clone)]
struct DeviceContext {
    site_num: u8,
    tests: BTreeMap<u32, TestResult>,
}

#[derive(Clone)]
struct TestResult {
    test_num: u32,
    test_name: String,
    result: Option<f32>,
    pass: Option<bool>,
}

#[derive(Default)]
struct ParserState {
    little_endian: bool,
    lot_id: String,
    job_name: String,
    wafer_id: String,
    active_devices: BTreeMap<u8, DeviceContext>,
    rows: Vec<DeviceRow>,
    all_test_names: BTreeMap<u32, String>,
    test_units: BTreeMap<u32, String>,
    test_lo_limit: BTreeMap<u32, f32>,
    test_hi_limit: BTreeMap<u32, f32>,
    hbin_names: BTreeMap<u16, String>,
    sbin_names: BTreeMap<u16, String>,
    record_count: usize,
    warnings: Vec<String>,
    buffer: Vec<u8>,
    is_atdf: Option<bool>,
    atdf_sep: u8,
    wafer_row_start: usize,
}

#[derive(Serialize, Clone)]
struct DeviceRow {
    lot_id: String,
    wafer_id: String,
    part_id: String,
    x_coord: i16,
    y_coord: i16,
    hard_bin: u16,
    soft_bin: u16,
    pass_fail: String,
    site_num: u8,
    test_time_ms: f32,
    tests: BTreeMap<u32, Option<f32>>,
}

#[derive(Serialize)]
#[cfg_attr(test, derive(serde::Deserialize))]
struct ParseResult {
    success: bool,
    error: Option<String>,
    record_count: usize,
    device_count: usize,
    pass_count: usize,
    fail_count: usize,
    yield_pct: f32,
    lot_id: String,
    wafer_id: String,
    csv: String,
    warnings: Vec<String>,
}

#[derive(Serialize)]
struct ProgressInfo {
    bytes_processed: usize,
    record_count: usize,
    device_count: usize,
}

struct Cursor<'a> {
    data: &'a [u8],
    pos: usize,
    little_endian: bool,
}

impl<'a> Cursor<'a> {
    fn new(data: &'a [u8]) -> Self {
        Self { data, pos: 0, little_endian: true }
    }

    fn remaining(&self) -> usize {
        self.data.len().saturating_sub(self.pos)
    }

    fn u8(&mut self) -> Option<u8> {
        if self.pos < self.data.len() {
            let v = self.data[self.pos];
            self.pos += 1;
            Some(v)
        } else {
            None
        }
    }

    fn u16(&mut self) -> Option<u16> {
        if self.pos + 2 <= self.data.len() {
            let bytes = [self.data[self.pos], self.data[self.pos + 1]];
            self.pos += 2;
            Some(if self.little_endian { u16::from_le_bytes(bytes) } else { u16::from_be_bytes(bytes) })
        } else {
            None
        }
    }

    fn i16(&mut self) -> Option<i16> {
        self.u16().map(|v| v as i16)
    }

    fn u32(&mut self) -> Option<u32> {
        if self.pos + 4 <= self.data.len() {
            let bytes = [self.data[self.pos], self.data[self.pos+1], self.data[self.pos+2], self.data[self.pos+3]];
            self.pos += 4;
            Some(if self.little_endian { u32::from_le_bytes(bytes) } else { u32::from_be_bytes(bytes) })
        } else {
            None
        }
    }

    fn f32(&mut self) -> Option<f32> {
        self.u32().map(f32::from_bits)
    }

    fn stdf_string(&mut self) -> Option<String> {
        let len = self.u8()? as usize;
        if self.pos + len > self.data.len() { return None; }
        let s = String::from_utf8_lossy(&self.data[self.pos..self.pos+len]).to_string();
        self.pos += len;
        Some(s)
    }
}

fn parse_far(cursor: &mut Cursor, state: &mut ParserState) {
    let cpu_type = cursor.u8().unwrap_or(2);
    let _stdf_ver = cursor.u8();
    state.little_endian = cpu_type == 2;
    cursor.little_endian = state.little_endian;
    cursor.little_endian = state.little_endian;
}

fn parse_mir(cursor: &mut Cursor, state: &mut ParserState, rec_end: usize) {
    let _setup_t = cursor.u32();
    let _start_t = cursor.u32();
    let _stat_num = cursor.u8();
    let _mode_cod = cursor.u8();
    let _rtst_cod = cursor.u8();
    let _prot_cod = cursor.u8();
    let _burn_tim = cursor.u16();
    let _cmod_cod = cursor.u8();
    state.lot_id = cursor.stdf_string().unwrap_or_default();
    let _part_typ = cursor.stdf_string();
    let _node_nam = cursor.stdf_string();
    let _tstr_typ = cursor.stdf_string();
    state.job_name = cursor.stdf_string().unwrap_or_default();
    cursor.pos = rec_end;
}

fn parse_wir(cursor: &mut Cursor, state: &mut ParserState, _rec_end: usize) {
    let _head_num = cursor.u8();
    let _site_grp = cursor.u8();
    let _start_t = cursor.u32();
    state.wafer_id = cursor.stdf_string().unwrap_or_default();
}

fn parse_pir(cursor: &mut Cursor, state: &mut ParserState) {
    let _head_num = cursor.u8().unwrap_or(0);
    let site_num = cursor.u8().unwrap_or(0);
    record_pir(state, site_num);
}

fn record_pir(state: &mut ParserState, site_num: u8) {
    let mut dev = DeviceContext::default();
    dev.site_num = site_num;
    state.active_devices.insert(site_num, dev);
}

fn parse_ptr(cursor: &mut Cursor, state: &mut ParserState, rec_end: usize) {
    let test_num = cursor.u32().unwrap_or(0);
    let _head_num = cursor.u8().unwrap_or(0);
    let site_num = cursor.u8().unwrap_or(0);
    let test_flg = cursor.u8().unwrap_or(0);
    let _parm_flg = cursor.u8().unwrap_or(0);
    let result = cursor.f32().unwrap_or(0.0);
    let test_txt = cursor.stdf_string().unwrap_or_default();
    // ALARM_ID(Cn), OPT_FLAG(B1), RES_SCAL(I1), LLM_SCAL(I1), HLM_SCAL(I1), LO_LIMIT(R4), HI_LIMIT(R4), UNITS(Cn)
    let _alarm_id = if cursor.pos < rec_end { cursor.stdf_string().unwrap_or_default() } else { String::new() };
    let opt_flag = if cursor.pos < rec_end { cursor.u8().unwrap_or(0xFF) } else { 0xFF };
    let _res_scal = if cursor.pos < rec_end { cursor.u8().unwrap_or(0) } else { 0 };
    let _llm_scal = if cursor.pos < rec_end { cursor.u8().unwrap_or(0) } else { 0 };
    let _hlm_scal = if cursor.pos < rec_end { cursor.u8().unwrap_or(0) } else { 0 };
    let lo_limit = if cursor.pos + 4 <= rec_end { cursor.f32() } else { None };
    let hi_limit = if cursor.pos + 4 <= rec_end { cursor.f32() } else { None };
    let units = if cursor.pos < rec_end { cursor.stdf_string().unwrap_or_default() } else { String::new() };

    let pass = (test_flg & 0x80) == 0;
    let result_valid = (test_flg & 0x10) == 0;
    let lo = lo_limit.filter(|_| (opt_flag & 0x10) == 0);
    let hi = hi_limit.filter(|_| (opt_flag & 0x20) == 0);

    record_ptr(state, test_num, site_num, &test_txt, if result_valid { Some(result) } else { None }, pass, units, lo, hi);
    cursor.pos = rec_end;
}

fn record_ptr(state: &mut ParserState, test_num: u32, site_num: u8, test_txt: &str, result: Option<f32>, pass: bool, units: String, lo_limit: Option<f32>, hi_limit: Option<f32>) {
    let name = if test_txt.is_empty() {
        format!("TEST_{}", test_num)
    } else {
        test_txt.to_string()
    };

    let full_name = if state.all_test_names.values().any(|n| n == &name) {
        let existing = state.all_test_names.get(&test_num);
        if existing.is_some() {
            name.clone()
        } else {
            format!("{}_{}", name, test_num)
        }
    } else {
        name.clone()
    };

    state.all_test_names.entry(test_num).or_insert(full_name.clone());

    // Store limits and units (only once per test_num, from first PTR seen)
    if !units.is_empty() {
        state.test_units.entry(test_num).or_insert(units);
    }
    if let Some(lo) = lo_limit {
        state.test_lo_limit.entry(test_num).or_insert(lo);
    }
    if let Some(hi) = hi_limit {
        state.test_hi_limit.entry(test_num).or_insert(hi);
    }

    if let Some(dev) = state.active_devices.get_mut(&site_num) {
        dev.tests.insert(test_num, TestResult {
            test_num,
            test_name: full_name,
            result,
            pass: Some(pass),
        });
    }
}

fn parse_ftr(cursor: &mut Cursor, state: &mut ParserState, rec_end: usize) {
    let test_num = cursor.u32().unwrap_or(0);
    let _head_num = cursor.u8().unwrap_or(0);
    let site_num = cursor.u8().unwrap_or(0);
    let test_flg = cursor.u8().unwrap_or(0);

    record_ftr(state, test_num, site_num, (test_flg & 0x80) == 0);
    cursor.pos = rec_end;
}

fn record_ftr(state: &mut ParserState, test_num: u32, site_num: u8, pass: bool) {
    let name = format!("FTR_{}", test_num);
    state.all_test_names.entry(test_num).or_insert(name.clone());

    if let Some(dev) = state.active_devices.get_mut(&site_num) {
        dev.tests.insert(test_num, TestResult {
            test_num,
            test_name: name,
            result: None,
            pass: Some(pass),
        });
    }
}

fn parse_mpr(cursor: &mut Cursor, state: &mut ParserState, rec_end: usize) {
    let test_num = cursor.u32().unwrap_or(0);
    let _head_num = cursor.u8().unwrap_or(0);
    let site_num = cursor.u8().unwrap_or(0);
    let test_flg = cursor.u8().unwrap_or(0);
    let _parm_flg = cursor.u8().unwrap_or(0);
    let rtn_icnt = cursor.u16().unwrap_or(0) as usize;
    let rslt_cnt = cursor.u16().unwrap_or(0) as usize;

    // RTN_STAT: array of nibbles (rtn_icnt nibbles, packed 2 per byte)
    let rtn_stat_bytes = (rtn_icnt + 1) / 2;
    cursor.pos = (cursor.pos + rtn_stat_bytes).min(rec_end);

    // RTN_RSLT: array of R4 (rslt_cnt floats)
    let mut results = Vec::with_capacity(rslt_cnt);
    for _ in 0..rslt_cnt {
        if cursor.pos + 4 > rec_end { break; }
        results.push(cursor.f32().unwrap_or(0.0));
    }

    // TEST_TXT
    let test_txt = if cursor.pos < rec_end {
        cursor.stdf_string().unwrap_or_default()
    } else {
        String::new()
    };

    let pass = (test_flg & 0x80) == 0;
    let result_valid = (test_flg & 0x10) == 0;

    record_mpr(state, test_num, site_num, &test_txt, &results, pass, result_valid);
    cursor.pos = rec_end;
}

fn record_mpr(state: &mut ParserState, test_num: u32, site_num: u8, test_txt: &str, results: &[f32], pass: bool, result_valid: bool) {
    if let Some(dev) = state.active_devices.get_mut(&site_num) {
        if results.len() == 1 {
            // Single result — treat like PTR
            let name = if test_txt.is_empty() { format!("MPR_{}", test_num) } else { test_txt.to_string() };
            state.all_test_names.entry(test_num).or_insert(name.clone());
            dev.tests.insert(test_num, TestResult {
                test_num,
                test_name: name,
                result: if result_valid { results.first().copied() } else { None },
                pass: Some(pass),
            });
        } else {
            // Multiple results — one column per result index
            for (i, &val) in results.iter().enumerate() {
                let sub_num = test_num * 1000 + i as u32;
                let name = if test_txt.is_empty() {
                    format!("MPR_{}_{}", test_num, i)
                } else {
                    format!("{}_{}", test_txt, i)
                };
                state.all_test_names.entry(sub_num).or_insert(name.clone());
                dev.tests.insert(sub_num, TestResult {
                    test_num: sub_num,
                    test_name: name,
                    result: if result_valid { Some(val) } else { None },
                    pass: Some(pass),
                });
            }
        }
    }
}

fn parse_prr(cursor: &mut Cursor, state: &mut ParserState, _rec_end: usize) {
    let _head_num = cursor.u8().unwrap_or(0);
    let site_num = cursor.u8().unwrap_or(0);
    let part_flg = cursor.u8().unwrap_or(0);
    let _num_test = cursor.u16().unwrap_or(0);
    let hard_bin = cursor.u16().unwrap_or(0);
    let soft_bin = cursor.u16().unwrap_or(0);
    let x_coord = cursor.i16().unwrap_or(-1);
    let y_coord = cursor.i16().unwrap_or(-1);
    let test_t = cursor.u32().map(|ms| ms as f32).unwrap_or(0.0);
    let part_id = cursor.stdf_string().unwrap_or_default();

    let pass = (part_flg & 0x08) == 0;
    record_prr(state, site_num, part_id, pass, hard_bin, soft_bin, x_coord, y_coord, test_t);
}

fn record_prr(state: &mut ParserState, site_num: u8, part_id: String, pass: bool, hard_bin: u16, soft_bin: u16, x_coord: i16, y_coord: i16, test_t: f32) {
    let device = state.active_devices.remove(&site_num).unwrap_or_default();

    let mut test_results = BTreeMap::new();
    for (test_num, tr) in &device.tests {
        test_results.insert(*test_num, tr.result);
    }

    state.rows.push(DeviceRow {
        lot_id: state.lot_id.clone(),
        wafer_id: state.wafer_id.clone(),
        part_id,
        x_coord,
        y_coord,
        hard_bin,
        soft_bin,
        pass_fail: if pass { "P".into() } else { "F".into() },
        site_num,
        test_time_ms: test_t,
        tests: test_results,
    });
}

fn parse_bin_name(cursor: &mut Cursor, rec_end: usize) -> Option<(u16, String)> {
    let _head_num = cursor.u8()?;
    let _site_num = cursor.u8()?;
    let bin_num = cursor.u16()?;
    let _bin_cnt = cursor.u32()?;
    if cursor.pos >= rec_end { return None; }
    let _bin_pf = cursor.u8()?;
    if cursor.pos >= rec_end { return None; }
    Some((bin_num, cursor.stdf_string()?))
}

// HBR and SBR repeat per site and the per-site copies can lack the name, so keep the first non-empty one
fn record_bin_name(names: &mut BTreeMap<u16, String>, bin_num: u16, name: &str) {
    let name = name.trim();
    if !name.is_empty() {
        names.entry(bin_num).or_insert_with(|| name.to_string());
    }
}

fn decompress_gzip(data: &[u8]) -> Result<Vec<u8>, String> {
    let mut decoder = flate2::read::GzDecoder::new(data);
    let mut out = Vec::new();
    decoder.read_to_end(&mut out).map_err(|e| format!("Gzip error: {}", e))?;
    Ok(out)
}

fn process_records(data: &[u8], state: &mut ParserState) -> usize {
    let mut cursor = Cursor::new(data);
    cursor.little_endian = if state.record_count == 0 { true } else { state.little_endian };
    let mut bytes_consumed = 0;

    while cursor.remaining() >= 4 {
        let header_pos = cursor.pos;

        let mut rec_len = cursor.u16().unwrap_or(0) as usize;
        let rec_typ = cursor.u8().unwrap_or(0);
        let rec_sub = cursor.u8().unwrap_or(0);

        // FAR record: if rec_len looks wrong, try the other endianness
        if state.record_count == 0 && rec_typ == 0 && rec_sub == 10 && rec_len != 2 {
            rec_len = (rec_len >> 8) | ((rec_len & 0xFF) << 8);
            cursor.little_endian = false;
            state.little_endian = false;
        }

        let rec_end = cursor.pos + rec_len;

        if rec_end > data.len() {
            // Incomplete record — rewind to header start, caller buffers remainder
            cursor.pos = header_pos;
            break;
        }

        state.record_count += 1;

        match (rec_typ, rec_sub) {
            (0, 10) => parse_far(&mut cursor, state),
            (1, 10) => parse_mir(&mut cursor, state, rec_end),
            (2, 10) => parse_wir(&mut cursor, state, rec_end),
            (5, 10) => parse_pir(&mut cursor, state),
            (15, 10) => parse_ptr(&mut cursor, state, rec_end),
            (15, 15) => parse_mpr(&mut cursor, state, rec_end),
            (15, 20) => parse_ftr(&mut cursor, state, rec_end),
            (5, 20) => parse_prr(&mut cursor, state, rec_end),
            (1, 40) => if let Some((n, name)) = parse_bin_name(&mut cursor, rec_end) { record_bin_name(&mut state.hbin_names, n, &name) },
            (1, 50) => if let Some((n, name)) = parse_bin_name(&mut cursor, rec_end) { record_bin_name(&mut state.sbin_names, n, &name) },
            _ => {}
        }

        cursor.pos = rec_end;
        bytes_consumed = cursor.pos;
    }

    bytes_consumed
}

fn process(data: &[u8], state: &mut ParserState, eof: bool) -> usize {
    if state.is_atdf.is_none() {
        if data.len() < 4 && !eof { return 0; }
        state.is_atdf = Some(atdf::is_atdf(data));
    }
    if state.is_atdf == Some(true) {
        atdf::process_atdf(data, state, eof)
    } else {
        process_records(data, state)
    }
}

fn generate_csv(state: &ParserState) -> String {
    let test_nums: Vec<u32> = state.all_test_names.keys().cloned().collect();

    let mut csv = String::with_capacity(state.rows.len() * 200);

    csv.push_str("LOT_ID,WAFER_ID,PART_ID,X_COORD,Y_COORD,HARD_BIN,HARD_BIN_NAME,SOFT_BIN,SOFT_BIN_NAME,PASS_FAIL,SITE_NUM,TEST_TIME_MS");
    for tn in &test_nums {
        let name = state.all_test_names.get(tn).unwrap();
        csv.push(',');
        if name.contains(',') || name.contains('"') {
            csv.push('"');
            csv.push_str(&name.replace('"', "\"\""));
            csv.push('"');
        } else {
            csv.push_str(name);
        }
    }
    csv.push('\n');

    // Units row
    let has_units = test_nums.iter().any(|tn| state.test_units.contains_key(tn));
    if has_units {
        csv.push_str(",,,,,,,,,,,UNITS");
        for tn in &test_nums {
            csv.push(',');
            if let Some(u) = state.test_units.get(tn) { csv.push_str(&escape_csv(u)); }
        }
        csv.push('\n');
    }

    // LO_LIMIT row
    let has_lo = test_nums.iter().any(|tn| state.test_lo_limit.contains_key(tn));
    if has_lo {
        csv.push_str(",,,,,,,,,,,LO_LIMIT");
        for tn in &test_nums {
            csv.push(',');
            if let Some(lo) = state.test_lo_limit.get(tn) { csv.push_str(&format!("{}", lo)); }
        }
        csv.push('\n');
    }

    // HI_LIMIT row
    let has_hi = test_nums.iter().any(|tn| state.test_hi_limit.contains_key(tn));
    if has_hi {
        csv.push_str(",,,,,,,,,,,HI_LIMIT");
        for tn in &test_nums {
            csv.push(',');
            if let Some(hi) = state.test_hi_limit.get(tn) { csv.push_str(&format!("{}", hi)); }
        }
        csv.push('\n');
    }

    for row in &state.rows {
        csv.push_str(&escape_csv(&row.lot_id));
        csv.push(',');
        csv.push_str(&escape_csv(&row.wafer_id));
        csv.push(',');
        csv.push_str(&escape_csv(&row.part_id));
        csv.push(',');
        csv.push_str(&row.x_coord.to_string());
        csv.push(',');
        csv.push_str(&row.y_coord.to_string());
        csv.push(',');
        csv.push_str(&row.hard_bin.to_string());
        csv.push(',');
        if let Some(name) = state.hbin_names.get(&row.hard_bin) { csv.push_str(&escape_csv(name)); }
        csv.push(',');
        csv.push_str(&row.soft_bin.to_string());
        csv.push(',');
        if let Some(name) = state.sbin_names.get(&row.soft_bin) { csv.push_str(&escape_csv(name)); }
        csv.push(',');
        csv.push_str(&row.pass_fail);
        csv.push(',');
        csv.push_str(&row.site_num.to_string());
        csv.push(',');
        csv.push_str(&format!("{:.3}", row.test_time_ms));

        for tn in &test_nums {
            csv.push(',');
            if let Some(Some(val)) = row.tests.get(tn) {
                csv.push_str(&format!("{}", val));
            }
        }
        csv.push('\n');
    }

    csv
}

fn escape_csv(s: &str) -> String {
    if s.contains(',') || s.contains('"') || s.contains('\n') {
        format!("\"{}\"", s.replace('"', "\"\""))
    } else {
        s.to_string()
    }
}

// --- Single-shot API (backward compat) ---

fn do_parse(data: &[u8]) -> ParseResult {
    let data = if data.len() >= 2 && data[0] == 0x1f && data[1] == 0x8b {
        match decompress_gzip(data) {
            Ok(d) => d,
            Err(e) => return ParseResult {
                success: false, error: Some(e), record_count: 0, device_count: 0,
                pass_count: 0, fail_count: 0, yield_pct: 0.0,
                lot_id: String::new(), wafer_id: String::new(),
                csv: String::new(), warnings: vec![],
            },
        }
    } else {
        data.to_vec()
    };

    let mut state = ParserState::default();
    let consumed = process(&data, &mut state, true);
    if consumed < data.len() && data.len() > 4 {
        state.warnings.push("File appears truncated".into());
    }

    let pass_count = state.rows.iter().filter(|r| r.pass_fail == "P").count();
    let fail_count = state.rows.len() - pass_count;
    let yield_pct = if state.rows.is_empty() { 0.0 } else { (pass_count as f32 / state.rows.len() as f32) * 100.0 };

    let csv = generate_csv(&state);

    ParseResult {
        success: true,
        error: None,
        record_count: state.record_count,
        device_count: state.rows.len(),
        pass_count,
        fail_count,
        yield_pct,
        lot_id: state.lot_id,
        wafer_id: state.wafer_id,
        csv,
        warnings: state.warnings,
    }
}

#[wasm_bindgen]
pub fn parse_stdf(data: &[u8]) -> String {
    let result = do_parse(data);
    serde_json::to_string(&result).unwrap_or_else(|e| {
        format!(r#"{{"success":false,"error":"Serialization error: {}"}}"#, e)
    })
}

// --- Streaming API ---

#[wasm_bindgen]
pub struct StdfStreamParser {
    state: ParserState,
    is_gzip: Option<bool>,
    gzip_buffer: Vec<u8>,
}

#[wasm_bindgen]
impl StdfStreamParser {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        Self {
            state: ParserState::default(),
            is_gzip: None,
            gzip_buffer: Vec::new(),
        }
    }

    pub fn feed(&mut self, chunk: &[u8]) -> String {
        // First chunk: detect gzip
        if self.is_gzip.is_none() {
            self.is_gzip = Some(chunk.len() >= 2 && chunk[0] == 0x1f && chunk[1] == 0x8b);
        }

        if self.is_gzip == Some(true) {
            // Buffer all gzip data — can't stream-decompress without full file
            self.gzip_buffer.extend_from_slice(chunk);
            let info = ProgressInfo {
                bytes_processed: self.gzip_buffer.len(),
                record_count: 0,
                device_count: 0,
            };
            return serde_json::to_string(&info).unwrap_or_default();
        }

        // Append chunk to internal buffer
        self.state.buffer.extend_from_slice(chunk);

        // Process complete records
        let consumed = process(&self.state.buffer.clone(), &mut self.state, false);

        // Keep only unconsumed bytes
        if consumed > 0 {
            self.state.buffer = self.state.buffer[consumed..].to_vec();
        }

        let info = ProgressInfo {
            bytes_processed: consumed,
            record_count: self.state.record_count,
            device_count: self.state.rows.len(),
        };
        serde_json::to_string(&info).unwrap_or_default()
    }

    pub fn finish(&mut self) -> String {
        // If gzip, decompress and parse everything now
        if self.is_gzip == Some(true) && !self.gzip_buffer.is_empty() {
            match decompress_gzip(&self.gzip_buffer) {
                Ok(decompressed) => {
                    process(&decompressed, &mut self.state, true);
                }
                Err(e) => {
                    return serde_json::to_string(&ParseResult {
                        success: false, error: Some(e), record_count: 0, device_count: 0,
                        pass_count: 0, fail_count: 0, yield_pct: 0.0,
                        lot_id: String::new(), wafer_id: String::new(),
                        csv: String::new(), warnings: vec![],
                    }).unwrap_or_default();
                }
            }
            self.gzip_buffer.clear();
        }

        // Process any remaining buffered bytes
        if !self.state.buffer.is_empty() {
            let buf = std::mem::take(&mut self.state.buffer);
            let consumed = process(&buf, &mut self.state, true);
            if consumed < buf.len() {
                self.state.warnings.push("File appears truncated".into());
            }
        }

        let pass_count = self.state.rows.iter().filter(|r| r.pass_fail == "P").count();
        let fail_count = self.state.rows.len() - pass_count;
        let yield_pct = if self.state.rows.is_empty() { 0.0 } else { (pass_count as f32 / self.state.rows.len() as f32) * 100.0 };

        let csv = generate_csv(&self.state);

        let result = ParseResult {
            success: true,
            error: None,
            record_count: self.state.record_count,
            device_count: self.state.rows.len(),
            pass_count,
            fail_count,
            yield_pct,
            lot_id: self.state.lot_id.clone(),
            wafer_id: self.state.wafer_id.clone(),
            csv,
            warnings: self.state.warnings.clone(),
        };

        serde_json::to_string(&result).unwrap_or_else(|e| {
            format!(r#"{{"success":false,"error":"Serialization error: {}"}}"#, e)
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;

    fn run_file(path: &str) -> ParseResult {
        let data = fs::read(path).expect("read file");
        do_parse(&data)
    }

    fn run_file_streaming(path: &str, chunk_size: usize) -> ParseResult {
        let data = fs::read(path).expect("read file");
        let mut parser = StdfStreamParser::new();
        for chunk in data.chunks(chunk_size) {
            parser.feed(chunk);
        }
        let json = parser.finish();
        serde_json::from_str(&json).expect("parse result json")
    }

    #[test]
    fn test_demofile() {
        let r = run_file("../test-data/demofile.stdf");
        assert!(r.success, "parse failed: {:?}", r.error);
        assert!(r.device_count > 0);
        println!("demofile: {} records, {} devices, {:.1}% yield, lot={}",
            r.record_count, r.device_count, r.yield_pct, r.lot_id);
    }

    #[test]
    fn test_bin_names_from_hbr_sbr() {
        let r = run_file("../public/demo/wafer_01.stdf");
        let lines: Vec<&str> = r.csv.lines().collect();
        assert!(lines[0].starts_with("LOT_ID,WAFER_ID,PART_ID,X_COORD,Y_COORD,HARD_BIN,HARD_BIN_NAME,SOFT_BIN,SOFT_BIN_NAME,PASS_FAIL,"));
        let bins: Vec<String> = lines[4..].iter()
            .map(|l| l.split(',').skip(5).take(4).collect::<Vec<_>>().join(","))
            .collect();
        assert_eq!(bins.iter().filter(|b| *b == "1,,1,PASS").count(), 2);
        assert!(bins.contains(&"2,,105,VddCont_fail".to_string()));
        assert!(bins.contains(&"3,SCAN,803,POC".to_string()));
    }

    #[test]
    fn test_lot2() {
        let r = run_file("../test-data/lot2.stdf");
        assert!(r.success);
        assert!(r.device_count > 0);
        println!("lot2: {} records, {} devices, {:.1}% yield", r.record_count, r.device_count, r.yield_pct);
    }

    #[test]
    fn test_a595() {
        let r = run_file("../test-data/a595.stdf");
        assert!(r.success);
        assert!(r.device_count > 0);
        println!("a595: {} records, {} devices, {:.1}% yield", r.record_count, r.device_count, r.yield_pct);
    }

    #[test]
    fn test_streaming_matches_single_shot() {
        let single = run_file("../test-data/demofile.stdf");
        let streamed = run_file_streaming("../test-data/demofile.stdf", 8192);
        assert_eq!(single.device_count, streamed.device_count, "device count mismatch");
        assert_eq!(single.record_count, streamed.record_count, "record count mismatch");
        assert_eq!(single.pass_count, streamed.pass_count, "pass count mismatch");
        assert_eq!(single.csv.lines().count(), streamed.csv.lines().count(), "csv line count mismatch");
        println!("streaming matches single-shot: {} devices, {} records", single.device_count, single.record_count);
    }

    #[test]
    fn test_streaming_tiny_chunks() {
        let single = run_file("../test-data/lot2.stdf");
        let streamed = run_file_streaming("../test-data/lot2.stdf", 37);
        assert_eq!(single.device_count, streamed.device_count);
        assert_eq!(single.record_count, streamed.record_count);
        println!("tiny chunk streaming ok: {} devices", single.device_count);
    }

    #[test]
    fn test_big_endian_demofile() {
        let r = run_file("../test-data/demofile.stdf");
        assert!(r.success);
        assert!(!r.lot_id.is_empty(), "LOT_ID should not be empty for big-endian file");
        assert!(!r.wafer_id.is_empty(), "WAFER_ID should not be empty");
        assert!(r.device_count > 1000);
        println!("big-endian: lot={}, wafer={}, {} devices", r.lot_id, r.wafer_id, r.device_count);
    }

    #[test]
    fn test_mpr_ayad() {
        let r = run_file("../test-data/ayad_ws.stdf");
        assert!(r.success);
        assert_eq!(r.device_count, 140);
        let col_count = r.csv.lines().next().unwrap().split(',').count();
        assert!(col_count > 326, "MPR should add columns beyond PTR-only count of 326, got {}", col_count);
        println!("ayad MPR: {} devices, {} columns", r.device_count, col_count);
    }

    #[test]
    fn test_mpr_main_lot() {
        let r = run_file("../test-data/main_Lot_1_Jan_12_17h35m56s.stdf");
        assert!(r.success);
        assert_eq!(r.device_count, 4);
        assert_eq!(r.pass_count, 2);
        assert_eq!(r.fail_count, 2);
        let col_count = r.csv.lines().next().unwrap().split(',').count();
        println!("main_lot MPR: {} devices, {} columns, lot={}", r.device_count, col_count, r.lot_id);
    }

    #[test]
    fn test_multisite_rabbi() {
        let r = run_file("../test-data/rabbi.stdf");
        assert!(r.success);
        assert_eq!(r.device_count, 400);
        assert!(r.pass_count >= 398);
        // Verify multiple sites present in CSV
        let sites: std::collections::HashSet<String> = r.csv.lines().skip(1)
            .filter_map(|line| line.split(',').nth(10).map(String::from))
            .collect();
        assert!(sites.len() > 1, "should have multiple sites, got {:?}", sites);
        println!("rabbi multi-site: {} devices, sites={:?}", r.device_count, sites);
    }

    #[test]
    fn test_time_is_integer_ms() {
        let r = run_file("../test-data/rabbi.stdf");
        let times: Vec<f32> = r.csv.lines().skip(1)
            .filter_map(|l| l.split(',').nth(11)?.parse().ok())
            .collect();
        assert_eq!(times.len(), 400);
        assert!(times.iter().all(|&t| (2749.0..=2879.0).contains(&t)), "rabbi PRR TEST_T should be 2749..2879 ms");
    }

    #[test]
    fn test_big_endian_gx36() {
        let r = run_file("../test-data/TEST_FT_GX36_A2_FT_E_02032013_0230.stdf");
        assert!(r.success);
        assert_eq!(r.device_count, 3);
        assert_eq!(r.pass_count, 3);
        println!("GX36 big-endian: {} devices, {} columns", r.device_count, r.csv.lines().next().unwrap().split(',').count());
    }

    #[test]
    fn test_gzip_lot2() {
        let r = run_file("../test-data/lot2.stdf.gz");
        let r_plain = run_file("../test-data/lot2.stdf");
        assert!(r.success);
        assert_eq!(r.device_count, r_plain.device_count, "gzip should match plain");
        assert_eq!(r.record_count, r_plain.record_count);
        println!("gzip: matches plain, {} devices", r.device_count);
    }

    #[test]
    fn test_minimal_file() {
        let r = run_file("../test-data/test.stdf");
        assert!(r.success);
        assert_eq!(r.device_count, 0);
        println!("minimal 33-byte file: {} records, no crash", r.record_count);
    }

    #[test]
    fn test_malformed_spreadsheet14() {
        let r = run_file("../test-data/spreadsheet14.stdf");
        assert!(r.success);
        assert_eq!(r.device_count, 4);
        assert_eq!(r.pass_count, 4);
        println!("spreadsheet14 (edge case): {} devices, lot={}", r.device_count, r.lot_id);
    }

    #[test]
    fn test_truncated_file() {
        // Take first 1000 bytes of a real file
        let data = fs::read("../test-data/lot2.stdf").expect("read");
        let truncated = &data[..1000];
        let r = do_parse(truncated);
        assert!(r.success, "truncated files should still succeed");
        assert!(r.warnings.iter().any(|w| w.contains("truncated")), "should warn about truncation");
        println!("truncated: {} records parsed before truncation", r.record_count);
    }

    #[test]
    fn test_empty_input() {
        let r = do_parse(&[]);
        assert!(r.success);
        assert_eq!(r.device_count, 0);
        assert_eq!(r.record_count, 0);
    }

    #[test]
    fn test_csv_no_empty_lot_for_files_with_mir() {
        // lot2 and a595 should have non-empty LOT_ID
        let r = run_file("../test-data/lot2.stdf");
        assert!(!r.lot_id.is_empty(), "lot2 should have LOT_ID");
        let r = run_file("../test-data/a595.stdf");
        assert!(!r.lot_id.is_empty(), "a595 should have LOT_ID");
    }
}
