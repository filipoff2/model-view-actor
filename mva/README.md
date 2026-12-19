# Model View Actor (MVA)

![Four MVA groups with numbered API calls, local retry and Uber Actor recovery](mva-flow.svg)

[Open the full-size diagram](mva-flow.svg)

**Reading the sketch.** API 1 succeeds. A2 shows the API 2 error and retries at the user's request. After a second failure, the Uber Actor routes to A3. API 4 succeeds. A rendering fault in V4 sends control back to the Uber Actor, which routes to a safe screen.

## A second example with different failure points


**Who takes control when part of an application fails?**

[Read the conceptual example](MVA.md) to follow one request through four Model–View–Actor groups. Each group owns a screen. A shared Uber Actor coordinates the flow and takes over when a screen actor can no longer make a safe decision.

| Group | Situation | Decision |
| --- | --- | --- |
| MVA1 · Lookup | API 1 fails | A1 keeps the input and waits for the user to retry. |
| MVA2 · Details | API 2 succeeds, but a chart fails | A2 displays the same data as text in V2. |
| MVA3 · Summary | A3 fails before it can respond | The Uber Actor selects a recovery route. |
| MVA4 · Recovery | A4 receives the last confirmed model | V4 offers a safe return to the details. |

