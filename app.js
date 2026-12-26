const $ = id => document.getElementById(id);
const all = selector => document.querySelectorAll(selector);
const params = new URLSearchParams(location.search);
if (params.has('demo')) {
  if (params.get('demo') === 'off') localStorage.removeItem('demoPlan');
  else localStorage.setItem('demoPlan', params.get('demo'));
}
const plan = localStorage.getItem('demoPlan');
const login = (name, url) => {
  localStorage.setItem('demoPlan', name);
  location.href = url;
};

if (plan) {
  const badge = document.createElement('span');
  const logout = document.createElement('button');
  badge.textContent = `Demo · ${plan}`;
  logout.className = 'btn';
  logout.textContent = 'Log out';
  logout.onclick = () => { localStorage.removeItem('demoPlan'); location.href = 'index.html'; };
  document.querySelector('.nav-actions').replaceChildren(badge, logout);
}

all('.modal form').forEach(form => form.onsubmit = e => { e.preventDefault(); login(plan || 'Starter', 'studio.html'); });
all('.social').forEach(button => button.onclick = () => login(plan || 'Starter', 'studio.html'));

all('.plan').forEach(card => {
  const name = card.querySelector('h2').textContent;
  const button = card.querySelector('.plan-btn');
  if (name === plan) button.textContent = 'Current plan ✓';
  button.onclick = () => login(name, 'studio.html');
});

if ($('billingSwitch')) {
  const bill = () => {
    const annual = $('billingSwitch').checked;
    $('monthlyLabel').classList.toggle('active', !annual);
    $('annualLabel').classList.toggle('active', annual);
    all('.price span').forEach(p => p.textContent = p.dataset[annual ? 'annual' : 'monthly']);
  };
  $('billingSwitch').onchange = bill;
  $('monthlyLabel').onclick = () => { $('billingSwitch').checked = false; bill(); };
  $('annualLabel').onclick = () => { $('billingSwitch').checked = true; bill(); };
}

if ($('create')) studio();

