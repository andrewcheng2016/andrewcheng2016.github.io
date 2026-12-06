This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Space Grotesk is bundled locally via Fontsource, so production builds do not need to fetch Google Fonts.

## Research and writing

- `/papers` lists every publication from the CV and links to available abstracts.
- `/reading` combines your original writing and reflections on articles you have read under **My Reading**. Create entries in the **My Reading** collection in `/admin`.
- The **Summary** field is required and serves as the short introduction; the body field is labeled **Content**.
- The rich-text editor supports formatted text, image uploads from the image toolbar, code blocks, and an equation insert button. Uploaded images are stored under `public/images/uploads`.
- For math, use `$...$` for inline equations or the Equation button (or `$$` on separate lines) for display equations. Published article pages render LaTeX with KaTeX.

### Previewing the CMS locally

Run `npm run dev`, then open `http://localhost:3000/admin`. The deployed CMS normally uses Netlify Identity/Git Gateway, so local preview requires Decap's local backend:

1. In `public/admin/config.yml`, add `local_backend: true` on its own line immediately after the `backend` block. Keep it at the same indentation level as `backend`, `media_folder`, and `collections` (do not indent it under `backend`):

   ```yml
   backend:
     name: git-gateway
     branch: main

   local_backend: true

   media_folder: "public/images/uploads"
   ```
2. In a second terminal, from the project root, run `npx decap-server`.
3. Keep both terminals running and open `http://localhost:3000/admin`. The editor will load without Netlify login and save changes to the local repository.
4. Remove `local_backend: true` before deploying, so the hosted CMS uses Git Gateway.

### Reading analytics API

The site remains a static Next.js export hosted on Netlify. Anonymous views and likes use Netlify Functions with a Neon Postgres database; readers do not sign in, and raw IP addresses are not stored.

1. Create a Postgres database and set `DATABASE_URL` in the Netlify site environment variables (with Functions scope).
2. Set `VISITOR_HASH_SECRET` to a long random secret in the same Netlify environment. It is used only by Functions to hash anonymous visitor identifiers and rate-limit keys; never put it in a `NEXT_PUBLIC_*` variable or commit it.
3. After `neon init` has populated `.env.local`, run the schema migration once from the repository root:

   ```powershell
   npm run db:migrate
   ```

   This creates only the analytics tables and database functions. It does not modify Markdown articles.

4. Deploy the site. `netlify.toml` routes `/api/analytics` and article view/like requests to the Netlify Functions.
5. To test Functions locally, use `npx netlify dev` and configure the required environment variables for that local process. `npm run dev` alone only starts Next.js and does not provide the Functions API.

Article metadata remains in Markdown frontmatter. New category, tag, status, source venue, code URL, and key-takeaway fields are optional, so existing saved articles need no data migration. Visit/like counters are stored separately and do not rewrite article files.

The analytics dashboard at `/analytics` displays aggregate information and is public, like the article metrics. This implementation does not add reader authentication or change the existing CMS authentication.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
