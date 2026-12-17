# A changed static file or image does not update for visitors

**Symptom:** You replaced an image (or added a watermark to it) at the same address, but visitors and the CDN keep showing the old file.
**First check:** Look at the response headers of the file. A "public, immutable, one year" cache header means browsers will not ask again.
**Fix:** Never change the content behind an address that was served as immutable. Publish the new file under a new, versioned address (for example a `/v2/` path segment) and switch the references.
**Related protection:** A watermark drawn as a CSS or script layer disappears in the large view or when the file is saved. A watermark that must survive has to be burned into the file on the server; disabling the right-click menu only discourages casual copying.
**Rule it created:** Judge each change by performance, security and flexibility (see [[feedback-engineering-mindset]]); caching is part of that review.
