
---

## 4. Deployment & Rollback (GitHub Pages)
- **Deploy (`./go --deploy`)**: Compiles the Elm frontend and discovery worker, packages `coats.html` (defaulting to `?level=world`) into `./dist/`, and commits on top of the `gh-pages` branch without force-pushing so all prior deployments remain preserved in git history.
- **Rollback to Previous Site**:
  ```zsh
  (cd .gh-pages-cache && git revert --no-edit HEAD && git push origin gh-pages)
  ```
- **Restore Frozen Slovakia v1 (`releases/sk-v1/`)**: Either revert the commit on `main` that updated `--dist` in `./go`, or copy `releases/sk-v1/` back into `dist/` and run `./go --deploy`.
