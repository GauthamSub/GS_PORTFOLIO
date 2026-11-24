# Fresh portfolio review: 200 improvements

Reviewed 2026-11-20 against current source and localhost:5173 in Chrome at 1440×900 and 390×844. This is a read-only product/design review. No application changes were made.

Already implemented: direct gear navigation, project-owned demos, landscape EchoVision inspector, shared automatic sliders with manual takeover, the Air Motor Workshop page, quieter surfaces, real software-logo assets, and one-page print output. Do not reimplement these from older handoffs. The current data removes the MATLAB→GearLab relationship; keep MATLAB's ME2850.01 coursework context unless the user supplies a new correction.

## Findings versus proposals

The first ten items address directly observed behavior or measurable presentation problems. Later items include refinements and optional new features; they are not 200 defects. Advanced engineering views must distinguish illustrative assumptions from actual dimensions, measured results and demonstrated hardware. New records, CAD, photographs and datasets need to exist before features that depend on them are published.

Evidence from this review:

- NASA `RoverPackaging.active` and `NasaSubsystems.selected` can disagree: Chassis selection leaves Sampling Arm details/reach active.
- GearLab can retain a Failure readout after hiding all failure points. Its mobile plot tick text scales to about 7px.
- EchoVision Trace updates step/highlighting without keeping selected component/readout or phone photo in sync.
- Early slider takeover before the first demo starts leaves Replay absent: `DemoControls` requires `demo.ran`.
- Skills' empty readout is 336px tall on desktop, containing only a header and “Nothing selected.”
- Shared ProjectLayout places role/status/navigation after large interactive modules. Role appears roughly 3,000px down on GearLab/NASA phone pages; jump links arrive later still.
- ParkSense's mobile camera/orbit toolbar precedes the primary distance slider; small scene labels are difficult to read.
- Drawing search has no explicit combined clear action. The zero-results text suggests All even when All is already selected and the nonmatching query persists.
- Print-to-Letter output was checked and is one page. Do not list pagination as a current failure. Direct /#about also settles at full opacity; an in-flight scroll screenshot is not evidence of a permanently faded section.
- Root review plus independent project reviews reported no page errors or horizontal overflow on the inspected routes. Lazy images appearing blank in an unscrolled full-page screenshot are not sufficient evidence of broken assets.

## 1–10: fix the current interaction inconsistencies

1. Unify NASA's two subsystem selectors so the model, source image and readout always describe the same subsystem.
2. When GearLab hides a selected point's layer, clear/reselect it or explicitly identify the selection as hidden.
3. Synchronize EchoVision's trace stage with its selected component and explanatory readout.
4. Offer Replay after manual slider takeover even if the automatic demonstration never started.
5. Collapse Skills' 336px empty readout to a compact prompt; reserve detail space after a selection.
6. Surface a compact project role/status line before the multi-screen interactive artifact.
7. Move project jump links above the long modules they are intended to navigate.
8. Give GearLab's phone plot a responsive layout with readable axis and specimen labels.
9. Put ParkSense's distance control before its camera/orbit toolbar on phones.
10. Add a drawing-search clear action that resets query and category together.

## 11–20: make automatic demonstrations more intentional

11. Coordinate demos so only the most relevant visible experiment runs automatically.
12. React to live reduced-motion preference changes, not only the setting at initial mount.
13. Distinguish user-paused demos from demos paused because their section is offscreen.
14. Remember completed demonstrations within the browsing session to avoid repeating them on every return.
15. Add a concise “What changed?” result after each automatic demonstration finishes.
16. Let visitors replay a meaningful scenario rather than an unexplained sweep between endpoints.
17. Keep automatic narration and current engineering state driven by the same scenario clock.
18. Provide an explicit play action for visitors who prefer demonstrations to start on demand.
19. Avoid automatic mode changes while a visitor is reading or editing another control in the same module.
20. Offer a site-level motion preference that can reduce effects while preserving manual experiments.

