/* Trio · persona + recommendation logic (pure, no DOM). Loaded by index.html and by tests. */
(function(root){
const INTERESTS={
 'Fitness & movement':['Run clubs','Hiking','Pickleball','Tennis','Pilates','Yoga','Cycling','Rock climbing','Golf'],
 'Food & drink':['Coffee shops','Wine bars','Cocktail bars','Breweries','Farmers markets','Food trucks','Brunch','Fine dining','Hidden-gem restaurants','Dessert spots','Cooking classes'],
 'Arts & culture':['Art galleries','Museums','Live theater','Comedy shows','Film screenings','Bookstores'],
 'Music & nightlife':['Live music','Jazz nights','DJ sets','Concerts','Trivia nights','Karaoke','Dancing'],
 'Outdoors':['Sunset spots','Picnics','Scenic drives','Botanical gardens','Kayaking','Stargazing'],
 'Make something':['Pottery','Painting classes','Floral workshops','Thrifting','Vintage shopping','Escape rooms'],
 'Slow & cozy':['Spa days','Board games','Cozy cafés','Long walks','Movie nights'],
 'Community':['Pop-ups','Night markets','Volunteering','Social clubs','Cultural festivals']
};
const CATS=Object.keys(INTERESTS);
const CAT={},ALL=[];for(const[k,v]of Object.entries(INTERESTS))v.forEach(i=>{CAT[i]=k;ALL.push(i)});
const BUD=['Free','Under $25','$25–50','$50–100','$100+'];

/* ===== Persona system =====
   Four dimensions, each scored from several answers (never a single question):
   SOCIAL   Spark (energized by people)      vs Glow (energized by one-on-one / quiet)
   PACE     Wild (spontaneous, novelty)      vs Steady (planned, loyal to favorites)
   BOND     Heart (connects through depth)   vs Play (connects through doing / laughing)
   LIGHT    Sun (daylight, open air)         vs Moon (evenings, indoor buzz)
   2×2×2×2 = 16 personas, each with its own character and palette. */
const AX=['SOCIAL','PACE','BOND','LIGHT'];
const P16={
 'SWPU':['The Plot Twist','Never the same date twice.','You make “let’s just see” sound like the best plan anyone’s had.','Has said “wait, let’s go there instead” mid-sentence.','A quiet, planned evening where you already know the ending.',{shape:'star',eyes:'wide',mouth:'open',acc:'party',motif:'sun'},['#FF8A6B','#2A1424','#6B2D5C','#FFE3D6']],
 'SWPM':['The Wildcard','Rules are more like suggestions.','You can turn any Tuesday into a night people retell.','Knows a back entrance to somewhere.','A slow Sunday morning with nothing on the calendar.',{shape:'round',eyes:'wink',mouth:'smirk',acc:'cards',motif:'moon'},['#7A1F45','#FFF1EC','#FF8A6B','#93305A']],
 'SWHU':['The Sunlit Storyteller','Every outing comes home as a story.','You make strangers feel like old friends by lunch.','Has a new favorite person every weekend.','An evening with just one person and no plans to meet anyone new.',{shape:'round',eyes:'happy',mouth:'open',acc:'sunhat',motif:'sun'},['#FFC9A8','#2B1B14','#E2557A','#FFE9DA']],
 'SWHM':['The Late-Night Philosopher','The best conversations start after 10.','You find the question that keeps the table up until close.','Has turned small talk into a three-hour debate.','A sunrise hike, before anyone has had time to think.',{shape:'bean',eyes:'look',mouth:'smile',acc:'glasses',motif:'moon'},['#4A2A5E','#FBF2FF','#F4A6C0','#5C3873']],
 'SSPU':['The Ringleader','Plans the day, rounds up the crew.','You make everyone feel like part of the team.','Has a group chat for every occasion.','A spontaneous solo wander with no one to organize.',{shape:'round',eyes:'happy',mouth:'open',acc:'cap',motif:'sun'},['#B8D4A8','#1E2A1A','#FF8A6B','#E3EEDB']],
 'SSPM':['The Toastmaster','There’s always a reason to raise a glass.','You make a regular Thursday feel like an occasion.','Has given a toast nobody asked for. It was great.','A quiet morning walk with your phone left at home.',{shape:'drop',eyes:'happy',mouth:'open',acc:'glass',motif:'moon'},['#E58FA8','#2A1220','#FFE08A','#F6C9D6']],
 'SSHU':['The Golden Host','Long tables, longer afternoons.','You make people feel looked after without them noticing.','Brings a blanket, snacks, and a backup blanket.','An unplanned night out where someone else picks everything.',{shape:'drop',eyes:'happy',mouth:'smile',acc:'flower',motif:'sun'},['#FFDDB8','#2E1E12','#E46A4E','#FFF0E0']],
 'SSHM':['The Warm Welcome','Your table is everyone’s favorite seat.','You make a crowded room feel like a living room.','Remembers everyone’s drink order.','A spontaneous road trip with no reservations anywhere.',{shape:'round',eyes:'calm',mouth:'smile',acc:'mug',motif:'moon'},['#C7A6E8','#22163A','#FF8A6B','#E7D9F6']],
 'GWPU':['The Quiet Adventurer','Few words, big views.','You find the trail no one else noticed.','Has a saved map pin for “someday.”','A packed rooftop party where you know nobody yet.',{shape:'bean',eyes:'dot',mouth:'smile',acc:'backpack',motif:'sun'},['#A9C7B0','#14261C','#FF8A6B','#D9E8DC']],
 'GWPM':['The Secret Agent','Low profile, excellent intel.','You know the unmarked door with the best bar behind it.','Has a reservation somewhere you’ve never heard of.','A loud, all-day festival in the sun.',{shape:'round',eyes:'shades',mouth:'smirk',acc:'fedora',motif:'moon'},['#2B1B33','#FFF1F4','#F4A6C0','#3D2A47']],
 'GWHU':['The Daydreamer','Head in the clouds, heart in the moment.','You notice the small, beautiful things everyone walks past.','Has stopped mid-walk to watch the light change.','A competitive game night with a big group.',{shape:'cloud',eyes:'happy',mouth:'calm',acc:'plane',motif:'sun'},['#EBD9F3','#2A1730','#FF9C85','#F6EDFA']],
 'GWHM':['The Stargazer','Big questions, small hours.','You make a quiet night feel like the most important one.','Knows which planet that is.','A busy brunch with a crowd and a wait list.',{shape:'drop',eyes:'look',mouth:'calm',acc:'telescope',motif:'moon'},['#1E4D55','#F1FBF8','#FFC4A8','#2B6069']],
 'GSPU':['The Tinkerer','Hands busy, mind happy.','You make trying something new feel low-pressure and fun.','Owns at least one mug they made themselves.','An unplanned night that ends somewhere loud.',{shape:'round',eyes:'dot',mouth:'smile',acc:'beret',motif:'sun'},['#FFB8A3','#2B1712','#8DBF96','#FFDCD0']],
 'GSPM':['The Strategist','Three moves ahead, still having fun.','You turn any date into a game you both win.','Has a house rule for every board game.','A spontaneous day trip with no itinerary.',{shape:'bean',eyes:'look',mouth:'smirk',acc:'knight',motif:'moon'},['#A9CFC4','#0F2A26','#FF9C85','#D3E8E1']],
 'GSHU':['The Slow Sunday','The best plans have no alarm.','You make people feel like they can finally exhale.','Has a reading nook and the perfect blanket for it.','A late-night show where you don’t know the band.',{shape:'drop',eyes:'sleepy',mouth:'calm',acc:'book',motif:'sun'},['#D7E3C6','#1F2618','#E58FA8','#ECF2E3']],
 'GSHM':['The Old Soul','Candlelight, records, real conversation.','You make a simple evening feel timeless.','Prefers handwritten notes to texts.','A crowded festival full of things you’ve never tried.',{shape:'round',eyes:'calm',mouth:'smile',acc:'candle',motif:'moon'},['#E7B9C6','#2A121C','#FF9C85','#F5DCE3']]
};
const LETTER={SOCIAL:['S','G'],PACE:['W','S'],BOND:['P','H'],LIGHT:['U','M']};
const PERSONAS=Object.entries(P16).map(([code,v])=>({code,name:v[0],tag:v[1],power:v[2],likely:v[3],stretch:v[4],mascot:v[5],pal:v[6]}));
const AXWORD={SOCIAL:['People energy','One-on-one energy'],PACE:['Spontaneous','Planner'],BOND:['Bonds through fun','Bonds through depth'],LIGHT:['Daylight person','Night person']};

/* Interest flavor: used for date ideas and “favorite dates”, not for the persona label */
const FLAVOR={'Fitness & movement':'run clubs and sunrise hikes','Food & drink':'great food and good drinks','Arts & culture':'galleries and museums','Music & nightlife':'live music and late nights','Outdoors':'sunsets and open sky','Make something':'making things together','Slow & cozy':'slow coffee and bookstores','Community':'pop-ups and markets'};

/* New questions */
const RECHARGE=[['out','Out with people','A full room fills my cup'],['few','With a few close people','Small and familiar'],['solo','On my own','Quiet time resets me'],['mix','Honestly, it depends','A bit of everything']];
const CONNECT=['Deep conversation','Laughing together','Trying something new together','Making something together','Thoughtful little gestures','Moving together (hike, dance, play)'];
const PLAN=[['booked','Booked weeks ahead','I like knowing the plan'],['anchor','One anchor, then we wander','A dinner reservation, the rest is open'],['dayof','Decided that day','What sounds good right now?'],['surprise','Surprise me','I want to be told where to show up']];
const ENV=['Under open sky','A buzzing room','A quiet corner','Somewhere with a view','A hole-in-the-wall','A beautifully designed space','Around a big table','On the move'];
const MEMO=['A story we’ll retell','Feeling truly heard','Something we made','A beautiful setting','Laughing until it hurts','The little details'];
const VALUE=[['presence','Being fully present','Phones away, all in'],['fun','Pure fun','Low stakes, big laughs'],['depth','Real depth','Conversations that matter'],['adventure','Adventure','Something we haven’t done'],['comfort','Comfort','Easy, warm, unhurried'],['effort','Thoughtfulness','Little things done with care']];

const clamp=(v,a=0.06,b=0.97)=>Math.max(a,Math.min(b,v));
function axes(S,ints){
 const vals=Array.isArray(S.value)?S.value:(S.value?[S.value]:[]),p=k=>S['p_'+k],has=(k,v)=>(S[k]||[]).includes(v),share=c=>ints.filter(x=>CAT[x]===c).length/(ints.length||1);
 let so=({out:.45,few:.05,solo:-.45,mix:0}[S.recharge]||0)+(p('crowd')==='b'?.35:p('crowd')==='a'?-.3:0)+(has('env','A buzzing room')?.2:0)+(has('env','Around a big table')?.15:0)+(has('env','A quiet corner')?-.2:0)+(S.intent==='friends'?.15:0)+(share('Community')+share('Music & nightlife'))*.3-share('Slow & cozy')*.2;
 let pa=({booked:-.45,anchor:-.1,dayof:.25,surprise:.4}[S.plan]||0)+(p('nov')==='b'?.35:p('nov')==='a'?-.35:0)+(has('memo','A story we’ll retell')?.15:0)+(vals.includes('adventure')?.15:0)-(vals.includes('comfort')?.15:0)+(has('env','A hole-in-the-wall')?.1:0);
 const cH=['Deep conversation','Comfortable silence','Thoughtful little gestures'],cP=['Laughing together','Trying something new together','Making something together','Moving together (hike, dance, play)'];
 let bo=(S.connect||[]).reduce((t,c)=>t+(cP.includes(c)?.25:cH.includes(c)?-.25:0),0)+vals.reduce((t,v)=>t+({fun:.2,adventure:.15,depth:-.2,comfort:-.12,presence:-.1,effort:-.1}[v]||0),0)+(p('talk')==='b'?.25:p('talk')==='a'?-.25:0)+(S.memo||[]).reduce((t,m)=>t+({'Something we made':.15,'Laughing until it hurts':.15,'A story we’ll retell':.1,'Feeling truly heard':-.2,'The little details':-.15,'A beautiful setting':-.05}[m]||0),0);
 let li=(p('time')==='b'?.4:p('time')==='a'?-.4:0)+(has('env','Under open sky')?-.2:0)+(has('env','Somewhere with a view')?-.1:0)+(has('env','On the move')?-.1:0)+(has('env','A buzzing room')?.15:0)+(p('energy')==='a'?-.1:0)+(share('Music & nightlife')*.5)-(share('Fitness & movement')+share('Outdoors'))*.4;
 return{so,pa,bo,li};
}
function profile(S){
 const ints=(S.ints||[]).filter(x=>CAT[x]);
 const favs=(S.fav||[]).filter(x=>ints.includes(x)).length?(S.fav||[]).filter(x=>ints.includes(x)):ints.slice(0,3);
 const sc={};CATS.forEach(c=>sc[c]=0);ints.forEach(x=>sc[CAT[x]]+=1);[3,2.5,2].forEach((w,n)=>{if(favs[n])sc[CAT[favs[n]]]+=w});
 const cats=CATS.slice().sort((a,b)=>sc[b]-sc[a]||CATS.indexOf(a)-CATS.indexOf(b));
 const x=axes(S,ints);
 const code=(x.so>=0?'S':'G')+(x.pa>=0?'W':'S')+(x.bo>=0?'P':'H')+(x.li>=0?'M':'U');
 const per=PERSONAS.find(p=>p.code===code);
 const pct=v=>Math.round(50+Math.max(-1,Math.min(1,v))*45);
 const energy=clamp(.5+(S.p_energy==='a'?.25:S.p_energy==='b'?-.25:0)),social=clamp(.5+x.so*.6),novelty=clamp(.5+x.pa*.6),spont=clamp(.5+x.pa*.6),night=x.li>=0?1:0;
 const bud=Math.max(0,BUD.indexOf(S.bud));
 const dims=[['SOCIAL',x.so],['PACE',x.pa],['BOND',x.bo],['LIGHT',x.li]].map(([k,v])=>({k,v,pct:pct(Math.abs(v)),word:AXWORD[k][k==='LIGHT'?(v>=0?1:0):(v>=0?0:1)]}));
 const favDates=cats.slice(0,3).map(c=>FLAVOR[c]);
 return{name:S.namet||'',code,persona:per,idx:PERSONAS.indexOf(per),pal:per.pal,cats,favs,ints,axes:x,dims,energy,social,novelty,spont,night,bud,favDates,
  areas:S.areas||[],talk:S.p_talk,desc:`${per.tag} You’re into ${favDates[0]}${favDates[1]?', plus '+favDates[1]:''}, and you connect best through ${(S.connect||['good company']).map(c=>c.toLowerCase()).slice(0,2).join(' and ')}.`};
}
function list(a){return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}

/* Neighborhood areas for the location map (approximate centers) */
const AREAS=[['Downtown Phoenix',33.4500,-112.0720,.018],['Midtown',33.4800,-112.0740,.016],['Uptown & Melrose',33.5040,-112.0800,.017],['Biltmore',33.5130,-112.0300,.016],['Arcadia',33.4960,-111.9850,.018],['Paradise Valley',33.5400,-111.9600,.022],['Papago',33.4580,-111.9470,.014],['Old Town Scottsdale',33.4930,-111.9260,.016],['Tempe',33.4220,-111.9400,.02],['Mesa',33.4150,-111.8350,.022]];
/* Sample recommendations: real Phoenix-area places; days, times and prices are illustrative. Coordinates are approximate map pins. */
const RECS=[
 {id:'lake-run',q:'What’s a habit you picked up this year that you’re quietly proud of?',cat:'Fitness & movement',title:'Run club, then cortados',place:'Tempe Town Lake',addr:'80 W Rio Salado Pkwy, Tempe, AZ',hood:'Tempe',lat:33.4316,lon:-111.9422,when:'Saturday · 7:00 AM',tod:'day',price:0,
  desc:'Three easy miles along the lake with whoever shows up, then cortados on Mill Ave while your legs remember what they did. Low stakes, high endorphins.',imgs:[['lake','The lake at 7 AM'],['run','The loop'],['coffee','Cortados after']]},
 {id:'piestewa',q:'When was the last time you surprised yourself?',cat:'Fitness & movement',title:'Sunrise on Piestewa Peak',place:'Piestewa Peak Summit Trail',addr:'2701 E Squaw Peak Dr, Phoenix, AZ',hood:'Phoenix Mountains Preserve',lat:33.5378,lon:-112.0226,when:'Sunday · 6:00 AM',tod:'day',price:0,
  desc:'A steep mile up, the whole Valley turning gold below you, then breakfast somewhere with a patio. Bring water and a little competitive streak.',imgs:[['trail','The climb'],['sunset','Sunrise at the top'],['cafe','Breakfast after']]},
 {id:'market',q:'What’s a food that instantly takes you back to a specific place?',cat:'Food & drink',title:'Market morning, picnic lunch',place:'Phoenix Public Market Open Air',addr:'721 N Central Ave, Phoenix, AZ',hood:'Downtown Phoenix',lat:33.4567,lon:-112.0738,when:'Saturday · 8:00 AM',tod:'day',price:1,
  desc:'Wander the stalls, each of you picks three things without telling the other, then lay it all out on a blanket. It’s a picnic and a quiz about each other.',imgs:[['market','The stalls'],['produce','What’s in season'],['garden','The picnic']]},
 {id:'bianco',q:'What’s something you’d happily wait in line for, and why that?',cat:'Food & drink',title:'Pizza worth the wait',place:'Pizzeria Bianco, Heritage Square',addr:'623 E Adams St, Phoenix, AZ',hood:'Downtown Phoenix',lat:33.4490,lon:-112.0661,when:'Friday · 7:00 PM',tod:'night',price:2,
  desc:'A wood-fired classic in a 1920s brick building. Put your name in, grab a drink next door, and let the wait be part of the date.',imgs:[['pizza','The oven'],['lights','Heritage Square at night'],['cafe','The room']]},
 {id:'roosevelt',q:'What’s a song, book or piece of art that changed how you see things?',cat:'Arts & culture',title:'First Friday on Roosevelt Row',place:'Roosevelt Row Arts District',addr:'Roosevelt St & 5th St, Phoenix, AZ',hood:'Downtown Phoenix',lat:33.4583,lon:-112.0675,when:'First Friday · 6:00 PM',tod:'night',price:0,
  desc:'Galleries open their doors, murals light up and the street fills with people. Pick a favorite piece each and defend it over tacos.',imgs:[['street','Murals on Roosevelt'],['gallery','Open studios'],['lights','The block after dark']]},
 {id:'heard',q:'What’s a tradition from your family you’d want to keep forever?',cat:'Arts & culture',title:'An afternoon at the Heard',place:'Heard Museum',addr:'2301 N Central Ave, Phoenix, AZ',hood:'Midtown',lat:33.4727,lon:-112.0725,when:'Sunday · 1:00 PM',tod:'day',price:2,
  desc:'One of the country’s great museums of American Indian art, with courtyards made for slowing down. Go without a plan, leave with a long conversation.',imgs:[['museum','The courtyard'],['gallery','The galleries'],['garden','A slow walk out']]},
 {id:'nash',q:'What’s a song that feels like it was written about your life?',cat:'Music & nightlife',title:'Jazz, close to the stage',place:'The Nash',addr:'110 E Roosevelt St, Phoenix, AZ',hood:'Roosevelt Row',lat:33.4584,lon:-112.0722,when:'Thursday · 8:00 PM',tod:'night',price:2,
  desc:'A small, serious jazz room where the music is the main event. Sit close, order something amber, and save the talking for the walk after.',imgs:[['jazz','The stage'],['stage','The room'],['lights','Roosevelt after the set']]},
 {id:'crescent',q:'What’s the best night you’ve had that you didn’t plan at all?',cat:'Music & nightlife',title:'A show at Crescent Ballroom',place:'Crescent Ballroom',addr:'308 N 2nd Ave, Phoenix, AZ',hood:'Downtown Phoenix',lat:33.4520,lon:-112.0770,when:'Saturday · 8:30 PM',tod:'night',price:2,
  desc:'A beloved downtown venue with a lounge, a kitchen and a calendar full of bands you’ll pretend you already knew. Dinner first, then get close.',imgs:[['stage','Show night'],['lights','The patio'],['street','Downtown after']]},
 {id:'papago',q:'If you could freeze one evening from the last year, which would it be?',cat:'Outdoors',title:'Golden hour at Hole-in-the-Rock',place:'Papago Park',addr:'625 N Galvin Pkwy, Phoenix, AZ',hood:'Papago',lat:33.4593,lon:-111.9449,when:'Saturday · 5:15 PM',tod:'night',price:0,
  desc:'A short scramble to a sandstone window facing west. Watch the city go pink, then go find tacos before the light’s fully gone.',imgs:[['sunset','Through the rock'],['desert','The buttes'],['lights','Tacos after']]},
 {id:'dbg',q:'What’s something growing in your life right now that you’re excited about?',cat:'Outdoors',title:'Desert Botanical Garden at dusk',place:'Desert Botanical Garden',addr:'1201 N Galvin Pkwy, Phoenix, AZ',hood:'Papago',lat:33.4619,lon:-111.9446,when:'Sunday · 4:00 PM',tod:'day',price:2,
  desc:'Winding trails through thousands of desert plants, best as the afternoon cools. Walk slow, sit often, and stay for the light.',imgs:[['garden','The trails'],['desert','The cacti'],['sunset','Dusk']]},
 {id:'mesa-arts',q:'What’s something you were told you weren’t good at that you’d secretly love to try again?',cat:'Make something',title:'A class at Mesa Arts Center',place:'Mesa Arts Center',addr:'1 E Main St, Mesa, AZ',hood:'Downtown Mesa',lat:33.4150,lon:-111.8315,when:'Thursday · 7:00 PM',tod:'night',price:3,
  desc:'Pick a studio class neither of you has tried, from ceramics to painting. The point isn’t to be good at it, it’s to laugh at the results together.',imgs:[['pottery','The wheel'],['gallery','The studios'],['lights','The plaza at night']]},
 {id:'melrose',q:'What’s something you own that tells a story no one would guess?',cat:'Make something',title:'Vintage hunt in Melrose',place:'Melrose District on 7th Ave',addr:'7th Ave & Indian School Rd, Phoenix, AZ',hood:'Melrose',lat:33.4950,lon:-112.0820,when:'Saturday · 11:00 AM',tod:'day',price:1,
  desc:'A strip of vintage and antique shops. Give each other $20 and 45 minutes to find the best thing possible. Judge over lunch.',imgs:[['street','7th Avenue'],['books','The shelves'],['cafe','Lunch and judging']]},
 {id:'changing',q:'What book or movie would tell me the most about you?',cat:'Slow & cozy',title:'Books, then a long coffee',place:'Changing Hands Bookstore',addr:'300 W Camelback Rd, Phoenix, AZ',hood:'Uptown',lat:33.5094,lon:-112.0782,when:'Sunday · 2:00 PM',tod:'day',price:1,
  desc:'An independent bookstore with a bar and café inside. Pick a book for each other, no explanations allowed until coffee.',imgs:[['books','The stacks'],['coffee','The café'],['cafe','Reading corner']]},
 {id:'rohoen',q:'When do you feel most at peace, and how often do you get there?',cat:'Slow & cozy',title:'A quiet hour at the Japanese Friendship Garden',place:'Japanese Friendship Garden (Ro Ho En)',addr:'1125 N 3rd Ave, Phoenix, AZ',hood:'Downtown Phoenix',lat:33.4612,lon:-112.0775,when:'Sunday · 10:00 AM',tod:'day',price:1,
  desc:'Koi ponds, stone paths and a waterfall in the middle of downtown. It’s hard to rush here, which is exactly the point.',imgs:[['garden','The pond'],['lake','The waterfall'],['coffee','Tea after']]},
 {id:'oldtown-market',q:'Who made you feel at home somewhere new, and how?',cat:'Community',title:'Old Town farmers market',place:'Old Town Scottsdale Farmers Market',addr:'3806 N Brown Ave, Scottsdale, AZ',hood:'Old Town Scottsdale',lat:33.4920,lon:-111.9246,when:'Saturday · 8:00 AM',tod:'day',price:0,
  desc:'Local growers, bakers and the dogs of Scottsdale. Get there early, get the good bread, and say yes to every sample.',imgs:[['market','The market'],['produce','The good stuff'],['street','Old Town']]},
 {id:'mill',q:'What would you thank the version of yourself from five years ago for?',cat:'Community',title:'An evening on Mill Avenue',place:'Mill Avenue District',addr:'Mill Ave & 5th St, Tempe, AZ',hood:'Tempe',lat:33.4255,lon:-111.9400,when:'Friday · 7:00 PM',tod:'night',price:1,
  desc:'Street music, late food and the lake a block away. Make it a progressive night: one stop for food, one for a drink, one for dessert.',imgs:[['street','Mill Ave'],['lights','After dark'],['lake','The lake bridge']]}
];
const PRICE=['Free','$','$$','$$$'];
const priceBud=[0,1,2,3,3];

const near=(r,areas)=>areas.some(n=>{const A=AREAS.find(x=>x[0]===n);return A&&Math.hypot(A[1]-r.lat,(A[2]-r.lon)*.84)<A[3]*2.2});
function score(r,P){let s=0;const ci=P.cats.indexOf(r.cat);s+=ci<0?0:(8-ci)*3;
 if((r.tod==='night')===!!P.night)s+=4;if(r.price<=priceBud[P.bud])s+=3;else s-=4;if(P.areas.length&&near(r,P.areas))s+=3;return s}
function picks(P){
 const out=[],cats=new Set();
 const pool=RECS.slice().sort((a,b)=>score(b,P)-score(a,P));
 for(const r of pool){if(out.length===3)break;if(cats.has(r.cat))continue;out.push(r);cats.add(r.cat)}
 return out;
}
function why(r,P){
 const fav=P.favs.find(x=>CAT[x]===r.cat)||P.ints.find(x=>CAT[x]===r.cat);
 const bits=[];
 if(fav)bits.push(`you starred ${fav.toLowerCase()}`);
 bits.push(r.tod==='night'?(P.night?'you come alive after dark':'it’s an easy evening start'):(P.night?'it’s a gentle way to start a day':'you’re at your best in daylight'));
 if(P.areas.length&&near(r,P.areas))bits.push(`it’s in ${r.hood}`);else if(r.price===0)bits.push('it’s free');else if(r.price<=priceBud[P.bud])bits.push('it fits your budget');
 return `Because ${list(bits)}.`;
}
function maps(r){return`https://maps.apple.com/?q=${encodeURIComponent(r.place)}&address=${encodeURIComponent(r.addr)}`}

/* Compact code for invite links: persona idx, axes (0–35), budget, favorites */
const b36=n=>Math.max(0,Math.min(35,Math.round(n))).toString(36);
const ax36=v=>b36((Math.max(-1,Math.min(1,v))+1)/2*35),un36=c=>parseInt(c,36)/35*2-1;
function encode(P){const f=[...P.favs,...P.ints.filter(x=>!P.favs.includes(x))].slice(0,7).map(x=>ALL.indexOf(x).toString(36).padStart(2,'0')).join('');
 return`${P.idx.toString(36)}${ax36(P.axes.so)}${ax36(P.axes.pa)}${ax36(P.axes.bo)}${ax36(P.axes.li)}${P.bud}${f}`+(P.name?'-'+P.name.replace(/[^A-Za-z]/g,'').slice(0,16):'')}
function decode(code){try{const[c,name='']=code.split('-');const idx=parseInt(c[0],36),per=PERSONAS[idx];if(!per||c.length<6)return null;
 const ax={so:un36(c[1]),pa:un36(c[2]),bo:un36(c[3]),li:un36(c[4])},ints=[];for(let k=6;k+2<=c.length&&ints.length<7;k+=2){const x=ALL[parseInt(c.slice(k,k+2),36)];if(x)ints.push(x)}
 const sc={};ints.forEach((x,n)=>sc[CAT[x]]=(sc[CAT[x]]||0)+(n<3?3:1));const cats=Object.keys(sc).sort((a,b)=>sc[b]-sc[a]);
 return{name,persona:per,idx,pal:per.pal,cats,axes:ax,social:.5+ax.so*.6,novelty:.5+ax.pa*.6,spont:.5+ax.pa*.6,energy:.5,night:ax.li>=0?1:0,bud:+c[5]||0,favs:ints.slice(0,3),ints,areas:[]}}catch(e){return null}}

function chemistry(A,B){
 const sharedInts=A.ints.filter(x=>B.ints.includes(x));
 const sharedCats=A.cats.slice(0,3).filter(c=>B.cats.slice(0,3).includes(c));
 const LBL={'Fitness & movement':'Staying active','Food & drink':'Good food and drinks','Arts & culture':'Art and culture','Music & nightlife':'Live music','Outdoors':'Time outside','Make something':'Making things together','Slow & cozy':'Slow, cozy days','Community':'Local pop-ups'};
 const love=[...new Set([...sharedInts,...sharedCats.filter(c=>!sharedInts.some(x=>CAT[x]===c)).map(c=>LBL[c])])].slice(0,3);
 const diffs=[],a=A.axes,b=B.axes;
 if(Math.sign(a.pa)!==Math.sign(b.pa))diffs.push('One of you likes a plan, the other likes to see what happens. Let the planner pick the place and the other pick what’s next.');
 if(Math.sign(a.li)!==Math.sign(b.li))diffs.push('One of you is a daylight person, the other comes alive at night. Meet in the middle: golden hour.');
 if(Math.sign(a.so)!==Math.sign(b.so))diffs.push('One of you loves a full room, the other a quiet corner. Try somewhere lively with a good back table.');
 if(Math.sign(a.bo)!==Math.sign(b.bo))diffs.push('One of you bonds by talking, the other by doing. Pick something you do side by side, then a long dinner.');
 const both=Math.min(A.bud,B.bud);
 const cats=[...sharedCats,...A.cats.slice(0,2),...B.cats.slice(0,2)];
 const night=A.night&&B.night?1:(!A.night&&!B.night?0:null);
 const first=RECS.filter(r=>cats.includes(r.cat)&&(night===null||(r.tod==='night')===!!night)).sort((x,y)=>(cats.indexOf(x.cat)-cats.indexOf(y.cat))||(Math.abs(x.price-priceBud[both])-Math.abs(y.price-priceBud[both])))[0]||RECS[0];
 const same=['so','pa','bo','li'].filter(k=>Math.sign(a[k])===Math.sign(b[k])).length;
 const overlap=sharedInts.length+sharedCats.length*2+same;
 const head=overlap>=7?'You two are cut from the same cloth.':overlap>=3?'Your date styles have a little something in common.':'Opposites, in the most interesting way.';
 const time=night===1?'Both night owls':night===0?'Both early birds':'One early bird, one night owl';
 return{head,love:love.length?love:['Trying something new together'],diffs:diffs.slice(0,2),first,budget:`Both comfortable around ${BUD[both]==='Free'?'free plans':BUD[both]+' a person'}`,time,
  energy:same>=3?'Similar wavelengths':'Different speeds, good balance'};
}

/* Sample profiles for quick previews and simulated chemistry */
const SAMPLES={
 A:{intent:'new',city:'Phoenix, AZ',radius:20,areas:['Tempe','Papago'],days:['Saturday','Sunday'],ints:['Run clubs','Hiking','Coffee shops','Farmers markets','Sunset spots','Picnics','Cycling'],fav:['Run clubs','Hiking','Coffee shops'],
  recharge:'few',connect:['Moving together (hike, dance, play)','Trying something new together'],plan:'dayof',env:['Under open sky','On the move'],memo:['A story we’ll retell'],value:['adventure','fun','presence'],
  p_energy:'a',p_time:'a',p_crowd:'a',p_talk:'b',p_nov:'b',bud:'Under $25',bestt:'We hiked at sunrise and got breakfast burritos after. Simple, but we talked the whole way down.',namet:'Alex'},
 B:{intent:'new',city:'Phoenix, AZ',radius:25,areas:['Downtown Phoenix','Midtown'],days:['Friday night','Saturday'],ints:['Wine bars','Art galleries','Live music','Hidden-gem restaurants','Jazz nights','Cocktail bars','Comedy shows'],fav:['Wine bars','Art galleries','Live music'],
  recharge:'out',connect:['Laughing together','Trying something new together'],plan:'dayof',env:['A buzzing room','A beautifully designed space'],memo:['Laughing until it hurts','A story we’ll retell'],value:['fun','adventure','depth'],
  p_energy:'b',p_time:'b',p_crowd:'b',p_talk:'a',p_nov:'b',bud:'$50–100',bestt:'A gallery opening, then a tiny wine bar we stumbled into. Stayed until they kicked us out.',namet:'Jordan'},
 C:{intent:'rel',city:'Phoenix, AZ',radius:15,areas:['Uptown & Melrose','Arcadia'],days:['Sunday'],ints:['Bookstores','Farmers markets','Long walks','Cozy cafés','Coffee shops','Board games','Movie nights'],fav:['Bookstores','Cozy cafés','Long walks'],
  recharge:'solo',connect:['Deep conversation','Thoughtful little gestures'],plan:'booked',env:['A quiet corner','Around a big table'],memo:['Feeling truly heard','The little details'],value:['presence','depth','comfort'],
  p_energy:'b',p_time:'a',p_crowd:'a',p_talk:'a',p_nov:'a',bud:'Under $25',bestt:'Rainy Sunday, a used bookstore and a long coffee. We bought each other a book.',namet:'Sam'}
};
const MATCHES=[{key:'A',name:'Maya',opt:true},{key:'B',name:'Theo',opt:false},{key:'C',name:'Priya',opt:true}];

root.TRIO={INTERESTS,CATS,CAT,ALL,BUD,PERSONAS,RECS,PRICE,AREAS,RECHARGE,CONNECT,PLAN,ENV,MEMO,VALUE,AXWORD,profile,picks,why,maps,encode,decode,chemistry,SAMPLES,MATCHES,list};
})(typeof window!=='undefined'?window:globalThis);
