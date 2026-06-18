// pages/welcome/welcome.js
const app = getApp();

Page({
  data: {
    agreed: false
  },

  onLoad() {
    // 重置表单数据
    app.resetForm();
  },

  onAgreementChange(e) {
    const values = e.detail.value;
    this.setData({
      agreed: values.includes('agree')
    });
  },

  onAgreeTap() {
    if (!this.data.agreed) {
      wx.showToast({
        title: '请先同意用户协议',
        icon: 'none',
        duration: 2000
      });
      return;
    }

    wx.navigateTo({
      url: '/pages/form/form'
    });
  },

  onPrivacyTap() {
    wx.navigateTo({
      url: '/pages/privacy/privacy'
    });
  }
});