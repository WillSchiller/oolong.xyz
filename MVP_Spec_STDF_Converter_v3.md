**MVP BUILD SPEC**

The Most Private STDF Converter Ever Built

**Phase 1 --- Ship in 2 weeks**

April 2026

**1. What We're Building**

**A single web page** where a semiconductor engineer can drag-and-drop
an STDF file and get a downloadable CSV. No login, no dashboard, no AI.
Just conversion.

**The angle:** This isn't just a converter --- it's the most private
STDF converter ever built. Your data never leaves the browser. We prove
it with open-source code, browser-enforced network policies, and
integrity-verified binaries. Semiconductor data is sensitive IP. We make
privacy the feature, not just a checkbox.

**1.1 Why This First**

-   "stdf converter", "stdf to csv", "stdf parser", and "stdf viewer"
    each get 10--100 searches/month in Vietnam alone

-   There is no good free tool for this. Galaxy Examinator is paid,
    Python scripts half-work.

-   Building the parser forces us to deeply understand the STDF format
    and engineer workflow

-   Free tool captures traffic → analytics tell us what to build next →
    layer features based on real data

**2. User Story**

As a test engineer at an OSAT in Vietnam, I have an STDF binary file
from our Advantest V93000. I need to get this data into Excel/CSV so I
can do my yield analysis. Currently I either use a Python script I found
on GitHub that half-works, pay for Galaxy Examinator, or ask a
colleague. I want to go to a website, drop my file, and download a CSV
in under 30 seconds. And I need to know my proprietary test data stays
on my machine --- I'd get fired if our yield data leaked.

**3. Functional Requirements**

**3.1 The Page**

1.  URL: yieldlens.com/stdf-converter (or whatever the domain ends up
    being)

2.  One page. No navigation, no login, no sidebar.

3.  Hero text: "Convert STDF to CSV --- Free, Instant, Provably Private"

4.  Subtext: "Your data never leaves your browser. Open source.
    Network-blocked. Verified."

5.  Privacy trust badges (see Section 5) displayed prominently near the
    drop zone

6.  Large drag-and-drop zone (accepts .stdf, .std, .stdf.gz files)

7.  Below the fold: SEO content explaining what STDF is, why engineers
    need conversion, supported formats

**3.2 The Flow**

  ---------- -------------------------------- ---------------------------------------------------------------------------------------------------------------------------------------
  **Step**   **User Action**                  **System Behavior**
  **1**      Drops .stdf file onto page       File loaded into browser memory via FileReader API. No server upload. CSP headers block all outbound connections.
  **2**      Sees progress bar                WASM parser reads binary STDF, extracts records. Progress: "Parsing\... 12,847 records found"
  **3**      Sees preview table               First 50 rows in HTML table. Columns: Part\_ID, X, Y, Hard\_Bin, Soft\_Bin, Pass/Fail, Site, plus parametric test results as columns.
  **4**      Sees yield stat (nice-to-have)   Below preview: "12,847 devices \| 12,103 pass \| 94.2% yield". Teaser for future dashboard.
  **5**      Clicks "Download CSV"            Generate CSV blob in browser, trigger download. Filename: \[original\]\_converted.csv
  **6**      Sees waitlist banner             Non-blocking: "Want yield analysis, wafer maps, and AI insights? Join the waitlist." + email input.
  ---------- -------------------------------- ---------------------------------------------------------------------------------------------------------------------------------------

**3.3 CSV Output Format**

One row per device (per PRR record). Tests pivoted as columns --- this
is the format engineers expect for Excel analysis.

  ----------------- ---------- ----------------------------------------------------
  **Column**        **Type**   **STDF Source**
  LOT\_ID           string     MIR.LOT\_ID
  WAFER\_ID         string     WIR.WAFER\_ID
  PART\_ID          string     PRR.PART\_ID
  X\_COORD          integer    PRR.X\_COORD
  Y\_COORD          integer    PRR.Y\_COORD
  HARD\_BIN         integer    PRR.HARD\_BIN
  SOFT\_BIN         integer    PRR.SOFT\_BIN
  PASS\_FAIL        P / F      PRR.PART\_FLG bit 3 (0=pass, 1=fail)
  SITE\_NUM         integer    PRR.SITE\_NUM
  TEST\_TIME\_MS    float      PRR.TEST\_T
  \[TestName\_1\]   float      PTR.RESULT --- one column per unique test, pivoted
  \[TestName\_N\]   float      Devices as rows, tests as columns
  ----------------- ---------- ----------------------------------------------------

