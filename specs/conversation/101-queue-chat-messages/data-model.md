# Data Model

A queue belongs to one session. Entries have a stable UUID, nonempty text, image attachments and the selected reasoning effort. Preserve insertion order. An entry is waiting, dispatching or uncertain. Success removes the accepted entry; a confirmed rejection returns it to waiting and pauses the queue. An uncertain entry requires explicit dismissal after checking the transcript. The user can submit a new message if delivery did not occur. Global pause reasons cover Stop, errors and session restart.
