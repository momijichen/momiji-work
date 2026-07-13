# 卡羅卡羅 單機原型

可愛熊熊風格的本機網頁版卡羅卡羅。第一版支援四位玩家共用同一台裝置輪流遊玩，完整跑 7 局後計分。

## 試玩

目前本機伺服器已開在：

```text
http://localhost:5174/
```

之後若要自己啟動：

```bash
python3 -m http.server 5174
```

## 已實作規則

- 每位玩家起手 7 張。
- 每局從自己的手牌暗抽 1 張作為底牌。
- 續牌最多 4 張，總共最多 5 張。
- 續牌明暗順序為暗、明、暗、明。
- 遊玩中只顯示目前玩家的明牌已知點數；其他人的點數保持未知。
- 暗牌不會即時判定爆牌，所有玩家停牌或拿滿五張後才翻牌結算。
- A 是 1 點；J/Q/K 在 12 點過程中是半點。
- 過五關永遠最大。
- 剛好 12 點為 Special Point；依底牌點數從輸家手牌抽牌，A/J/Q/K 算 1。
- 本局打出的底牌和續牌會進入牌池並重新分配。
- 爆牌者只能從本局牌池拿 1 張。
- 玩滿 7 局後計分，A/J/Q/K 都算 1，其餘照牌面數字加總。
- 每局分牌後會先顯示本局結果，包含贏家、爆牌、Special Point 抽牌、以及各玩家分到幾張。

## 檔案

- `index.html`：頁面結構
- `styles.css`：可愛手繪熊熊風格 UI
- `app.js`：遊戲狀態與規則流程
- `assets/bear-dealer.png`：熊熊主視覺
- `assets/reference-honey-picnic-table.png`：選定的視覺方向參考
- `assets/karokaro-logo.png`：提案 logo 圖像資產
- `assets/victory-splash.png`：本局勝利演出主視覺
- `assets/visual-target.png`：目前版面完全依照的視覺稿底圖
- `assets/picnic-table-scene.png`：手繪野餐牌桌背景
- `assets/card-back.png`：紅格紋熊熊牌背
- `assets/card-style-sheet.png`：牌面風格參考資產
- `assets/status-stickers.png`：狀態貼紙風格參考資產
