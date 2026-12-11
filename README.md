# Color Sense｜色彩感知互動遊戲

以 HTML5、CSS3 與原生 JavaScript ES 模組完成的色彩觀察遊戲，無需安裝專案相依套件。

## 在 VS Code 預覽

1. 用 VS Code 開啟 `color-sense` 資料夾。
2. 安裝 Live Server 擴充功能。
3. 在 `index.html` 按右鍵，選 **Open with Live Server**。
4. 在瀏覽器完成環境確認，再按「開始遊戲」。直接雙擊 HTML 可能因瀏覽器的 ES 模組限制而無法載入遊戲。

## 玩法

找出唯一不同的色塊。答對加一分，答錯扣三秒，網格每兩關擴大一階，最大 8 × 8。可用滑鼠、觸控或鍵盤操作。按方向鍵移動焦點，按 Enter 或空白鍵作答。暫停會遮住題目並停止倒數。

最高分存於目前瀏覽器的 localStorage。正確率以答對次數除以所有有效作答次數計算，未作答時顯示「未作答」。

## 檔案分工

- `index.html` 提供首頁、遊戲與結果畫面。
- `css/style.css` 管理品牌色、幾何插畫、焦點樣式及響應式版面。
- `js/main.js` 負責畫面更新、輸入、焦點與最高分。
- `js/game.js` 管理遊戲狀態、關卡與倒數。
- `js/color-utils.js` 生成 OKLab 色差，並篩選可轉為 sRGB 的色彩組合。

色差由 0.115 逐步降至 0.023，可在 generateColors 調整。色彩轉換和色差計算使用原生 JavaScript，因此此版本無需 culori。

本遊戲僅供娛樂與初步自我評估，不具醫療診斷效力。
