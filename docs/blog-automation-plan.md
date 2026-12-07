# Automated blog articles: plan

Status: **not started**. Written 7 December 2026 so we can pick it up later.

## Goal

Claude writes health-advice articles on a schedule. Staff review them in glad-dashboard and approve, edit or reject each one. Approved articles are committed to this repo as Markdown, and Amplify rebuilds and publishes the site automatically.

Nothing is published without a pharmacist's approval.

## Why it's simple

- Every post is one file: `src/content/blog/<slug>.md` (frontmatter plus Markdown, loaded by `src/data/blog.ts`).
- Amplify rebuilds on every push to the connected branch, so publishing just means committing that file.

## Flow

```
EventBridge Scheduler ──> generate-article Lambda ──> Claude API (+ web search on nhs.uk)
                                   │
                                   ▼
                        blog_drafts table (status = pending) ──> email / WhatsApp: "ready to review"
                                   │
                                   ▼
             glad-dashboard "Articles" page ──> chatbot API /staff/blog-drafts
              (preview, edit, approve, reject, regenerate with notes)
                                   │ approve
                                   ▼
            GitHub Contents API: commit src/content/blog/<slug>.md ──> Amplify build ──> live
```

## Components

### 1. Topic selection
- A seasonal topic list (hay fever in spring, sun safety and travel health in summer, flu jabs in autumn, colds and flu in winter, and so on), plus a `blog_topics` queue staff can add to from the dashboard.
- Skip topics or slugs that already exist in `src/content/blog/` or `blog_drafts`.

### 2. Generator Lambda (`glad-pharmacy-chatbot/lambda_fns/`)
- Python, matching the existing Lambdas (pymysql/SQLAlchemy, secrets from Secrets Manager via `secrets_client.py`).
- Uses the official `anthropic` Python SDK:
  - model `claude-opus-5-5`, `thinking: {type: "adaptive"}`, streaming with `get_final_message()`;
  - server-side refusal fallback enabled;
  - `web_search_20260209` tool with `allowed_domains: ["nhs.uk", "gov.uk"]` and a sensible `max_uses`.
- System prompt (cacheable, kept in the repo):
  - audience: older UK readers, plain English, UK spelling, light and warm tone;
  - frontmatter schema: `title`, `description`, `date`, `tag`, optional `author`;
  - callout syntax: `> [!TIP] title` and `> [!URGENT] title`;
  - the allowed internal links (service slugs from `src/data/services.ts`, `/#contact`, `/blog`);
  - safety rules: no prescription-only medicines recommended by name, always include when to get urgent help (111, 999, GP), no dosing beyond what's on the pack or NHS pages;
  - `src/content/blog/cold-and-flu-guide.md` as the house-style example.
- Output: the whole `.md` file as text. Sources are collected from the web search results.
- Validation before saving:
  - frontmatter parses and all required keys are present;
  - every `/services/...` link is a real slug;
  - word count is between 700 and 1,400;
  - callouts are well formed;
  - the slug is unique.
- If validation fails, ask Claude once to fix it; if it fails again, save the draft with `status = failed` and the errors.
- Rough cost: $0.30–$0.60 per article on Opus 5.5 including web search.

### 3. Database (`glad-pharmacy-chatbot/database/`)
New model plus migration, following the `prescription_signups` pattern:

| column | type | notes |
|---|---|---|
| id | int PK | |
| slug | varchar(120) unique | |
| title | varchar(200) | |
| description | varchar(300) | |
| tag | varchar(60) | |
| markdown | mediumtext | full file including frontmatter |
| sources | JSON | `[{url, title}]` from web search |
| status | varchar(20) | `pending`, `approved`, `rejected`, `published`, `failed` |
| model | varchar(60) | |
| generation_notes | text | validation errors, regenerate feedback |
| reviewed_by | varchar(120) | Cognito user |
| reviewed_at | timestamp | |
| review_notes | text | rejection reason |
| publish_at | timestamp null | scheduled publish |
| commit_sha | varchar(40) | |
| created / updated | timestamp | |

Optional `blog_topics` table: id, topic, notes, added_by, used (bool), created.

### 4. Staff API (`glad-pharmacy-chatbot/routers/staff/` or a new `routers/blog/`)
Behind the existing Cognito staff auth:

- `GET /staff/blog-drafts?status=` lists drafts.
- `GET /staff/blog-drafts/{id}` returns one draft.
- `PUT /staff/blog-drafts/{id}` saves edited Markdown (re-runs validation).
- `POST /staff/blog-drafts/{id}/approve` takes optional `publish_at`; with no date it commits now.
- `POST /staff/blog-drafts/{id}/reject` takes a `reason`.
- `POST /staff/blog-drafts/{id}/regenerate` takes `notes` and invokes the generator Lambda with feedback.
- `POST /staff/blog-drafts/generate` runs the generator now with an optional topic.
- `GET/POST /staff/blog-topics` manages the topic queue.

### 5. Dashboard page (`glad-dashboard/src/pages/`)
React 18, react-bootstrap and react-oidc-context, like the other pages.

- A list with status filter tabs (Pending, Scheduled, Published, Rejected).
- A draft view with a Markdown editor beside a live preview. Ideally the preview reuses the website's renderer: `react-markdown` plus the same callout splitting from `src/data/blog.ts`, so it looks the same as on the site.
- A sources panel with links to the NHS pages used.
- Actions: Save, Approve (now or pick a date), Reject with a reason, Regenerate with notes.
- The approver's name is recorded automatically.

### 6. Publishing
- Use a **GitHub App** (preferred) or a **fine-grained personal access token** limited to the glad-website repo with *Contents: read and write*. Store it in Secrets Manager.
- On approval: `PUT /repos/{owner}/glad-website/contents/src/content/blog/{slug}.md` with a base64-encoded body and the message `Add blog post: {title}`, then save `commit_sha` and set `status = published`.
- Scheduled publishing: a small Lambda on an hourly EventBridge schedule publishes `approved` drafts whose `publish_at` has passed.
- Optional: open a pull request instead of committing to `main`, if we want a second check in GitHub.
- Optional: record the Amplify build result from the Amplify job-status EventBridge event.

### 7. Notifications
- When a new draft is ready: email via `ses_client.py`, or WhatsApp via `whatsapp_client.py`, to a staff list.
- When an article is published: a short confirmation with the live link.

### 8. Schedule
- An EventBridge Scheduler rule, e.g. every other Monday at 07:00 Europe/London, invokes the generator Lambda.

## Safety and trust

- A pharmacist approves every article. Consider adding `reviewedBy` (name and GPhC number) to the frontmatter and showing it on the post. It builds trust and helps Google's health-content (E-E-A-T) assessment.
- Sources are kept for every draft.
- Rejected drafts and their reasons are kept, to improve the prompt over time.
- The Anthropic API key and GitHub credentials live only in Secrets Manager, used by the Lambdas and the API, never in a browser bundle.

## Phases

1. **Backend:** the `blog_drafts` model and migration, the generator Lambda (invoked by hand), the staff API endpoints.
2. **Dashboard:** the Articles page with preview, edit, approve and reject.
3. **Publishing:** the GitHub commit on approval, scheduled publishing, commit SHA tracking.
4. **Automation:** the EventBridge schedule, the topic queue, notifications.

## Needed from us before starting

- An Anthropic API key (Claude Console) stored in Secrets Manager.
- A GitHub App, or a fine-grained token with Contents read and write on glad-website only, stored in Secrets Manager.
- The staff email addresses or WhatsApp numbers to notify.
- The name and GPhC number to show as reviewer, if we add `reviewedBy`.
- How often to publish (weekly or fortnightly).
