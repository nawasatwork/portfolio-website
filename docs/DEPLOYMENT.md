# Deployment

## Recommended: Vercel (free, made by the Next.js team)

1. Push this folder to a GitHub repository:
   ```bash
   git add -A
   git commit -m "Portfolio"
   git branch -M main
   git remote add origin https://github.com/nawasatwork/portfolio.git   # create the repo on GitHub first
   git push -u origin main
   ```
2. Go to vercel.com → **Add New → Project** → import the repository. The defaults are correct (framework: Next.js, build: `next build`).
3. In **Settings → Environment Variables** add:
   - `NEXT_PUBLIC_SITE_URL` = your final URL, e.g. `https://nawas.dev` or `https://<project>.vercel.app`
   - (optional) the three contact variables below.
4. Deploy. Every later `git push` to `main` redeploys automatically, and pull requests get preview URLs.

### Custom domain
Vercel → Project → **Settings → Domains** → add your domain and follow the DNS instructions (an A record or CNAME at your registrar). Then update `NEXT_PUBLIC_SITE_URL` and redeploy.

## Turning on contact form email (optional)

1. Create a free account at resend.com and an API key.
2. Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (your inbox).
3. To send from your own domain, verify the domain in Resend and set `CONTACT_FROM_EMAIL` (e.g. `Portfolio <hello@your-domain.com>`). Without it, Resend's test sender `onboarding@resend.dev` is used, which can only deliver to the address that owns the Resend account.

Until these are set, the API returns `503` and the form opens the visitor's email app instead, so no message is lost.

## Publishing blog posts

Posts are part of the build, so publishing is a commit: add or edit a file in `content/blog/`, remove `draft: true`, then `git push`. Vercel rebuilds (about a minute) and the post, its preview image, the RSS feed and the sitemap all update together. `NEXT_PUBLIC_SITE_URL` must be set for the links in the RSS feed and preview cards to use your real domain.

## Other hosts

- **Netlify / Cloudflare Pages:** both support Next.js; import the repo and set the same environment variables.
- **Your own server / VPS:** `npm ci && npm run build && npm start` (port 3000), behind Nginx or Caddy for HTTPS. Use a process manager like `pm2` to keep it running.

## After deploying: checklist

- [ ] Open the site on a phone and a desktop, in light and dark mode.
- [ ] Paste the URL into a LinkedIn post draft or https://www.opengraph.xyz to check the preview card.
- [ ] Visit `/sitemap.xml`, `/robots.txt` and `/feed.xml` and check they show the real domain.
- [ ] Paste a blog post URL into a LinkedIn draft and check it shows the post's own title card.
- [ ] Send yourself a message through the contact form.
- [ ] Run Lighthouse (Chrome DevTools → Lighthouse) and note the scores; they're good to quote in interviews.
- [ ] Add the live URL to your resume, LinkedIn and GitHub profile.
