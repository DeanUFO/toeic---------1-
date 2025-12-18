# TOEIC 字根字首大師 (TOEIC Master)

這是一個專為 TOEIC 考生設計的智慧單字學習工具，專注於高頻字根、字首與字尾。具備 AI 自動生成單字、情境例句與模擬測驗功能。

## 功能特色

*   **字根字首列表**：收錄高頻與中頻詞綴。
*   **AI 智慧解析**：利用 Google Gemini 模型詳細解釋詞源用法。
*   **情境單字生成**：自動列出相關高頻單字與商業情境例句。
*   **模擬測驗**：針對特定詞綴生成 TOEIC Part 5 格式的模擬試題。
*   **外部資源整合**：一鍵連結 ChatGPT 與 Gemini 進行深度查詢。

## 技術架構

*   React 19
*   TypeScript
*   Vite
*   Tailwind CSS
*   Google GenAI SDK

## 本地開發 (Local Development)

1.  複製專案
2.  安裝套件: `npm install`
3.  設定環境變數:
    *   在專案根目錄新增 `.env` 檔案
    *   加入內容: `API_KEY=您的_Google_Gemini_API_Key`
4.  啟動開發伺服器: `npm run dev`

## 如何部署 (Deployment Guide)

本專案使用 GitHub Actions 進行自動化部署。若您遇到 `Failed to create deployment (status: 404)` 錯誤，請務必檢查以下設定。

### 步驟 1: 設定 GitHub Pages 來源 (關鍵！)
1.  進入 GitHub 儲存庫的 **Settings (設定)**。
2.  點擊左側邊欄的 **Pages**。
3.  在 **Build and deployment** 區塊：
    *   **Source**: 下拉選單選擇 **GitHub Actions** (不要選 Deploy from a branch)。
    *   設定完成後，回到 **Actions** 頁籤，重新執行失敗的 workflow，或隨意 push 一個更動來觸發。

### 步驟 2: 設定 API Key
1.  在 **Settings** > **Secrets and variables** > **Actions**。
2.  新增 Repository Secret，名稱 `API_KEY`，值為您的 Google Gemini API Key。

### 步驟 3: 確認儲存庫權限
*   **免費版 GitHub 帳號**: GitHub Pages **不支援** Private (私有) 儲存庫。您必須將儲存庫設為 **Public** (Settings > General > Change repository visibility)。
*   **Pro/Team 付費帳號**: 支援 Private 儲存庫的 Pages 功能。

### VS Code 上傳步驟
1.  Source Control > Initialize Repository > Commit。
2.  Publish Branch > 選擇 Public repository (若為免費帳號)。
