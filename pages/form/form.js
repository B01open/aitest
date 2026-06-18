// pages/form/form.js
const app = getApp();
const regions = require('../../utils/regions.js');

Page({
  data: {
    formData: { ...app.globalData.formData },
    errors: {
      identity: false,
      studentType: false,
      gender: false,
      ageGroup: false,
      location: false
    },
    // 省市数据
    provinces: regions.provinces,
    cities: [],
    provinceIndex: -1,
    cityIndex: -1,
    selectedProvince: '',
    selectedCity: ''
  },

  onLoad() {
    this.setData({
      formData: { ...app.globalData.formData }
    });
  },

  onShow() {
    // 恢复已保存的数据
    const savedData = app.globalData.formData;
    if (savedData.province) {
      const provinceIndex = this.data.provinces.findIndex(p => p.code === savedData.province);
      if (provinceIndex >= 0) {
        this.setData({
          provinceIndex,
          selectedProvince: this.data.provinces[provinceIndex].name
        });
        this.updateCities(savedData.province, savedData.city);
      }
    }
  },

  // 身份选择
  onIdentityTap(e) {
    const value = e.currentTarget.dataset.value;
    this.setData({
      'formData.identity': value,
      'formData.studentType': value === 'parent' ? '' : this.data.formData.studentType,
      'errors.identity': false
    });
  },

  // 学生类型选择
  onStudentTypeTap(e) {
    const value = e.currentTarget.dataset.value;
    this.setData({
      'formData.studentType': value,
      'errors.studentType': false
    });
  },

  // 性别选择
  onGenderTap(e) {
    const value = e.currentTarget.dataset.value;
    this.setData({
      'formData.gender': value,
      'errors.gender': false
    });
  },

  // 年龄段选择
  onAgeGroupTap(e) {
    const value = e.currentTarget.dataset.value;
    this.setData({
      'formData.ageGroup': value,
      'errors.ageGroup': false
    });
  },

  // 省份选择
  onProvinceChange(e) {
    const index = parseInt(e.detail.value);
    const province = this.data.provinces[index];
    this.setData({
      provinceIndex: index,
      selectedProvince: province.name,
      'formData.province': province.code,
      cityIndex: -1,
      selectedCity: '',
      'formData.city': '',
      cities: [],
      'errors.location': false
    });
    this.updateCities(province.code);
  },

  // 更新城市列表
  updateCities(provinceCode, savedCityCode) {
    const cities = regions.cities[provinceCode] || [];
    this.setData({ cities });

    if (savedCityCode) {
      const cityIndex = cities.findIndex(c => c.code === savedCityCode);
      if (cityIndex >= 0) {
        this.setData({
          cityIndex,
          selectedCity: cities[cityIndex].name,
          'formData.city': savedCityCode
        });
      }
    }
  },

  // 城市选择
  onCityChange(e) {
    const index = parseInt(e.detail.value);
    const city = this.data.cities[index];
    this.setData({
      cityIndex: index,
      selectedCity: city.name,
      'formData.city': city.code,
      'errors.location': false
    });
  },

  // 返回
  onBackTap() {
    wx.showModal({
      title: '提示',
      content: '返回将丢失已填写的信息，确定继续吗？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack();
        }
      }
    });
  },

  // 表单验证
  validateForm() {
    const { formData } = this.data;
    const errors = {
      identity: !formData.identity,
      studentType: formData.identity === 'student' && !formData.studentType,
      gender: !formData.gender,
      ageGroup: !formData.ageGroup,
      location: !formData.province || !formData.city
    };

    this.setData({ errors });
    return !Object.values(errors).some(v => v);
  },

  // 下一步
  onNextTap() {
    if (!this.validateForm()) {
      wx.showToast({
        title: '请完善表单信息',
        icon: 'none'
      });
      return;
    }

    // 保存数据到全局（包含省份和城市名称）
    const saveData = {
      ...this.data.formData,
      provinceName: this.data.selectedProvince,
      cityName: this.data.selectedCity
    };
    app.globalData.formData = saveData;

    wx.navigateTo({
      url: '/pages/concern/concern'
    });
  }
});