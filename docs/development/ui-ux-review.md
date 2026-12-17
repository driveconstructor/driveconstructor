# DriveConstructor UI/UX review

December 2026. Phase 1 (#137) and Phase 2 round 1 (#147) are on `main`; Phase 2
round 2 is on the demo site for review. See
[Implementation status](#implementation-status).

## Summary

DriveConstructor's engineering is solid, but its UI shows data without telling
the student where they are, what is missing or what to do next. Five of
Nielsen's ten heuristics score 2 out of 5. Key actions also fail basic keyboard
and screen-reader access.

The six changes that matter most, all possible in the current static GitHub
Pages setup:

1. **Show progress and a "done" state** on the design page, and keep Save and
   Report visible with the reason they are disabled.
2. **Add "Open in DriveConstructor" to every exercise,** using the existing
   pre-filled link format, so students stop retyping values.
3. **Put errors next to the field** and keep the chart and candidates visible
   while an input is wrong.
4. **Make results readable:** a chart legend, and candidate cards that lead with
   price, power, speed and efficiency.
5. **Make every action a labelled button,** which fixes keyboard access and the
   icon-only toolbars in one pass.
6. **Fix My systems:** correct the spider diagram students hand in, and stop
   unsaved work from being overwritten.

The full list is 22 changes in three phases; Phase 1 is about two weeks of work.
Each change is validated by expert review against established practice, and
existing layouts are kept so current students are not disrupted.

## Implementation status

The plan and its implementation live on one long-lived branch,
`plan/ui-ux-review` (draft PR #137). The branch is never merged as a whole.

**Working mode**

1. One commit per backlog item, each adding to the current layout rather than
   rearranging it.
2. After every few items, run `.github/scripts/deploy-experimental.sh` from the
   branch and add a PR comment "Demo updated: items …, commit …". The footer of
   https://driveconstructor-experimental.github.io/ shows the deployed commit.
3. A. Gavrilov and A. Matveev review the demo and comment on the PR; code and
   this document are adjusted together.
4. Keep the branch current by merging `main` into it (no rebase, no force push).
5. When a phase is approved, cherry-pick its commits onto a fresh branch from
   `main` and open a normal PR, so it reaches staging and production the usual
   way.
6. Plain bug fixes (such as the tooltip in M1) go to `main` straight away in
   their own small PR with a test.

**Phase 1 checklist**

| Item                                       | Status        | Notes                                                                                                                       |
| ------------------------------------------ | ------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 2. Save and Report always visible          | on main, #137 | Disabled with the reason as a tooltip                                                                                       |
| 6. Labelled schema, clear active element   | on main, #137 | Wind shows "Turbine" and "Generator"                                                                                        |
| 8. Confirm Reset, "Saved" note             | on main, #137 | "Draft updated" for an unsaved draft; Reset renamed "New system" (round 2), asks only before replacing an edited draft      |
| 5. Chart legend and highlighted candidate  | on main, #137 | Hover over a motor candidate                                                                                                |
| 1. Progress strip and "what is missing"    | on main, #137 | Chips link to the candidate lists                                                                                           |
| 7. Starting torque shown, "Advanced" label | on main, #137 | Teaching check: starting torque now shown by default                                                                        |
| 4. Inline errors, work stays visible       | on main, #137 | Errors with no field keep the old box                                                                                       |
| 3. "Open in DriveConstructor" on exercises | on main, #137 | Pumps P-1 to P-3 only; rule to agree: only values the exercise states. P-1 Pump 4 needs 220 %, list stops at 2.0            |
| M1. Fix the comparison                     | on main, #137 | Tooltip bug fix in #139; axis direction and one-application rule need A. Matveev                                            |
| M2. Protect students' work                 | on main, #137 | Drafts list, Continue draft, Back up all (round 2: one Export, ticked or all, to a dated file), undo delete, import confirm |

Phase 1 is on main (#137): every item above. Statuses: not started, in progress,
on demo (commit), approved, on main (PR).

**Phase 2 checklist**

| Item                                 | Status        | Notes                                                                                                                      |
| ------------------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 13. Numbers in the reader's language | on main, #147 | English outside a browser (scripts, the tutor)                                                                             |
| 11. Labelled buttons (with 17, 18)   | on main, #147 | Primary button in Fluent 2 blue, #0f6cbd                                                                                   |
| 9. Candidate cards                   | on main, #147 | Key values per component (`keyParams`) for A. Matveev to review                                                            |
| 14. Report as a hand-in page         | on main, #148 | Inputs, chosen components, date, Print or save as PDF (two A4 pages); an incomplete system lists what is missing           |
| M4. Comparison for hand-in           | on main, #148 | Values table under the diagram (values only: students explain the differences), prints the comparison only                 |
| 12. In-page dialogs                  | on main, #152 | All ten browser pop-ups; name checks; My systems tests in every browser                                                    |
| M3. A real list                      | deferred      | Round 3; deferred for now (2026-12-17)                                                                                     |
| 16. Clearer home page                | not started   | Round 3                                                                                                                    |
| M5. Phones                           | on main, #153 | At 390 px rows are already cards and the comparison stacks; nav labels (19), flush-left action bars, smaller home pictures |
| One action bar per page              | on main, #151 | System actions left, the page action right; My systems rows link by name (Rename, Duplicate on the system page)            |
| System not in this browser           | on main, #154 | A deleted or foreign id explains itself and offers My systems / New system (or the draft)                                  |
| User's guide (exercise book)         | in progress   | New screenshots and steps for the current UI; A. Matveev to review                                                         |
| 10. Candidate table view             | not started   | Proposed to drop: the cards already lead with the compared values                                                          |

## Method and scope

This is an expert review, not user research: one reviewer walked every page
against the code and the running app. It finds likely problems fast; the
validation plan at the end says how each fix is checked.

- **Code read:** all 36 files under `src/app` (about 2,200 lines of UI), at
  commit e82623f on main.
- **App walked:** home, application, topology, system design, report, My systems
  and docs pages, at 1440 px and 390 px wide.
- **Heuristics:** Nielsen's 10 usability heuristics, WCAG 2.2 AA for
  accessibility, and the tasks of a student doing an exercise.
- **Out of scope:** sizing correctness and textbook content.

## Users and tasks

The main user is an electrical engineering student working through an exercise;
the second is a professor who sets and checks that work. Both arrive with a
task, not to explore, so the UI should be judged on how fast it gets an exercise
done. Practising engineers are not a target audience for this app.

| User      | Typical task                                                                | What they need from the UI                                                 |
| --------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Student   | Do exercise P-2: size the cheapest pump drive for 50 l/s, 200 m, 0–1450 rpm | Exercise values entered quickly, a clear "done" state, a result to hand in |
| Student   | Compare 3–4 variants (P-1, P-6)                                             | Save each variant, compare them side by side, see why one wins             |
| Professor | Set an exercise and check answers                                           | A link that opens the exact system, a report that prints cleanly           |

Open question: how many students use it on phones or tablets? No analytics
exist, and the answer changes how much mobile work is worth.

## Findings by flow

The core workflow works, but each step leaves the student to guess what comes
next. The worst gaps are on the system design page, where most of the time is
spent.

### Home and application pages

- The welcome text ("Discover the beauty and complexity of the world of standard
  components") does not say what the tool does or where to start. A new student
  cannot tell that Exercises is the usual entry point.
- Each card has "Select" and "Help" buttons of equal weight. The main action
  should stand out.
- Topology names ("Drive train with just variable speed drive") and the schema
  icons are not explained on the card. The short codes Fc, GbFc, FcTr, GbFcTr
  appear nowhere in plain words.
- Every topology's "Help" button opens the same page, `/docs/textbook/systems/`,
  not the topology's own section.

### System design page

- **Done is never shown.** The page loads with the machine and cable already
  picked and the converter not picked. Nothing says a choice is missing. The
  save icon and "Show report" button stay hidden until all components are
  picked, so the student sees no way to save and no reason why.
- **The schema is the navigation, but it does not look clickable.** The motor,
  converter, cable and grid inputs sit behind the schema icons. Only the
  selected icon gets a faint border; there are no labels, and empty elements
  (the switch) look the same as active ones.
- **Errors hide the work.** A value out of range (Head 99999 m) hides the chart
  and every candidate. The message appears below the buttons, not next to the
  field, and the bad value stays in the box. Escape or "Dismiss" resets it, but
  neither is explained.
- **Results look like inputs.** Candidate values sit in bordered boxes styled
  like editable fields. 15–20 values per candidate in an 8-column grid make the
  decisive ones (price, rated power, efficiency) hard to scan.
- **The chart has no legend.** It plots the load curve against each motor, but
  the legend is turned off. The student must guess which line is which; colour
  is the only link to the candidate list.
- **Hidden settings.** "More..." reveals parameters an exercise needs (starting
  torque, fluid density). Exercise P-1 needs starting torque, yet it is hidden
  by default.
- **Silent state.** Every change autosaves to localStorage with no message.
  "Reset" discards the system with no confirmation. Naming uses the browser's
  `prompt()` dialog.
- **The share link icon** has only a tooltip, and the check mark shows for 0.5
  s.

### Report

- With a part missing, the report shows only "Sizing is incomplete!" in red,
  with no list of what is missing and no link back to fix it.
- The back control is an unlabelled icon. There is no print layout, title, date
  or input summary, so it does not serve as a hand-in document.

### My systems

- The empty page shows four unlabelled icons and "Select 2 and more systems to
  compare...". It does not say how to get a system here (save one from the
  design page).
- Export, import, select all and delete are icons with tooltips only. Export
  asks for a file name in a `prompt()`.
- The radar chart normalises each axis but labels axes with internal keys, and
  its blue/violet palette makes systems hard to tell apart.
- Systems without results cannot be ticked, with no reason given.

### Docs and exercises

- Exercises list the given values, but there is no "Open in DriveConstructor"
  link. The app already supports pre-filled links (`?values=`), so this is cheap
  to add and saves typing on every exercise.
- The docs look like a different site (Fumadocs theme, own header). The way back
  to the app is only the logo.
- Docs sidebar tabs show placeholder text: "Text book description" and
  "Exercises description".
- Search is turned off, so students cannot look up a term such as "SyRM".
- The P-6 landscape sketch renders as a blank area above its caption.

## Findings by heuristic

Five of Nielsen's ten heuristics score 2 out of 5, and all five come down to one
cause: the UI shows data but not state or guidance. Scores are 1 (poor) to 5
(good).

| Heuristic                       | Score | Main evidence                                                                                      |
| ------------------------------- | ----- | -------------------------------------------------------------------------------------------------- |
| Visibility of system status     | 2     | No progress or "complete" state; silent autosave; save hidden until complete                       |
| Match with the real world       | 3     | Engineering units are right; codes like Fc, GbFc, "\*T_rated", "Reactance (PerHz)" are unexplained |
| User control and freedom        | 3     | No undo; Reset has no confirmation; Escape clears errors only if you know it                       |
| Consistency and standards       | 2     | Icon-only actions next to text buttons; two visual styles (app vs docs); "Select" means two things |
| Error prevention                | 3     | Sliders and min/max prevent many errors; typed values are checked only after entry                 |
| Recognition rather than recall  | 2     | Inputs hidden behind unlabelled schema icons and "More..."; chart has no legend                    |
| Flexibility and efficiency      | 3     | Share links and import/export exist; no exercise presets, no keyboard path                         |
| Aesthetic and minimalist design | 2     | 15–20 boxed values per candidate; little hierarchy between key and minor data                      |
| Help users with errors          | 2     | Errors far from the field, hide all results, no hint on how to fix                                 |
| Help and documentation          | 3     | Rich textbook and videos; Help links are generic, docs search is off                               |

### Consistency of the visual language

- Headings are size-only (text-2xl, text-xl, text-lg) with no weight change, so
  sections blend together.
- Buttons, icon actions and links use three different styles for actions of the
  same weight.
- Labels mix formats: "Head, m", "Voltage rating (kV)", "Cross-section of phase
  conductor (mm2)". One unit format ("Head [m]" or "Head, m") and real
  superscripts (mm², m³) would read better.
- Prices show as "27882" without thousands separators; volume and footprint use
  4 decimals where 2 would do.

## Accessibility and responsive layout

The app fails several WCAG 2.2 AA criteria, mostly because key actions are icons
or clickable divs that a keyboard or screen reader cannot use.

### Accessibility

- **Keyboard (2.1.1):** Save, rename, copy link, collapse candidate group,
  select candidate, and every My systems toolbar action are `div` or bare SVG
  elements with `onClick`. They cannot be reached with Tab or triggered with
  Enter.
- **Names (4.1.2):** Those icons have only a `title` tooltip or nothing. Schema
  buttons all have the alt text "element", so a screen reader hears "element,
  element, element".
- **Labels (1.3.1):** Each number field and its slider share the same `id`, so
  the label points at two controls. The comparison checkboxes have a `<label>`
  not tied to the box.
- **Errors (3.3.1):** The error text is not announced (no `role="alert"`) and
  not linked to the field.
- **Colour (1.4.1, 1.4.11):** The chart ties motors to candidates by colour
  alone. Grey labels on calculated fields and the pale radar colours may miss
  the 3:1 contrast needed for graphics.
- **Focus:** No visible focus style is set; the browser default is all there is.

### Responsive layout

- At 390 px the top navigation shows four icons with no labels.
- The design page becomes one 2,650 px column: inputs, then chart, then
  candidates. A student must scroll back up to change an input and see its
  effect.
- Candidate grids drop to 4 columns, and long designations wrap one hyphen-group
  per line.
- My systems uses a 12-column grid with no mobile layout; rows will be cramped
  below about 768 px.
- The docs already handle mobile well, since Fumadocs is responsive.

## My systems redesign

My systems is the weakest page and the one exercises depend on: P-6, the
drive-system exercises and the electric-machine exercises ask students to
compare variants on a spider diagram, and this page is the only place it exists.
Today its numbers cannot be trusted, and student work can be lost without
warning.

### Problems found

**Comparison**

- **Wrong tooltip values.** The tooltip reads values by position in the full
  parameter list (`ComparisonGraph.tsx`). Once a middle parameter is unticked
  (e.g. efficiency at 75 %), every later axis shows its neighbour's value.
- **A bigger polygon is not better.** Efficiency is better higher; price,
  volume, weight and THD are better lower. All axes point outward the same way.
- **Axis labels are code keys** (`efficiency100`, `footprint`); the textbook
  figure uses "Efficiency @ 100% load", "System price".
- **Pale blue/violet palette**, only 10 colours: an 11th system gets none.
- **Any systems can be compared**, a pump against a winch included.

**List**

- Each row repeats all ten labels beside its values; there is no column header.
- No sort, filter, search or grouping by application; the topology shows only as
  schema icons.
- No status: incomplete systems have a disabled checkbox with no reason, yet
  "Select all" selects them.
- No link from a row to its report.

**Data safety**

- **A new system of the same topology overwrites the unsaved draft without
  warning.** A student who never clicks the save icon loses earlier work.
- Systems live only in this browser's localStorage; the page does not say so or
  suggest a backup.
- Delete has no undo; an import with an existing id replaces that system without
  asking.

**Controls**

- Four unlabelled toolbar icons; name, rename and duplicate use `prompt()`; the
  delete message reads "Confirm removal of 1 systems?".

### Target design

```
 My systems                                        [+ New system] [Import] [Export all]
 Saved in this browser only. Last backup: never.
 [All] [Pumps 4] [Wind 1] [Winch 0] [Conveyor 2]          Search by name

  3 selected:  [Compare]  [Export]  [Delete]
 [ ] Name           Topology   Status           Price EUR  Eff 100 %  Volume m3  Weight kg  Updated
 [x] P-2 cheapest   FC         Complete            37,893       92.1       0.44      1,045  today
 [x] P-3 efficient  GbFc       Complete            41,210       94.3       0.51      1,190  today
 [ ] P-6 mountain   FcTr       Pick converter           -          -          -          -  2 days
                                                     [Open] [Report] [... Duplicate / Rename]
 Unsaved drafts (2): Pump FC draft, Winch GbFc draft              [Save] [Discard]
```

```
 Comparing 3 pump systems                                    [Print / save as image]
 +----------- table -------------+   +-------- spider diagram ---------+
 |            P-2     P-3    P-4 |   | outward = better on every axis  |
 | Price EUR  37,893* 41,210 ... |   | "Price (lower is better)"       |
 | Eff 100 %  92.1    94.3*  ... |   | legend, distinct colours,       |
 | vs P-2     -       +8.8 % ... |   | real values on hover            |
 +-------------------------------+   +---------------------------------+
```

The best value in each row is starred; the diagram follows the textbook figure:
readable axis names, a legend, clearly distinct colours. The list and comparison
keep their current places on the page.

### Plan

| Step                       | What                                                                                                                                                                                                 | Effort |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| M1. Fix the comparison     | Fix the tooltip bug (with a test); flip lower-is-better axes and say so in the label; readable axis names; distinct colours with no 10-system limit; compare systems of one application only         | S      |
| M2. Protect students' work | Show unsaved drafts with Save / Discard; "Saved in this browser only" notice and "Back up all"; undo after delete; ask before an import replaces a system                                            | M      |
| M3. A real list            | Table with one header, units and sortable columns; status column ("Pick converter"); filter by application; search; labelled buttons; actions bar for selected systems; row links to Open and Report | M      |
| M4. Comparison for hand-in | Values table beside the diagram, best value starred, difference against a chosen system; print or save as image                                                                                      | M      |
| M5. Phones                 | Rows become cards; the comparison stacks                                                                                                                                                             | S      |

M1 and M2 come first: M1 corrects numbers students already hand in, M2 stops
silent loss of work. M1's axis direction and same-application rule change what
the spider diagram shows, so A. Matveev approves them; the tooltip fix is a
plain bug fix. M1–M5 replace backlog item 15.

## Improvement backlog

22 changes in three phases, ordered so the first phase fixes the exercise
workflow in about two weeks of work. Every change runs in the browser and keeps
DriveConstructor a static Next.js export on GitHub Pages: no server, no
accounts, no external services (the current CSP already blocks them).

Effort: S = under a day, M = 1–3 days, L = a week or more.

### Phase 1: make the exercise workflow clear

| #   | Change                                                                                                                             | Fixes                      | Effort |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------ |
| 1   | Progress strip over the schema: each component shows "picked", "choose one" or "no candidate"; a banner says what is still missing | No done state, hidden save | M      |
| 2   | Always show Save and Report; when incomplete, disable them with the reason ("Pick a frequency converter")                          | Hidden actions             | S      |
| 3   | "Open in DriveConstructor" button on each exercise, using the existing `?values=` link                                             | Retyping exercise values   | M      |
| 4   | Inline errors: message under the field, bad value marked red, chart and candidates stay visible but dimmed                         | Errors hide the work       | M      |
| 5   | Chart legend, and the chart line highlighted when a candidate is hovered or picked                                                 | Chart lines unidentifiable | S      |
| 6   | Label schema elements (Load, Motor, Cable, Converter, Grid) and mark the active one clearly                                        | Navigation not visible     | S      |
| 7   | Show exercise-relevant parameters (starting torque) by default; rename "More..." to "Advanced parameters"                          | Hidden settings            | S      |
| 8   | Confirm Reset, and a short "Saved" note after autosave                                                                             | Silent state               | S      |

### Phase 2: readable results and consistent UI

| #   | Change                                                                                                                                                                              | Fixes                    | Effort |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ------ |
| 9   | Candidate cards: 4–5 key values in bold (price, power, speed, efficiency), the rest in a collapsible details row; plain text, not input boxes                                       | Results look like inputs | M      |
| 10  | Candidate table view with sortable columns, as an option for comparing many candidates                                                                                              | Hard to compare          | M      |
| 11  | Replace icon-only actions with icon + text buttons; one button style for primary, one for secondary                                                                                 | Inconsistent actions     | S      |
| 12  | In-page dialogs for name, rename and export instead of `prompt()` / `confirm()`                                                                                                     | Browser dialogs          | M      |
| 13  | Number formatting: thousands separators, unit superscripts, 2 decimals for sizes                                                                                                    | Hard-to-read numbers     | S      |
| 14  | Report as a hand-in page: inputs, chosen components, chart, date, print stylesheet; if incomplete, list what is missing with links back                                             | Report not usable        | M      |
| 15  | My systems: see My systems redesign, steps M1–M5 (M1 and M2 go into Phase 1)                                                                                                        | Empty, cryptic page      | M      |
| 16  | Clearer home page, layout unchanged: one sentence on what the tool does, a small "New here? Start with an exercise" link under the intro, plain-word subtitles under topology names | Unclear entry point      | S      |

### Phase 3: accessibility, mobile, docs

| #   | Change                                                                                                                                                         | Fixes                   | Effort |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ------ |
| 17  | Turn every clickable div and SVG into a `button` with an accessible name; real alt text on schema icons; visible focus style                                   | WCAG keyboard and names | M      |
| 18  | Unique ids for field and slider; `role="alert"` and `aria-describedby` on errors                                                                               | WCAG labels and errors  | S      |
| 19  | Mobile design page, same order as today: a "Jump to chart / candidates" link bar and a "Back to inputs" link; short text labels under the top navigation icons | 2,650 px scroll         | S      |
| 20  | Docs: enable Fumadocs static search, topology-specific Help links, remove placeholder tab text, fix the P-6 image                                              | Docs gaps               | S      |
| 21  | Shared header between app and docs so they read as one site                                                                                                    | Two visual styles       | M      |
| 22  | Small design-token set (type scale, colours, spacing, button styles) in `global.css` so new UI stays consistent                                                | One-person style drift  | M      |

Automated checks to add alongside: an axe-core scan in the existing Playwright
e2e run, so accessibility regressions fail the build.

## Delivery and review

UI changes are reviewed on a demo site before they are merged, so `main` stays
ready to promote and the path to production does not change. The demo site is
https://driveconstructor-experimental.github.io/, in its own organisation with
no custom domain.

### Current deployment

```
 feature branch ──PR──▶ CI: build + Jest + Playwright           (no deploy)
                         │ merge
                         ▼
 main ──CI──▶ push out/ ──▶ driveconstructor-staging.github.io   (staging, every merge)
                                         │ manual PR
                                         ▼
                           driveconstructor.github.io → driveconstructor.com   (production)
```

Today a UI change can only be seen after it is merged, and then it sits in
staging next to model fixes: if it is not accepted, nothing in staging can be
promoted.

### Review flow

```
 UI branch ──deploy script (manual)──▶ driveconstructor-experimental.github.io
                                            │ review, comments on the PR
                                            ▼ approve
 merge ──▶ main ──▶ staging ──manual PR──▶ production   (unchanged)
```

1. Work on the UI branch (see [Implementation status](#implementation-status)).
2. Run the deploy script from that branch; it builds and publishes the branch to
   the demo site.
3. A. Gavrilov and A. Matveev review it there (exercise walkthrough, wording,
   1440 px and 390 px) and comment on the PR.
4. Approve and merge; the change reaches staging and production the usual way,
   one phase at a time with a "What changed" note.

### Deploy script

`.github/scripts/deploy-experimental.sh` (merged in #138), next to
`update-staging.sh` and working the same way. It uses the developer's own git
login: no CI change, no secrets. It stops when the working tree is dirty, the
commit is not pushed or the feedback-form variable cannot be read.

- Runs Jest first (`npm run build`), so a failing branch is never published.
- The footer shows the commit, so reviewers know which build they see.
- `robots.txt` keeps the demo out of search engines; no app code changes.
- A normal push keeps every demo as a commit.
- The site is served from the root, so no `basePath` change is needed.

### Limits and options

- One slot: the last deployed branch replaces the previous one. Fine for two
  reviewers working one phase at a time.
- Manual: no automatic screenshots. The script can later take 1440 px and 390 px
  screenshots of the deployed site.
- If two UI changes ever need review at once, per-PR previews under
  `driveconstructor-staging/preview` (with a deploy key and a `basePath` per PR)
  can be added without changing this flow.

## Validation plan

A. Gavrilov and A. Matveev validate each change against established practice; no
student testing is planned. Because students already know the current UI,
changes keep its layout and wording where possible and add to it rather than
rearrange it.

### Expert review of each change

1. **Heuristic checklist.** Each pull request that changes UI states which of
   Nielsen's ten heuristics it improves and shows before and after screenshots
   at 1440 px and 390 px.
2. **Exercise walkthrough.** Before merging a Phase 1 change, one of the
   reviewers walks exercises P-2 and P-1 end to end as a first-time student
   would, asking at each step: is the next action visible, and is it clear when
   the step is done?
3. **Teaching check (A. Matveev).** Confirms that wording, defaults and what is
   shown by default match the textbook and exercises.
4. **Automated accessibility.** An axe-core scan in the Playwright e2e run fails
   the build on WCAG 2.2 AA violations, so this part needs no manual review.

### Keeping existing users comfortable

- Add, do not move: the schema, input panel, chart and candidate list keep their
  places; new elements (progress strip, legend, labels) are added around them.
- Keep current terms in labels and add plain-word explanations as tooltips or
  subtitles.
- Ship in small releases, one phase at a time, with a short "What changed" note
  linked from the home page.
- Keep the feedback-form link so students can report anything that got harder.

Usage analytics are left out: GitHub Pages offers none, and a third-party script
would need the CSP opened and a privacy notice.
