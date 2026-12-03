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

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Consultant applications

Both landing-page Apply buttons open `/apply`. Submissions are validated on the
server and saved using Prisma. An email address may submit one application.
Applicants upload a PDF, DOC, or DOCX resume up to 5 MB. Files are stored in
the configured S3-compatible bucket under the `expert-resumes/` prefix, and
Prisma stores each object's key with the application.

Set `DATABASE_URL`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`,
`S3_SECRET_ACCESS_KEY`, and `S3_BUCKET` in `.env.local`, then run:

```bash
npm install
npm run db:generate
npm run db:migrate
npm run dev
```

Prisma CLI commands load `.env.local` through `prisma.config.ts`. Production
requires `DATABASE_URL` in the deployment environment and `npm run db:migrate`
before starting the updated app. The build generates Prisma Client automatically.

Run `npm test`, `npm run lint`, and `npx tsc --noEmit` to verify changes.
