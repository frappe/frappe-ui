---
'frappe-ui': patch
---

Editor: a captioned image is now saved as a `<figure>` with a `<figcaption>`
instead of only a `data-caption` attribute, so mail clients and pages that
render the saved HTML show the caption.
