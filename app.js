// Simple Note to Image app
const editor = document.getElementById('editor');
const savePng = document.getElementById('savePng');
const saveJpg = document.getElementById('saveJpg');
const clearBtn = document.getElementById('clearBtn');
const fontSize = document.getElementById('fontSize');
const fontFamily = document.getElementById('fontFamily');

function applySettings(){
  editor.style.fontSize = fontSize.value + 'px';
  editor.style.fontFamily = fontFamily.value;
}
fontSize.addEventListener('input', applySettings);
fontFamily.addEventListener('change', applySettings);
applySettings();

clearBtn.addEventListener('click', ()=>{ editor.innerText=''; editor.focus(); });

// helper: render text content to canvas with wrapping
function renderToCanvas(text, options){
  options = Object.assign({
    padding:40,
    maxWidth: 1200,
    fontFamily: getComputedStyle(editor).fontFamily || 'Inter, system-ui',
    fontSize: parseInt(getComputedStyle(editor).fontSize) || 36,
    lineHeight: 1.2,
    bgColor: '#ffffff',
    textColor: '#111111',
  }, options);

  // split into paragraphs
  const paragraphs = text.split('\n');
  // create canvas with temporary context to measure
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // set base font
  ctx.font = options.fontSize + 'px ' + options.fontFamily;
  const maxW = options.maxWidth - options.padding*2;

  // measure and wrap text into lines array
  const lines = [];
  paragraphs.forEach(p=>{
    const words = p.split(/\s+/);
    let line = '';
    words.forEach((w, idx)=>{
      const test = line ? line + ' ' + w : w;
      const width = ctx.measureText(test).width;
      if(width > maxW && line){
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
      if(idx === words.length - 1 && line) lines.push(line);
    });
    // preserve empty paragraph
    if(words.length === 0) lines.push('');
  });

  const lineHeightPx = Math.ceil(options.fontSize * options.lineHeight);
  const totalHeight = lines.length * lineHeightPx + options.padding*2;

  // set canvas size (consider devicePixelRatio)
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const canvasWidth = Math.min(options.maxWidth, Math.max(320, Math.ceil(document.documentElement.clientWidth))) ;
  canvas.width = Math.ceil(canvasWidth * dpr);
  canvas.height = Math.ceil(totalHeight * dpr);
  canvas.style.width = canvasWidth + 'px';
  canvas.style.height = (totalHeight) + 'px';
  ctx.setTransform(dpr,0,0,dpr,0,0);

  // render background
  ctx.fillStyle = options.bgColor;
  ctx.fillRect(0,0,canvasWidth, totalHeight);

  ctx.fillStyle = options.textColor;
  ctx.font = options.fontSize + 'px ' + options.fontFamily;
  ctx.textBaseline = 'top';

  // draw lines centered padding-left
  let y = options.padding;
  const x = options.padding;
  for(const l of lines){
    ctx.fillText(l, x, y);
    y += lineHeightPx;
  }

  return canvas;
}

function downloadDataUrl(dataUrl, filename){
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function exportImage(isJpeg){
  // get plain text preserving newlines
  const text = editor.innerText.trim() || ' ';
  const options = {
    fontFamily: getComputedStyle(editor).fontFamily,
    fontSize: parseInt(getComputedStyle(editor).fontSize),
    lineHeight: parseFloat(getComputedStyle(editor).lineHeight) || 1.2,
    maxWidth: 1200,
    padding: 40,
    bgColor: '#ffffff',
    textColor: '#111111'
  };
  const canvas = renderToCanvas(text, options);
  if(isJpeg){
    // compress jpeg to keep file light
    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
    downloadDataUrl(dataUrl, 'notesnap.jpg');
  } else {
    const dataUrl = canvas.toDataURL('image/png');
    downloadDataUrl(dataUrl, 'notesnap.png');
  }
}

savePng.addEventListener('click', ()=>exportImage(false));
saveJpg.addEventListener('click', ()=>exportImage(true));

// keyboard shortcuts: Cmd/Ctrl+S to save jpg
window.addEventListener('keydown', (e)=>{
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase() === 's'){
    e.preventDefault();
    exportImage(true);
  }
});
