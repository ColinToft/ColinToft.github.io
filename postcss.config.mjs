// No PostCSS plugins: the site is plain CSS (no Tailwind).
// This file also stops Next from walking up and picking up a parent checkout's PostCSS config
// when the repo is opened as a nested git worktree.
const config = { plugins: {} };

export default config;
