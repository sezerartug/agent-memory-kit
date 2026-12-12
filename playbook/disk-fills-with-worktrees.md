# The disk fills with agent copies

**Symptom:** The project folder is tens of GB; the machine slows; many `agent-*` working copies exist.
**First check:** `git worktree list`, count and size. For each copy: is its branch merged into main (`git branch --merged main`)? Does it have uncommitted changes (`git -C <copy> status --short`)?
**Fix:** Remove only copies that are merged AND clean (`git worktree remove`; for path-too-long errors use a recursive delete script). Copies with unsaved changes stay and are listed to the owner.
**Rule it created:** [[feedback-worktree-discipline]]; the weekly review measures copies and size.
