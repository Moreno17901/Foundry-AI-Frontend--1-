const API=window.FOUNDRY_CONFIG.API_BASE;function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let currentUser=null, mineMode=false, registerMode=false, items=[];
const report=document.getElementById('report'), login=document.getElementById('login'), form=document.getElementById('reportform');
async function api(path,opts={}){const r=await fetch(`${API}/${path}`,{credentials:'include',headers:{'Content-Type':'application/json',...(opts.headers||{})},...opts});let j;try{j=await r.json()}catch{throw new Error('Unexpected server response.')}if(!r.ok||j.success===false)throw new Error(j.message||'Request failed');return j;}
function msg(text){alert(text)}
async function loadMe(){try{const j=await api('auth/me.php');currentUser=j.data||j.user||null;}catch{currentUser=null;}updateAuthButtons();}
function updateAuthButtons(){const b=document.getElementById('signin');b.textContent=currentUser?`Hi, ${currentUser.full_name||currentUser.name||'User'} · Logout`:'Sign in';document.getElementById('myreports').classList.toggle('active',mineMode);}
async function loadListings(){let q=document.getElementById('search').value.trim();let scope=mineMode?'mine':'public';let url=`items/list.php?scope=${scope}&q=${encodeURIComponent(q)}`;try{const j=await api(url);items=j.data||[];render();}catch(e){items=[];render();document.getElementById('empty').textContent=e.message+' (Check backend/database setup)';}}
function render(){let sts=[...document.querySelectorAll('[name=status]:checked')].map(x=>x.value.toLowerCase()),cats=[...document.querySelectorAll('[name=category]:checked')].map(x=>x.value),loc=document.getElementById('location').value,sort=document.getElementById('sort').value;let data=items.filter(x=>(!sts.length||sts.includes(x.item_type))&&(!cats.length||cats.includes(x.category))&&(!loc||loc===x.location));data.sort((a,b)=>sort==='old'?String(a.date_reported).localeCompare(String(b.date_reported)):String(b.date_reported).localeCompare(String(a.date_reported)));document.getElementById('count').textContent=`${data.length} listings${mineMode?' · My Reports':''}`;document.getElementById('cards').innerHTML=data.map(x=>{const own=currentUser&&(Number(x.user_id)===Number(currentUser.id)||['admin','staff'].includes(currentUser.role));return `<article class="card"><div class="emoji">${x.item_type==='found'?'📦':'🔎'}</div><span class="badge ${x.item_type==='found'?'found':''}">${safe(x.item_type)}</span><span class="badge status">${safe(x.status)}</span><h3>${safe(x.item_name)}</h3><p>${safe(x.description)}</p><small>📍 ${safe(x.location)} · ${safe(x.date_reported)}</small>${own?`<div class="card-actions"><button type="button" class="edit-btn" data-id="${x.id}">Edit</button><button type="button" class="delete-btn" data-id="${x.id}">Delete</button></div>`:''}</article>`}).join('');document.getElementById('empty').hidden=data.length>0;document.getElementById('empty').textContent='No items match filters.';document.querySelectorAll('.edit-btn').forEach(b=>b.onclick=()=>editReport(Number(b.dataset.id)));document.querySelectorAll('.delete-btn').forEach(b=>b.onclick=()=>deleteReport(Number(b.dataset.id)));}
const cats=['Electronics','Clothing','Accessories','Bags','Keys','Other'];document.getElementById('categories').innerHTML=cats.map(c=>`<label><input type="checkbox" name="category" value="${c}"> ${c}</label>`).join('');
function refresh(){loadListings();}
document.getElementById('searchbtn').onclick=refresh;document.getElementById('search').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();refresh();}});document.querySelectorAll('[name=status],[name=category],#location,#sort').forEach(el=>el.onchange=render);document.getElementById('clear').onclick=()=>{document.querySelectorAll('input[type=checkbox]').forEach(x=>x.checked=false);document.getElementById('location').value='';document.getElementById('search').value='';render();};
document.getElementById('open-report').onclick=()=>{if(!currentUser){msg('Please sign in first.');login.showModal();return;}resetReport();report.showModal();};document.getElementById('close').onclick=()=>report.close();
function resetReport(){form.reset();document.getElementById('edit_id').value='';document.getElementById('reporttitle').textContent='Report an item';document.getElementById('reportsubmit').textContent='Submit report';}
function editReport(id){const item=items.find(x=>Number(x.id)===id);if(!item)return;resetReport();document.getElementById('edit_id').value=id;form.elements.kind.value=item.item_type;form.elements.name.value=item.item_name;form.elements.category.value=item.category||'';form.elements.location.value=item.location||'';form.elements.description.value=item.description||'';document.getElementById('reporttitle').textContent='Update item report';document.getElementById('reportsubmit').textContent='Save changes';report.showModal();}
form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form);const id=fd.get('edit_id');const payload={item_name:fd.get('name'),item_type:fd.get('kind').toLowerCase(),category:fd.get('category'),location:fd.get('location'),description:fd.get('description'),date_reported:new Date().toISOString().slice(0,10)};try{const endpoint=id?'items/update.php':'items/create.php';if(id)payload.id=Number(id);const result=await api(endpoint,{method:'POST',body:JSON.stringify(payload)});msg(result.message);report.close();resetReport();await loadListings();}catch(err){msg(err.message);}};
async function deleteReport(id){if(!confirm('Delete this report permanently?'))return;try{const j=await api('items/delete.php',{method:'POST',body:JSON.stringify({id})});msg(j.message);await loadListings();}catch(e){msg(e.message);}}
document.getElementById('myreports').onclick=()=>{if(!currentUser){msg('Sign in to view your reports.');login.showModal();return;}mineMode=!mineMode;updateAuthButtons();loadListings();};
document.getElementById('signin').onclick=async()=>{if(currentUser){if(!confirm('Log out?'))return;try{await api('auth/logout.php',{method:'POST',body:'{}'});}catch{}currentUser=null;mineMode=false;updateAuthButtons();loadListings();}else login.showModal();};document.getElementById('loginclose').onclick=()=>login.close();
document.getElementById('toggle-register').onclick=()=>{registerMode=!registerMode;document.getElementById('authsubmit').textContent=registerMode?'Register':'Sign in';document.getElementById('toggle-register').textContent=registerMode?'Back to sign in':'Create student account';document.getElementById('loginmsg').textContent=registerMode?'Register a student account using your name, email, and password.':'';if(registerMode&&!document.getElementById('name-field')){const el=document.createElement('label');el.id='name-field';el.innerHTML='Full name<input name="full_name" required>';document.getElementById('authform').insertBefore(el,document.getElementById('authsubmit'));}if(!registerMode)document.getElementById('name-field')?.remove();};let formNameField=false;
document.getElementById('authform').onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target);const payload={email:fd.get('email'),password:fd.get('password')};try{if(registerMode){payload.full_name=fd.get('full_name');const j=await api('auth/register.php',{method:'POST',body:JSON.stringify(payload)});msg(j.message);registerMode=false;document.getElementById('authsubmit').textContent='Sign in';document.getElementById('toggle-register').textContent='Create student account';document.getElementById('name-field')?.remove();}else{const j=await api('auth/login.php',{method:'POST',body:JSON.stringify(payload)});currentUser=j.data;login.close();updateAuthButtons();await loadListings();msg(j.message);}}catch(err){document.getElementById('loginmsg').textContent=err.message;}};
loadMe().then(loadListings);

