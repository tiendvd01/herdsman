# Research

Use the existing Claude input stream and Codex App Server as described in [SDK research](sdk-research.md). Keep scheduling above both adapters to give cancellation and Stop identical behavior. A composer-local queue cannot continue when the GUI disconnects. Engine-internal buffering cannot expose a reliable cancellation boundary for both providers.
