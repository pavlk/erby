# Publishing `dist/` to GitHub Pages

This guide explains how to publish your static `dist/` folder as a live site on GitHub Pages using the `gh-pages` branch.

---

## 1. One-Time Setup

1. **Create a GitHub Repository**:
   * Create a new public repository on GitHub (e.g., `erby`).

2. **Initialize Git & Push `main`**:
   ```bash
   git init -b main
   printf "dist/\nelm-stuff/\nscripts/discover/node_modules/\n" >> .gitignore
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```

3. **Add `--deploy` to `./go`**:
   Run this snippet once to wire a `./go --deploy` shortcut into `./go`:
   ```bash
   python3 - << 'PY'
   p = "./go"
   s = open(p, encoding="utf-8").read()

   deploy_block = '''if [[ "\${1:-}" == "--deploy" ]]; then
     ./go --dist
     cp -f dist/erby.html dist/index.html
     touch dist/.nojekyll
     REMOTE=\$(git remote get-url origin)
     (
       cd dist
       git init -b gh-pages
       git add -A
       git commit -m "Deploy site"
       git push -f "\$REMOTE" gh-pages
       rm -rf .git
     )
     echo "Deployed to gh-pages!"
     exit 0
   fi

   '''

   if "--deploy" not in s:
       s = s.replace('if [[ "\({1:-}" == "--dist" ]]; then', deploy_block + 'if [[ "\){1:-}" == "--dist" ]]; then', 1)
       open(p, "w", encoding="utf-8").write(s)
       print("Added --deploy to ./go!")
   PY
   ```

---

## 2. First Deploy & Enabling GitHub Pages

1. **Deploy `dist/` to `gh-pages`**:
   ```bash
   ./go --deploy
   ```
   *(This builds `dist/`, copies `erby.html` to `index.html`, adds `.nojekyll` so `media/` assets are served unmodified, and force-pushes `dist/` as a clean single-commit `gh-pages` branch.)*

2. **Enable GitHub Pages**:
   * Go to your repository on GitHub → **Settings** → **Pages**.
   * Under **Build and deployment** → **Source**, select **Deploy from a branch**.
   * Choose branch **`gh-pages`** and folder **`/ (root)`**, then click **Save**.
   * After ~1–2 minutes, your site will be live at `https://<YOUR_USERNAME>.github.io/<YOUR_REPO>/`.

---

## 3. Ongoing Updates

Whenever you rate new coats in `erby.html` and press **`0`**:

```bash
./go --embed && ./go --deploy
```

*(After deploying, clear `localStorage.removeItem("erby_quality_overrides")` in browser DevTools Console so your browser displays the live deployed baseline.)*