**4. STDF Parser Technical Spec**

**4.1 Approach**

**Build in Rust, compile to WebAssembly.** Runs entirely in the browser.
If Rust/WASM is too slow to build, a pure JavaScript parser is
acceptable for v0.1. Performance will be worse on large files but most
STDF files are 10--50MB.

**4.2 STDF Format Overview**

STDF V4 is a binary format. Each record has a 4-byte header:

> Bytes 0-1: REC\_LEN (uint16) --- length of data (excluding header)
>
> Byte 2: REC\_TYP (uint8) --- record type group
>
> Byte 3: REC\_SUB (uint8) --- record subtype

Endianness from FAR record: CPU\_TYPE=1 big-endian (Sun), CPU\_TYPE=2
little-endian (x86). Almost all modern files are little-endian.

**4.3 Records to Parse**

  ------------ ------------- ------------------------ ------------------------------------------------------------------------
  **Record**   **TYP/SUB**   **Purpose**              **Fields to Extract**
  **FAR**      0/10          File start, endianness   CPU\_TYPE
  **MIR**      1/10          Master info              LOT\_ID, JOB\_NAM, TSTR\_TYP, START\_T
  **WIR**      2/10          Wafer start              WAFER\_ID
  **PIR**      5/10          Part test start          SITE\_NUM (marks beginning of device tests)
  **PTR**      15/10         Parametric test result   TEST\_NUM, TEST\_TXT, RESULT, UNITS, LO\_LIMIT, HI\_LIMIT, TEST\_FLG
  **FTR**      15/20         Functional test result   TEST\_NUM, TEST\_TXT, TEST\_FLG (pass/fail only)
  **PRR**      5/20          Part result              PART\_ID, X\_COORD, Y\_COORD, HARD\_BIN, SOFT\_BIN, PART\_FLG, TEST\_T
  ------------ ------------- ------------------------ ------------------------------------------------------------------------

**Skip all other record types.** If REC\_TYP/REC\_SUB is unrecognized,
skip REC\_LEN bytes and move on. Never crash on unknown records.

**4.4 Parsing Logic**

> 1\. Read FAR → determine endianness
>
> 2\. Read MIR → store lot\_id, job\_name
>
> 3\. For each record:
>
> WIR → store current wafer\_id
>
> PIR → start new device context (site\_num)
>
> PTR → append {test\_num, test\_name, result} to current device
>
> FTR → append {test\_num, test\_name, pass/fail} to current device
>
> PRR → close device, store full row with all test results
>
> else → skip REC\_LEN bytes
>
> 4\. Collect unique test names → column headers
>
> 5\. Output one row per device, tests pivoted as columns

**4.5 Edge Cases**

-   **Missing test results:** Output empty cell (not 0, not NaN)

-   **Multi-site testing:** Multiple PIR/PRR interleaved. Match by
    SITE\_NUM.

-   **Duplicate test names:** Append TEST\_NUM to disambiguate:
    "VTH\_SAT\_1023"

-   **Large files:** Stream-parse record by record. Don't load entire
    file to memory.

-   **Truncated files:** Output what parsed successfully. Warn: "File
    appears truncated."

-   **GZ-compressed:** Detect gzip magic bytes (1f 8b), decompress, then
    parse.

**5. Privacy Architecture**

**This is the product differentiator.** Semiconductor test data is
proprietary IP. Engineers at OSATs can't upload it to random cloud tools
--- they'd violate NDAs and risk termination. We solve this with
multiple layers of verifiable privacy, not just a promise.

**5.1 Layer 1: Client-Side Processing (WASM)**

All STDF parsing and CSV generation happens in WebAssembly inside the
browser. No file data is ever sent to any server. This is the
foundation.

