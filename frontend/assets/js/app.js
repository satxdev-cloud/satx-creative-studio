const API = "/api/v1";
const $ = (s, root=document) => root.querySelector(s);
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function getJSON(url, options={}) {
  const response = await fetch(url, { headers: { "Content-Type":"application/json", ...(options.headers||{}) }, ...options });
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
function init3D() {
  const host = $("#hero3d");
  if (!host || !window.THREE) return;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, host.clientWidth/host.clientHeight, .1, 100);
  camera.position.z = 7;
  const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.setSize(host.clientWidth, host.clientHeight);
  host.appendChild(renderer.domElement);
  scene.add(new THREE.AmbientLight(0xffffff, 1.8));
  const key = new THREE.DirectionalLight(0xffffff, 2.3); key.position.set(3,4,5); scene.add(key);
  const geometry = new THREE.TorusKnotGeometry(1.15,.36,180,24,2,3);
  const material = new THREE.MeshPhysicalMaterial({ color:0x8d7cff, metalness:.48, roughness:.2, clearcoat:1, clearcoatRoughness:.1 });
  const knot = new THREE.Mesh(geometry, material); scene.add(knot);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9,.018,12,120), new THREE.MeshBasicMaterial({color:0x5bcbb0}));
  ring.rotation.x = 1.1; ring.rotation.y = .5; scene.add(ring);
  const pointer = {x:0,y:0};
  host.addEventListener("pointermove", e => { const r=host.getBoundingClientRect(); pointer.x=((e.clientX-r.left)/r.width-.5)*.7; pointer.y=((e.clientY-r.top)/r.height-.5)*.7; });
  const resize = () => { const w=host.clientWidth,h=host.clientHeight; camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h); };
  window.addEventListener("resize", resize);
  let frame;
  const animate = () => { frame=requestAnimationFrame(animate); knot.rotation.y += .004; knot.rotation.x += .002; knot.rotation.x += (pointer.y-knot.rotation.x)*.001; knot.position.x += (pointer.x-knot.position.x)*.025; ring.rotation.z -= .002; renderer.render(scene,camera); };
  animate();
  document.addEventListener("visibilitychange",()=>{ if(document.hidden) cancelAnimationFrame(frame); else animate(); });
}
async function loadProjects() {
  const grid=$("#projectGrid"), filters=$("#projectFilters"); if(!grid) return;
  try {
    const projects=await getJSON(`${API}/projects`);
    const categories=["all",...new Set(projects.map(p=>p.category).filter(Boolean))];
    filters.innerHTML=categories.map((c,i)=>`<button class="filter ${i===0?"active":""}" data-category="${escapeHTML(c)}">${i===0?"All work":escapeHTML(c)}</button>`).join("");
    const render=(category="all")=>{
      const shown=category==="all"?projects:projects.filter(p=>p.category===category);
      grid.innerHTML=shown.length?shown.map(p=>`<article class="project-card"><div class="project-thumb">${p.thumbnail?`<img src="${escapeHTML(p.thumbnail)}" alt="${escapeHTML(p.title)}" loading="lazy">`:`<span class="placeholder">SATX / WORK</span>`}</div><div class="project-info"><small>${escapeHTML(p.category)}</small><h3>${escapeHTML(p.title)}</h3><p>${escapeHTML(p.description)}</p></div></article>`).join(""):`<div class="empty-state">No published projects in this category yet.</div>`;
    };
    render();
    filters.addEventListener("click",e=>{const b=e.target.closest("button[data-category]");if(!b)return;filters.querySelectorAll("button").forEach(x=>x.classList.remove("active"));b.classList.add("active");render(b.dataset.category);});
  } catch { grid.innerHTML='<div class="empty-state">Projects are temporarily unavailable. Please check back soon.</div>'; }
}
async function loadSocial() {
  const host=$("#socialLinks"); if(!host)return;
  try { const items=await getJSON(`${API}/social-links`); host.innerHTML=items.map(x=>`<a href="${escapeHTML(x.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(x.platform)} ↗</a>`).join(""); }
  catch { host.innerHTML=""; }
}
function initContact() {
  const form=$("#contactForm"); if(!form)return;
  form.addEventListener("submit",async e=>{
    e.preventDefault(); const status=$("#formStatus"), button=form.querySelector("button"); button.disabled=true; status.textContent="Sending...";
    const payload=Object.fromEntries(new FormData(form).entries());
    try { const result=await getJSON(`${API}/contact`,{method:"POST",body:JSON.stringify(payload)}); status.textContent=result.message; form.reset(); }
    catch(err){status.textContent=err.message;}
    finally{button.disabled=false;}
  });
}
$("#menuToggle")?.addEventListener("click",()=>$("#nav")?.classList.toggle("open"));
$("#year") && ($("#year").textContent=new Date().getFullYear());
init3D(); loadProjects(); loadSocial(); initContact();
async function loadPublicSettings(){try{const s=await getJSON(`${API}/settings`);const cv=$("#cvLink");if(cv&&s.cvUrl){cv.href=s.cvUrl;cv.hidden=false;cv.target="_blank";cv.rel="noopener";}}catch{}}
async function loadPublicBlog(){const grid=$("#blogGrid");if(!grid)return;try{const posts=await getJSON(`${API}/blog`);grid.innerHTML=posts.length?posts.map(p=>`<article class="project-card"><div class="project-thumb">${p.cover?`<img src="${escapeHTML(p.cover)}" alt="${escapeHTML(p.title)}" loading="lazy">`:'<span class="placeholder">SATX / JOURNAL</span>'}</div><div class="project-info"><small>JOURNAL</small><h3>${escapeHTML(p.title)}</h3><p>${escapeHTML(p.excerpt)}</p></div></article>`).join(""):'<div class="empty-state">New articles are coming soon.</div>';}catch{grid.innerHTML='<div class="empty-state">Journal is temporarily unavailable.</div>';}}
loadPublicSettings();loadPublicBlog();

const chatLauncher=$("#chatLauncher"), chatPanel=$("#chatPanel"), chatClose=$("#chatClose"), chatForm=$("#chatForm"), chatInput=$("#chatInput"), chatMessages=$("#chatMessages");
const chatHistory=[];
function addChatMessage(role,content){const p=document.createElement("p");p.className="chat-message "+role;p.textContent=content;chatMessages.appendChild(p);chatMessages.scrollTop=chatMessages.scrollHeight;}
chatLauncher?.addEventListener("click",()=>{chatPanel.hidden=false;chatLauncher.hidden=true;chatInput?.focus();});
chatClose?.addEventListener("click",()=>{chatPanel.hidden=true;chatLauncher.hidden=false;});
chatForm?.addEventListener("submit",async e=>{e.preventDefault();const message=chatInput.value.trim();if(!message)return;addChatMessage("user",message);chatHistory.push({role:"user",content:message});chatInput.value="";const send=chatForm.querySelector("button");send.disabled=true;const pending=document.createElement("p");pending.className="chat-message assistant";pending.textContent="Thinking…";chatMessages.appendChild(pending);chatMessages.scrollTop=chatMessages.scrollHeight;try{const result=await getJSON(`${API}/chat`,{method:"POST",body:JSON.stringify({message,history:chatHistory.slice(-6,-1)})});pending.remove();addChatMessage("assistant",result.reply);chatHistory.push({role:"assistant",content:result.reply});}catch(err){pending.remove();addChatMessage("assistant",err.message||"Assistant is temporarily unavailable.");}finally{send.disabled=false;chatInput.focus();}});
