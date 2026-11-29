# Research — Turn timer and Stop

- **Start time** · The first active status event carries a timestamp and is replayed on app reopen. Follow it through `working` and `blocked`. End the timing at a terminal status or turn-end event. A clock started by the component would reset on reconnect.
- **Rendering** · Put the one-second tick in the live indicator. Subtract the original timestamp from the current clock so repaint delays and background time are reflected.
- **Stop** · Use the existing session interrupt command and shared icon button. Keep keyboard behavior and drafts independent of the visual action.
