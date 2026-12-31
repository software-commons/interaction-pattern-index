# Independent review of the 2021 accordion guidance

All three revision 1 claims fit the [29 November 2021 Note, section 3.1](https://www.w3.org/TR/2021/NOTE-wai-aria-practices-1.2-20211129/#accordion) within their stated conditions. **The pointer question stays open.** These are provisional readings of a historical work in progress. The [19 May 2022 notice](https://www.w3.org/TR/2022/NOTE-wai-aria-practices-1.2-20220519/) retired this guide from the Note track. Read any shorthand about retirement in the [findings](accordion-01-findings.md) in that limited sense. The notice identifies a continuing resource and supplies no independent interaction evidence.

## What changes the answer

| Verification | Test of the claim | Result |
| --- | --- | --- |
| [Open](../sces/records/verification/apg-2021-open-review--1.json) | Remove the previously open panel, permit multiple open panels or move focus to a neighboring menu. | Only the focused header case with a one-panel maximum and an open sibling supports the stated replacement. The newly visible panel’s button indicates expansion. |
| [Close](../sces/records/verification/apg-2021-close-review--1.json) | Require exactly one panel to remain open. Compare closing through the same header with selecting another. | Enter or Space on the focused header closes the visible panel only in the branch permitting direct collapse. Its button then indicates a hidden panel. A maximum of one alone leaves the permission undecided. |
| [Held open](../sces/records/verification/apg-2021-held-review--1.json) | Keep visibility constant and vary the permission to collapse. Check the separate focus discussion in section 6.7. | Visibility explains `aria-expanded="true"`. The design restriction adds `aria-disabled="true"` to that button. This does not settle native disabling, focus, event suppression or a later change of panels. |

The header control is the button in the heading. Follow both Enter or Space subitems and the two relevant state items in section 3.1. A persistent snippet beside a header does not establish that the associated panel is visible. Optional focus navigation supplies no activation result here. The support cautions in sections 2.2 and 2.3 also counsel against extending these readings to particular devices.

## Counterexamples and limits

The section’s example summary suggests one panel at a time. I challenged that summary using the [dated example tables](https://www.w3.org/TR/2021/NOTE-wai-aria-practices-1.2-20211129/examples/accordion/accordion.html) and the [example revision](https://github.com/w3c/aria-practices/commit/d0299b2ec3319fde58cbdcd9b0f9689081fc1129) identified in the November change log. The revision removes the single-panel constraint. That discrepancy rules out relying on the example summary to establish the example’s behavior. The claims instead cite the conditional keyboard and state text.

The [linked script](https://www.w3.org/TR/2021/NOTE-wai-aria-practices-1.2-20211129/examples/accordion/js/accordion.js) was unavailable through the web renderer. Static checks on a separate HTTPS read found a click registration and toggle call at lines 21 and 25. They cannot distinguish the input device, demonstrate hit targets or generalize to the pattern. [Pointer lead](../registry/candidates/fda7cfa6f08d45408b57fe1d7c45a5f0.json) remains unresolved. No lack of support follows. I ran no publisher code.

I checked [publication history](https://www.w3.org/standards/history/wai-aria-practices-1.2/), appendix B, both Notes for errata and correction text, and W3C searches using each dated identifier with correction and retraction terms. I searched `w3c/aria-practices` for accordion issue titles from 29 November 2021 onward and inspected [a keyboard failure report and follow-up](https://github.com/w3c/aria-practices/issues/2172), [a heading proposal](https://github.com/w3c/aria-practices/issues/2510), [a native control question](https://github.com/w3c/aria-practices/issues/3391) and [a navigation objection](https://github.com/w3c/aria-practices/issues/3406). These are challenge leads only. I found no controlling correction reversing a scoped claim in this bounded search.

## Inspection and comparison

I used the [brief’s](accordion-01.md) adoption pins and inspected only the candidate sources, claims and dependencies before independent retrieval. Times below are UTC on 31 December 2026.

| Time | Recorded event |
| --- | --- |
| 06:24:27 | Began the independent evidence pass with the eleven input record digests fixed. |
| 06:24:35–06:24:48 | Read the two dated W3C pages through the web renderer. Checked version links, group, notices, status, introduction, section 3.1, retirement paragraphs, history and the linked [2015 terms](https://www.w3.org/copyright/software-license-2015/). |
| 06:26:27 | After an initial DNS failure, read the two dated URLs again using Python 3.12.16 over HTTPS. Matched the returned URLs, version markers and relevant clauses to the readings. [Two receipts](../sces/artifacts/accordion-01/review.jsonl) bind the tool call and request ordinals to the SHA-256 digests of the uncompressed responses. The separate script probe used ordinal 3 and yielded SHA-256 `05466edaec343ab7c26ea4736d2e660cdc76a7a02ad784aec2bf08664bdc24e4`. |
| 06:26:42 | Closed independent discovery after checking the disabled-control focus discussion. |
| 06:27:34 | Froze the independent assessments before opening the author’s reasoning, findings or trace. The local assessment file had SHA-256 `26ce659edfe95ab97b7fc094c026c37d201903ebaf83a5099e1588f91406e2b9`. |
| 06:27:53 | During comparison, checked the [later edit identified in discovery](https://github.com/w3c/aria-practices/commit/7b134ce6d19497cce8a67db4a9f59980baf853dc). It addresses the example summary and optional navigation. It supplies no replacement for the historical activation and state items. |
| 06:28:21 | Completed comparison. All three claim digests, six dependency references and scoped conclusions agree across separate executions using GPT-6. |

The [research receipts](../sces/artifacts/accordion-01/research.jsonl) identify rendered readings only. This review’s hashes apply solely to its own responses. Neither historical byte identity nor equivalence to the author’s retrieval was established. No source bytes are retained. Both Notes share a publishing lineage. Agreement between executions adds no source authority. The script and issue checks are excluded from the evidence bindings.

This review covers no executable operation or calculated premise. Browser and assistive technology behavior, usability, conformance, timing, cancellation, commitment, failure and recovery remain untested or outside scope. Reopen on relevant corrections, disputed provenance, changed access or content, or the recorded revalidation date. No status change or publication decision is made here.
