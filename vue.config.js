module.exports = {
  // GitHub Pages 網址在 /moon-fox-tea/ 底下，用相對路徑才找得到 JS、CSS
  publicPath: './',
  devServer: {
    // 避免開發伺服器壓縮時暫存小型串流事件。
    compress: process.env.VUE_APP_LOCAL_CHAT !== 'true',
    proxy:
      process.env.VUE_APP_LOCAL_CHAT === 'true'
        ? { '/api/chat': { target: 'http://127.0.0.1:3000' } }
        : undefined,
  },
  productionSourceMap: true, // 或者直接移除這行
}
