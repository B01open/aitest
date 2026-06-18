// app.js
App({
  globalData: {
    formData: {
      identity: '',
      studentType: '',
      gender: '',
      calendarType: 'solar',
      birthYear: '',
      birthMonth: '',
      birthDay: '',
      birthHour: '',
      birthMinute: '',
      timeUnknown: false,
      province: '',
      city: '',
      concerns: [],
      otherConcern: ''
    },
    // API配置 - 使用云函数名称
    cloudFunctionName: 'deepseek-api',
    concernConfig: {
      student_middle: [
        { id: 'personality', label: '性格（个人特质/优势）', icon: 'user-circle' },
        { id: 'study', label: '学业（成绩/提分/选科/专业/学校选择）', icon: 'book' },
        { id: 'emotion', label: '感情（同伴好感与情感边界）', icon: 'heart' },
        { id: 'career', label: '事业（职业与城市建议）', icon: 'briefcase' },
        { id: 'wealth', label: '财富（零花钱/金钱观/消费观）', icon: 'coins' }
      ],
      parent_middle: [
        { id: 'personality', label: '性格（孩子的特质/优势）', icon: 'user-circle' },
        { id: 'study', label: '学业（成绩/提分/选科/专业/学校选择）', icon: 'book' },
        { id: 'emotion', label: '感情（是否早恋、影响学习）', icon: 'heart' },
        { id: 'career', label: '事业（职业与城市建议）', icon: 'briefcase' },
        { id: 'wealth', label: '财富（是否经济独立，将来收入如何）', icon: 'coins' }
      ],
      student_college: [
        { id: 'personality', label: '性格（个人特质/优势）', icon: 'user-circle' },
        { id: 'study', label: '学业（成绩/保研/考研/考公/奖学金）', icon: 'book' },
        { id: 'skill', label: '技能提升（考证/技能提升/竞赛/公益）', icon: 'award' },
        { id: 'emotion', label: '感情（是否恋爱/性取向/恋爱安全/择偶画像）', icon: 'heart' },
        { id: 'career', label: '事业（实习机会/职业建议/城市建议）', icon: 'briefcase' },
        { id: 'wealth', label: '财富（收入/财务独立能力）', icon: 'coins' }
      ],
      parent_college: [
        { id: 'personality', label: '性格（孩子的特质/优势）', icon: 'user-circle' },
        { id: 'study', label: '学业（成绩/保研/考研/考公）', icon: 'book' },
        { id: 'emotion', label: '感情（是否恋爱/性取向/恋爱安全/择偶画像/结婚年龄）', icon: 'heart' },
        { id: 'career', label: '事业（职业与城市建议）', icon: 'briefcase' },
        { id: 'wealth', label: '财富（收入/财务独立能力）', icon: 'coins' }
      ]
    }
  },

  onLaunch() {
    // 初始化云开发环境
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'cloud1-d5gf017qiea9d80fc',
        traceUser: true
      });
    }
  },

  // 重置表单数据
  resetForm() {
    this.globalData.formData = {
      identity: '',
      studentType: '',
      gender: '',
      calendarType: 'solar',
      birthYear: '',
      birthMonth: '',
      birthDay: '',
      birthHour: '',
      birthMinute: '',
      timeUnknown: false,
      province: '',
      city: '',
      concerns: [],
      otherConcern: ''
    };
  }
});
