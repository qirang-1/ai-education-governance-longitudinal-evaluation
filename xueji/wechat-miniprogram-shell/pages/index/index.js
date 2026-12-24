const H5_URL = 'https://YOUR_DOMAIN.example/flow';

Page({
  data: { url: H5_URL },
  onLoad() {
    if (!H5_URL.startsWith('https://') || H5_URL.includes('YOUR_DOMAIN')) {
      wx.showModal({
        title: '未配置业务域名',
        content: '请先在 index.js 填写已备案的 HTTPS 域名，并在小程序后台配置业务域名。',
        showCancel: false
      });
    }
  },
  onMessage(e) {
    // H5 可通过 wx.miniProgram.postMessage 传递事件；当前流程以服务器状态为准。
    console.log('web-view message', e.detail);
  },
  onWebLoad(e) {
    console.log('web-view load', e.detail);
  },
  onError(e) {
    console.error('web-view error', e.detail);
  }
});
