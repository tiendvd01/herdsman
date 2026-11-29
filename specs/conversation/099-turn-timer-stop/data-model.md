# Data Model — Active turn

Each session view derives an optional start timestamp from the first `working` or `blocked` status event of the active turn. Further active events preserve it. Other statuses, a turn-end event or a resumed agent clear it. Replay reconstructs this value from the existing log.

The displayed elapsed time is whole seconds since that timestamp, clamped to zero. The timestamp is independent of the finished-turn duration and of the composer's draft.
