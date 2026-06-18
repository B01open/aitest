// pages/loading/loading.js
const app = getApp();

Page({
  data: {
    loadingTexts: ['正在结合星盘推演...', '探索你的天赋潜力中...', '马上就好...'],
    loadingText: '正在结合星盘推演...',
    textIndex: 0
  },

  timer: null,

  onLoad() {
    this.startLoading();
    this.callAPI();
  },

  onUnload() {
    this.stopLoading();
  },

  startLoading() {
    this.timer = setInterval(() => {
      const nextIndex = (this.data.textIndex + 1) % this.data.loadingTexts.length;
      this.setData({
        textIndex: nextIndex,
        loadingText: this.data.loadingTexts[nextIndex]
      });
    }, 2000);
  },

  stopLoading() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },

  async callAPI() {
    try {
      const result = await this.callDeepSeekAPI();
      this.stopLoading();

      if (result) {
        app.globalData.result = result;
        wx.navigateTo({
          url: '/pages/result/result'
        });
      } else {
        this.showError();
      }
    } catch (error) {
      console.error('API调用失败:', error);
      this.stopLoading();
      this.showError();
    }
  },

  async callDeepSeekAPI() {
    const formData = app.globalData.formData;
    const role = formData.identity === 'student' ? '学生' : '家长';
    const studentType = formData.studentType === 'middle' ? '中学生/高中生' : '大学生';
    const gender = formData.gender === 'male' ? '男' : '女';

    let birthTimeStr = '';
    if (formData.calendarType === 'lunar') {
      const lunarMonths = ['正月', '二月', '三月', '四月', '五月', '六月',
                           '七月', '八月', '九月', '十月', '冬月', '腊月'];
      birthTimeStr = `农历${formData.birthYear}年${lunarMonths[parseInt(formData.birthMonth) - 1]}`;
    } else {
      birthTimeStr = `${formData.birthYear}年${formData.birthMonth}月${formData.birthDay}日`;
    }

    if (!formData.timeUnknown) {
      birthTimeStr += ` ${formData.birthHour}时${formData.birthMinute}分`;
    } else {
      birthTimeStr += '（时间未知）';
    }

    const key = `${formData.identity}_${formData.studentType}`;
    const concernConfig = app.globalData.concernConfig[key] || app.globalData.concernConfig.student_middle;
    const concernNames = formData.concerns.map(id => {
      const c = concernConfig.find(x => x.id === id);
      return c ? c.label.split('（')[0] : '';
    }).filter(Boolean);

    const concernsText = concernNames.join('、') + (formData.otherConcern ? '、' + formData.otherConcern : '');

    const prompt = `我是一名【${role}（${studentType}${gender}）】，出生时间是【${birthTimeStr}】，出生地是【${formData.provinceName || ''}${formData.cityName || ''}】，我希望从传统易学的角度，分析我的：${concernsText}。

要求：
1. 清晰、简单，避免晦涩难懂的词汇
2. 结构上按照"总-分-总"样式
3. 每个关注方向给出具体、可操作的建议
4. 语气亲切、鼓励性强
5. 输出格式使用Markdown，包含标题、分段

请按照以下结构输出：

## 基本信息
（简要复述用户基本信息）

## 天赋总览
（总体分析，200字左右）

## 详细分析

### 性格特质分析
（如果选择了性格相关）

### 学业发展建议
（如果选择了学业相关）

### 技能提升路径
（如果选择了技能相关）

### 感情关系指导
（如果选择了感情相关）

### 职业规划建议
（如果选择了事业相关）

### 财富运势分析
（如果选择了财富相关）

## 综合建议
（总结性建议，150字左右）`;

    return new Promise((resolve, reject) => {
      wx.cloud.callFunction({
        name: app.globalData.cloudFunctionName,
        timeout: 60000,
        data: {
          messages: [
            {
              role: 'system',
              content: '你是一位专业的易学天赋分析师，擅长根据出生时间和地点分析个人天赋潜力。你的分析风格亲切、专业，能够将传统易学智慧与现代生活相结合，给出实用的建议。'
            },
            {
              role: 'user',
              content: prompt
            }
          ]
        },
        success: (res) => {
          if (res.result && res.result.choices && res.result.choices[0]) {
            resolve(res.result.choices[0].message.content);
          } else if (res.result && res.result.content) {
            resolve(res.result.content);
          } else {
            console.error('云函数返回格式错误:', res);
            resolve(null);
          }
        },
        fail: (err) => {
          console.error('云函数调用失败:', err);
          reject(err);
        }
      });
    });
  },

  showError() {
    wx.showModal({
      title: '提示',
      content: 'API调用失败，请检查网络或重试',
      showCancel: false,
      success: () => {
        wx.navigateBack({
          delta: 1
        });
      }
    });
  }
});
