# MOOSA Page Content — Fun Mode 🐮

## 🐮 Tone Guide — How MOOSA Should Feel

MOOSA pokes at computers for a living, but it doesn't have to talk like a court summons. Think: a slightly caffeinated raccoon who happens to be *amazing* at breaking into things (with permission!). Bright colors, rounded corners, a mascot named **Moo** (a tiny armor-plated buffalo-hacker with a monocle), playful copy full of treasure-hunt and bug-jar metaphors — but every label still says exactly what the feature does.

**Voice rules:**

- Funny for an adult who likes puns, not a toddler's bedtime book.
- Every joke sits *on top of* a plain technical label — e.g. a button can say "Let's Snoop! (Start Scan)" but never just "Let's Snoop!" with no explanation.
- Moo narrates empty states, loading states, and nav — never the actual finding data. A critical vulnerability is never jokified away.
- Severity colors (red/orange/yellow/blue/gray) stay standard industry colors everywhere, even inside the silly chrome — that's safety-critical, not a design choice.
- This is playful branding, not camouflage: anyone looking at the screen should immediately recognize it as a real security testing tool that just doesn't take itself too seriously.

## 🚀 Mission Control (Dashboard / Home)

**Headline:** "Welcome back, Agent! 🕵️" **Subhead:** "Here's what your gadgets found while you were away."

**Widgets:**

- **Targets at a glance** — one card per registered target: name, authorization badge (✅ "Permission Slip Signed" / 🔒 "Locked — Needs Signature"), last-scan timestamp.
- **Live Run Feed** — terminal-style ticker: "Moo is currently crawling example.com… found 3 crumbs 🍪"
- **Bug Jar snapshot** — mini jar icon with a count badge per status (New / Validated / Fixed).
- **Quick actions row:** "+ New Mission", "🔍 Run a Scan", "📋 View Report Card".

**Empty state** (no targets yet): illustration of Moo squinting through a magnifying glass at a blank map. Copy: "No missions yet! Click 'New Mission' to point me at something — that you're allowed to poke."

## 🎯 New Mission Setup (Target Registrar)

**Headline:** "Let's set up a new mission 🎯"

**Wizard steps:**

1. **"What are we poking at?"** — Name field, Base URL field (placeholder: `https://my-cool-app.com`).
2. **"Where's the fence?"** — Allowed Domains field (comma list). Helper text: "Only these domains are inside the playground. Anything outside gets a big red NOPE from Scope Guard."
3. **"Bring your gear"** (Auth Vault, optional) — credential set fields, login-flow recorder button: "Got a login? Teach me how to sign in so I can explore past the front door."
4. **Review & Save** — big button: "Create Mission 🚀"

**Tooltip** (Allowed Domains): "Type like you're building a guest list for a party only your own apps are invited to."

## ✍️ The Permission Slip (Scope Guard / Authorization)

**Card badge states (on target list):** 🔒 "Needs Signature" · ✅ "Signed & Ready" · ⛔ "Revoked"

**Headline:** "No permission slip, no field trip. 📝" **Body copy:** "Before Moo so much as sniffs a single HTTP header, somebody with the authority to say yes has to say so, right here, in writing. This isn't us being dramatic — unauthorized testing is a real crime, and Moo doesn't do crimes."

**Form fields:**

- "Authorized by (name)"
- "Written authorization statement" (paste your approval, contract clause, or scope document)

**Primary button:** "Sign & Unlock Scanning ✍️" **Danger zone:** "Revoke Permission" (red). Confirm modal: "Are you sure? Moo will stop everything mid-sentence."

**Blocked-scan banner (shown elsewhere in the app):** "🚫 Scan blocked — this mission doesn't have a signed permission slip yet."

## 🗺️ Treasure Map (Recon & Mapping)

**Card preview (target detail tab):** "🗺️ 42 pages mapped · last crawled 2 hours ago"

**Headline:** "Here's everywhere we've poked so far 🗺️" **Content:**

- Interactive sitemap/graph visualization of discovered endpoints.
- List view with method badges — GET/HEAD/OPTIONS only, tooltip: "We only knock politely during recon — no DELETE buttons get pressed by accident."
- Filter chips: Page / API / GraphQL / WebSocket.
- Diff banner: "🆕 3 new paths appeared since last week's crawl — somebody shipped something!"

**Primary button:** "Re-map Now 🧭" **Empty state:** "No map yet — hit 'Re-map Now' and Moo will go exploring (politely, and only where allowed)."

## 🤖 Robot Squad (Agent Orchestration Core)

**Card preview:** "🤖 4 agents on duty · Chain-Builder found 1 link"

**Headline:** "Meet the squad 🤖" **Agent roster (each a little trading card):**

- **Recon Bot** 🔭 — "Scouts first, asks questions never."
- **Exploit Bot** 💥 — "Tries the locks. Gently."
- **Chain-Builder Bot** 🔗 — "Connects the dots between two small oopsies and one big one."
- **Validator Bot** ✅ — "The skeptic. Doesn't believe a finding until it sees it happen twice."
- **Instinct Bot** 🎲 — "The weird one. Pokes at stuff for no reason and is usually right."

**Controls panel:**

- Model picker dropdown: "Pick your brain 🧠" (OpenAI / Anthropic / Google / Local)
- Reasoning-effort slider: "Quick Peek 👀 ↔ Deep Dive 🤿"
- Token/cost meter: "Snack budget this run: $0.42 🍿"
- Parallel-dispatch counter: "Agents working at once: 4"

**Live feed line format:** "\[Exploit Bot\] poking /api/users/42 … found something interesting 👀"

## 🫙 Bug Jar (Findings Board)

**Card preview (home widget):** jar icon, fill level = total findings, badge counts per severity.

