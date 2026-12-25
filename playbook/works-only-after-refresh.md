# A page works after a refresh but not when reached by a link

**Symptom:** A form, map, check box or other embedded third-party part stays empty when the visitor arrives through a link inside the site, but works when the address is opened directly or refreshed. It looks random.
**First check:** Reproduce both ways with the browser console open. Is there a message that the content security policy blocked something?
**Fix:** In sites that change pages without reloading the document, the security headers of the FIRST page stay in force. A permission given only on the target page is therefore missing. Give the permission, as narrow as possible, on every page from which the visitor can arrive, or force a full page load to that page.
**Prevention:** After every change to security headers or third-party parts, smoke-test both ways: open the address directly, and arrive by a link. Show a visible error with a retry when a third-party part does not load.
**Rule it created:** [[feedback-targeted-testing]], [[feedback-honest-reporting]] (an early explanation was recorded as the cause before both ways were tried).
