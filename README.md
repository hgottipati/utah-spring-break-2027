# Utah Spring Break Road Trip 2027

Shareable static itinerary site for April 2–10, 2027. No backend. Edit one JSON file, push to GitHub, and Cloudflare Pages publishes it.

## Files

| File | What it does |
| --- | --- |
| `itinerary.json` | All trip content: title, dates, days, hotels, notes, last updated, Giscus IDs |
| `index.html` | Page shell |
| `styles.css` | Layout and desert colors |
| `script.js` | Loads `itinerary.json` and draws the page |
| `images/` | Photos and placeholder slots |

Keep this folder together. The site loads `itinerary.json` and the files in `images/` with relative paths.

## Edit the itinerary

1. Open `itinerary.json`.
2. Change dates, titles, drive distance/time, hotel names, Expedia links, activities, notes, camping, or reminders.
   The overview calendar and route use each day’s `isoDate`, `place`, and `drive` block. Keep `isoDate` as `YYYY-MM-DD`. A day with a `drive` block shows as a car day.
3. Update `"lastUpdated"` near the top, for example `"2027-03-15"`.
4. Save the file.

Hotel links: put the Expedia URL in `"link"`. Leave `"link"` as `""` if there is no booking page.

Drive block: set `"drive"` to `null` on a day with no drive. Leave `"distance"` or `"time"` as `""` if you do not have that number yet.

Camping: set `"camping"` to a sentence, or `null` if that day has no camping callout.

Photos: drop a `.jpg` or `.png` into `images/`, then set that day’s `"image"` to `"images/your-photo.jpg"`. Clear `"imageHint"` once a real photo is in place.

Days that already use your photos:

- Hero: `images/delicate-arch.jpg`
- Sun Apr 4: `images/dead-horse-point.jpg`
- Tue Apr 6: `images/mesa-arch.jpg`
- Thu Apr 8: `images/angels-landing.jpg`
- Camping callout: `images/camping.jpg`

Also in the folder, unused for now: `images/cabin.jpg`.

Preview locally from this folder:

```bash
python3 -m http.server 8765
```

Then open [http://127.0.0.1:8765](http://127.0.0.1:8765). Opening `index.html` as a file will not load the JSON.

## Push to GitHub

From this folder:

```bash
git init
git add .
git commit -m "Add Utah spring break itinerary site"
```

Create a GitHub repo, then:

```bash
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/utah-spring-break-2027.git
git branch -M main
git push -u origin main
```

Use a public repo if friends should comment with Giscus on the free GitHub Discussions setup.

## Auto-deploy on Cloudflare Pages

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Pick the GitHub repo.
3. Set:
   - **Production branch:** `main`
   - **Framework preset:** None
   - **Build command:** leave empty
   - **Build output directory:** `/`
4. Save and deploy.

Cloudflare gives you a `*.pages.dev` URL. After that, every push to `main` republishes the site. Edit `itinerary.json`, commit, and push.

## Enable Giscus comments

Friends comment with a GitHub login. They do not create an account on this site. Comments are stored as GitHub Discussions on your repo.

1. On the GitHub repo, open **Settings** → **General** → **Features** and turn on **Discussions**.
2. Open [https://github.com/apps/giscus](https://github.com/apps/giscus) and install the Giscus app on this repo only.
3. Open [https://giscus.app](https://giscus.app).
4. Enter `YOUR_GITHUB_USERNAME/utah-spring-break-2027`.
5. Set:
   - Page ↔ Discussions mapping: **Discussion title contains a specific term** (the site sets its own term for each day)
   - Discussion category: **Announcements** (recommended, so visitors cannot start extra discussions)
   - Features: reactions on, as you like
   - Theme: **Light**
   - Turn on **strict title matching** if Giscus shows that option
6. Copy the four values Giscus prints:
   - `data-repo`
   - `data-repo-id`
   - `data-category`
   - `data-category-id`
7. Paste them into `itinerary.json` under `comments.giscus`:

```json
"giscus": {
  "repo": "YOUR_GITHUB_USERNAME/utah-spring-break-2027",
  "repoId": "paste-repo-id",
  "category": "Announcements",
  "categoryId": "paste-category-id"
}
```

Leave the other Giscus keys as they are unless you want a different theme or language.

8. Commit and push. Cloudflare Pages redeploys.

Each day card then has a highlighted **Comments for this day** box. Opening it loads that day’s GitHub Discussion, so the group can talk about Friday’s drive separately from Sunday’s Arches plan. The bottom of the page keeps a general trip thread.

Until those four values are filled in, each day and the bottom section show a short setup note instead of the comment box.

## After the first deploy

Send friends the Pages URL. They can read the itinerary on a phone, open a day’s comment box, and collaborate once Giscus is connected. Friends sign in with GitHub to comment. They do not create an account on this site.
