# Conversation preview contract

| View state | Expected result |
|------------|-----------------|
| Latest user message is fully above the scroll viewport | A single stationary button displays the beginning of its text or an image count for an image-only message. |
| Latest user message intersects the viewport or is below it | The button is absent. |
| Session contains no user message | The button is absent. |
| User clicks the button or activates it with Enter or Space | The transcript scrolls to the original message, the button disappears and keyboard focus stays in the conversation. |
| Message, active session, or viewport geometry changes | Eligibility and content use the latest message of the displayed session. Existing stream-follow behavior still applies. |

The button exposes “Jump to latest user message” along with its preview to assistive technology. The preview uses a single truncated line and sits above the scroll viewport.