function studio() {
  if (!plan) { location.href = 'index.html#signin'; return; }
  const presets = {
    auto: { style: 'Engaging', ratio: '9/16', length: '32' },
    explain: { style: 'Educational', ratio: '16/9', length: '60' },
    social: { style: 'Engaging', ratio: '1/1', length: '32' },
    shorts: { style: 'Engaging', ratio: '9/16', length: '15' }
  };
  const looks = { Engaging: 'saturate(1.3) contrast(1.1)', Educational: 'brightness(1.08)', Professional: 'saturate(.8)' };
  const player = $('player');
  const max = { Starter: 5, Pro: 10, Business: 20 }[plan] || 5;
  let state = { agent: 'auto', ...presets.auto }, url, timer, start = 0;

  const paint = () => all('.seg[data-key] button').forEach(b =>
    b.classList.toggle('on', state[b.parentElement.dataset.key] === b.dataset.v));
  all('.seg[data-key] button').forEach(b => b.onclick = () => {
    const key = b.parentElement.dataset.key;
    state[key] = b.dataset.v;
    if (key === 'agent') Object.assign(state, presets[b.dataset.v]);
    paint();
  });

  $('count').max = max;
  const count = () => $('countOut').textContent = `${$('count').value} (max ${max})`;
  $('count').oninput = count;

  const load = file => {
    if (!file || !file.type.startsWith('video/')) { $('status').textContent = 'Choose a video file.'; return; }
    URL.revokeObjectURL(url);
    url = URL.createObjectURL(file);
    $('fileName').textContent = file.name;
    $('status').textContent = 'Ready.';
    $('create').disabled = false;
  };
  $('file').onchange = e => load(e.target.files[0]);
  $('drop').ondragover = e => { e.preventDefault(); $('drop').classList.add('over'); };
  $('drop').ondragleave = () => $('drop').classList.remove('over');
  $('drop').ondrop = e => { e.preventDefault(); $('drop').classList.remove('over'); load(e.dataTransfer.files[0]); };

  const progress = value => {
    $('bar').value = value;
    [...$('stages').children].forEach((s, i) => s.classList.toggle('on', value > 0 && i === Math.min(3, Math.floor(value / 33.4))));
    $('status').textContent = value ? `${value}%` : 'Cancelled.';
  };
  const reset = () => { clearInterval(timer); $('create').disabled = !url; $('cancel').disabled = true; };

  const show = () => {
    $('result').showModal();
    player.src = url;
    player.onloadedmetadata = () => {
      const total = +$('count').value;
      const room = Math.max(0, player.duration - +state.length);
      $('clips').replaceChildren(...Array.from({ length: room ? total : 1 }, (_, i) => {
        const button = document.createElement('button');
        const at = room * (i + 1) / (total + 1);
        button.type = 'button';
        button.textContent = `Clip ${i + 1} · ${new Date(at * 1000).toISOString().slice(11, 19)}`;
        button.dataset.at = at;
        button.onclick = () => {
          start = at;
          player.currentTime = at;
          [...$('clips').children].forEach(b => b.classList.toggle('on', b === button));
        };
        return button;
      }));
      $('clips').firstChild.click();
    };
    player.style.aspectRatio = state.ratio;
    celebrate();
    player.style.filter = looks[state.style];
    $('overlay').textContent = $('caption').value;
  };

  player.ontimeupdate = () => {
    if (player.currentTime >= start + +state.length) { player.pause(); player.currentTime = start; }
  };

  $('create').onclick = () => {
    let value = 0;
    $('create').disabled = true;
    $('cancel').disabled = false;
    timer = setInterval(() => {
      progress(++value);
      if (value === 100) { reset(); show(); }
    }, 60);
  };
  $('cancel').onclick = () => { reset(); progress(0); };
  $('close').onclick = () => $('result').close();
  $('result').onclose = () => player.pause();

  $('download').onclick = async () => {
    const [w, h] = state.ratio.split('/').map(Number);
    const canvas = document.createElement('canvas');
    canvas.width = w === h ? 1080 : w > h ? 1280 : 720;
    canvas.height = canvas.width * h / w;
    const ctx = canvas.getContext('2d');
    const grab = player.captureStream || player.mozCaptureStream;
    if (!grab || !window.MediaRecorder) { $('dlMsg').textContent = 'Use Chrome or Firefox to export.'; return; }
    $('download').disabled = true;
    $('dlMsg').textContent = 'Recording in real time, keep this window open...';
    player.currentTime = start;
    await player.play();
    const stream = canvas.captureStream(30);
    grab.call(player).getAudioTracks().forEach(t => stream.addTrack(t));
    const recorder = new MediaRecorder(stream);
    const chunks = [];
    const end = start + +state.length - 0.2;
    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
      link.download = `clip.${recorder.mimeType.includes('mp4') ? 'mp4' : 'webm'}`;
      link.click();
      $('download').disabled = false;
      $('dlMsg').textContent = 'Downloaded ✓';
    };
    recorder.start();
    const draw = () => {
      const scale = Math.max(canvas.width / player.videoWidth, canvas.height / player.videoHeight);
      const vw = player.videoWidth * scale, vh = player.videoHeight * scale;
      ctx.filter = looks[state.style];
      ctx.drawImage(player, (canvas.width - vw) / 2, (canvas.height - vh) / 2, vw, vh);
      ctx.filter = 'none';
      ctx.font = 'bold 56px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText($('caption').value, canvas.width / 2, canvas.height * 0.82, canvas.width - 40);
      if (player.paused || player.currentTime >= end) { recorder.stop(); player.pause(); }
      else requestAnimationFrame(draw);
    };
    draw();
  };

  $('post').onclick = () => {
    const names = [...all('.result input:checked')].map(i => i.value);
    const date = $('when').value ? new Date($('when').value) : null;
    if (date && date < new Date()) {
      $('postMsg').textContent = 'Choose a date in the future.';
      return;
    }
    $('postMsg').textContent = names.length
      ? `Demo: ${date ? `scheduled for ${date.toLocaleString('en-GB')}:` : 'posted'} to ${names.join(', ')} ✓`
      : 'Choose a platform.';
  };

  $('create').disabled = true;
  $('cancel').disabled = true;
  paint();
  count();
}

