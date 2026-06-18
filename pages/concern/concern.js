// pages/concern/concern.js
const app = getApp();

Page({
  data: {
    concernList: [],
    concerns: [],
    selectedMap: {},     // 关键：用普通对象做选中状态，data binding 才稳定
    otherConcern: '',
    charCount: 0,
    errors: {
      concern: false
    }
  },

  onLoad() {
    this.initConcernList();
    // 恢复已选数据
    const formData = app.globalData.formData;
    if (formData.concerns && formData.concerns.length > 0) {
      const selectedMap = {};
      formData.concerns.forEach(id => { selectedMap[id] = true; });
      this.setData({
        concerns: formData.concerns,
        selectedMap,
        otherConcern: formData.otherConcern || '',
        charCount: formData.otherConcern ? formData.otherConcern.length : 0
      });
    }
  },

  // 初始化关注方向列表
  initConcernList() {
    const { identity, studentType } = app.globalData.formData;
    const key = `${identity}_${studentType}`;
    const config = app.globalData.concernConfig[key] || app.globalData.concernConfig.student_middle;

    const emojiMap = {
      'user-circle': '👤',
      'book': '📚',
      'heart': '❤️',
      'briefcase': '💼',
      'coins': '💰',
      'award': '🏆'
    };

    const concernList = config.map(item => ({
      ...item,
      emoji: emojiMap[item.icon] || '✨'
    }));

    this.setData({ concernList });
    console.log('[concern] initConcernList', { key, identity, studentType, count: concernList.length });
  },

  // 关注方向选择
  onConcernTap(e) {
    const id = e.currentTarget.dataset.id;
    console.log('[concern] onConcernTap', { id, before: { ...this.data.selectedMap } });

    if (!id) {
      console.warn('[concern] onConcernTap: missing data-id');
      return;
    }

    // 用新对象引用触发响应式
    const selectedMap = { ...this.data.selectedMap };
    const concerns = [...this.data.concerns];

    if (selectedMap[id]) {
      delete selectedMap[id];
      const idx = concerns.indexOf(id);
      if (idx > -1) concerns.splice(idx, 1);
    } else {
      selectedMap[id] = true;
      concerns.push(id);
    }

    this.setData({
      selectedMap,
      concerns,
      'errors.concern': false
    });

    console.log('[concern] onConcernTap after', { selectedMap: { ...selectedMap }, concerns: [...concerns] });
  },

  // 其他关注输入
  onOtherInput(e) {
    const value = e.detail.value;
    this.setData({
      otherConcern: value,
      charCount: value.length
    });
  },

  // 返回
  onBackTap() {
    wx.navigateBack();
  },

  // 生成结果
  onGenerateTap() {
    if (this.data.concerns.length === 0) {
      this.setData({ 'errors.concern': true });
      wx.showToast({
        title: '请至少选择一个关注方向',
        icon: 'none'
      });
      return;
    }

    // 保存数据到全局
    app.globalData.formData.concerns = this.data.concerns;
    app.globalData.formData.otherConcern = this.data.otherConcern;

    // 跳转到加载页
    wx.navigateTo({
      url: '/pages/loading/loading'
    });
  }
});
