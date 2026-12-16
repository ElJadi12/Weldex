landscape(false,'loginScene');
const el=id=>document.getElementById(id);
let account,mode='login',pendingSave=Promise.resolve();
const demoMode=false;
// Older tabs can upgrade their existing session on the first successful /me.
let legacySession='';
try{legacySession=sessionStorage.getItem('sq-session')||''}catch{}
function clearLegacySession(){
 legacySession='';
 try{sessionStorage.removeItem('sq-session')}catch{}
}

let activateKey='';
if(activateKey)history.replaceState(null,'',location.pathname);
let needsAdmin=false,canClaim=false,signupTicket=null,codeExpiry;
const ui=(es,en)=>el('authLang').value==='es'?es:en;
function authLabels(){
 document.documentElement.lang=el('authLang').value;
 document.title=ui('Weldex · Tareas y misiones del curso','Weldex · Class missions');
 el('intro').textContent=ui('Convierte tus tareas en misiones, gana XP y evoluciona a tu compañero.','Turn homework into quests, earn XP and help your partner evolve.');
 const signup=mode==='register';
 el('authTitle').textContent=signup?ui('Crea tu cuenta','Create your account'):ui('Inicia sesión','Welcome back');
 el('nameLabel').textContent=ui('Usuario','Username');
 el('passLabel').textContent=ui('Contraseña','Password');
 el('pass').autocomplete=signup?'new-password':'current-password';
 el('enter').textContent=signup?ui('Crear cuenta','Create account'):ui('Entrar','Sign in');
 el('swap').textContent=signup?ui('Ya tengo cuenta','I have an account'):ui('Crear cuenta sin correo','Sign up without email');
 el('hint').textContent=demoMode?ui('Demo de alumno. Usa un alias como Leo27 y una contraseña de prueba de 8 caracteres o más.','Student preview. Use a test name and password. Nothing is sent to a server.'):ui('Sin correo. Usa un alias de 3 a 24 letras, números o guiones bajos y una contraseña de al menos 8 caracteres.','No email needed. Use 3–24 letters, numbers or underscores and a password of at least 8 characters.');
 const owner=mode==='activate',president=mode==='president';
 el('presidentSetup').hidden=!canClaim||mode!=='login';
 el('presidentSetup').textContent=ui('Activar administrador del curso','Activate class administrator');
 if(!canClaim&&mode==='login')el('hint').textContent=ui('Alumnos y administradores entran con su propio usuario y contraseña.','Students and admins sign in with their own username and password.');
 el('repeatField').hidden=!(owner||president);
 el('setupField').hidden=!(owner||president);
 el('ownerSetup').hidden=mode!=='login'||!needsAdmin;
 el('ownerSetup').textContent=ui('Activar cuenta de Jadiel','Activate Jadiel’s account');
 el('nick').readOnly=owner||demoMode;
 el('repeatLabel').textContent=ui('Confirma tu contraseña','Confirm password');
 el('setupLabel').textContent=owner?ui('Código privado de Jadiel','Private owner code'):ui('Código de invitación al curso','Class invitation code');
 if(owner||demoMode)el('nick').value='Jadiel';
 if(owner){
  el('authTitle').textContent=ui('Tu cuenta de administrador','Your admin account');
  el('passLabel').textContent=ui('Elige tu contraseña','Choose your password');
  el('pass').autocomplete='new-password';
  el('hint').textContent=ui('Activa tu tablón privado con una nueva contraseña de 12 caracteres o más.','Set a new password of 12 characters or more to activate your private board.');
  el('hint').textContent+=ui(' Tu código se usa una sola vez.',' Your private code is single use.');
  el('enter').textContent=ui('Crear mi cuenta de administrador','Create my admin account');
  el('swap').textContent=ui('Volver al inicio','Back to sign in');el('swap').hidden=false;
 }
 if(president){
  el('authTitle').textContent=ui('Administrador del curso','Class administrator');
  el('passLabel').textContent=ui('Tu contraseña','Your password');
  el('setupLabel').textContent=ui('Código del presidente','President’s code');
  el('hint').textContent=ui('Si ya eres alumno, usa tu usuario y contraseña actuales. Si eres nuevo, elige un usuario y una contraseña de 8 caracteres o más. El código solo se usa una vez.','Use your existing credentials, or choose a new username and password of at least 8 characters. The code works once.');
  el('enter').textContent=ui('Activar mi cuenta','Activate my account');
  el('swap').textContent=ui('Volver al inicio','Back to sign in');
 }
 if(demoMode){
  el('swap').hidden=false;
  el('hint').textContent=ui('Prueba local de Jadiel. Usa una contraseña de prueba de 12 caracteres o más. Los datos se guardan solo en este navegador.','Local preview. Use a test password of at least 12 characters. Data stays in this browser.');
  el('ownerSetup').hidden=true;
 }
 const generated=signup&&!!signupTicket;
 el('signupResult').hidden=el('backSignup').hidden=!generated;
 el('nick').readOnly=owner||generated;
 el('pass').parentElement.hidden=generated;
 el('accessNotice').hidden=owner||president;
 el('accessNotice').textContent=ui('Usa un alias. Los usuarios verán tu alias y XP en el ranking semanal cuando sumes puntos. Al registrarte o iniciar sesión, Jadiel y Josias verán tu usuario y la hora de entrada durante un máximo de 7 días.','Use a nickname. Users will see your nickname and weekly XP when you score points. When you sign up or sign in, Jadiel and Josias can see your username and entry time for up to 7 days.');
 if(signup){
  el('hint').textContent=ui('Elige un usuario de 3 a 24 caracteres sin espacios y una contraseña de 8 o más. El código se genera aquí mismo.','Choose a username of 3–24 characters without spaces and a password of at least 8 characters. Your code appears here.');
  el('enter').textContent=ui('Generar mi código','Generate my code');
  if(generated){
   el('authTitle').textContent=ui('Confirma tu registro','Confirm your sign-up');
   el('codeHeading').textContent=ui('Tu código de registro','Your signup code');
   el('newCode').textContent=signupTicket.code;
   el('codeCaption').textContent=ui('Válido 5 minutos · Un solo uso','Valid for 5 minutes · Single use');
   el('enter').textContent=ui('Confirmar y entrar','Confirm and enter');
   el('backSignup').textContent=ui('Editar datos','Edit details');
   el('hint').textContent=ui('No tienes que copiarlo. Para volver a entrar solo usarás tu usuario y contraseña.','No need to copy it. Next time, just sign in with your username and password.');
  }
 }
 el('authMsg').textContent='';
}
async function authRequest(payload){
 if(demoMode)return demoAuth(payload);
 if(location.protocol==='file:')throw Error('setup');
 const headers={'Content-Type':'application/json'};
 if(legacySession&&['status','me'].includes(payload.op))headers['X-SQ-Session']=legacySession;
 const r=await fetch('/auth',{method:'POST',credentials:'same-origin',redirect:'error',headers,body:JSON.stringify(payload),keepalive:payload.op==='save'&&payload.value.length<10000});
 const data=await r.json();
 if(data.error==='expired'||(r.ok&&['me','logout','login','register','activate','president'].includes(payload.op)))clearLegacySession();
 if(!r.ok)throw Error(data.error);
 return data
}
const profileStore={
 getItem(key){return account.profile[key]??null},
 setItem(field,value){
  account.profile[field]=value;
  pendingSave=pendingSave.then(()=>authRequest({op:'save',field,value,account:account.id})).catch(e=>{
   if(e.message==='expired')location.reload();
   el('syncError').textContent=ui('No se pudo guardar el cambio.','Could not save the change.')
  })
 }
};
function showAuthError(e){
 const err={ticket:ui('El código caducó o ya se usó. Genera otro.','Your code expired or was used. Generate another one.'),badPresidentCode:ui('El código del presidente es incorrecto.','Incorrect president code.'),reserved:ui('Usa tu propio usuario. Jadiel está reservado.','Use your own username. Jadiel is reserved.'),redeemed:ui('El código ya se usó. Vuelve al inicio y entra con tu usuario y contraseña.','Already activated. Go back and sign in with your own account.'),server:ui('Error al guardar. Inténtalo otra vez.','Could not save. Please retry.'),invite:ui('Código de invitación incorrecto.','Incorrect invitation code.'),activation:ui('Código privado incorrecto.','Incorrect activation key.'),weak:ui('Elige otra contraseña de al menos 12 caracteres.','Choose a different password with at least 12 characters.'),already:ui('Ya se activó la cuenta. Inicia sesión como Jadiel.','Already activated. Sign in as Jadiel.'),first:ui('El administrador todavía tiene que activar el curso.','Activate the account first.'),storage:ui('Abre el HTML en Chrome u Opera con almacenamiento local habilitado.','Open the HTML in a browser with local storage enabled.'),setup:ui('Inicia el servidor con Iniciar.cmd.','Start the server with Iniciar.cmd.'),invalid:ui('Revisa el usuario y la contraseña. Usa letras sin acentos, números o _.','Check your username and password. Use A–Z, numbers or _.'),denied:ui('Usuario o contraseña incorrectos.','Wrong username or password.'),taken:ui('Ese usuario ya está ocupado. Elige otro.','Username taken. Choose another one.'),limit:ui('Espera un minuto e inténtalo otra vez.','Try again in a minute.')};
 el('authMsg').textContent=err[e.message]||ui('No se pudo conectar al servidor.','Connection failed.')
}
async function enterApp(){
 account=await authRequest({op:'me'});
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 account.profile['sq-language']??=el('authLang').value;
 el('who').textContent=account.name+(account.admin?ui(' · Administrador',' · Admin'):'');
 if(demoMode)el('syncError').textContent=ui('Prueba local · Solo este navegador','Local preview · This browser only');
 el('gate').hidden=true;el('app').hidden=false;
 document.body.classList.toggle('learner',!account.admin);
 if(!account.owner)document.querySelectorAll('.ownerTools').forEach(n=>n.remove());
 if(demoMode){
 try{startMock();if(temporary)el('syncError').textContent=ui('Demo temporal. Los cambios se pierden al recargar.','Temporary demo. Reloading clears progress.')}
 catch(error){el('gate').hidden=false;el('app').hidden=true;throw error}
 return
 }
 for(const name of ['script.js','photo.js']){
  await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=name;s.onload=resolve;s.onerror=reject;document.body.append(s)})
 }
}
el('authLang').onchange=authLabels;
function clearTicket(){
 clearTimeout(codeExpiry);signupTicket=null;el('newCode').textContent='';
}
el('backSignup').onclick=()=>{clearTicket();authLabels();el('nick').focus()};
function pickMode(next){
 clearTicket();
 mode=next;el('pass').value=el('repeatPass').value=el('setupCode').value='';el('nick').value='';authLabels()
}
el('swap').onclick=()=>pickMode(mode==='login'?'register':'login');
el('presidentSetup').onclick=()=>pickMode('president');
el('ownerSetup').onclick=()=>pickMode('activate');
async function submitAccount(e){
 e.preventDefault();
 if(el('enter').disabled)return;
 const name=el('nick').value.trim(),pass=el('pass').value;
 const warn=(msg,id)=>{el('authMsg').textContent=msg;el(id).focus()};
 if(!/^[A-Za-z0-9_]{3,24}$/.test(name))return warn(ui('Usa de 3 a 24 letras sin acentos, números o _. Sin espacios.','Use 3–24 letters A–Z, numbers or _. No spaces.'),'nick');
 if(mode==='register'&&name.toLowerCase()==='jadiel')return warn(ui('Jadiel es la cuenta de administrador. Para probar el registro usa otro alias, por ejemplo, Leo27.','Jadiel is reserved. Try a different name, such as Leo27.'),'nick');
 if((mode==='activate'||mode==='president')&&!el('setupCode').value.trim())return warn(ui('Escribe tu código.','Enter your code.'),'setupCode');
 if(mode==='president'&&pass!==el('repeatPass').value)return warn(ui('Las contraseñas no coinciden.','Passwords must match.'),'repeatPass');
 if(mode==='activate'){
  if(pass.length<12)return warn(ui('Usa al menos 12 caracteres.','Use at least 12 characters.'),'pass');
  if(pass!==el('repeatPass').value)return warn(ui('Las contraseñas no coinciden.','Passwords do not match.'),'repeatPass');
  
 }
 if(pass.length<8)return warn(ui('La contraseña necesita al menos 8 caracteres.','Use at least 8 characters.'),'pass');
 el('backSignup').disabled=el('presidentSetup').disabled=el('ownerSetup').disabled=true;
 el('authMsg').textContent=ui('Un momento…','One moment…');el('swap').disabled=true;

 e.preventDefault();el('enter').disabled=true;
 try{
  if(mode==='register'&&!signupTicket){
   const result=await authRequest({op:'begin',name});
   signupTicket={...result,name};
   authLabels();
   codeExpiry=setTimeout(()=>{clearTicket();authLabels();showAuthError(Error('ticket'))},300000);
   return
  }
  await authRequest({op:mode,name:signupTicket?.name||name,password:pass,ticket:signupTicket?.ticket,code:signupTicket?.code,activation:mode==='president'||mode==='activate'?el('setupCode').value.trim():undefined});
  clearTicket();activateKey='';el('setupCode').value=el('repeatPass').value=el('pass').value='';await enterApp()
 }catch(e){
  if(signupTicket){clearTicket();authLabels()}
  showAuthError(e)
 }finally{el('backSignup').disabled=el('presidentSetup').disabled=el('ownerSetup').disabled=el('enter').disabled=el('swap').disabled=false}
};
el('enter').onclick=submitAccount;
el('signin').onsubmit=submitAccount;
el('signin').onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')submitAccount(e)};
el('logout').onclick=async()=>{
 await pendingSave;
 try{await authRequest({op:'logout',account:account.id});location.reload()}
 catch{el('syncError').textContent=ui('Comprueba la conexión para cerrar sesión.','Check your connection to sign out.')}
};
async function initGate(){
 authLabels();el('enter').disabled=el('swap').disabled=true;
 try{
  const status=await authRequest({op:'status'});needsAdmin=status.setup;canClaim=status.canClaim;
  pickMode(location.hash==='#presidente'&&canClaim?'president':location.hash==='#jadiel'&&needsAdmin?'activate':location.hash==='#registro'?'register':'login');
  if(!needsAdmin&&demoMode)el('nick').value='Jadiel';
  if(mode==='login'&&status.hasSession)await enterApp()
 }catch(e){if(e.message!=='expired')showAuthError(e)}
 finally{el('enter').disabled=el('swap').disabled=false}
}
initGate();
