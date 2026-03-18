// ===== 获取元素 =====
const detailEl = document.getElementById('llDetail');
const detailDateEl = document.getElementById('llDetailDate');
const detailTitleEl = document.getElementById('llDetailTitle');
const detailGridEl = document.getElementById('llDetailGrid');
const detailCloseEl = document.getElementById('llDetailClose');

const docEl = document.getElementById('llDoc');
const docNav = document.getElementById('llDocNav');
const docContent = document.getElementById('llDocContent');

// ===== 打开图片详情（原功能）=====
const openDetail = ({ date, title, images, layout, map }) => {
  detailDateEl.textContent = date || '';
  detailTitleEl.textContent = title || '';
  detailGridEl.innerHTML = '';
  detailGridEl.className = 'll-detail__grid';

  // 切回图片模式
  detailGridEl.style.display = '';
  docEl.classList.remove('is-open');

  if (layout === 'steps') {
    const wrap = document.createElement('div');
    wrap.className = 'll-steps';

    const items = (map || '')
      .split('||')
      .map(s => s.trim())
      .filter(Boolean)
      .map((part) => {
        const [src, text] = part.split('::');
        const srcs = (src || '')
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);
        return { srcs, text: (text || '').trim() };
      })
      .filter(x => x.srcs.length > 0);

    items.forEach((it) => {
      const step = document.createElement('div');
      step.className = 'll-step';

      const label = document.createElement('div');
      label.className = 'll-step__label';
      label.textContent = it.text || '';

      const imgs = document.createElement('div');
      const cols = Math.min(4, Math.max(1, it.srcs.length));
      imgs.className = `ll-step__imgs cols-${cols}`;

      it.srcs.forEach((src) => {
        const img = document.createElement('img');
        img.className = 'll-step__img';
        img.src = src;
        img.loading = 'lazy';
        imgs.appendChild(img);
      });

      step.appendChild(label);
      step.appendChild(imgs);
      wrap.appendChild(step);
    });

    detailGridEl.classList.add('ll-detail__grid--steps');
    detailGridEl.appendChild(wrap);

    detailEl.classList.add('is-open');
    return;
  }

  (images || []).forEach((src) => {
    const item = document.createElement('div');
    item.className = 'll-detail__item';

    const img = document.createElement('img');
    img.className = 'll-detail__img';
    img.src = src;
    img.loading = 'lazy';

    item.appendChild(img);
    detailGridEl.appendChild(item);

    if (layout === 'column-2') {
      detailGridEl.classList.add('ll-detail__grid--column-2');
    } else if ((images || []).length === 2) {
      detailGridEl.classList.add('ll-detail__grid--2');
    }
  });

  detailEl.classList.add('is-open');
};

// ===== 打开 doc（新增功能）=====
const openDoc = async (trigger) => {
  const url = trigger.getAttribute('data-detail-doc');
  detailTitleEl.textContent = trigger.getAttribute('data-detail-title');

  detailGridEl.style.display = 'none';
  docEl.classList.add('is-open');

  try {
    const res = await fetch(url);
    const buffer = await res.arrayBuffer();
    const result = await mammoth.convertToHtml({ arrayBuffer: buffer });

    docContent.innerHTML = result.value;

    docNav.innerHTML = '';
    const headers = docContent.querySelectorAll('h1,h2,h3');

    docNav.innerHTML = '';
    
    if (headers.length === 0) {
      // ❗没有目录 → 全屏模式
      docNav.style.display = 'none';
      docContent.style.paddingRight = '0';
    } else {
      // ✅ 有目录 → 正常模式
      docNav.style.display = '';
      docContent.style.paddingRight = '20px';
    
      headers.forEach((h, i) => {
        const id = 'sec-' + i;
        h.id = id;
    
        const item = document.createElement('div');
        item.textContent = h.textContent;
    
        item.onclick = () => {
          document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
        };
    
        docNav.appendChild(item);
      });
    }
    headers.forEach((h, i) => {
      const id = 'sec-' + i;
      h.id = id;

      const item = document.createElement('div');
      item.textContent = h.textContent;

      item.onclick = () => {
        document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
      };

      docNav.appendChild(item);
    });

  } catch (err) {
    docContent.innerHTML = "<p>加载失败</p>";
    console.error(err);
  }

  detailEl.classList.add('is-open');
};