## 21–30: improve the homepage's editorial hierarchy

21. Compare a shorter hero against the current viewport-filling layout using real reviewers.
22. Turn the rig's secondary controls into one quiet “Explore the rig” action.
23. Show just one hero rig explanation at a time, with the other modes available deliberately.
24. Make the rig's schematic-versus-hardware distinction readable without tiny caption text.
25. Decide whether About belongs before or after Work based on the intended recruiting journey.
26. Add one compact current-availability sentence instead of scattering employment context across sections.
27. Reduce repetition between featured project descriptions and the gear's project list.
28. Use project titles that name the engineering problem, with organization names as context.
29. Give each featured thumbnail a deliberate crop and consistent visual weight.
30. Keep the homepage's main path clear: identity, strongest work, supporting evidence, contact.

## 31–40: make browsing feel connected

31. Add a focused project finder based on interests such as testing, mechanisms and embedded hardware.
32. Let project tags navigate to a genuinely related artifact rather than acting as decoration.
33. Add contextual breadcrumbs on Workshop subpages and drawing detail views.
34. Show the next project based on a meaningful engineering connection, not only array order.
35. Let visitors copy a link to the exact experiment state they are viewing.
36. Restore filters and inspector selections when visitors return from an artifact.
37. Add a compact keyboard-accessible quick-jump palette for projects and drawings.
38. Provide a two-project comparison view focused on contribution, evidence and constraints.
39. Add a short curated “Start here” route through three strong artifacts.
40. Make completed coursework, ongoing research and incoming placement distinctions clear in discovery views.

## 41–50: deepen the GearLab data experience

41. Add an accessible data table sharing the same selection state as the S–N plot.
42. Offer CSV export for the eight explicitly tabulated tests, with source-slide references and runout flags.
43. Let visitors compare two documented specimens without changing the overall plot scales.
44. Highlight the documented tests at equal stress to show observed life scatter without inventing a cause.
45. Explain runout censoring through a short, user-triggered visual sequence.
46. Add descriptive residuals against the published fit, clearly separated from a new statistical analysis.
47. Show measured points, published reference data and fitted curves with distinct persistent identities.
48. Provide a selected-test dossier linking only the records actually available for that specimen.
49. Clarify source-image mode so selection controls do not imply an absent highlight on the scanned chart.
50. Explain the six un-tabulated tests without reconstructing numerical values from ambiguous plot markers.

## 51–60: build a GearLab mechanics laboratory

51. Add a hypothetical waist-diameter explorer showing stress sensitivity at constant bending moment.
52. Show why bending stress scales with diameter to the inverse third power in that model.
53. Propagate user-entered dimensional uncertainty into stress bounds without inventing measured tolerances.
54. Connect moment, section modulus and outer-fiber stress in one optional derivation view.
55. Link a rotating surface point to tension, neutral axis and compression at the same angle.
56. Add source-backed calibration conversion between dial setting, rpm and test duration.
57. Explain cycles-versus-time using the selected calibrated speed and explicit constant-speed assumption.
58. Add an annotated fracture viewer only for photographs with verified specimen identity and permission.
59. Compare before/after specimen inspection views when matched records actually exist.
60. Export a concise experiment-state image with assumptions, units and source attribution attached.

## 61–70: make NASA's mechanism exploration coherent

61. Show arm reach only when the sampling arm is the active subsystem.
62. Show suspension articulation only when Suspension is active.
63. Pair each selected subsystem with its exact supporting source drawing.
64. Add target-point inverse kinematics using the documented two-link lengths and explicit planar assumptions.
65. Display both elbow configurations when a target has two solutions.
66. Identify unreachable targets instead of stretching link geometry to meet them.
67. Add user-defined joint-limit comparisons labeled as hypothetical limits.
68. Show shoulder, elbow and end-effector coordinate frames as an optional overlay.
69. Add a singularity explanation near full extension without implying a validated rover controller.
70. Keep all source dimensions, units and assumed mounting locations inspectable in one concise panel.