let adminAccounts=[];
let adminViewActive=false;
const adminToggle=document.getElementById('admin-toggle');
const adminView=document.getElementById('admin-view');
const publicContent=document.getElementById('public-content');
const originalUpdateAuthButtons=updateAuthButtons;

function showAdminView(active){
  if(active&&currentUser?.role!=='admin')return;
  adminViewActive=active;
  adminView.hidden=!active;
  publicContent.hidden=active;
  document.body.classList.toggle('admin-open',active);
  if(active)loadAdminAccounts();
}

updateAuthButtons=function(){
  originalUpdateAuthButtons();
  const isAdmin=currentUser?.role==='admin';
  adminToggle.hidden=!isAdmin;
  if(!isAdmin&&adminViewActive)showAdminView(false);
};

function setAccountMessage(text,isError=false){
  const el=document.getElementById('account-message');
  el.textContent=text;
  el.classList.toggle('error',isError);
}

function accountDate(value){
  if(!value)return '—';
  const date=new Date(value);
  return Number.isNaN(date.getTime())?safe(value):date.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
}

function renderAccounts(){
  const query=document.getElementById('account-search').value.trim().toLowerCase();
  const visible=adminAccounts.filter(user=>`${user.full_name||''} ${user.email||''} ${user.role||''}`.toLowerCase().includes(query));
  document.getElementById('total-accounts').textContent=adminAccounts.length;
  document.getElementById('student-accounts').textContent=adminAccounts.filter(user=>user.role==='student').length;
  document.getElementById('staff-accounts').textContent=adminAccounts.filter(user=>user.role==='staff').length;
  const rows=document.getElementById('account-rows');
  rows.innerHTML=visible.map(user=>{
    const initials=String(user.full_name||'?').trim().split(/\s+/).slice(0,2).map(part=>part.charAt(0)).join('').toUpperCase();
    const protectedAccount=user.role==='admin'||Number(user.id)===Number(currentUser?.id);
    return `<tr><td><div class="person-cell"><span class="person-avatar">${safe(initials)}</span><span><span class="person-name">${safe(user.full_name)}</span><span class="person-email">${safe(user.email)}</span></span></div></td><td><span class="role-pill ${safe(user.role)}">${safe(user.role)}</span></td><td>${accountDate(user.created_at)}</td><td><button class="account-delete" type="button" data-account-id="${Number(user.id)}" ${protectedAccount?'disabled':''} title="${protectedAccount?'This account is protected':'Delete account'}">${protectedAccount?'Protected':'Delete'}</button></td></tr>`;
  }).join('');
  document.getElementById('accounts-empty').hidden=visible.length>0;
  rows.querySelectorAll('[data-account-id]:not(:disabled)').forEach(button=>button.addEventListener('click',()=>deleteAccount(Number(button.dataset.accountId))));
}

