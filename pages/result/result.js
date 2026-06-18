// pages/result/result.js
const app = getApp();

Page({
  data: {
    sections: []
  },

  onLoad() {
    const result = app.globalData.result;
    if (!result) {
      wx.showToast({
        title: '数据不存在',
        icon: 'none'
      });
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/welcome/welcome'
        });
      }, 1500);
      return;
    }

    this.parseResult(result);
  },

  // 解析Markdown结果
  parseResult(markdown) {
    const lines = markdown.split('\n');
    const sections = [];
    let currentSection = null;
    let currentSubtitle = null;

    const iconMap = {
      '基本信息': '👤',
      '天赋总览': '☀️',
      '天赋分析': '⭐',
      '性格特质': '❤️',
      '学业发展': '🎓',
      '技能提升': '🛠️',
      '感情关系': '❤️',
      '职业规划': '💼',
      '财富运势': '💰',
      '综合建议': '💡',
      '详细分析': '🔍'
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (line.startsWith('## ')) {
        // 二级标题
        if (currentSection) {
          sections.push(currentSection);
        }
        const title = line.replace('## ', '');
        const icon = this.getIcon(title, iconMap);
        currentSection = {
          title: title,
          icon: icon,
          subtitles: [],
          paragraphs: []
        };
        currentSubtitle = null;
      } else if (line.startsWith('### ')) {
        // 三级标题
        const title = line.replace('### ', '');
        const icon = this.getIcon(title, iconMap);
        currentSubtitle = {
          title: title,
          icon: icon,
          paragraphs: [],
          list: []
        };
        if (currentSection) {
          currentSection.subtitles.push(currentSubtitle);
        }
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        // 列表项
        const content = line.replace(/^- |^\* /, '');
        if (currentSubtitle) {
          currentSubtitle.list.push(content);
        } else if (currentSection) {
          if (!currentSection.list) {
            currentSection.list = [];
          }
          currentSection.list.push(content);
        }
      } else if (line) {
        // 普通段落
        const content = line.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1');
        if (currentSubtitle) {
          currentSubtitle.paragraphs.push(content);
        } else if (currentSection) {
          currentSection.paragraphs.push(content);
        }
      }
    }

    if (currentSection) {
      sections.push(currentSection);
    }

    this.setData({ sections });
  },

  getIcon(title, iconMap) {
    for (const key in iconMap) {
      if (title.includes(key)) {
        return iconMap[key];
      }
    }
    return '💎';
  },

  // 保存图片
  onSaveTap() {
    wx.showLoading({
      title: '生成中...'
    });

    const query = wx.createSelectorQuery();
    query.select('.result-card').boundingClientRect();
    query.exec((res) => {
      if (!res || !res[0]) {
        wx.hideLoading();
        wx.showToast({ title: '获取元素失败', icon: 'none' });
        return;
      }

      const cardWidth = res[0].width || 300;
      const cardHeight = res[0].height || 800;

      // 先滚动到顶部
      wx.pageScrollTo({
        scrollTop: 0,
        success: () => {
          setTimeout(() => {
            // 使用canvas绘制报告内容
            const ctx = wx.createCanvasContext('resultCanvas');

            // 绘制白色背景
            ctx.setFillStyle('#ffffff');
            ctx.fillRect(0, 0, cardWidth, cardHeight);

            // 绘制主要内容（简单文本绘制示例）
            let y = 40;
            
            // 标题
            ctx.setFillStyle('#6B46C1');
            ctx.setFontSize(24);
            ctx.setTextAlign('center');
            ctx.fillText('✨ 你的天赋报告 ✨', cardWidth / 2, y);
            y += 50;

            // 绘制各部分内容
            this.data.sections.forEach((section) => {
              // 小标题
              ctx.setFillStyle('#333333');
              ctx.setFontSize(18);
              ctx.setTextAlign('left');
              ctx.fillText(section.icon + ' ' + section.title, 30, y);
              y += 30;

              // 内容
              ctx.setFillStyle('#666666');
              ctx.setFontSize(14);
              ctx.setTextAlign('left');
              
              if (section.paragraphs) {
                section.paragraphs.forEach((p) => {
                  // 处理长文本换行
                  const lines = this.wrapText(ctx, p, cardWidth - 60);
                  lines.forEach((line) => {
                    ctx.fillText(line, 30, y);
                    y += 24;
                  });
                  y += 10;
                });
              }

              if (section.subtitles) {
                section.subtitles.forEach((sub) => {
                  ctx.setFillStyle('#555555');
                  ctx.setFontSize(16);
                  ctx.fillText(sub.icon + ' ' + sub.title, 40, y);
                  y += 24;

                  if (sub.paragraphs) {
                    ctx.setFillStyle('#666666');
                    ctx.setFontSize(14);
                    sub.paragraphs.forEach((p) => {
                      const lines = this.wrapText(ctx, p, cardWidth - 80);
                      lines.forEach((line) => {
                        ctx.fillText(line, 40, y);
                        y += 22;
                      });
                    });
                  }

                  if (sub.list) {
                    sub.list.forEach((li) => {
                      ctx.fillText('💫 ' + li, 50, y);
                      y += 22;
                    });
                  }
                });
              }
              y += 20;
            });

            // 底部装饰
            ctx.setFillStyle('#999999');
            ctx.setFontSize(14);
            ctx.setTextAlign('center');
            ctx.fillText('🌟 愿你前程似锦 🌟', cardWidth / 2, y + 30);

            // 绘制完成，转换为图片
            ctx.draw(true, () => {
              wx.canvasToTempFilePath({
                canvasId: 'resultCanvas',
                width: cardWidth,
                height: y + 60,
                success: (canvasRes) => {
                  wx.saveImageToPhotosAlbum({
                    filePath: canvasRes.tempFilePath,
                    success: () => {
                      wx.hideLoading();
                      wx.showToast({
                        title: '图片已保存',
                        icon: 'success'
                      });
                    },
                    fail: (err) => {
                      wx.hideLoading();
                      if (err.errMsg.includes('auth deny')) {
                        wx.showModal({
                          title: '提示',
                          content: '需要授权保存图片到相册',
                          success: (res) => {
                            if (res.confirm) {
                              wx.openSetting();
                            }
                          }
                        });
                      } else {
                        wx.showToast({
                          title: '保存失败',
                          icon: 'none'
                        });
                      }
                    }
                  });
                },
                fail: () => {
                  wx.hideLoading();
                  wx.showToast({
                    title: '生成失败',
                    icon: 'none'
                  });
                }
              });
            });
          }, 300);
        }
      });
    });
  },

  // 文本换行辅助函数
  wrapText(ctx, text, maxWidth) {
    const lines = [];
    let currentLine = '';
    const chars = text.split('');
    
    for (let i = 0; i < chars.length; i++) {
      const char = chars[i];
      const testLine = currentLine + char;
      const metrics = ctx.measureText(testLine);
      
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = char;
      } else {
        currentLine = testLine;
      }
    }
    
    if (currentLine) {
      lines.push(currentLine);
    }
    
    return lines;
  },

  // 再测一次
  onRetestTap() {
    wx.showModal({
      title: '提示',
      content: '重新测试会覆盖当前的报告，确定继续吗？',
      success: (res) => {
        if (res.confirm) {
          app.resetForm();
          wx.reLaunch({
            url: '/pages/welcome/welcome'
          });
        }
      }
    });
  }
});