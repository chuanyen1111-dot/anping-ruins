import { defineConfig } from 'vite';

// 請將下方 REPO_NAME 替換成您自己的 GitHub 儲存庫名稱
// （例如儲存庫網址為 https://github.com/username/my-game，則改為 'my-game'）
const REPO_NAME = 'Anping-Underground-Game';

// 在 GitHub Actions 中會自動從 GITHUB_REPOSITORY 取得儲存庫名稱，本機手動模擬則使用 REPO_NAME
const repoFromEnv = process.env.GITHUB_REPOSITORY?.split('/')[1];

export default defineConfig({
  // GitHub Pages 部署於子路徑 '/<repo-name>/'；本機開發與根目錄部署使用 '/'
  base: process.env.GITHUB_PAGES ? `/${repoFromEnv || REPO_NAME}/` : '/',
});
