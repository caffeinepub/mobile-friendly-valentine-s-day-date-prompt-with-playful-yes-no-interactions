# Specification

## Summary
**Goal:** Fix button label placement so “Try and catch me” stays inside the No button and the “pick me! pick me!” cloud stays anchored to the Yes button, and make Yes-button growth much slower and capped when users trigger No-button dodges.

**Planned changes:**
- Render “Try and catch me” only within the No button bounds and remove/prevent any separate floating/duplicate label near it across viewport sizes and interactions.
- Ensure the cloud bubble containing exactly “pick me! pick me!” is visually anchored only above/near the Yes button and never appears above/near the No button (including on hover/touch).
- Adjust the Yes button scaling behavior so it increases very slowly and smoothly only on user-triggered No interactions, with a reasonable maximum cap and no growth from non-user-triggered No movement.

**User-visible outcome:** The No button displays only its in-button text (“Try and catch me”) with no stray labels, the “pick me! pick me!” cloud consistently appears only near the Yes button, and the Yes button grows subtly and smoothly (and stays within a cap) as the user tries to click the No button.
