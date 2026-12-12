# The shared pilot went down after your work

**Symptom:** Colleagues report the pilot is not working a few minutes after an end-to-end run, rebuild or restart.
**First check:** Did your run stop the shared ports or overwrite the shared build folder? Is the backend up before the frontend?
**Fix:** Restart in order, verify each service's health, then tell the owner what happened and how long. Give tests their own ports, build folders and database.
**Rule it created:** [[feedback-warn-before-disrupting-shared-env]].
