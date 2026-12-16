# Showkeeper Social Media Pipeline

Flow: generate (agent fleet) -> review on Telegram -> post to LinkedIn page.

- `brand/`: Showkeeper brand rules and philosophy. Every agent reads this first.
- `content/drafts/`: generated posts awaiting review.
- `content/approved/`: posts approved by the owner, ready to publish.
- `content/published/`: posts already published, with the post log.

Scope: LinkedIn page only for now (English and Spanish). Instagram and TikTok are deferred; keep code network-agnostic.
Budget: free tiers and free tools only.
Never publish anything that is not in `content/approved/`.

Decisions:
- Formats: text posts and posts with one image. Images are generated locally from brand tokens (free), no paid generation.
- Review: Telegram bot (approve / edit / reject). Bot token and LinkedIn credentials go in `.env` (gitignored), never in the repo.
- Run: manual command, no cron.
- Publishing target: LinkedIn company page, owner is page admin.