## 71–80: add a NASA terrain and packaging laboratory

71. Solve illustrative rocker-bogie poses while preserving the modeled rigid link lengths.
72. Offer a small set of meaningful terrain profiles: step, depression and alternating wheel heights.
73. Mark loss of wheel contact explicitly instead of visually forcing every wheel onto terrain.
74. Show clearance only for the geometry and ground profile actually modeled.
75. Compare left/right terrain profiles in an optional differential-chassis explanation.
76. Synchronize selected features between the source sketch and simplified mechanism.
77. Add a requirements-to-subsystem map based on actual PDR requirements when available.
78. Add mass or packaging trade studies only after real component envelopes and budgets are supplied.
79. Show the difference between documented rover envelope and illustrative internal proportions.
80. Allow export of a selected conceptual rover pose with assumptions included.

## 81–90: turn ParkSense into a focused debugging story

81. Drive the top-level timeout explanation and garage fault mode from one shared scenario state.
82. Add a synchronized event timeline for distance, echo, keypad, matrix and servo changes.
83. Let visitors scrub the event timeline to inspect the exact state at one instant.
84. Compare bounded and blocking waits using identical input events side by side.
85. Highlight the exact keypad event that is missed during the blocking wait.
86. Add boundary test presets immediately below and above each documented distance threshold.
87. Expose actual comparison rules at threshold equality from the verified firmware/report.
88. Add a noisy-sensor scenario clearly labeled as a hypothetical extension.
89. Compare proposed hysteresis with original threshold behavior without rewriting project history.
90. Let visitors save and replay one deterministic fault scenario locally.

## 91–100: improve ParkSense's scene and diagnostics

91. Move overlapping bumper/sensor/distance labels into a clean external readout.
92. Hide tiny in-scene phone text while keeping readable values in HTML.
93. Put orbit controls behind an optional camera-settings disclosure.
94. Use a stable default camera that shows sensor, wall and front bumper immediately.
95. Make the physical keypad appear only when access control or missing-key behavior is relevant.
96. Keep the simulator introduction specific to the current distance or fault mode.
97. Add an optional source-linked execution trace after the firmware source is reviewed for publication.
98. Show the modeled sensing region as an explanatory envelope, not a certified sensor accuracy map.
99. Connect the simulated hardware path to matching schematic components and the bench photograph.
100. Group CAD, prototype and firmware evidence as distinct stages under one coherent project story.

## 101–110: finish EchoVision's current inspector

101. Give “trace visited” components a different style from the actually selected component.
102. Keep aria-pressed consistent with the component that controls the readout.
103. On phones, reveal the photo that can actually show the active trace stage.
104. Change Show Annotations to Hide Annotations when the overlay is enabled.
105. Add contextual zoom for the landscape inspector, not just the separate reference gallery.
106. Make zoom open an upright view with clear access to the untouched original.
107. Remove low-value empty Power panels in favor of a compact undocumented-packaging note.
108. Keep Camera, Controller and Speaker names consistent across buttons, markers and signal flow.
109. Let visitors replay the alert sequence from its first stage with a clear end state.
110. Explain the distinction between bench integration and enclosed installation once, near the photos.

## 111–120: build a stronger EchoVision engineering story

111. Add an optional packaging-constraints view for field of view, sound outlet and service access.
112. Connect enclosure features to the requirements they address using actual design records.
113. Add an actual CAD cutaway only after the source model and component placement are supplied.
114. Show a real assembly/service sequence when step photographs are available.
115. Add a component-envelope comparison using verified dimensions rather than estimated photo geometry.
116. Create a power-budget explorer from documented parts and measured current values.
117. Show runtime estimates with assumptions and uncertainty rather than an unsupported battery-life claim.
118. Add TinyML validation results only from the actual model and recorded test dataset.
119. Let visitors compare false positives and false negatives using genuine labeled examples.
120. Present a concise next-iteration plan distinguishing completed work from proposed improvements.

