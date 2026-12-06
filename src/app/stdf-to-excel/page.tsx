import type { Metadata } from 'next'
import Link from 'next/link'
import { Converter } from './Converter'

export const metadata: Metadata = {
  title: 'STDF to Excel: what the converted file contains and how to work with it',
  description: 'Convert an STDF file to a CSV that Excel opens. One row per device, one column per test, with units and limits. Parsed in your browser.',
  alternates: { canonical: 'https://oolong.xyz/stdf-to-excel' },
}

const fixedColumns = [
  ['LOT_ID', 'Lot identifier from the file header.'],
  ['WAFER_ID', 'Wafer identifier. Empty for final test, where parts are already packaged.'],
  ['PART_ID', 'The part number the tester assigned to the device.'],
  ['X_COORD, Y_COORD', 'Die position on the wafer. -32768 means the tester recorded no position.'],
  ['HARD_BIN', 'The physical bin the handler or prober sorted the device into.'],
  ['SOFT_BIN', 'The bin the test program assigned, which names the failure.'],
  ['PASS_FAIL', 'P or F, taken from the part result record.'],
  ['SITE_NUM', 'The test site that measured the device.'],
  ['TEST_TIME_MS', 'Test time for the device in milliseconds.'],
]

const sample = [
  ['LOT_ID', 'PART_ID', 'X_COORD', 'HARD_BIN', 'SOFT_BIN', 'PASS_FAIL', 'TEST_TIME_MS', 'VddCont_UULP_VBAT:passVolt_mV[1]@VOUTBCKDC'],
  ['', '', '', '', '', '', 'UNITS', 'V'],
  ['', '', '', '', '', '', 'LO_LIMIT', '0.1'],
  ['', '', '', '', '', '', 'HI_LIMIT', '0.9'],
  ['1', '1', '-32768', '1', '1', 'P', '25333.000', '0.376065'],
  ['1', '2', '-32768', '2', '105', 'F', '25333.000', '0.381794'],
  ['1', '3', '-32768', '1', '1', 'P', '25333.000', '0.381399'],
  ['1', '4', '-32768', '3', '803', 'F', '25333.000', '0.379913'],
]

const h2 = 'text-2xl font-semibold tracking-tight mt-14 mb-4'
const h3 = 'text-base font-semibold mt-8 mb-2'
const p = 'text-black/70 leading-relaxed mb-4'
const code = 'font-mono text-[0.9em] bg-black/5 px-1 py-0.5 rounded'

