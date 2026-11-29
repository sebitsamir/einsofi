/**
 * Runs only on files staged for commit, so the hook stays fast even as the
 * repository grows. Tools write fixes back to disk and lint-staged re-stages
 * them automatically. A non-zero exit code aborts the commit.
 */
export default {
  '*.{ts,tsx,js,mjs,cjs}': ['eslint --fix --no-warn-ignored --max-warnings=0', 'prettier --write'],
  '*.{json,md,css,scss,yml,yaml}': ['prettier --write'],
};