const openVideo = async (trigger) => {
  const rawVideos = trigger.getAttribute('data-detail-videos') || '';
  const rawDocs = trigger.getAttribute('data-detail-docs') || '';

  const videos = rawVideos.split('|').map(s => s.trim()).filter(Boolean);
  const docs = rawDocs.split('|').map(s => s.trim());

  detailTitleEl.textContent = trigger.getAttribute('data-detail-title');

  detailGridEl.style.display = '';
  docEl.classList.remove('is-open');

  detailGridEl.innerHTML = '';
  detailGridEl.className = 'll-detail__grid ll-detail__grid--video';

  for (let i = 0; i < videos.length; i++) {

    // 👉 有脚本的情况（视频 + doc）
    if (docs[i]) {
      const row = document.createElement('div');
      row.className = 'll-video-row';
  
      // 视频
      const video = document.createElement('video');
      video.src = videos[i];
      video.controls = true;
      video.controlsList = "nodownload";
      video.className = 'll-detail__video';
  
      // doc
      const docBox = document.createElement('div');
      docBox.className = 'll-video-doc';
  
      const title = document.createElement('div');
      title.className = 'll-video-doc-title';
      title.textContent = '脚本 Script';
  
      docBox.appendChild(title);
  
      try {
        const res = await fetch(docs[i]);
        const buffer = await res.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
  
        const content = document.createElement('div');
        content.innerHTML = result.value;
        docBox.appendChild(content);
  
      } catch (err) {
        const error = document.createElement('p');
        error.textContent = '文档加载失败';
        docBox.appendChild(error);
      }
  
      row.appendChild(video);
      row.appendChild(docBox);
      detailGridEl.appendChild(row);
  
    } else {
      // 👉 没脚本：两个视频一行
      const row = document.createElement('div');
      row.className = 'll-video-row ll-video-row--double';
  
      // 当前视频
      const video1 = document.createElement('video');
      video1.src = videos[i];
      video1.controls = true;
      video1.controlsList = "nodownload";
      video1.className = 'll-detail__video';
  
      row.appendChild(video1);
  
      // 下一个视频（如果有）
      if (videos[i + 1]) {
        const video2 = document.createElement('video');
        video2.src = videos[i + 1];
        video2.controls = true;
        video2.controlsList = "nodownload";
        video2.className = 'll-detail__video';
  
        row.appendChild(video2);
  
        i++; // ⭐ 跳过下一个（已经用掉了）
      }
  
      detailGridEl.appendChild(row);
    }
  }
  
  detailEl.classList.add('is-open');}
  
// ===== 点击逻辑（统一入口）=====
document.addEventListener('click', (e) => {
  const trigger = e.target?.closest?.('.ll-detail-trigger');
  if (!trigger) return;

  const type = trigger.getAttribute('data-detail-type');

  if (type === 'doc') {
    openDoc(trigger);
    return;
  }

  if (type === 'video') {
    openVideo(trigger);
    return;
  }

  const imagesRaw = trigger.getAttribute('data-detail-images') || '';
  const images = imagesRaw.split('|').map(s => s.trim()).filter(Boolean);

  openDetail({
    date: trigger.getAttribute('data-detail-date'),
    title: trigger.getAttribute('data-detail-title') || trigger.querySelector('h3')?.textContent,
    images,
    layout: trigger.getAttribute('data-detail-layout') || '',
    map: trigger.getAttribute('data-detail-map') || '',
  });
});

// ===== 关闭逻辑 =====
const closeDetail = () => {
  detailEl.classList.remove('is-open');

  docEl.classList.remove('is-open');
  detailGridEl.style.display = '';
};

detailCloseEl.addEventListener('click', closeDetail);

detailEl.addEventListener('click', (e) => {
  if (e.target === detailEl) closeDetail();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDetail();
});

const openDocGrid = async (trigger) => {
  const raw = trigger.getAttribute('data-detail-doc') || '';
  const docs = raw.split('|').map(s => s.trim()).filter(Boolean);

  detailTitleEl.textContent = "文本内容";

  detailGridEl.style.display = '';
  docEl.classList.remove('is-open');

  detailGridEl.innerHTML = '';
  detailGridEl.className = 'll-detail__grid ll-doc-grid';

  for (let i = 0; i < docs.length; i++) {

    const card = document.createElement('div');
    card.className = 'll-doc-card';

    const title = document.createElement('div');
    title.className = 'll-doc-card-title';
    title.textContent = `文档 ${i + 1}`;

    const content = document.createElement('div');
    content.className = 'll-doc-card-content';
    content.innerHTML = "加载中...";

    card.appendChild(title);
    card.appendChild(content);
    detailGridEl.appendChild(card);

    // ⭐ 每个单独加载（不卡整体）
    fetch(docs[i])
      .then(res => res.arrayBuffer())
      .then(buffer => mammoth.convertToHtml({ arrayBuffer: buffer }))
      .then(result => {
        content.innerHTML = result.value;
      })
      .catch(() => {
        content.innerHTML = "<p>加载失败</p>";
      });
  }

  detailEl.classList.add('is-open');
};

// ===== 头像欢迎语 =====
const avatarWrap = document.getElementById('avatarWrap');
const avatarText = document.getElementById('avatarText');

// 👉 你可以在这里改话术（随便写）
const messages = [
  "欢迎光临 👋",
  "这里是我的作品世界",
  "可以点我看看 👀",
  "今天也在认真做内容",
  "AI × 创作 × 叙事",
  "你现在看到的是我",
  "有趣的东西都在这里",
];

// 初始进入动画
setTimeout(() => {
  avatarText.classList.add('show');
}, 300);

// 点击切换
avatarWrap.addEventListener('click', () => {
  const random = Math.floor(Math.random() * messages.length);
  avatarText.textContent = messages[random];

  // 小动画反馈
  avatarText.classList.remove('flash');
  void avatarText.offsetWidth;
  avatarText.classList.add('flash');
});
