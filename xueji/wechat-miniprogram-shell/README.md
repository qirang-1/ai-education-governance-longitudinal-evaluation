# 学迹 · 微信小程序 web-view 壳

这是一个**最小壳**，不是完整原生小程序。

## 使用

1. 在 `pages/index/index.js` 把 `H5_URL` 改成你的已备案 HTTPS 域名，例如：
   `https://xueji.example.com/flow`
2. 微信公众平台 → 开发管理 → 开发设置 → 业务域名，添加该域名并上传校验文件。
3. 用微信开发者工具导入本目录，把 `project.config.json` 的 `appid` 换成你的小程序 AppID。
4. 真机预览。WebView 内的页面必须全部 HTTPS，且不能有 HTTP 混合内容。

## 注意

- 个人主体是否支持 web-view，以微信公众平台实际政策为准。
- 业务域名必须已备案；仅 IP、未备案域名不可用。
- WebView 内不能再次嵌套 web-view。
- 如果 web-view 审核/权限不通过，按 `../载体选择与部署建议.md` 的降级方案处理：先只把模块1改成原生 Canvas，账号/题库 API 保留。
- 这个壳默认指向占位域名，未配置时会弹出提示。