async function loadAdminAccounts(){
  if(currentUser?.role!=='admin')return;
  const rows=document.getElementById('account-rows');
  rows.innerHTML='<tr><td colspan="4">Loading accounts…</td></tr>';
  document.getElementById('accounts-empty').hidden=true;
  try{
    const result=await api('auth/users.php');
    adminAccounts=Array.isArray(result.data)?result.data:[];
    renderAccounts();
  }catch(error){
    adminAccounts=[];
    document.getElementById('total-accounts').textContent='—';
    document.getElementById('student-accounts').textContent='—';
    document.getElementById('staff-accounts').textContent='—';
    rows.innerHTML=`<tr><td colspan="4">${safe(error.message)}</td></tr>`;
    document.getElementById('accounts-empty').hidden=true;
  }
}

async function deleteAccount(id){
  const user=adminAccounts.find(account=>Number(account.id)===id);
  if(!user||user.role==='admin'||id===Number(currentUser?.id))return;
  if(!confirm(`Delete ${user.full_name}'s account permanently? Their reports and claims will also be deleted.`))return;
  try{
    const result=await api('auth/delete_user.php',{method:'POST',body:JSON.stringify({id})});
    setAccountMessage(result.message||'Account deleted.');
    await loadAdminAccounts();
  }catch(error){
    setAccountMessage(error.message,true);
  }
}

adminToggle.addEventListener('click',()=>showAdminView(true));
document.getElementById('admin-back').addEventListener('click',()=>showAdminView(false));
document.getElementById('refresh-accounts').addEventListener('click',loadAdminAccounts);
document.getElementById('account-search').addEventListener('input',renderAccounts);
document.getElementById('account-form').addEventListener('submit',async event=>{
  event.preventDefault();
  if(currentUser?.role!=='admin'){
    setAccountMessage('Administrator access is required.',true);
    return;
  }
  const form=event.currentTarget;
  const data=new FormData(form);
  const payload={
    full_name:String(data.get('full_name')||'').trim(),
    email:String(data.get('email')||'').trim(),
    password:String(data.get('password')||''),
    role:String(data.get('role')||'')
  };
  try{
    const result=await api('auth/create_user.php',{method:'POST',body:JSON.stringify(payload)});
    form.reset();
    setAccountMessage(result.message||'Account created.');
    await loadAdminAccounts();
  }catch(error){
    setAccountMessage(error.message,true);
  }
});
window.refreshFoundrySession=async()=>{
  await loadMe();
  await loadListings();
};