## 121–130: give the Air Motor more engineering substance

121. Make component feature lists aware of the selected photo face.
122. Add “See this feature” links that switch to the photograph where the feature is visible.
123. Enable previous/next navigation between the primary photos inside the inspector lightbox.
124. Replace provisional functional names only after the course drawing or user confirms them.
125. Add confirmed material and stock information when supplied.
126. Build a compact process traveler connecting each part to its real machining operations.
127. Add actual datum and workholding decisions rather than generic milling descriptions.
128. Explain finishing and deburring decisions using the user's actual process notes.
129. Add inspection records for the dimensions that matter once measurements exist.
130. Keep the pending assembly milestone visible before visitors explore the photographs.

## 131–140: prepare an ambitious Air Motor extension

131. Match actual drawing features to their photographed counterparts interactively.
132. Add a bore/shaft fit explorer using real nominal dimensions and measured sizes.
133. Separate measured fit from an educational hypothetical fit example.
134. Build an exploded assembly only from the real CAD and verified mating relationships.
135. Synchronize part identities across photo, CAD, assembly and BOM views.
136. Animate the actual mechanism only after motion geometry and joints are known.
137. Explain inlet/exhaust flow only after porting and operating principle are verified.
138. Add assembly-video chapters linked to the relevant parts and operations.
139. Link run footage to measured rpm/pressure logs if those measurements are collected.
140. Create an as-designed/as-built comparison without confusing perspective distortion with dimensional error.

## 141–150: turn the Drawing Library into a stronger working index

141. Group the three ParkSense enclosure screenshots as views of one design rather than three unrelated drawings.
142. Distinguish dimensioned sheets, CAD screenshots, parts and assemblies with accurate categories.
143. Rename “CAD / NX” to a label that clearly identifies Siemens NX.
144. Give search results a compact list option for quick scanning on phones.
145. Preserve drawing search/filter state in a shareable URL.
146. Show the match reason when a caption or project name triggered a result.
147. Add a local inspection preview before opening the full original in another tab.
148. Link a selected drawing feature to its related case-study explanation where the relationship is known.
149. Add revision history only for actual dated revisions, never inferred design iterations.
150. Make units, title-block scale and display scaling clearly separate facts.

## 151–160: evolve Skills into a useful evidence navigator

151. Offer task-based paths such as modeling, testing, embedded integration and fabrication.
152. Link every skill connection to the most specific relevant artifact instead of only a project homepage.
153. Explain evidence type: drawing, photo, measured data, report, coursework or user-confirmed scope.
154. Make coursework connections discoverable without requiring visitors to guess which tool reveals them.
155. Add real course artifacts only after selecting and reviewing them for publication.
156. Let visitors compare how one tool was applied in two different projects.
157. Add the Air Motor as fabrication evidence without fabricating software associations.
158. Give NX certification-in-progress a dated status rather than a vague permanent badge.
159. Make the evidence ledger exportable as a concise skills-to-project reference sheet.
160. Keep one underlying relationship dataset feeding both map and ledger views.

## 161–170: improve media as evidence

161. Add synchronized zoom/pan for legitimate paired comparison photographs.
162. Offer a before/after slider only for matched views with meaningful correspondence.
163. Add full-screen inspection for complex drawings while keeping controls readable.
164. Let visitors open the current annotation's supporting document at the relevant page.
165. Add image-source metadata: artifact type, date if known, and original filename/context.
166. Provide a clean annotated-image export with source and assumptions attached.
167. Show unavailable assets as a useful recovery state rather than an empty matte rectangle.
168. Preserve the selected photo and zoom when temporarily reading its explanation.
169. Load sharper image levels progressively as visitors zoom.
170. Add publication-ready video posters and captions for real recordings as they arrive.

