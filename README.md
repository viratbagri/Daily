# Dailyhunt-inspired news app

A responsive news-reading interface built with HTML, CSS and JavaScript. It supports category filtering, search, full article details, and a sign-in link that opens Dailyhunt.

## Run locally

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>.

## Live and personalized Dailyhunt news

The website deliberately does not collect Dailyhunt passwords or pretend to sign users in. Dailyhunt's personalized feed and full content require an authorized content-syndication integration. Apply with Dailyhunt and keep any partner credentials on a server—not in browser JavaScript.

The frontend requests `GET /api/dailyhunt/feed` and accepts either an array of stories or an object containing `articles` or `stories`. Each story may include:

```json
{
  "title": "Story headline",
  "category": "India",
  "source": "Publisher",
  "publishedAt": "2026-12-10T12:00:00Z",
  "image": "https://example.com/image.jpg",
  "summary": "Short story summary",
  "content": "Full article text supplied under your content agreement",
  "articleUrl": "https://example.com/story"
}
```

The feed endpoint must be implemented by a backend that is authorized to call Dailyhunt's syndication service. The static site alone cannot access a user's private Dailyhunt account or retrieve every Dailyhunt article. Until an authorized endpoint is configured, the page displays that the live feed is unavailable. The **Sign in to Dailyhunt** button takes users to Dailyhunt itself.

See the [Dailyhunt Content Syndication documentation](https://api-syndication.dailyhunt.in/) for access information.
