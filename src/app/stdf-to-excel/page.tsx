import type { Metadata } from 'next'
import Link from 'next/link'
import { Converter } from './Converter'

export const metadata: Metadata = {
  title: 'Convert STDF to Excel | Oolong',
  description: 'Convert an STDF file to a CSV that Excel opens. One row per device, one column per test, with units and limits. Parsed in your browser.',
  alternates: { canonical: 'https://oolong.xyz/stdf-to-excel' },
}

const fixedColumns = [
  ['LOT_ID', 'Lot identifier from the file header.'],
  ['WAFER_ID', 'Wafer identifier. Empty for final test, where parts are already packaged.'],
  ['PART_ID', 'The part number the tester assigned to the device.'],
  ['X_COORD, Y_COORD', 'Die position on the wafer. -32768 means the tester recorded no position.'],
  ['HARD_BIN', 'The physical bin the handler or prober sorted the device into.'],
  ['HARD_BIN_NAME', 'The name the file gives that hard bin. Empty when the file gives none.'],
  ['SOFT_BIN', 'The bin the test program assigned, which identifies the failure.'],
  ['SOFT_BIN_NAME', 'The name the test program gives that soft bin, such as VddCont_fail.'],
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
          The first file in our demo lot holds 14,920 STDF records, which describe 4 devices and the 1,472
          tests defined for them. STDF stores those records in a binary format designed for testers, so
          Excel cannot open the file. We convert it to a CSV table with one row per device and one column
          per test, which Excel opens directly. For the demo file that table is 8 rows by 1,484 columns.
        </p>
        <p className={p}>
          The rest of this page documents the table, then covers what Excel does to it on import and how to
          get from the table to a yield figure.
        </p>

        <div className="my-10">
          <Converter />
          <p className="text-xs text-black/40 mt-3">
            Every number on this page comes from{' '}
            <a className="underline" href="/demo/wafer_01.stdf">wafer_01.stdf</a> in the demo lot, which you can
            download and convert yourself.
          </p>
        </div>

        <h2 className={h2}>How we lay out the table</h2>
        <p className={p}>
          The table has two kinds of column. The first twelve identify the device and record its outcome, and
          each remaining column holds the result of one test.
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
          We name each parametric test column after the test text in the file and order the columns by test
          number. A test that returns several results, such as one voltage per pin, gets one column per
          result, suffixed with its position: the demo file has{' '}
          <span className={code}>VssCont:passVolt_mV[1]_0</span>,{' '}
          <span className={code}>VssCont:passVolt_mV[1]_1</span> and so on. When two different tests carry
          the same text, the later one also gets its test number appended. Functional tests carry no text
          in the records we read, so we name them <span className={code}>FTR_</span> followed by the test
          number. The demo file has 107 of these.
        </p>

        <h3 className={h3}>Limit rows</h3>
        <p className={p}>
          STDF records the units and limits of a test once, and the device results that follow refer back to
          them. We write them as up to three rows directly under the header, labelled{' '}
          <span className={code}>UNITS</span>, <span className={code}>LO_LIMIT</span> and{' '}
          <span className={code}>HI_LIMIT</span> in the <span className={code}>TEST_TIME_MS</span> column,
          so that each limit sits above the measurements it applies to. A row is written only if the file
          defines that value for at least one test.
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
          The demo file, showing 7 of its 12 device columns and 1 of its 1,472 test columns.
        </p>

        <h3 className={h3}>Empty cells</h3>
        <p className={p}>
          A cell is empty when the file contains no result for that test on that device. The demo file
          defines 1,472 tests and each of its 4 devices has results for 1,367 of them, which leaves 105
          empty cells per row. We leave these cells empty so that a missing result cannot be read as a
          measurement of zero.
        </p>

        <h2 className={h2}>What Excel changes on import</h2>
        <p className={p}>
          Opening the CSV with a double-click runs Excel&apos;s automatic type detection and loads the result
          into a single worksheet. Both steps can change what you see.
        </p>

        <h3 className={h3}>Leading zeros</h3>
        <p className={p}>
          Excel converts any column that looks numeric into numbers, which removes leading zeros, so a lot
          named <span className={code}>0071</span> is displayed as <span className={code}>71</span>. To
          prevent this, import the file through Data, then From Text/CSV, and set{' '}
          <span className={code}>LOT_ID</span> and <span className={code}>PART_ID</span> to Text in the
          preview before loading.
        </p>

        <h3 className={h3}>Sheet limits</h3>
        <p className={p}>
          A worksheet has 1,048,576 rows and 16,384 columns. Wide test programs approach the column limit
          long before large lots approach the row limit: the demo file already uses 1,484 columns for 4
          devices. A file with more than 16,374 tests or roughly one million devices does not fit in one
          sheet, and Excel loads only the part that does.
        </p>

        <h3 className={h3}>Small numbers</h3>
        <p className={p}>
          We write each measurement as the file stores it, so a leakage current appears as{' '}
          <span className={code}>-0.0000003299</span> amps. Excel keeps the full value but displays it in
          scientific notation by default. Applying a number format, or adding a column that multiplies by
          1e9 to show nanoamps, makes these columns easier to read.
        </p>

        <h2 className={h2}>Building a yield table</h2>
        <p className={p}>
          A pivot table over the whole sheet includes the limit rows, which would be counted as devices.
          Those rows have an empty <span className={code}>PART_ID</span>, so filtering on that column
          removes them.
        </p>
        <ol className="list-decimal pl-5 space-y-2 text-black/70 leading-relaxed mb-4">
          <li>Select the whole table and choose Insert, then PivotTable.</li>
          <li>Drag <span className={code}>HARD_BIN</span> to Rows.</li>
          <li>Drag <span className={code}>PART_ID</span> to Values and set it to Count.</li>
          <li>Drag <span className={code}>PART_ID</span> to Filters and untick the blank entry.</li>
        </ol>
        <p className={p}>
          On the demo file this gives 2 devices in bin 1 and one each in bins 2 and 3. Replacing{' '}
          <span className={code}>HARD_BIN</span> with <span className={code}>PASS_FAIL</span> gives the
          yield, 2 passing devices out of 4, which matches the 50.0% the converter reports after parsing.
        </p>
        <p className={p}>
          <span className={code}>SOFT_BIN</span> separates the failures by cause: the two failing devices
          in the demo file have soft bins 105 and 803, which <span className={code}>SOFT_BIN_NAME</span>{' '}
          labels VddCont_fail and POC. Adding <span className={code}>SITE_NUM</span> as a
          column field breaks the same counts down by test site.
        </p>

        <h2 className={h2}>Exporting a workbook</h2>
        <p className={p}>
          The converter writes device data as CSV. When you convert several files at once on the{' '}
          <Link className="underline" href="/">main page</Link>, the batch view can also export a zip of{' '}
          <span className={code}>.xlsx</span> workbooks: one per file with its summary and alerts, and one
          that lists the lot, wafer, device count and yield of every file.
        </p>

        <h2 className={h2}>Where parsing happens</h2>
        <p className={p}>
          The parser is written in Rust, compiled to WebAssembly, and runs in the browser tab. It reads the
          STDF file from disk and produces the CSV locally, so the test data is not uploaded. The{' '}
          <a className="underline" href="https://github.com/WillSchiller/oolong.xyz/tree/main/parser">parser source</a>{' '}
          is on GitHub, and the <Link className="underline" href="/privacy">privacy page</Link> lists the data
          the site does collect.
        </p>
      </div>
    </main>
  )
}