## 171–180: improve case-study writing and evidence structure

171. Shorten GearLab's repeated institution/title treatment so its engineering subject appears earlier.
172. Rename Marion's page around the teaching UTM rather than broad “Early Engineering Projects.”
173. Consolidate Marion's repeated iteration/documentation claims into one contribution and evidence summary.
174. Give Reph an anonymized finding-to-concept chain using publishable discovery evidence.
175. Keep Reph's concept-stage limitations separate from any future product-outcome claims.
176. Build a small cross-project record of design decisions, each linked to its actual artifact.
177. Keep fact provenance in the data model instead of repeating defensive caveats in every paragraph.
178. Add concise trade-off explanations where real alternatives and decisions are documented.
179. Date meaningful progress updates so ongoing research and pending builds do not look abandoned.
180. Replace generic next-project order with a brief reason that connects the engineering work.

## 181–190: make complexity work on phones and assistive technology

181. Let complex experiments expand into a dedicated focus view with fewer surrounding distractions.
182. Make graph text responsive in screen pixels instead of shrinking a fixed desktop SVG.
183. Provide keyboard/table alternatives for selecting small plot points.
184. Offer non-drag controls for every drag-only mechanism interaction.
185. Keep semantic selection separate from trace/progress highlighting across all inspectors.
186. Honor browser text enlargement without controls colliding or disappearing.
187. Keep active explanations within a sensible phone viewport after selection without stealing focus.
188. Make in-page navigation targets account for the fixed header at every breakpoint.
189. Provide concise accessible summaries of each interactive result rather than frame-by-frame narration.
190. Test orientation changes and touch cancellation while a slider or model is being manipulated.

## 191–200: make the polished result easier to maintain and publish

191. Use a single reviewed content record to feed project summaries, print output and metadata.
192. Add a production portfolio URL/QR to the print sheet once the domain is chosen.
193. Date or version the print sheet from content updates rather than a hard-coded month forever.
194. Add an automated internal-link and asset audit to catch stale case-study references.
195. Add a small regression suite for selector synchronization, hidden-point selection and slider takeover.
196. Keep representative phone/desktop screenshot comparisons for the most complex widgets.
197. Create route-specific previews from real artifacts and verify their published sharing appearance.
198. Measure production page loading before adding more 3D or visual effects; defer optional features appropriately.
199. Keep a checked publication manifest separating approved assets from private/unreviewed source files.
200. Choose one signature advanced interaction per project and finish it before adding another.

## Suggested implementation sequence

First fix 1–10. Then choose one advanced experiment: GearLab specimen sensitivity, NASA inverse kinematics, ParkSense event recorder, EchoVision requirements/packaging review, or Air Motor drawing-to-photo traveler. Most source-dependent extensions should wait for real CAD, measurements or test records. Keep advanced modes optional.

## Paste-ready handoff

Read this fresh review and current PROGRESS.md before editing. Earlier handoffs contain completed work and obsolete evidence mappings. Reproduce the directly observed state inconsistencies first. Fix selector/readout synchronization, hidden chart selections, Replay after early manual takeover, empty evidence spacing, primary-control order, and mobile plot readability. Preserve direct gear navigation, current landscape media, real asset sources, verified project status and shared demo takeover behavior. Do not recreate old pinning or fabricate measurements/geometry.

Implement in small passes. Use the 200 items as a prioritized backlog, not permission to build 200 controls. Choose at most one signature advanced interaction per project; every assumed or hypothetical parameter must be explicit. Existing real CAD/data/drawings determine what is publishable.

Verify keyboard/touch, reduced motion including live preference changes, selector consistency, source/annotation alignment, direct route loading, Back behavior, console/network errors and phone overflow. Run the production build through context-mode when implementing. No push or deployment is authorized by this review alone.
