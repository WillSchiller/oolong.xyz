use std::env;
use std::fs;
use std::io::{self, Read, Write};
use std::process;

// re-use the library parser
use stdf_parser::parse_stdf;

fn main() {
    let args: Vec<String> = env::args().collect();

    let data = if args.len() > 1 && args[1] != "-" {
        let path = &args[1];
        fs::read(path).unwrap_or_else(|e| {
            eprintln!("Error reading {}: {}", path, e);
            process::exit(1);
        })
    } else {
        let mut buf = Vec::new();
        io::stdin().read_to_end(&mut buf).unwrap_or_else(|e| {
            eprintln!("Error reading stdin: {}", e);
            process::exit(1);
        });
        buf
    };

    if data.is_empty() {
        eprintln!("Error: empty input");
        process::exit(1);
    }

    let json = parse_stdf(&data);
    let result: serde_json::Value = serde_json::from_str(&json).unwrap_or_else(|e| {
        eprintln!("Error parsing result: {}", e);
        process::exit(1);
    });

    if result["success"].as_bool() != Some(true) {
        eprintln!("Parse error: {}", result["error"].as_str().unwrap_or("unknown"));
        process::exit(1);
    }

    // Print stats to stderr
    eprintln!(
        "{} records | {} devices | {} pass | {} fail | {:.1}% yield",
        result["record_count"],
        result["device_count"],
        result["pass_count"],
        result["fail_count"],
        result["yield_pct"].as_f64().unwrap_or(0.0)
    );

    if let Some(lot) = result["lot_id"].as_str() {
        if !lot.is_empty() {
            eprintln!("Lot: {}", lot);
        }
    }

    if let Some(warnings) = result["warnings"].as_array() {
        for w in warnings {
            if let Some(s) = w.as_str() {
                eprintln!("Warning: {}", s);
            }
        }
    }

    // CSV to stdout
    if let Some(csv) = result["csv"].as_str() {
        io::stdout().write_all(csv.as_bytes()).unwrap_or_else(|e| {
            eprintln!("Error writing output: {}", e);
            process::exit(1);
        });
    }
}
