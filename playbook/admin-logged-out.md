# An admin is logged out during your checks

**Symptom:** The owner is suddenly logged out of an admin panel while you run automated checks.
**First check:** Repeated automated admin logins logged the owner out. Does the product limit sessions per account? Did your scripts log in with a privileged account?
**Fix:** Stop automated privileged logins. Use read-only database queries or separate test accounts; take admin screenshots only when the owner is out of the panel.
**Rule it created:** [[feedback-no-privileged-login-for-verification]].
