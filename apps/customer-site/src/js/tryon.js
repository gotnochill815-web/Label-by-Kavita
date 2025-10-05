// tryon.js — simple modal + webcam/photo preview + API hook placeholder

const modal = document.getElementById('tryonModal');
const openBtn = document.getElementById('openTryon');
const closeBtn = document.getElementById('closeTryon');
const fileInput = document.getElementById('fileInput');
const userPreview = document.getElementById('userPreview');
const runBtn = document.getElementById('runTryon');
const resultBox = document.getElementById('tryonResult');
const camBtn = document.getElementById('startCam');
const snapBtn = document.getElementById('snap');
const camEl = document.getElementById('cam');
let stream = null, capturedBlob = null;

function openModal(){ modal.classList.add('active'); }
function closeModal(){
  modal.classList.remove('active');
  if (stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; }
  camEl.style.display='none'; snapBtn.style.display='none';
}

openBtn?.addEventListener('click', openModal);
closeBtn?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e)=>{ if(e.target===modal) closeModal(); });

// File upload preview
fileInput?.addEventListener('change', (e)=>{
  const file = e.target.files[0];
  if(!file) return;
  const url = URL.createObjectURL(file);
  userPreview.src = url;
  userPreview.style.display = 'block';
  capturedBlob = file;
});

// Webcam flow
camBtn?.addEventListener('click', async ()=>{
  try{
    stream = await navigator.mediaDevices.getUserMedia({ video:true, audio:false });
    camEl.srcObject = stream;
    camEl.style.display = 'block';
    snapBtn.style.display = 'inline-block';
  }catch(err){
    alert('Camera permission denied.');
  }
});

snapBtn?.addEventListener('click', ()=>{
  const video = camEl;
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  canvas.toBlob(b=>{
    capturedBlob = b;
    userPreview.src = URL.createObjectURL(b);
    userPreview.style.display = 'block';
  }, 'image/jpeg', 0.92);
});

// Generate preview (mock + API hook)
runBtn?.addEventListener('click', async ()=>{
  if(!capturedBlob && !fileInput.files[0]){
    return alert('Upload a photo or use the camera first.');
  }
  resultBox.textContent = 'Generating preview…';
  try{
    // --- Replace with your backend endpoint when ready ---
    // const form = new FormData();
    // form.append('user', capturedBlob || fileInput.files[0]);
    // form.append('garment_id', new URLSearchParams(location.search).get('name'));
    // const res = await fetch('https://your-api/tryon', { method:'POST', body: form });
    // const { url } = await res.json();
    // resultBox.innerHTML = `<img src="${url}" style="max-width:100%;border-radius:10px">`;

    // Mock preview for now:
    const url = userPreview.src;
    resultBox.innerHTML = `<img src="${url}" style="max-width:100%;border-radius:10px;opacity:.95">`;
  }catch(err){
    console.error(err);
    resultBox.textContent = 'Something went wrong. Please try again.';
  }
});