function celebrate() {
  const colors = ['#7c4dff', '#ff6a00', '#1fc99a', '#e85ad0'];
  $('confetti').replaceChildren(...Array.from({ length: 18 }, (_, i) => {
    const piece = document.createElement('i');
    piece.style.cssText = `left:${3 + Math.random() * 55}%;background:${colors[i % 4]};animation-delay:${Math.random() * 0.5}s`;
    return piece;
  }));
}

if ($('result')) {
  const player = $('player');
  const clips = () => [...$('clips').children];
  const bounds = () => {
    const active = document.querySelector('#clips .on');
    const picked = document.querySelector('.seg[data-key="length"] .on').dataset.v;
    const from = active ? Number(active.dataset.at) : 0;
    return { from, length: Math.min(Number(picked), player.duration - from || Number(picked)) };
  };
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const sync = () => {
    const { from, length } = bounds();
    const now = Math.min(Math.max(player.currentTime - from, 0), length);
    $('seek').max = length;
    $('seek').value = now;
    $('time').textContent = `${clock(now)} / ${clock(length)}`;
    $('dur').textContent = clock(length);
    $('big').hidden = !player.paused;
    $('play').textContent = player.paused ? '▶' : '❚❚';
  };
  ['timeupdate', 'play', 'pause', 'seeked'].forEach(name => player.addEventListener(name, sync));
  $('big').onclick = $('play').onclick = player.onclick = () => player.paused ? player.play() : player.pause();
  $('seek').oninput = () => player.currentTime = bounds().from + Number($('seek').value);
  $('mute').onclick = () => $('mute').textContent = (player.muted = !player.muted) ? '🔇' : '🔊';
  $('full').onclick = () => $('stage').requestFullscreen();
  $('later').onclick = () => $('result').close();
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}#clip`);
      $('dlMsg').textContent = 'Demo link copied ✓';
    } catch {
      $('dlMsg').textContent = 'Copying is blocked in this browser.';
    }
  };
  $('all').onclick = async () => {
    $('all').disabled = true;
    for (const clip of clips()) {
      if (!$('result').open) break;
      clip.click();
      $('download').click();
      while ($('download').disabled) await new Promise(r => setTimeout(r, 300));
    }
    $('all').disabled = false;
  };
}

// jQuery: footer year, FAQ search and contact form
jQuery('.year').text(new Date().getFullYear());

jQuery('#search').on('input', function () {
  const term = this.value.trim().toLowerCase();
  const items = jQuery('#list details');
  items.hide();
  const found = items.toArray().filter(item => item.textContent.toLowerCase().includes(term));
  jQuery(found).show();
  jQuery('#none').text(found.length ? '' : 'No questions found.');
});

jQuery('#contact').on('submit', function (e) {
  e.preventDefault();
  const rules = [
    { id: '#cname', ok: v => v.length >= 2, text: 'enter your name' },
    { id: '#cmail', ok: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), text: 'enter a valid email' },
    { id: '#cmsg', ok: v => v.length >= 10, text: 'write at least 10 characters' }
  ];
  const errors = rules.reduce((list, rule) => {
    const field = jQuery(rule.id);
    const valid = rule.ok(field.val().trim());
    field.toggleClass('bad', !valid).attr('aria-invalid', !valid);
    return valid ? list : [...list, rule.text];
  }, []);
  jQuery('#result-msg').text(errors.length ? `Please ${errors.join(', ')}.` : 'Message sent (demo). Thank you!');
  if (!errors.length) this.reset();
});