**5.2 Layer 2: Content Security Policy (Browser-Enforced Network
Block)**

The HTTP response includes a strict Content Security Policy header that
tells the browser to block all outbound network connections from the
page:

> Content-Security-Policy:
>
> default-src \'self\';
>
> script-src \'self\' \'wasm-unsafe-eval\';
>
> connect-src \'none\';
>
> img-src \'self\' data:;
>
> style-src \'self\' \'unsafe-inline\';
>
> frame-src \'none\';
>
> object-src \'none\';

**connect-src \'none\'** is the key line. It instructs the browser to
block ALL outbound requests --- fetch, XMLHttpRequest, WebSocket,
EventSource, navigator.sendBeacon --- everything. This is enforced by
the browser itself, not by our code. Even if our JavaScript were
malicious, the browser would prevent it from sending data anywhere.

**Users can verify:** Open DevTools → Network tab → drop a file → see
zero network requests. Or check the Response Headers to see the CSP
policy. This is verifiable proof they can check in 10 seconds.

**5.3 Layer 3: Service Worker Network Firewall**

Register a Service Worker that intercepts every network request and
blocks it. This provides a second layer of defense and a visible audit
log:

> // sw.js
>
> self.addEventListener(\'fetch\', event =\> {
>
> const url = new URL(event.request.url);
>
> // Only allow loading the app itself (same-origin, navigation)
>
> if (event.request.mode === \'navigate\' \|\|
>
> (url.origin === self.location.origin &&
>
> event.request.destination !== \'\')) {
>
> return; // allow static assets
>
> }
>
> // Block everything else and log it
>
> console.warn(\'\[BLOCKED\]\', event.request.url);
>
> event.respondWith(new Response(\'Blocked by privacy firewall\',
>
> { status: 403 }));
>
> });

The Service Worker also exposes a blocked-requests counter that the UI
displays: "0 network requests made during processing."

**5.4 Layer 4: Open-Source Parser**

The STDF parser (Rust/WASM or JS) is published as an open-source
repository with a permissive license (MIT). Engineers can:

-   Read the source code and verify no data exfiltration

-   Build the WASM binary themselves and compare hashes

-   Fork it and self-host if their security team requires it

-   Contribute improvements (community builds trust + free development)

**The open-source repo doubles as marketing.** Every GitHub star, fork,
and issue is a signal of product-market fit. And it will rank for "stdf
parser" in Google.

**5.5 Layer 5: Subresource Integrity (SRI)**

The WASM binary and all JavaScript files are loaded with Subresource
Integrity hashes:

> \<script src=\"/parser.js\"
>
> integrity=\"sha384-oqVuAfXRKap7fdgcCY5uykM6+R9GqQ8K/uxy9rx7HNQlGYl1kPzQho1wx4JwY8w\"
>
> crossorigin=\"anonymous\"\>\</script\>

This means:

-   The browser will refuse to execute the script if even a single byte
    has been modified

-   Users (or their security teams) can verify the hash matches the
    open-source build output

-   A CDN compromise, MITM attack, or even a malicious deploy cannot
    alter the parser without breaking the hash

-   Published hashes on the GitHub repo serve as a public commitment to
    the exact binary being served

**5.6 Trust Badges (UI)**

Display prominently near the drop zone:

  ---------------------- ---------------------------------------------------------------------------
  **Badge**              **Text**
  **🔒 Private**          Your data never leaves this browser. Verified by Content Security Policy.
  **📡 No Network**       0 outbound requests. Check DevTools to verify.
  **🔓 Open Source**      Full source code on GitHub. Audit it yourself.
  **✅ Verified Build**   WASM binary hash matches published open-source build.
  ---------------------- ---------------------------------------------------------------------------

**Framing:** These aren't just badges --- they're verifiable claims.
Each one links to instructions for how to independently verify it.
That's what makes this different from every other tool that just says
"your data is safe."

**6. Non-Functional Requirements**

  ------------------- ------------------------------------------------------------------------------------------------------------
  **Requirement**     **Target**
  **Parse speed**     10MB STDF parsed in \< 5 seconds on mid-range laptop
  **Max file size**   50MB for v0.1. Error for larger with pro tier teaser.
  **Browsers**        Chrome 90+, Edge 90+, Firefox 90+. Must support WASM.
  **Mobile**          Not required. Desktop tool.
  **Privacy**         Zero server comms during processing. CSP + SW + SRI enforced.
  **SEO**             SSR (Next.js) or static HTML for below-fold content.
  **Analytics**       Plausible (cookieless) or GA4. Track: visits, drops, parses, downloads, errors. Never track file contents.
  ------------------- ------------------------------------------------------------------------------------------------------------

**7. SEO Page Content**

**7.1 Above the Fold**

-   H1: "Free STDF to CSV Converter"

-   Subheading: "Convert semiconductor test data instantly. Provably
    private. Open source."

-   Trust badges (Section 5.6)

-   Drop zone

-   Supported formats: "STDF V4 • .stdf • .std • .stdf.gz"

**7.2 Below the Fold (for Google)**

-   H2: "What is STDF?" --- format explanation, history, why it's binary

-   H2: "Why Convert STDF to CSV?" --- Excel analysis, Python/R import,
    sharing

-   H2: "Supported STDF Records" --- list of parsed record types

-   H2: "How We Keep Your Data Private" --- explain the 5-layer
    architecture

-   H2: "FAQ" --- long-tail keywords ("stdf to excel", "what is stdf
    v4", etc.)

**7.3 Email Capture**

After CSV download, non-blocking banner: "Want yield analysis, wafer
maps, and AI insights? Join the waitlist." Email input. No gate on the
CSV download itself.

**8. Tech Stack**

  ----------------- -------------------------- --------------------------------------------
  **Layer**         **Choice**                 **Why**
  **Framework**     Next.js 14+ (App Router)   SSR for SEO, React for tool
  **Hosting**       Vercel                     Free tier, auto-deploy from Git
  **STDF Parser**   Rust → WASM (wasm-pack)    Fast, browser-native. Fallback: pure JS
  **Styling**       Tailwind CSS               Fast to build
  **Analytics**     Plausible                  Cookieless, privacy-first. Fits our brand.
  **Email**         Resend or ConvertKit       Waitlist capture
  ----------------- -------------------------- --------------------------------------------

**Total Phase 1 cost: \$0--20/month.** Domain + Plausible. Everything
else on free tiers.

**9. What We Are NOT Building Yet**

  -------------------------- ------------ -----------------------------------------
  **Feature**                **When**     **Why Not Now**
  User accounts / login      Phase 2      Adds friction. Free tool = no login.
  Yield dashboard / charts   Phase 2      Ship converter, validate traffic first.
  Wafer map visualization    Phase 2--3   Cool but not the hook.
  AI/LLM explanations        Phase 3      Needs backend, API costs, auth.
  Anomaly detection          Phase 4      Needs multiple uploads of data.
  Payment / Stripe           Phase 4      No point until value proven.
  ATDF / other formats       Phase 2+     STDF V4 covers 90%+ of use.
  Server-side processing     Phase 3+     Client WASM handles MVP.
  -------------------------- ------------ -----------------------------------------

**10. Definition of Done**

Phase 1 is done when:

8.  User can visit page, drop .stdf file, see preview, download CSV

9.  Parser handles Advantest V93000 STDF V4 output (little-endian)

10. CSV has one row per device, parametric tests pivoted as columns

11. CSP header blocks all outbound connections (connect-src \'none\')

12. Service Worker intercepts and blocks network requests with visible
    counter

13. STDF parser source code published on GitHub (MIT license)

14. All JS/WASM files served with Subresource Integrity hashes

15. Trust badges displayed and each links to verification instructions

16. Page loads \< 2 seconds, 10MB file parses \< 5 seconds

17. SEO content server-rendered and indexable

18. Analytics tracking: visits, drops, parses, downloads, errors

19. Email waitlist capture shown after CSV download

20. Deployed to production URL

**Test with real STDF files.** Sample files: github.com/cmars/pystdf
(test fixtures), or the pystdf project has sample generators.
