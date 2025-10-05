document.querySelectorAll('.card').forEach((card,i)=>{
  card.style.opacity=0;
  setTimeout(()=> card.classList.add('fade-in'), i*200);
});
