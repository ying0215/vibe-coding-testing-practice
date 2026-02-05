---
description: LoginPage 測試案例
---

> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、Mock API、驗證權限...

---

## [x] 【前端元素】檢查登入頁面基本元素
**範例輸入**：進入 /login 頁面
**期待輸出**：
1. 顯示「歡迎回來」標題
2. 顯示 Email 輸入框
3. 顯示密碼輸入框
4. 顯示「登入」按鈕

---

## [x] 【前端元素】檢查測試帳號提示 (無 API URL 時)
**範例輸入**：VITE_API_URL 未設定或是空字串
**期待輸出**：顯示 footer 提示「測試帳號：任意 email 格式...」

---

## [x] 【function 邏輯】驗證 Email 格式 - 無效
**範例輸入**：Email 輸入 "invalid-email" 並提交
**期待輸出**：Email 欄位下方顯示錯誤訊息「請輸入有效的 Email 格式」

---

## [x] 【function 邏輯】驗證密碼格式 - 長度不足
**範例輸入**：密碼輸入 ("123") 並提交
**期待輸出**：密碼欄位下方顯示錯誤訊息「密碼必須至少 8 個字元」

---

## [x] 【function 邏輯】驗證密碼格式 - 缺少英數組合
**範例輸入**：密碼輸入 "12345678" (全數字)
**期待輸出**：密碼欄位下方顯示錯誤訊息「密碼必須包含英文字母和數字」

---

## [x] 【Mock API】登入成功流程
**範例輸入**：輸入有效 Email 和密碼，Mock `login` 成功 resolve，`isAuthenticated` 變為 true
**期待輸出**：
1. 按鈕顯示 Loading 狀態
2. API 成功後導向至 /dashboard

---

## [x] 【Mock API】登入失敗流程
**範例輸入**：輸入有效 Email 和密碼，Mock `login` 拋出錯誤 (message: "登入失敗")
**期待輸出**：
1. Loading 狀態結束
2. 頂部顯示錯誤 Banner "⚠️ 登入失敗"

---

## [x] 【驗證權限】已登入狀態導向
**範例輸入**：Context `isAuthenticated` 為 true，進入 /login
**期待輸出**：自動導向至 /dashboard

---

## [x] 【驗證權限】顯示 Auth Expired 訊息
**範例輸入**：Context `authExpiredMessage` 為 "連線逾時"
**期待輸出**：
1. 進入頁面後顯示錯誤 Banner "⚠️ 連線逾時"
2. 調用 `clearAuthExpiredMessage`
