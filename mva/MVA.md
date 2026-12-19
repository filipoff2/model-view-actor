# Model View Actor · Fault tolerance across screens

![Four MVA groups with numbered API calls, local retry and Uber Actor recovery](mva-flow.svg)

[Open the full-size diagram](mva-flow.svg)

**Reading the sketch.** API 1 succeeds. A2 shows the API 2 error and retries at the user's request. After a second failure, the Uber Actor routes to A3. API 4 succeeds. A rendering fault in V4 sends control back to the Uber Actor, which routes to a safe screen.

## A second example with different failure points


A user opens request 42. The first lookup fails. After the user retries, the request loads, but a chart cannot display its data. The user continues to the summary, where the actor itself fails.

These failures look similar to the user. Each interrupts the task. The difference is **who can still make a safe decision**.

## How the application is organized

MVA extends MVVM by giving the ViewModel the role of a screen actor. Each screen has its own **Model** containing its data, **View** presenting that data and **Actor** managing the interaction. MVA1, MVA2 and MVA3 are separate groups within one application. MVA4 provides a recovery path independent of MVA3.

The **Uber Actor** supervises the flow. It receives messages, decides where to go next, records decisions through the logger and instructs the router to activate another group.

## MVA1 · The API fails and the user decides when to retry

The user enters **42** in V1. A1 saves the number in M1 and calls API 1. The call times out. A1 is still healthy and V1 still works, so A1 keeps the number visible and displays a message.

> We couldn't load request 42. Check your connection and choose **Retry**.

No second call happens until the user chooses Retry. When the lookup succeeds, A1 reports **Lookup completed** to the Uber Actor. That is the point where responsibility changes hands. A1 has finished its task. The Uber Actor logs the outcome, selects MVA2 and passes the confirmed request ID through the router.

```mermaid
sequenceDiagram
    actor User
    participant V1
    participant A1
    participant API1 as API 1
    participant U as Uber Actor
    participant L as Logger
    participant R as Router
    participant A2
    User->>V1: Enter 42
    V1->>A1: Find request 42
    A1->>API1: Lookup
    API1-->>A1: Timeout
    A1->>V1: Keep input and offer Retry
    Note over V1,A1: Wait for the user
    User->>V1: Retry
    V1->>A1: Repeat lookup
    A1->>API1: Lookup 42
    API1-->>A1: Found
    A1->>U: Lookup completed for 42
    U->>L: Record retry outcome and destination
    U->>R: Open MVA2 with request 42
    R->>A2: Activate
```

**Who decides?** A1 decides that a read can be retried. The user chooses when. The Uber Actor decides what follows a successful lookup.

## MVA2 · The API succeeds and part of the view fails

A2 calls API 2. The response contains **8 completed items and 2 pending items**. A2 stores those values in M2. The chart in V2 fails while drawing them.

A2 still has valid data and a working text area in V2. It displays the values there and leaves the user on the same screen.

> The chart is unavailable. **8 completed · 2 pending**  
> **Continue** to review the summary.

```mermaid
sequenceDiagram
    participant API2 as API 2
    participant A2
    participant V2
    actor User
    participant U as Uber Actor
    A2->>API2: Load details for 42
    API2-->>A2: 8 completed, 2 pending
    A2->>V2: Draw chart from M2
    V2-->>A2: Chart failed
    A2->>V2: Show warning and values as text
    V2-->>User: 8 completed, 2 pending
    User->>V2: Continue
    V2->>A2: Confirm details
    A2->>U: Details confirmed
    U->>U: Save confirmed values before entering MVA3
```

**Who decides?** A2 chooses a different presentation. API 2 is called only once. If V2 cannot display even the warning, A2 asks the Uber Actor for a different screen. The same kind of fault can require a different response depending on what still works.

## MVA3 · The actor itself fails

The Uber Actor keeps a copy of the confirmed request and gives A3 a working copy. A3 starts preparing the summary and fails before it can send a completion or error message.

This is why the Uber Actor supervises the operation that invokes A3. Waiting for A3 to report its own failure would leave the user stuck. The supervisor observes the failed operation, stops using A3's unfinished state, logs the fault and selects MVA4.

```mermaid
sequenceDiagram
    participant U as Uber Actor
    participant R as Router
    participant A3
    participant L as Logger
    participant A4
    participant V4
    U->>R: Open MVA3 with a working copy
    R->>A3: Prepare summary
    A3--xR: Unhandled failure
    R-->>U: Supervised operation failed
    Note over U,A3: No recovery message from A3 is required
    U->>L: Record A3 failure and handoff to A4
    U->>R: Open MVA4 with confirmed data
    R->>A4: Take control of request 42
    A4->>V4: Show confirmed values and safe actions
```

## MVA4 · Another actor takes responsibility

A4 receives the request number and confirmed values. It can render a simple recovery view without running A3's summary logic.

> We couldn't prepare the summary for request 42. Your confirmed details are still available.  
> **8 completed · 2 pending**  
> **Return to details** or **Close request**

If the user chooses **Return to details**, A4 sends that intent to the Uber Actor. The Uber Actor routes back to MVA2 with the confirmed values. The user can continue without repeating the lookup or automatically re-entering the failing summary.

## Where each level of fault control ends

| Level | What it can handle | When control moves elsewhere |
| --- | --- | --- |
| View component | Detect a drawing failure and report it to its actor | The actor decides whether another presentation is usable. |
| Screen actor | Preserve input, wait for a retry, show partial data or replace a failed component | Escalate when the current screen cannot support a safe action. |
| Uber Actor | Observe an actor failure, restore confirmed state and route to another actor | If recovery also fails, stop automatic routing and offer an independent minimal exit. |
| Logger | Record outcomes and isolate its own errors | A failed log entry must leave the chosen recovery action available. |
| Application restart | Restore a durably saved destination and confirmed data | If only an in-memory copy existed, the previous session cannot be reconstructed from it. |

**Messages and routes serve different purposes.** A message carries a sender, recipient, subject and payload. For example, A1 tells the Uber Actor that lookup 42 succeeded. The route is the Uber Actor's decision to open MVA2 with that ID. A failure observed by the supervisor is a third path, available even when the actor cannot communicate.

The example uses a read operation for retry. If a write times out, the application may need to check whether the server already accepted it before offering another attempt.

## Background

Based on Boguslaw Blonski's [MVA pattern](https://boguslawblonski.medium.com/mva-pattern-809759e6a66e), [MVA: Actor Flow](https://boguslawblonski.medium.com/mva-actor-flow-7acdfdeb5930), [Model View Actor repository](https://github.com/filipoff2/model-view-actor) and explanation of the hand-drawn flow.

