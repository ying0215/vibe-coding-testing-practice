---
description: DashboardPage 測試案例
---

> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、Mock API、驗證權限...

---

## [x] 【前端元素】驗證載入中狀態
**範例輸入**：
- `productApi.getProducts` 處於 pending 狀態
**期待輸出**：
- 顯示 Loading Spinner
- 顯示文字 "載入商品中..."

---

## [x] 【Mock API】驗證商品列表成功渲染
**範例輸入**：
- Mock API 回傳商品列表: `[{ id: 1, name: 'Product A', price: 100, description: 'Desc A' }]`
**期待輸出**：
- Loading 消失
- 顯示商品卡片
- 卡片包含名稱 "Product A"
- 卡片包含價格 "NT$ 100"

---

## [x] 【Mock API】驗證 API 錯誤處理
**範例輸入**：
- Mock API 回傳錯誤 (非 401)
**期待輸出**：
- 顯示錯誤訊息容器
- 顯示錯誤文字

---

## [x] 【驗證權限】驗證管理員專屬連結顯示
**範例輸入**：
- 登入用戶: `{ role: 'admin' }`
**期待輸出**：
- Header 顯示 "🛠️ 管理後台" 連結

---

## [x] 【驗證權限】驗證一般用戶不顯示管理員連結
**範例輸入**：
- 登入用戶: `{ role: 'user' }`
**期待輸出**：
- Header **不顯示** "🛠️ 管理後台" 連結

---

## [x] 【前端元素】驗證用戶資訊顯示
**範例輸入**：
- 登入用戶: `{ username: 'testuser', role: 'user' }`
**期待輸出**：
- 顯示 "Welcome, testuser 👋"
- 角色標籤顯示 "一般用戶"
- Avatar 顯示 "T"

---

## [x] 【function 邏輯】驗證登出功能
**範例輸入**：
- 點擊 "登出" 按鈕
**期待輸出**：
- 呼叫 `logout` 函數
- 導航至 `/login` 頁面