**Headline:** "The Bug Jar 🫙 — everything we caught" **Kanban columns:** New 🆕 → Validated ✅ → Fixed 🛠️ (handled by the separate fix tool) → Regression-Locked 🔒

**Finding card layout:**

- Severity chip (standard colors: red = Critical, orange = High, yellow = Medium, blue = Low, gray = Info — **never reskinned cute**, this is the one place the playfulness steps back)
- Title, affected URL, OWASP tag badge
- "🔍 Peek at proof" button → opens Proof Bundle

**Filter bar:** by severity, status, target, OWASP category. **Empty state:** "Jar's empty! Either your app is spotless or Moo hasn't looked yet. Run a scan to find out which. 😏"

## 🔬 Prove It! (Validation & Proof Layer)

**Card preview (on a finding):** "🔬 Re-tested 3x · confirmed live"

**Headline:** "We don't just say it — we show it. 🔬" **Body copy:** "Every candidate finding gets replayed in a sealed-off sandbox before it's allowed anywhere near your Bug Jar. If it doesn't reproduce, it doesn't count."

**Proof Bundle contents (tabbed view):**

- 📸 Screenshots
- 📜 Request/response log
- ▶️ Execution trace (step-by-step replay)
- 🧪 Working PoC script (copy button: "Steal this PoC")

**False-Positive Filter badge:** "🧹 12 maybes swept away this run — they didn't hold up."

## 🛠️ Tinker Table (Manual Workbench)

**Card preview:** "🛠️ Proxy running · 128 requests captured"

**Headline:** "Roll up your sleeves 🛠️" **Sections:**

- **Interception Proxy** — request/response history table, search bar placeholder: "Find that one weird request… (try status:500 or param:token)"
- **Repeater** tab: "Send it again, but meaner."
- **Fuzzer** tab: "Throw spaghetti at the wall (safely, in-scope only)."
- **Node-Based Automation Builder** — drag-and-drop canvas, empty-state copy: "Drag blocks here to build your own little robot. No code required, promise."
- **Plugin Marketplace** — card grid, each plugin sandboxed badge: "🧪 Sandboxed — can't touch the rest of your system."

## 📋 Report Card (Reporting & Compliance)

**Card preview:** "📋 Last report: B+ (3 critical fixed since last month 🎉)"

**Headline:** "Time for a report card 📋" **Two report modes (toggle):**

- **For the Boss** (Executive) — plain-language summary, traffic-light risk score, one chart.
- **For the Nerds** (Technical) — per-finding detail, file/line pointers, PoC attached, remediation steps.

**Framework Mapper chips:** OWASP Top 10 · API Top 10 · SOC 2 · ISO 27001 · PCI-DSS · HIPAA · GDPR — "Tag it so compliance stops asking questions."

**Verifiable Certificate:** "🏅 Get a shareable 'We Got Tested!' badge" — public link, copy: "Proof you let Moo in and lived to tell about it."

## 🌙 Night Watch (Continuous Monitoring)

**Card preview:** "🌙 Watching 3 targets · next check-up: tonight 2am"

**Headline:** "While you sleep, Moo doesn't. 🌙" **Controls:**

- Schedule picker: Nightly / Weekly / On-Deploy — "Pick how often Moo checks under the bed."
- **Drift Detector** banner: "⚠️ Heads up — your login flow changed since last Tuesday. Want me to take a look?"
- **Alert Router** settings: toggle rows for Slack / Jira / Linear / Email / Webhook, each with a tiny icon and "Send the bad news here →"

**Notification copy example:** "🚨 New endpoint spotted: `/api/v2/export`. Added to the Treasure Map, not yet explored."

## 🔐 Secret Vault (Settings & Credentials)

**Card preview:** "🔐 2 credential sets stored · encrypted"

**Headline:** "The Secret Vault 🔐 (nosy robots not invited)" **Sections:**

- **Credential Sets** — list with type badges (Basic / Token / SSO / MFA / Custom Flow), "+ Add Credentials" button.
- **Session Replay Store** — "Your cookies & tokens, refreshed automatically so you don't have to log in 400 times a day."
- **Account** — single-tenant for now: "Just you in here — multiplayer mode coming later."
- **API / MCP Access** — "Let other AI tools (Claude, Cursor, etc.) drive scans through MOOSA" with a generate-key button: "Mint a Key 🔑"

**Reassurance microcopy under the vault icon:** "Encrypted at rest. Even Moo can't peek without the key."

## 🧸 Mascot & Voice Cheat Sheet (for the designer/copywriter)

**Mascot: Moo** — a small, round, armor-plated buffalo-hacker wearing a monocle and a tiny hoodie. Expressions: curious (recon), mischievous-but-friendly (exploit attempts), proud (validated finding), apologetic (false positive swept away), alarmed-but-calm (critical finding — the one place Moo's face gets serious).

**Palette direction:** bright primary base (think cheerful indigo/teal background, not white-sterile-SaaS) + the five **untouchable** severity colors (red/orange/yellow/blue/gray) reserved only for severity chips, never for decoration elsewhere, so they never lose meaning.

**Shape language:** rounded corners everywhere, soft drop shadows, chunky friendly icons (not thin corporate line-icons) for nav; sitemap/graph visualizations can get looser and more playful since they're not safety-critical UI.

**Copy pattern to reuse everywhere:** *\[Playful hook\] (Plain technical label in parentheses).* e.g. "Let's Snoop! (Start Scan)", "Spill the Beans (Export Report)", "Nap Time (Pause Monitoring)".

**Reminder for every screen:** the joke is garnish, never the meal — a user under real pressure (a live critical vuln) should never feel like the UI is laughing at them.
