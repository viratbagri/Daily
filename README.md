# Daily

A small, free-to-browse news reader. It loads current public headlines from Google News RSS through the public RSS-to-JSON bridge, offers category filters and search, and links each story to its publisher for the full article.

## Run locally

Open `index.html` in a browser or run a static server:

```bash
python3 -m http.server 8080
```

Then visit <http://localhost:8080>.

## Sign-in

The sign-in form saves a name and email in local browser storage on that device only. It does not create a secure online account, sync between devices, or ask for a password. Real multi-device authentication requires a trusted identity provider and a backend.

## News sources and limits

The page reads public Google News RSS topic feeds through `rss2json.com`. These headlines are not Dailyhunt content or a complete copy of Dailyhunt's feed. News availability depends on the public feed and bridge being reachable. The full article remains on the original publisher's website. The site does not scrape Dailyhunt, bypass access controls, or claim to show private feeds.
