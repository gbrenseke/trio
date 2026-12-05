/* Trio · app UI. Questionnaire → persona → share card → one date → email → delivery day → confirmation → explore (carousel + map) → date chemistry. */
{
const T=window.TRIO,A=window.ART;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Prototype route for share links and QR codes: this artifact's own URL. Replace with the production domain later. */
const APP_URL='https://trio-mocha-tau.vercel.app';

/* ===== BACKEND INTEGRATION POINTS =====
   submitSignup + saveDelivery are LIVE: they call /api/subscribe (Vercel function → beehiiv). The rest is still simulated.
   submitSignup(email, profile)   → newsletter provider (Beehiiv, Kit, Resend…) + user DB
   saveDelivery(email, day, time) → scheduler that sends the weekly email
   expressInterest(myCode, theirCode, choice) → private mutual-interest store; reveal only when both opt in
   fetchWeeklyPicks(profile)      → event scanning + ranking service (replaces T.RECS sample data) */
const post=body=>fetch('/api/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(r=>r.json().catch(()=>({ok:false}))).catch(()=>({ok:false,error:'No connection. Try again.'}));
const utm=()=>{const q=new URLSearchParams(location.search);return{utm_source:q.get('utm_source')||(inviter?'invite':'trio-quiz'),utm_medium:q.get('utm_medium')||'quiz'}};
const API={
 submitSignup:(email,P)=>post({email,...utm(),website:($('#hp')||{}).value||'',fields:{first_name:P.name,persona:P.persona.name,persona_code:P.code,city:S.city||'Phoenix, AZ',drive_minutes:S.radius??20,intent:S.intent,interests:(P.favs||[]).concat((P.ints||[]).filter(x=>!(P.favs||[]).includes(x))).slice(0,8),budget:S.bud}}),
 saveDelivery:(email,day,time)=>post({email,update:true,fields:{delivery_day:WEEKF[+day]||'',delivery_time:time||''}}),
 expressInterest:(theirKey,choice)=>new Promise(r=>setTimeout(()=>r({ok:true,simulated:true,mutual:choice==='yes'&&!!(T.MATCHES.find(m=>m.key===theirKey)||{}).opt}),600))
};

const S={};
try{Object.assign(S,JSON.parse(localStorage.getItem('trio-c')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('trio-c',JSON.stringify(S))}catch(e){}};
const arr=k=>Array.isArray(S[k])?S[k]:(S[k]=[]);
const one=()=>['friends','solo'].includes(S.intent)?'night out':'date';
let inviter=null;
const readHash=()=>{const h=location.hash.slice(1);if(h.startsWith('chem-')){const d=T.decode(h.slice(5));if(d){inviter=d;S.invite=h.slice(5);save()}}else if(S.invite)inviter=T.decode(S.invite)};
readHash();window.addEventListener('hashchange',()=>{readHash();draw()});

const PAIRS=[['energy','What energy do you want?','Active & moving','Relaxed & low-key'],['time','When are you at your best?','Daytime','After dark'],['crowd','What setting?','Small & intimate','Big & social'],['talk','What makes a great night?','Great conversation','A fun activity'],['nov','What should we send you?','Favorites, done right','Things I’ve never tried']];
const DAYS=['Weeknights','Friday night','Saturday','Sunday'];
const AVOID=['Alcohol','Loud venues','Big crowds','Long drives at night','Meat-heavy menus'];
const WHY=['The conversation','The setting','The activity','A surprise','The food','How simple it was'];
const ic=d=>`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ENVI=[ic('<circle cx="12" cy="9" r="4"/><path d="M3 20h18"/>'),ic('<circle cx="7" cy="9" r="2.5"/><circle cx="17" cy="9" r="2.5"/><circle cx="12" cy="7" r="2.5"/><path d="M3 19c1-3 3-4 4-4s3 1 5 1 4-1 5-1 3 1 4 4"/>'),ic('<path d="M5 20V9l7-5 7 5v11"/><path d="M10 20v-5h4v5"/>'),ic('<path d="M3 19l6-9 4 5 3-3 5 7z"/>'),ic('<rect x="5" y="8" width="14" height="12" rx="1"/><path d="M5 8l2-4h10l2 4M10 20v-5h4v5"/>'),ic('<path d="M4 20h16M6 20V10h12v10M9 10V6h6v4"/>'),ic('<ellipse cx="12" cy="12" rx="8" ry="4"/><path d="M4 12v2c0 2 4 4 8 4s8-2 8-4v-2"/>'),ic('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4-8h5l3 8M10 9H8"/>')];
const WEEK=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],WEEKF=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const TIMES=[['7 AM','Morning'],['12 PM','Midday'],['6 PM','Evening']];

const QUIZ=['welcome','intent','where','interests','recharge','connect','plan','env','pairs','memo','value','budget','best'];
const SCREENS=[...QUIZ,'reveal','deliver','confirm','explore','chem'];
const SEC={intent:'Who it’s for',where:'Where & when',interests:'Your interests',recharge:'Your energy',connect:'Connection',plan:'Planning',env:'Your places',pairs:'This or that',memo:'Memories',value:'What matters',budget:'Budget',best:'One last thing'};
const AUTO=[];
const NQ=QUIZ.length-1;
let i=0;try{i=Math.max(0,SCREENS.indexOf(sessionStorage.getItem('trio-s')||'welcome'))}catch(e){}
const cur=()=>SCREENS[i];
let P=null;const prof=()=>P||(P=T.profile(S));
const resetP=()=>{P=null};

/* ---------- shared bits ---------- */
const img=svg=>`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
const IMGC={};const scene=k=>IMGC[k]||(IMGC[k]=img(A.S[k]()));
const chip=(k,v)=>`<button class="chip" data-k="${k}" data-v="${esc(v)}" aria-pressed="${arr(k).includes(v)}">${esc(v)}</button>`;
const one1=(k,v,label)=>`<button class="chip" data-one="${k}" data-v="${esc(v)}" aria-pressed="${S[k]===v}">${esc(label||v)}</button>`;
const card=(k,v,b,s)=>`<button class="cardo" data-one="${k}" data-v="${esc(v)}" aria-pressed="${S[k]===v}"><b>${esc(b)}</b>${s?`<span>${esc(s)}</span>`:''}</button>`;
const head=(t,sub,opt)=>`<div class="tag">${esc(SEC[cur()]||'')}${opt?'<span class="opt">· Optional</span>':''}</div><h1>${esc(t)}</h1>${sub?`<p class="sub">${esc(sub)}</p>`:''}`;
const ichip=x=>{const f=arr('fav').includes(x),on=arr('ints').includes(x);return `<button class="chip${f?' fav':''}" data-int="${esc(x)}" aria-pressed="${on}" aria-label="${esc(x)}${f?', favorite':''}">${esc(x)}</button>`};
const cnt=()=>{const n=arr('ints').length,f=arr('fav').length;return n<5?`${n} picked · pick ${5-n} more`:`${n} picked · ${f} of 3 favorites`};
const pin=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>`;
const shareIco=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v13M7 8l5-5 5 5M5 14v5h14v-5"/></svg>`;

/* ---------- recommendation card ---------- */
function recCard(r,opts={}){
 const p=prof(),id='r-'+r.id,sv=arr('saved').includes(r.id);
 return `<article class="rec" id="${id}">
 <div class="carw"><div class="car" data-car="${id}">${r.imgs.map(([k,c])=>`<figure><img src="${scene(k)}" alt="Illustration: ${esc(c)}"><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>
 <button class="cnav l" data-cnav="${id}" data-d="-1" aria-label="Previous image">‹</button><button class="cnav r" data-cnav="${id}" data-d="1" aria-label="Next image">›</button>
 <div class="dots" id="d-${id}">${r.imgs.map((_,n)=>`<i class="${n?'':'on'}"></i>`).join('')}</div></div>
 <div class="rb"><div class="kick">${esc(opts.kick||r.cat)}</div><h3>${esc(r.title)}</h3>
 <div class="meta"><span>${pin} <b>${esc(r.place)}</b> · ${esc(r.hood)}</span></div>
 <div class="meta" style="margin-top:4px"><span>${esc(r.when)}</span><span>${T.PRICE[r.price]}</span><span>${r.tod==='night'?'Evening':'Daytime'}</span></div>
 <p>${esc(r.desc)}</p>
 <div class="ask"><span>A question worth asking</span><p>“${esc(r.q)}”</p></div>
 ${opts.mini!==false?`<div class="minimap" aria-label="Map location of ${esc(r.place)}">${miniMap(r)}</div>`:''}
 <div class="racts"><button class="ghost small saved" data-save="${r.id}" aria-pressed="${sv}">${sv?'Saved':'Save'}</button><a class="btn small" href="${T.maps(r)}" target="_blank" rel="noopener">Open in Apple Maps</a></div>
 </div></article>`;
}
function miniMap(r){const[x,y]=A.proj(r.lat,r.lon),w=420,h=150;return `<svg viewBox="${x-w/2} ${y-h/2} ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Approximate location">${A.mapBase()}<circle cx="${x}" cy="${y}" r="20" fill="#C9A24B" opacity=".25"/><circle cx="${x}" cy="${y}" r="9" fill="var(--ink)" stroke="var(--card)" stroke-width="3"/></svg>`}
function spread(recs){const pts=recs.map(r=>A.proj(r.lat,r.lon));for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){const dx=pts[b][0]-pts[a][0],dy=pts[b][1]-pts[a][1];if(Math.hypot(dx,dy)<46){pts[a]=[pts[a][0]-24,pts[a][1]];pts[b]=[pts[b][0]+24,pts[b][1]]}}return pts}
function bigMap(recs,act){
 return `<div class="map" id="map"><svg viewBox="0 0 ${A.MW} ${A.MH}" role="group" aria-label="Map of your date ideas">${A.mapBase()}${spread(recs).map(([x,y],n)=>{const r=recs[n];return `<g class="pin${act===n?' on':''}" data-pin="${n}" tabindex="0" role="button" aria-label="${esc(r.title)}, ${esc(r.hood)}"><circle class="o" cx="${x}" cy="${y}" r="20"/><text x="${x}" y="${y+6}" text-anchor="middle">${n+1}</text></g>`}).join('')}</svg></div>
 ${act!=null&&recs[act]?(r=>`<div class="mapinfo"><img src="${scene(r.imgs[0][0])}" alt=""><div style="flex:1;padding-right:24px"><b>${esc(r.title)}</b><small>${esc(r.place)} · ${esc(r.hood)}</small><small>${T.PRICE[r.price]} · ${esc(r.when)}</small><div class="acts"><button class="ghost" data-goto="r-${r.id}">Explore</button><a class="btn" href="${T.maps(r)}" target="_blank" rel="noopener">Apple Maps</a></div></div><button class="x" data-pin="x" aria-label="Close">✕</button></div>`)(recs[act]):''}`;
}

/* ---------- screens ---------- */
const R={
welcome:()=>`<div class="hero"><div class="brand" style="font-size:22px">Trio</div><h1 style="margin-top:34px">What’s your date persona?</h1><p>A few thoughtful questions. Meet the character behind how you date, then get three ideas picked for you every week.</p>
 ${inviter?`<div class="invite">${esc(inviter.name||'Someone')} shared their persona: <b>${esc(inviter.persona.name)}</b>. Find yours, then see your date chemistry.</div>`:''}
 <div class="steps3"><div><b>1</b><span>Answer ${NQ} questions. About 5 minutes.</span></div><div><b>2</b><span>Meet your date persona and share your card.</span></div><div><b>3</b><span>Get three date ideas a week, picked for you.</span></div></div>
 <div class="samples">Just looking? Preview a sample result: <button data-sample="A">Active</button>·<button data-sample="B">Creative</button>·<button data-sample="C">Relaxed</button></div></div>`,
intent:()=>head('Who are you making plans for?','Pick one.')+`<div class="cards q">${[['new','A first date or someone new','Still getting to know each other'],['rel','My partner','Fresh ideas beyond the usual'],['friends','Friends','Group-friendly plans'],['solo','Just me','Great on your own, or to meet people']].map(o=>card('intent',...o)).join('')}</div>`,
where:()=>head('Where and when?')+`<div class="drive" style="margin-top:14px"><input class="inp" id="city" value="${esc(S.city??'Phoenix, AZ')}" aria-label="Your city" style="flex:0 0 46%;padding:10px 14px"><span class="rv">Drive <span id="rv">${S.radius??20}</span> min</span></div>
 <input type="range" class="range" id="radius" min="5" max="60" step="5" value="${S.radius??20}" aria-label="Drive time in minutes">
 <span class="lbl" style="margin-top:6px">Areas you love</span><div class="chips wchips">${T.AREAS.map(a=>chip('areas',a[0])).join('')}</div>
 <div class="amap" id="amap">${A.areaMap(T.AREAS,arr('areas'))}</div>
 <span class="lbl">When are you usually free?</span><div class="chips wchips">${DAYS.map(d=>chip('days',d)).join('')}</div>`,
interests:()=>head('What are you into?','Tap once to add. Tap again to make it a favorite.')+`<div class="legend"><span><i style="background:var(--sel)"></i>Interested</span><span><i style="background:var(--acc)"></i>★ Favorite (up to 3)</span></div>
 <div class="sticky" id="cnt">${cnt()}</div>`+Object.entries(T.INTERESTS).map(([g,l])=>`<div class="grp"><h3>${g}</h3><div class="chips">${l.map(ichip).join('')}</div></div>`).join(''),
recharge:()=>head('After a long week, how do you recharge?','Pick one.')+`<div class="cards q">${T.RECHARGE.map(o=>card('recharge',...o)).join('')}</div>`,
connect:()=>head('What makes you feel connected to someone?','Pick up to three.')+`<div class="cards q">${T.CONNECT.map(c=>`<button class="cardo" data-k="connect" data-v="${esc(c)}" data-max="3" aria-pressed="${arr('connect').includes(c)}"><b>${esc(c)}</b></button>`).join('')}</div>`,
plan:()=>head('Your ideal plan looks like…','Pick one.')+`<div class="cards q">${T.PLAN.map(o=>card('plan',...o)).join('')}</div>`,
env:()=>head('Where do you feel most like yourself?','Pick up to three.')+`<div class="envg q">${T.ENV.map((e,n)=>`<button class="envc" data-k="env" data-v="${esc(e)}" data-max="3" aria-pressed="${arr('env').includes(e)}"><span class="ei">${ENVI[n]}</span>${esc(e)}</button>`).join('')}</div>`,
memo:()=>head('What makes a date stick with you?','Pick up to two.')+`<div class="chips q">${T.MEMO.map(m=>`<button class="chip" data-k="memo" data-v="${esc(m)}" data-max="2" aria-pressed="${arr('memo').includes(m)}">${esc(m)}</button>`).join('')}</div>`,
value:()=>head('What do you value most in time together?','Pick three.')+`<div class="envg q">${T.VALUE.map(([v,b,s])=>`<button class="cardo" data-k="value" data-v="${v}" data-max="3" aria-pressed="${arr('value').includes(v)}"><b>${esc(b)}</b><span>${esc(s)}</span></button>`).join('')}</div>`,
pairs:()=>head('This or that?','Tap the side that sounds more like you. Skip any you can’t decide.',1)+`<div class="q" style="margin-top:8px">${PAIRS.map(([k,q,a,b])=>`<div class="pq">${q}</div><div class="pr"><button class="cardo" data-pair="${k}" data-v="a" aria-pressed="${S['p_'+k]==='a'}"><b>${a}</b></button><span class="or">or</span><button class="cardo" data-pair="${k}" data-v="b" aria-pressed="${S['p_'+k]==='b'}"><b>${b}</b></button></div>`).join('')}</div>`,
budget:()=>head(`What do you usually spend on a ${one()}?`,'Per person. Great nights happen at every price.')+`<div class="chips q" style="margin-top:20px">${T.BUD.map(b=>one1('bud',b)).join('')}</div>
 <div class="q"><div class="toggle"><div><b style="font-weight:500">Include free events</b><div class="hint">Markets, art walks, pop-ups</div></div><button class="sw" role="switch" data-sw="free" aria-checked="${S.free!==false}" aria-label="Include free events"></button></div></div>
 <span class="lbl" style="margin-top:26px">Anything to avoid? <span class="opt">Optional</span></span><div class="chips">${AVOID.map(a=>chip('avoid',a)).join('')}</div>`,
best:()=>head(`What was the best ${one()} you’ve ever had?`,'A sentence is plenty. It tells us what you love, not just what you do.',1)+`<div class="q" style="margin-top:20px"><textarea id="bestt" placeholder="We grabbed tacos from a truck, drove to a lookout and talked until the sun went down." aria-label="Your best ${one()}">${esc(S.bestt||'')}</textarea></div>
 <span class="lbl">What made it great?</span><div class="chips">${WHY.map(w=>chip('why',w)).join('')}</div>`,
reveal:()=>{
 const p=prof(),per=p.persona,rs=T.picks(p);
 return `<div class="pcard"><img src="${img(A.card(p,'feed'))}" alt="${esc(per.name)}: ${esc(per.tag)}"></div>
 <div class="share"><button class="btn" id="sharebtn">${shareIco} Share your persona</button></div>
 <h2 style="margin-top:44px">Your dates this week</h2>
 ${recCard(rs[0],{kick:'Date idea 1 · '+rs[0].cat})}
 <div class="lockwrap">${rs.slice(1).map((r,n)=>`<div class="blur" aria-hidden="true">${recCard(r,{kick:`Date idea ${n+2} · ${r.cat}`,mini:false})}</div>`).join('')}
  <form class="overlay" id="signup" novalidate><h2>There’s more to your week.</h2><p class="sub">Unlock your other two date ideas and get three new ones, picked for you, every week.</p>
  <label class="lbl" for="emailt" style="margin-top:16px">Email</label><input class="inp" id="emailt" type="email" autocomplete="email" inputmode="email" value="${esc(S.emailt||'')}" placeholder="you@email.com">
  <input id="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;height:0;width:0;opacity:0">
  <div class="err" id="err"></div><button class="btn" style="width:100%" type="submit" id="signupbtn">Unlock my dates</button></form></div>`},
deliver:()=>`<div class="tag">Delivery</div><h1>When should we send your weekly inspiration?</h1><p class="sub">Choose the day you like planning your week.</p>
 <div class="pick7 q">${WEEK.map((d,n)=>`<button class="chip" data-one="dday" data-v="${n}" aria-pressed="${S.dday==n}" aria-label="${WEEKF[n]}">${d}</button>`).join('')}</div>
 <span class="lbl" style="margin-top:28px">What time?</span><div class="chips">${TIMES.map(([t,l])=>`<button class="chip" data-one="dtime" data-v="${t}" aria-pressed="${S.dtime===t}">${l} · ${t}</button>`).join('')}</div>`,
confirm:()=>{const p=prof();return `<div class="confirm"><div class="seal"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1F1E1C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg></div>
 <h1 style="font-size:40px">You’re on the list.</h1><p class="sub" style="font-size:18px">Your three date ideas for ${esc(p.persona.name.replace(/^The /,'the '))} will come every <b style="color:var(--ink)">${WEEKF[+S.dday]}</b> at ${esc(S.dtime||'7 AM')}.</p>
 <p class="sub">We can’t wait to see where the week takes you.</p>
 </div>`},
explore:()=>{const p=prof(),rs=T.picks(p);return `<div class="tag">This week · for ${esc(p.persona.name)}</div><h1>Your three dates</h1><p class="sub">Tap a pin to preview, or scroll for the full story.</p>
 <div class="about" style="--pb:${p.pal[0]};--pi:${p.pal[1]}"><div class="ab-top"><img src="${img(A.card(p,'feed'))}" alt=""><div><small>Your persona</small><b>${esc(p.persona.name)}</b><span>${esc(p.desc)}</span></div></div>
 <div class="dims">${p.dims.map(d=>`<div><i style="width:${d.pct}%"></i><span>${d.pct}% ${esc(d.word)}</span></div>`).join('')}</div>
 <p><b>Superpower:</b> ${esc(p.persona.power)}</p><p><b>Try this:</b> ${esc(p.persona.stretch)}</p></div>
 <div id="mapw">${bigMap(rs,mapAct)}</div><p class="hint" style="margin-top:8px">Prototype map with approximate pins. A live map plugs in here later.</p>
 ${rs.map((r,n)=>recCard(r,{kick:`Date idea #${n+1} · ${r.cat}`})).join('')}
 <div class="divider"></div>
 <div class="tag">Just for fun</div><h2>See your date chemistry</h2><p class="sub">Compare personas with someone and see what you’d enjoy doing together. It’s private, and nobody gets notified.</p>
 ${inviter?`<button class="btn" style="width:100%;margin-top:16px" data-chem="inv">Compare with ${esc(inviter.name||'your friend')} · ${esc(inviter.persona.name)}</button>`:''}
 <div class="q" style="margin-top:18px"><span class="lbl" style="margin-top:0">Invite someone</span><div class="racts" style="margin-top:0"><button class="ghost small" id="copyinv">Copy my invite link</button><button class="ghost small" id="sharebtn2">${shareIco} Share my card</button></div><p class="hint" style="margin-top:8px">They take the quiz, then see how your styles line up.</p></div>
 <span class="lbl">Try it with a sample profile <span class="proto">Simulated</span></span><div class="peers">${T.MATCHES.map(m=>{const sp=T.profile(T.SAMPLES[m.key]);return `<button class="cardo" data-chem="${m.key}"><b>${esc(m.name)} · ${esc(sp.persona.name)}</b><span>${esc(sp.persona.tag)}</span></button>`}).join('')}</div>
 <div class="racts" style="margin-top:34px"><button class="ghost small" id="edit">Edit answers</button><button class="ghost small" id="restart">Start over</button></div>`},
chem:()=>{
 const me=prof(),them=chemWith==='inv'?inviter:T.profile(T.SAMPLES[chemWith]),nm=chemWith==='inv'?(inviter.name||'Your friend'):T.MATCHES.find(m=>m.key===chemWith).name;
 const c=T.chemistry(me,them),r=c.first,pa=me.pal,pb=them.pal;
 return `<div class="tag">Date chemistry ${chemWith!=='inv'?'<span class="proto">Simulated sample</span>':''}</div><h1>${esc(c.head)}</h1>
 <div class="duo"><div style="background:${pa[0]};color:${pa[1]}"><small>You</small><b>${esc(me.persona.name)}</b></div><span class="amp">&amp;</span><div style="background:${pb[0]};color:${pb[1]}"><small>${esc(nm)}</small><b>${esc(them.persona.name)}</b></div></div>
 <div class="blk"><h4>YOU BOTH LOVE</h4><div class="lov">${c.love.map(x=>`<span>${esc(x)}</span>`).join('')}</div></div>
 ${c.diffs.length?`<div class="blk"><h4>YOUR DIFFERENCE</h4>${c.diffs.map(d=>`<p style="margin:6px 0 0">${esc(d)}</p>`).join('')}</div>`:''}
 <div class="chemfacts"><div>${esc(c.time)}</div><div>${esc(c.energy)}</div><div>${esc(c.budget)}</div></div>
 <div class="blk"><h4>YOUR POTENTIAL FIRST DATE</h4></div>${recCard(r,{kick:'A first date for you two',mini:false})}
 <div id="choice">${choiceHTML(nm)}</div>
 <p class="hint" style="margin-top:18px">Your answer stays private. ${esc(nm)} only finds out if you both say you’re up for it. Nobody is ever told “no.”</p>`}
};
let chemWith=null,mapAct=null,chemState=null;
function choiceHTML(nm){
 if(chemState==='wait')return `<div class="private"><b>Saving privately…</b></div>`;
 if(chemState==='mutual')return `<div class="mutual"><div style="font-size:13px;opacity:.75">It’s mutual ✦</div><h2 style="margin-top:6px">You’re both up for exploring this.</h2><p style="margin:8px 0 0">In the live version, we’d open a private chat and suggest your first date.</p></div>`;
 if(chemState==='quiet')return `<div class="private"><b>Saved privately.</b><p class="hint" style="margin:6px 0 0">If ${esc(nm)} feels the same, we’ll let you both know. If not, nothing happens and nobody is told.</p></div>`;
 if(chemState==='fun')return `<div class="private"><b>Just for fun it is.</b><p class="hint" style="margin:6px 0 0">Nothing was shared. Send them the first-date idea anyway?</p></div>`;
 return `<div class="choice"><button class="btn" data-interest="yes">I’d be up for exploring this</button><button class="ghost" data-interest="fun">Just here for the fun of it</button></div>`;
}

function inviteLink(){return APP_URL+'#chem-'+T.encode(prof())}
/* ---------- share modal ---------- */
let fmt='story',pngURL=null,pngBlob=null;
function openShare(){fmt='story';renderShare();}
function renderShare(){
 const p=prof(),svg=A.card(p,fmt);
 $('#modal').innerHTML=`<div class="modal" id="mbg"><div class="sheet" role="dialog" aria-modal="true" aria-label="Share your persona">
 <div style="display:flex;justify-content:space-between;align-items:center"><h2>Share your persona</h2><button class="back" id="mclose" aria-label="Close">✕</button></div>
 <div class="seg" role="group" aria-label="Format"><button data-fmt="story" aria-pressed="${fmt==='story'}">Story · 9:16</button><button data-fmt="feed" aria-pressed="${fmt==='feed'}">Feed · 4:5</button></div>
 <div class="prev"><img id="cardimg" src="${img(svg)}" alt="Your persona card"></div>
 <div class="racts" style="margin-top:14px"><button class="btn" id="doshare">${shareIco} Share card + link</button><button class="ghost" id="copyinv">Copy my link</button></div>
 <p class="hint" id="sharehint" style="margin-top:10px">On your phone, pick Instagram → Story from the share sheet. If sharing isn’t available here, press and hold the card to save it.</p>
 <p class="hint" style="margin-top:4px">Instagram Stories can’t hold a clickable button, so we share your card and your link together. Add the link as a Link sticker in your Story.</p></div></div>`;
 pngURL=null;pngBlob=null;toPNG(svg);
}
function toPNG(svg){const im=new Image(),[w,h]=fmt==='story'?[1080,1920]:[1080,1350];im.onload=()=>{try{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);c.toBlob(b=>{if(!b)return;pngBlob=b;pngURL=URL.createObjectURL(b);const el=$('#cardimg');if(el)el.src=pngURL},'image/png')}catch(e){}};im.src=img(svg)}
async function doShare(){
 const p=prof(),name=`trio-${p.persona.name.toLowerCase().replace(/[^a-z]+/g,'-')}.png`;
 try{if(pngBlob&&navigator.canShare){const f=new File([pngBlob],name,{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'My date persona',text:`I’m ${p.persona.name}. What’s your date persona? ${inviteLink()}`});return}}
  if(navigator.share){await navigator.share({title:'My date persona',text:`I’m ${p.persona.name}. What’s your date persona?`,url:inviteLink()});return}}catch(e){if(e&&e.name==='AbortError')return}
 $('#sharehint').innerHTML='<b>Sharing isn’t available in this view.</b> Press and hold (or right-click) the image to save it, then add it to your Story. Use “Copy link” for the sticker.';
}
async function copyInvite(){try{await navigator.clipboard.writeText(inviteLink());toast('Invite link copied')}catch(e){toast('Copy unavailable here');}}

/* ---------- validation + render ---------- */
function valid(){switch(cur()){case'intent':return!!S.intent;case'where':return arr('days').length>0&&(S.city??'Phoenix, AZ').trim().length>1;case'interests':return arr('ints').length>=5;case'budget':return!!S.bud;case'recharge':return!!S.recharge;case'connect':return arr('connect').length>0;case'plan':return!!S.plan;case'env':return arr('env').length>0;case'memo':return arr('memo').length>0;case'value':return arr('value').length===3;case'deliver':return S.dday!=null&&!!S.dtime}return true}
const emailOk=e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((e||'').trim());
function draw(){
 const k=cur();if(['reveal','deliver','confirm','explore','chem'].includes(k)&&arr('ints').length<5){i=0}
 if(['deliver','confirm','explore','chem'].includes(cur())&&!S.signed){i=SCREENS.indexOf('reveal')}
 if(cur()==='chem'&&!chemWith){i=SCREENS.indexOf('explore')}
 const s=cur(),qi=QUIZ.indexOf(s);
 $('#main').innerHTML=`<div class="screen">${R[s]()}</div>`;
 $('#top').hidden=s==='welcome';
 $('#barw').hidden=qi<0;$('#sec').textContent=SEC[s]||(s==='chem'?'Date chemistry':'Trio');$('#step').innerHTML=qi>0?`${qi}/${NQ}`:(qi<0?'<button id="restart" class="retake">Retake</button>':'');
 $('#back').style.visibility=['confirm'].includes(s)?'hidden':'visible';
 if(qi>=0)$('#prog').style.width=Math.round(qi/NQ*100)+'%';
 const ok=valid();let f='';
 if(s==='welcome')f=`<button class="btn" id="next">Find my persona</button>`;
 else if(AUTO.includes(s)||s==='reveal'||s==='chem')f='';
 else if(s==='explore')f=`<button class="btn" id="sharebtn">${shareIco} Share your persona</button>`;
 else if(s==='deliver')f=`<button class="btn" id="next" ${ok?'':'disabled'}>Save my delivery day</button>`;
 else if(s==='confirm')f=`<button class="btn" id="next">Explore this week’s dates</button>`;
 else f=`${['pairs','best'].includes(s)?'<button class="ghost" id="skip">Skip</button>':''}<button class="btn" id="next" ${ok?'':'disabled'}>${s==='best'?'Reveal my persona':'Continue'}</button>`;
 $('#footin').innerHTML=f;$('#foot').hidden=!f;
 document.body.classList.toggle('reveal-end',s==='reveal');try{sessionStorage.setItem('trio-s',s)}catch(e){}
 window.scrollTo({top:0});bindCars();
}
function refresh(){const b=$('#next');if(b&&!['welcome','confirm'].includes(cur()))b.disabled=!valid();const c=$('#cnt');if(c)c.textContent=cnt()}
const go=d=>{i=Math.max(0,Math.min(SCREENS.length-1,i+d));if(cur()==='chem'&&d>0)i--;draw()};
const to=n=>{i=SCREENS.indexOf(n);draw()};
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),1800)};
function bindCars(){document.querySelectorAll('.car').forEach(c=>{c.onscroll=()=>{const n=Math.round(c.scrollLeft/c.clientWidth),d=document.getElementById('d-'+c.dataset.car);if(d)[...d.children].forEach((x,k)=>x.className=k===n?'on':'')}})}

document.addEventListener('click',async e=>{
 const t=e.target.closest('button,[data-pin],[data-area]');if(!t)return;
 if(t.id==='mclose'||t.id==='mbg'){$('#modal').innerHTML='';return}
 if(t.dataset.sample){for(const k in S)delete S[k];Object.assign(S,JSON.parse(JSON.stringify(T.SAMPLES[t.dataset.sample])),{free:true});resetP();save();to('reveal');return}
 if(t.dataset.int){const x=t.dataset.int,ints=arr('ints'),fav=arr('fav');if(!ints.includes(x))ints.push(x);else if(!fav.includes(x)&&fav.length<3)fav.push(x);else{ints.splice(ints.indexOf(x),1);if(fav.includes(x))fav.splice(fav.indexOf(x),1)}resetP();save();t.outerHTML=ichip(x);refresh();return}
 if(t.dataset.k){const k=t.dataset.k,a=arr(k),v=t.dataset.v,n=a.indexOf(v),mx=+t.dataset.max||0;if(n>-1)a.splice(n,1);else{if(mx&&a.length>=mx)a.shift();a.push(v)}resetP();save();document.querySelectorAll(`[data-k="${k}"]`).forEach(b=>b.setAttribute('aria-pressed',a.includes(b.dataset.v)));if(k==='areas'&&$('#amap'))$('#amap').innerHTML=A.areaMap(T.AREAS,a);refresh();return}
 if(t.dataset.one){const k=t.dataset.one;S[k]=t.dataset.v;resetP();save();document.querySelectorAll(`[data-one="${k}"]`).forEach(b=>b.setAttribute('aria-pressed',S[k]===b.dataset.v));if(AUTO.includes(cur())&&k===cur()){setTimeout(()=>go(1),240);return}refresh();return}
 if(t.dataset.pair){const k='p_'+t.dataset.pair;S[k]=S[k]===t.dataset.v?undefined:t.dataset.v;resetP();save();document.querySelectorAll(`[data-pair="${t.dataset.pair}"]`).forEach(b=>b.setAttribute('aria-pressed',S[k]===b.dataset.v));return}
 if(t.dataset.sw){const k=t.dataset.sw;S[k]=S[k]===false;save();t.setAttribute('aria-checked',S[k]!==false);return}
 if(t.dataset.cnav){const c=document.querySelector(`[data-car="${t.dataset.cnav}"]`);c.scrollBy({left:c.clientWidth*+t.dataset.d,behavior:'smooth'});return}
 if(t.dataset.save){const a=arr('saved'),n=a.indexOf(t.dataset.save);n>-1?a.splice(n,1):a.push(t.dataset.save);save();document.querySelectorAll(`[data-save="${t.dataset.save}"]`).forEach(b=>{b.setAttribute('aria-pressed',n<0);b.textContent=n<0?'Saved':'Save'});toast(n<0?'Saved to your list':'Removed');return}
 if(t.dataset.area){const a=arr('areas'),n=a.indexOf(t.dataset.area);n>-1?a.splice(n,1):a.push(t.dataset.area);resetP();save();document.querySelectorAll('[data-k="areas"]').forEach(b=>b.setAttribute('aria-pressed',a.includes(b.dataset.v)));$('#amap').innerHTML=A.areaMap(T.AREAS,a);return}
 if(t.dataset.pin!==undefined){mapAct=t.dataset.pin==='x'?null:+t.dataset.pin;$('#mapw').innerHTML=bigMap(T.picks(prof()),mapAct);return}
 if(t.dataset.goto){document.getElementById(t.dataset.goto)?.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(t.dataset.chem){chemWith=t.dataset.chem;chemState=null;to('chem');return}
 if(t.dataset.interest){const nm=chemWith==='inv'?(inviter.name||'Your friend'):T.MATCHES.find(m=>m.key===chemWith).name;
  if(t.dataset.interest==='fun'){chemState='fun';$('#choice').innerHTML=choiceHTML(nm);return}
  chemState='wait';$('#choice').innerHTML=choiceHTML(nm);const res=await API.expressInterest(chemWith,'yes');chemState=res.mutual?'mutual':'quiet';$('#choice').innerHTML=choiceHTML(nm);return}
 if(t.dataset.fmt){fmt=t.dataset.fmt;renderShare();return}
 if(t.id==='sharebtn'||t.id==='sharebtn2')return openShare();
 if(t.id==='doshare')return doShare();
 if(t.id==='copyinv')return copyInvite();
 if(t.id==='next'){if(cur()==='deliver'){t.disabled=true;await API.saveDelivery(S.emailt,S.dday,S.dtime);S.delivered=true;save()}return go(1)}
 if(t.id==='skip')return go(1);
 if(t.id==='back'){if(cur()==='chem')return to('explore');if(cur()==='explore')return to('confirm');if(cur()==='reveal')return to('best');return go(-1)}
 if(t.id==='edit'){to('intent');return}
 if(t.id==='restart'){const inv=S.invite;for(const k in S)delete S[k];if(inv)S.invite=inv;resetP();save();mapAct=null;to('welcome');return}
});
document.addEventListener('mousedown',e=>{if(e.target.id==='mbg')$('#modal').innerHTML=''});
document.addEventListener('submit',async e=>{
 if(e.target.id!=='signup')return;e.preventDefault();
 const v=($('#emailt').value||'').trim();if(!emailOk(v)){$('#err').textContent='Enter a valid email address.';$('#emailt').focus();return}
 const b=$('#signupbtn');b.disabled=true;b.textContent='Saving…';
 const res=await API.submitSignup(v,prof());if(!res.ok){$('#err').textContent=res.error||'Couldn’t save your email. Try again.';b.disabled=false;b.textContent='Unlock my dates';return}
 S.emailt=v;S.signed=true;save();to('deliver');
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='radius'){S.radius=+t.value;$('#rv').textContent=t.value}
 else if(['city','bestt','emailt'].includes(t.id)){S[t.id]=t.value;if(t.id==='emailt')$('#err').textContent=''}
 else return;save();refresh()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#modal').innerHTML)$('#modal').innerHTML='';
 if((e.key==='Enter'||e.key===' ')&&e.target.classList&&(e.target.classList.contains('pin')||e.target.classList.contains('area'))){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
 if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.id!=='emailt'){const b=$('#next');if(b&&!b.disabled)b.click()}
 const c=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.carw');
 if(c&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){const car=c.querySelector('.car');car.scrollBy({left:car.clientWidth*(e.key==='ArrowLeft'?-1:1),behavior:'smooth'})}
});
if(inviter&&i===0)draw();else draw();
}
