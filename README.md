# Growora — Landing Page

Marketing site for Growora.io: professional portfolio websites for people competing for jobs, freelance projects, and remote opportunities worldwide.

## Structure

```
.
├── index.html   # markup
├── style.css    # styles (white/gradient "subscription" theme)
└── script.js    # scroll reveals, animated stats, hero canvas, funnel diagram
```

## Run locally

No build step. Just open `index.html` in a browser, or serve it:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy with GitHub Pages

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under "Build and deployment", set **Source** to `Deploy from a branch`, branch `main`, folder `/ (root)`.
4. Your site will be live at `https://<username>.github.io/<repo-name>/`.

## Editing

- Copy/content lives directly in `index.html`.
- Colors, type, spacing are all CSS custom properties at the top of `style.css` (`:root { ... }`) — change tokens there to restyle the whole site.
- Pricing amount appears in two places in `index.html`: the pricing card and the closing CTA section.
