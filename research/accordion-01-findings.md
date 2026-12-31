# Accordion header findings

The [29 November 2021 W3C Group Note](https://www.w3.org/TR/2021/NOTE-wai-aria-practices-1.2-20211129/#accordion) describes opening a panel with Enter or Space. Closing it through the same header depends on whether the design allows that action. The concrete distinction is between a panel being visible and its header offering a way to close it.

These are provisional readings of section 3.1 of a historical work in progress. The [19 May 2022 notice](https://www.w3.org/TR/2022/NOTE-wai-aria-practices-1.2-20220519/) retired the Note track. The notice supplies context only. The claims describe the earlier guide and establish no present conformance requirement.

## Three bounded readings

| Starting conditions | Documented result | Provisional claim |
| --- | --- | --- |
| The target is hidden. Its header button has focus. A different panel is open and the design allows at most one open panel. | Enter or Space opens the target and closes the previous panel. The visible target's button has `aria-expanded` set to true. | [Opening, revision 1](../sces/records/claim/apg-2021-open--1.json) |
| The target is visible. Its header button has focus and can close it directly. | Enter or Space closes the target. The hidden target's button has `aria-expanded` set to false. | [Closing, revision 1](../sces/records/claim/apg-2021-close--1.json) |
| The panel is visible and the design disallows direct collapse. | The associated button has `aria-expanded` and `aria-disabled` both set to true. This is a state description only. | [Held open, revision 1](../sces/records/claim/apg-2021-held--1.json) |

The first case narrows the opening branch to make the effect on the other panel explicit. It supplies no sibling result for a design that allows several panels to remain open. A one-panel maximum alone does not decide whether the last visible panel can close. The second and third cases differ in that permission. A restriction on direct collapse leaves open the possibility of switching to a different header.

## Alternative readings and gaps

- **Activation and navigation.** The target is the button within the heading. A nearby menu or an unfocused heading falls outside the key mapping. In the 2021 section the optional arrows, Home and End move focus. They supply no panel transition here. Treating the other key entries as a normative mandate would exceed the authority of this guide.
- **Example and pattern.** A demonstration with one panel visible cannot settle the behavior of every accordion. The [change inquiry](accordion-01-discovery.md) found a later edit concerning optional navigation and the example description. Neither provides contrary instructions for the same two historical activation branches. The version comparison is a check within one source family.
- **Pointer route unresolved.** The [fourth lead](../registry/candidates/fda7cfa6f08d45408b57fe1d7c45a5f0.json) lacks an explicit pointer gesture and state transition in the inspected pattern and descriptive example text. A button designation alone does not specify a click target or tap result. A reported chevron problem in an example does not prove missing support. Reopen with an exact edition that documents the gesture, target, configuration and result. A test of a specific implementation would answer a separate question.
- **Untested behavior.** The programmatic state describes the header button. How a particular interface renders, announces or enforces it remains untested. Neither a user outcome nor an accessibility assessment follows. Pending, committed, cancelled, failed and recovery paths remain outside these descriptions. There is no transaction or timing model in the proposed claims.

The [brief](accordion-01.md) and [discovery record](accordion-01-discovery.md) fix the questions, scope and inspection route. The search found no controlling correction that reverses these narrow readings. The search was bounded. A relevant correction, disputed passage or inaccessible edition requires renewed examination. No canonical entity, disposition, operation or release is proposed here.
