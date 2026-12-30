This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Running

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Admin dashboard lives at [http://localhost:3000/admin](http://localhost:3000/admin).

## Admin dashboard (login activity)

`/admin` shows every successful Facebook and email login: avatar, name, email, provider, Facebook ID, time (UTC), approximate location, IP, and user agent.

- **Local dev:** protected by `ADMIN_PASSWORD` in `.env.local`. Login records are saved to `facenote/.data/logins.json`.
- **Vercel:** add `ADMIN_PASSWORD` as an Environment Variable, and connect an **Upstash Redis** database from the Vercel Marketplace so `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are injected. Redeploy after changing env vars.
- Up to 500 most recent logins are kept; the panel has Refresh and Clear log buttons.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
