export const site = {
  name: 'Rust Mastery',
  tagline: 'Learn Rust by fighting the compiler, predicting behavior, and shipping real CLI and server projects.',
  description:
    'Free, open-source, gamified Rust curriculum. Read, run code in the playground, and complete Compiler Fights, Predict It, and Build It challenges. Progress saves locally in your browser with JSON export and import.',
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000'),
  repoUrl: 'https://github.com/Subham-Maity/learn-rust-interactive',
  authorGithubUrl: 'https://github.com/Subham-Maity',
  instagramUrl: 'https://www.instagram.com/subham_xam/',
  language: 'en-US',
} as const;

