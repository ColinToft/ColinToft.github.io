// No PostCSS plugins: the site is plain CSS (vendor prefixes are written by hand
// where needed). This file also stops Next from picking up a postcss config from a
// parent folder when this checkout is a git worktree nested inside another.
const config = { plugins: [] };

export default config;
