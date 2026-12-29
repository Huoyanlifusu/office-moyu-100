/* 模拟微信读书网页版的 canvas 正文渲染（仅 demo 用） */
(() => {
  'use strict';

  // 公有领域文本：《史记·项羽本纪》节选
  const TITLE = '项羽本纪';
  const TEXT =
    '项籍者，下相人也，字羽。初起时，年二十四。其季父项梁，梁父即楚将项燕，为秦将王翦所戮者也。项氏世世为楚将，封于项，故姓项氏。' +
    '项籍少时，学书不成，去学剑，又不成。项梁怒之。籍曰：“书足以记名姓而已。剑一人敌，不足学，学万人敌。”于是项梁乃教籍兵法，籍大喜，略知其意，又不肯竟学。' +
    '项梁尝有栎阳逮，乃请蕲狱掾曹咎书抵栎阳狱掾司马欣，以故事得已。项梁杀人，与籍避仇于吴中。吴中贤士大夫皆出项梁下。每吴中有大繇役及丧，项梁常为主办，阴以兵法部勒宾客及子弟，以是知其能。' +
    '秦始皇帝游会稽，渡浙江，梁与籍俱观。籍曰：“彼可取而代也。”梁掩其口，曰：“毋妄言，族矣！”梁以此奇籍。籍长八尺余，力能扛鼎，才气过人，虽吴中子弟皆已惮籍矣。' +
    '秦二世元年七月，陈涉等起大泽中。其九月，会稽守通谓梁曰：“江西皆反，此亦天亡秦之时也。吾闻先即制人，后则为人所制。吾欲发兵，使公及桓楚将。”是时桓楚亡在泽中。' +
    '梁曰：“桓楚亡，人莫知其处，独籍知之耳。”梁乃出，诫籍持剑居外待。梁复入，与守坐，曰：“请召籍，使受命召桓楚。”守曰：“诺。”梁召籍入。须臾，梁眴籍曰：“可行矣！”于是籍遂拔剑斩守头。';

  const content = document.querySelector('.readerChapterContent');
  const canvas = document.getElementById('bookCanvas');
  if (!content || !canvas) return;

  function draw() {
    const width = Math.max(320, Math.floor(content.clientWidth) - 96);
    const height = Math.max(200, Math.floor(content.clientHeight) - 88);
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const fontPx = 21;
    const lineHeight = 38;
    ctx.fillStyle = '#1f2937';
    ctx.textBaseline = 'top';

    ctx.font = `600 ${fontPx + 6}px "Noto Serif CJK SC", "Songti SC", serif`;
    ctx.fillText(TITLE, 0, 0);

    ctx.font = `${fontPx}px "Noto Serif CJK SC", "Songti SC", serif`;
    ctx.fillStyle = '#374151';

    let y = lineHeight + 16;
    let line = '';
    for (const ch of TEXT) {
      if (ctx.measureText(line + ch).width > width) {
        ctx.fillText(line, 0, y);
        line = '';
        y += lineHeight;
        if (y + lineHeight > height) break;
      }
      line += ch;
    }
    if (line && y + lineHeight <= height) {
      ctx.fillText(line, 0, y);
    }
  }

  let raf = 0;
  const redraw = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(draw);
  };
  window.addEventListener('resize', redraw);
  redraw();
})();
