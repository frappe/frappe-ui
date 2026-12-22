---
'frappe-ui': patch
---

Editor: an image with a caption, alone in its paragraph, is now saved as a
`<figure>` with a `<figcaption>`, so mail clients and pages that render the
saved HTML show the caption. Other images are saved as before.
