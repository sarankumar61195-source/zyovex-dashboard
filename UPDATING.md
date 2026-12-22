# How to update status.json

Edit only `status.json` and commit it to `main`. The app picks it up on its next refresh (GitHub's raw file can take a few minutes to show the change).

```
{
  "version": 1,
  "updated": "2026-12-22T20:43:00Z",   // ISO time in UTC; the app shows it as "Updated ..."
  "note": "Every % is an estimate.",    // short line under "Every project"
  "projects": [
    {
      "id": "scam",                     // stable, never change it
      "name": "Scam protection app",
      "stage": "Plan",                  // one of: Idea, Plan, Build, Test, Launch
      "pct": 35,                        // 0 to 100
      "who": "you",                     // you | claude | hold | done
      "status": "Where it stands now, one or two sentences.",
      "next": "The next step.",
      "link": "https://claude.ai/artifact/...",  // only https://claude.ai/ links are shown, else ""
      "theme": "scam"                   // colour and icon: scam pay python store revela call video colour talk news insta lime gold rose
    }
  ]
}
```

Always set `updated` to the time of the change, and never set it in the future: the app keeps whichever copy is newest.
Keep it public-safe: no passwords, keys, phone numbers, client names or money figures.
