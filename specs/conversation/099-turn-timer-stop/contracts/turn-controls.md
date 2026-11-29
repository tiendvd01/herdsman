# UI Contract — Turn controls

| Session | Live conversation row | Composer action |
| --- | --- | --- |
| Working or awaiting permission | `Working (Ns)` or `Working (Nm Ns)`. Continue rendering any streamed text. | Icon button named `Stop`. It interrupts the current session. |
| Working without a recorded start | `Working` | `Stop` |
| Idle, ended or errored | Existing transcript and any finished-turn summary | `Send` |
| History only | Existing transcript and finished-turn summaries | Composer hidden |

Activating Stop preserves the draft. A failed request shows an error and allows a retry.