export default function StdfToExcelPage() {
  return (
    <main className="min-h-screen bg-white text-black">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <Link href="/" className="text-sm text-black/50 hover:text-black transition-colors">Oolong.xyz</Link>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mt-6 mb-6">STDF to Excel</h1>

        <p className={p}>
          The first file in our demo lot holds 14,920 STDF records. Converted, it is a table of 4 devices
          and 1,472 tests: 8 rows and 1,482 columns. Excel opens that table directly. It cannot open the
          STDF file, because STDF is a binary format written for testers.
        </p>
        <p className={p}>
          We built this converter to turn one into the other. This page describes the file it writes and
          the three places where Excel changes or misreads that file.
        </p>

        <div className="my-10">
          <Converter />
          <p className="text-xs text-black/40 mt-3">
            No file to hand? Download{' '}
            <a className="underline" href="/demo/wafer_01.stdf">the demo file</a> used for every number on this page.
          </p>
        </div>

        <h2 className={h2}>How we lay out the file</h2>
        <p className={p}>
          Each device is one row. Each test is one column. The first ten columns describe the device, and
          every column after them holds one measurement.
        </p>

        <h3 className={h3}>Device columns</h3>
        <div className="overflow-x-auto mb-4">
          <table className="w-full text-sm border-collapse">
            <tbody>
              {fixedColumns.map(([name, meaning]) => (
                <tr key={name} className="border-b border-black/10">
                  <td className="py-2 pr-4 font-mono text-xs whitespace-nowrap align-top">{name}</td>
                  <td className="py-2 text-black/70">{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className={h3}>Test columns</h3>
        <p className={p}>
          A test column takes its name from the test text in the file. Columns are ordered by test number.
          When two tests share a name, the second gets its test number as a suffix, so{' '}
          <span className={code}>FTR</span> becomes <span className={code}>FTR_2200</span> and{' '}
          <span className={code}>FTR_2210</span>. A test with no text is named{' '}
          <span className={code}>TEST_</span> followed by its number.
        </p>

        <h3 className={h3}>Limit rows</h3>
        <p className={p}>
          Rows 2 to 4 are not devices. They carry the units, the low limit and the high limit of each test,
          labelled in the <span className={code}>TEST_TIME_MS</span> column. A row appears only when the file
          defines at least one value for it.
        </p>
        <div className="overflow-x-auto mb-2">
          <table className="text-xs font-mono border-collapse">
            <tbody>
              {sample.map((row, i) => (
                <tr key={i} className={i === 0 ? 'border-b-2 border-black/20 font-semibold' : 'border-b border-black/10'}>
                  {row.map((cell, j) => (
                    <td key={j} className="py-1.5 pr-4 whitespace-nowrap">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-black/40 mb-4">
          The demo file with 5 of its 10 device columns and 1 of its 1,472 test columns.
        </p>

        <h3 className={h3}>Empty cells</h3>
        <p className={p}>
          An empty cell means the file holds no result for that test on that device. This is normal: a
          program can skip tests on some devices or sites, and some stop testing a device at its first
          failure. In the demo file each of the 4 devices has 105 empty test cells out of 1,472.
        </p>

        <h2 className={h2}>How Excel changes the file</h2>
        <p className={p}>
          The file is plain CSV, so a double-click opens it. Excel then makes three decisions without asking.
        </p>

        <h3 className={h3}>Leading zeros</h3>
        <p className={p}>
          Excel reads <span className={code}>LOT_ID</span> and <span className={code}>PART_ID</span> as
          numbers when they look like numbers, so lot <span className={code}>0071</span> becomes{' '}
          <span className={code}>71</span>. To keep them, open the file through Data, then From Text/CSV, and
          set those columns to Text before loading.
        </p>

        <h3 className={h3}>Sheet limits</h3>
        <p className={p}>
          A worksheet holds 1,048,576 rows and 16,384 columns. The demo file uses 1,482 columns, so there is
          room. A program with more than 16,374 tests, or a file with more than about one million devices,
          does not fit. Excel loads what fits and drops the rest. Split a file that size by wafer before
          converting.
        </p>

        <h3 className={h3}>Small numbers</h3>
        <p className={p}>
          Leakage currents are written in full, for example <span className={code}>-0.0000003299</span> amps.
          Excel displays them in scientific notation. The value is intact, and a number format of{' '}
          <span className={code}>0.00E+00</span> or a helper column in nanoamps makes them readable.
        </p>

        <h2 className={h2}>How to build a yield table</h2>
        <p className={p}>
          A pivot table counts the limit rows as devices unless you exclude them. They have an empty{' '}
          <span className={code}>PART_ID</span>, which gives a reliable filter.
        </p>
        <ol className="list-decimal pl-5 space-y-2 text-black/70 leading-relaxed mb-4">
          <li>Select the whole table and choose Insert, then PivotTable.</li>
          <li>Drag <span className={code}>HARD_BIN</span> to Rows.</li>
          <li>Drag <span className={code}>PART_ID</span> to Values and set it to Count.</li>
          <li>Drag <span className={code}>PART_ID</span> to Filters and untick the blank entry.</li>
        </ol>
        <p className={p}>
          For the demo file the result is bin 1 with 2 devices, bin 2 with 1 and bin 3 with 1. For yield,
          put <span className={code}>PASS_FAIL</span> in Rows instead: 2 devices are P out of 4, or 50.0%.
          The converter shows the same figure before you download, which gives you a check on the pivot.
        </p>
        <p className={p}>
          Swap <span className={code}>HARD_BIN</span> for <span className={code}>SOFT_BIN</span> to see why
          devices failed. In the demo file the two failures carry soft bins 105 and 803. Add{' '}
          <span className={code}>SITE_NUM</span> to Columns to see whether one site fails more than the others.
        </p>

        <h2 className={h2}>How to get a workbook instead of a CSV</h2>
        <p className={p}>
          A single file converts to CSV. When you drop a folder on the{' '}
          <Link className="underline" href="/">main converter</Link>, the batch view adds an export that
          writes real <span className={code}>.xlsx</span> files: one summary workbook per file, and one
          workbook that lists lot, wafer, device count and yield for every file in the folder. The device
          data itself stays in CSV.
        </p>

        <h2 className={h2}>Where the file is processed</h2>
        <p className={p}>
          The parser is compiled to WebAssembly and runs in your browser. The STDF file is read from your
          disk and the CSV is written back to it, and neither is sent to us. The{' '}
          <a className="underline" href="https://github.com/WillSchiller/oolong.xyz/tree/main/parser">parser source</a>{' '}
          is public, and the <Link className="underline" href="/privacy">privacy page</Link> lists what the
          site does collect.
        </p>
      </div>
    </main>
  )
}
