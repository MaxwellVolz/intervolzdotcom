(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,68225,e=>{"use strict";let t=new class{muted=!1;ctx;out;wind;unlock(){"undefined"!=typeof AudioContext&&(this.ctx||(this.ctx=new AudioContext,this.out=this.ctx.createGain(),this.out.gain.value=.5*!this.muted,this.out.connect(this.ctx.destination),this.wind=this.makeWind(this.ctx,this.out)),"running"!==this.ctx.state&&this.ctx.resume())}setMuted(e){this.muted=e,this.ctx&&this.out?.gain.setTargetAtTime(.5*!e,this.ctx.currentTime,.02)}spin(e){if(!this.ctx||!this.wind)return;let t=this.ctx.currentTime;this.wind.gain.gain.setTargetAtTime(.35*e,t,.04),this.wind.filter.frequency.setTargetAtTime(180+1500*e,t,.04)}pick(){this.note(660,.07,"triangle",.18)}place(){this.note(330,.12,"sine",.4,0,180),this.note(990,.05,"triangle",.1),this.buzz(8)}hide(){[520,440,350].forEach((e,t)=>this.note(e,.12,"sine",.2,.05*t))}land(){this.note(140,.22,"sine",.5,0,60),this.buzz(15)}correct(){[523,659,784,1175].forEach((e,t)=>this.note(e,.32,"triangle",.2,.065*t)),this.buzz([12,40,20])}wrong(){this.note(196,.3,"sawtooth",.14,0,130),this.note(185,.45,"square",.07,.14,90),this.buzz([60,40,60])}win(){[392,523,659,784,1047,1319,1568].forEach((e,t)=>this.note(e,.5,"triangle",.18,.09*t))}buzz(e){this.muted||navigator.vibrate?.(e)}note(e,t,s,a,o=0,i=e){if(!this.ctx||!this.out)return;let n=this.ctx.currentTime+o,r=this.ctx.createOscillator(),l=this.ctx.createGain();r.type=s,r.frequency.setValueAtTime(e,n),r.frequency.exponentialRampToValueAtTime(i,n+t),l.gain.setValueAtTime(0,n),l.gain.linearRampToValueAtTime(a,n+.008),l.gain.exponentialRampToValueAtTime(1e-4,n+t),r.connect(l).connect(this.out),r.start(n),r.stop(n+t+.02)}makeWind(e,t){let s=e.createBuffer(1,2*e.sampleRate,e.sampleRate),a=s.getChannelData(0);for(let e=0;e<a.length;e++)a[e]=2*Math.random()-1;let o=e.createBufferSource();o.buffer=s,o.loop=!0;let i=e.createBiquadFilter();i.type="bandpass",i.Q.value=1.4;let n=e.createGain();return n.gain.value=0,o.connect(i).connect(n).connect(t),o.start(),{gain:n,filter:i}}};e.s(["sound",0,t])},41341,e=>{"use strict";var t=e.i(43476),s=e.i(71645);let a={screen:"menu",difficulty:"easy",deal:0,level:1,total:10,score:0,lives:3,phase:"settle",round:null,guess:null};function o(e,t){return{...e,round:t,deal:e.deal+1,phase:"settle",guess:null}}function i(e){let t=e.round.words[e.guess]===e.round.ask;return{...e,phase:t?"right":"wrong",score:t?e.score+100:Math.max(0,e.score-50),lives:t?e.lives:e.lives-1}}function n(e,t){switch(t.type){case"menu":return{...a,difficulty:e.difficulty,deal:e.deal};case"difficulty":return{...e,difficulty:t.difficulty};case"start":return o({...a,difficulty:e.difficulty,deal:e.deal,screen:"play",total:t.total},t.round);case"next":if("wrong"===e.phase)return e.lives?o(e,t.round):{...e,screen:"lost"};if("right"!==e.phase)return e;return e.level===e.total?{...e,screen:"won"}:o({...e,level:e.level+1},t.round);case"phase":return{...e,phase:t.phase}}if("recall"!==e.phase)return e;switch(t.type){case"guess":{let s={...e,guess:t.corner};return null===t.corner||1===e.lives?s:i(s)}case"submit":return null===e.guess?e:i(e)}}let r=["easy","medium","hard"],l="axisrecall-progress",c="axisrecall-seen",d="axisrecall-muted",u={completedDifficulties:[],highScores:{}};function h(e,t){try{let s=localStorage.getItem(e);return s?JSON.parse(s):t}catch{return t}}function m(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}let p=()=>({...u,...h(l,{})});function f(e,t){let s=r[r.indexOf(e)-1];return!s||t.completedDifficulties.includes(s)}let g=`
bare minimum | touch grass | drink water | log off
left on... | left on read | left on seen | left on delivered
era check | flop era | villain era | nap era
aesthetics | dadcore | swampcore | soupcore
hits different | cold pizza | cold pillow | cold brew
it's giving | giving lamp | giving intern | giving wizard
core workout | big stretch | big sigh | big yawn
corporate | circle back | touch base | loop in
more corporate | low lift | big lift | forklift
meeting types | could be an email | could be a text | could be a nap
main character | main character | side character | background tree
energy audit | big dog energy | small dog energy | wet dog energy
rent free | rent free | sugar free | hands free
delulu | delulu | solulu | trululu
the audacity | the audacity | the capacity | the velocity
girl math | girl math | boy math | dog math
dinner discourse | fancy dinner | car dinner | goblin dinner
soft launch | soft launch | hard launch | rocket launch
let him | let him cook | let him nap | let him yap
who let | who let bro cook | who let bro drive | who let bro dj
sir | sir, a wendy's | sir, a library | sir, my car
unserious | deeply unserious | deeply confused | deeply asleep
mode | goblin mode | beast mode | airplane mode
plot | plot twist | plot armor | plot hole
red flags | red flag | beige flag | checkered flag
that's | that's wild | that's crazy | that's rough
be so for real | be for real | be so serious | be right back
hot takes | hot take | hot mess | hot dog
walks | silly walk | speed walk | long dog walk
not me | not me crying | not me clapping | not me napping
cat behavior | cat loaf | cat liquid | cat burrito
wi-fi names | get off my lan | pretty fly | loading zone
pov | pov: monday | pov: moss | pov: mosquito
just a | just a guy | just a lil guy | just a girl
the lore | deep lore | fake lore | family lore
guys | grill guy | lamp guy | sandwich guy
in this economy | in this economy | in this weather | in this outfit
hours | golden hour | lunch hour | rush hour
brain | brain blast | brain fog | brain freeze
side eye | side eye | side quest | side salad
a case of | the zoomies | the giggles | the hiccups
no thoughts | head empty | inbox empty | tank empty
chaotic good | chaotic good | chaotic evil | chaotic tuesday
living my | best life | worst life | shelf life
understood | the assignment | the mission | the vibe shift
ships | friendship | battleship | spaceship
no notes | no notes | no crumbs | no leftovers
bestie | bestie no | bestie yes | bestie why
un-words | unstoppable | unbothered | unavailable
fell off | fell off | fell asleep | fell for it
it is what it is | it is what it is | it was what it was | it be like that
lil treat | lil treat | lil nap | lil dance
airport dad | airport dad | grill dad | thermostat dad
emails | per my last email | hope this finds u | sent from my wii
weather small talk | hot enough 4 ya | looks like rain | we needed this
recipes | life story first | jump to recipe | salt to taste
the sequel | the sequel | the prequel | the reboot
sleepover | truth or dare | truth or nap | dare or snack
standing on | standing on biz | standing on lego | standing on line
your honor | he's just silly | he's just a cat | he's just tired
mother | mother | mothman | mother-in-law
cooked | i'm cooked | we're cooked | it's raw
npc dialogue | nice day for it | need something? | been a while
loading screens | almost there | hang tight | any minute now
updates | remind me later | remind me never | restart now
ceo of | ceo of naps | ceo of yapping | ceo of soup
bro thinks | he's him | he's on the team | he's batman
support animal | emotional | financial | caffeinated
canon | canon event | fanon event | cannon event
quiet | quiet quitting | quiet luxury | quiet chewing
`,y=`
ate | ate | ate that | ate that up
cap | cap | no cap | all cap
key | lowkey | highkey | hockey
bet | bet | say bet | bet bet
bruh spectrum | bruh | bro | brah
real | real | so real | too real
slay | slay | sleigh | sly
and i oop | oop | oops | oof
vibes | vibe | vibes | vibing
yap | yap | yep | yup
mid | mid | mild | mud
sus | sus | sush | suss
goat | goat | goats | gloat
meow | meow | mrow | mrrp
crying | crying | cry | trying
haha | haha | hahaha | hahahaha
lol | lol | lolol | loll
okay | ok | okay | okie
kay | k | kk | k.
hmm | hmm | hm | hmmm
dude | dude | duude | duuude
same | same | sane | some
him | i'm him | he's him | him?
word order | i can't even | even i can't | can i even
dog | doge | dodge | dog
cat | chat | cat | catch
chat | chat, is this real | is this real, chat | this is real, chat
yeet | yeet | yeeted | yote
glow | glow up | glow down | grow up
toasty | boasted | toasted | roasted
fine | i'm fine | it's fine | i'm fined
noodle | noodle | poodle | doodle
sock | sock | shock | stock
brunch | brunch | bunch | branch
crab | crab | crumb | carb
moth | moth | mouth | month
goose | goose | moose | loose
bean | bean | been | beans
bread | bread | beard | board
desert | dessert | desert | deserted
angel | angle | angel | ankle
waffle | waffle | baffle | raffle
llama | llama | lama | lambda
form | form | from | foam
toad | toad | toast | toaster
quiet | quiet | quite | quit
stressed | stressed | desserts | dressed
lasagna | lasagna | lasagne | lasaga
vine | vine | fine | line
pasta | pasta | paste | past
boop | boop | boops | bloop
snack | snack | snacc | snacks
lemon | lemon | lemons | melon
ship | ship it | skip it | shrimp it
nacho | nacho | macho | gazpacho
final file names | final | final_v2 | final_final
passwords | password | password1 | passw0rd
wi-fi | wi-fi | hi-fi | sci-fi
sent | sent | scent | send
queue | queue | cue | q
there | their | there | they're
your | your | you're | yore
weird | weird | wired | word
lose | lose | loose | louse
definitely | definitely | defiantly | definately
espresso | espresso | expresso | express
bath | bath | math | moth bath
burrito | burrito | burro | burrata
sleep | sleep | sheep | steep
boots | boots | boost | books
gif | gif | jif | giff
alarms | 7:05 | 7:15 | 7:50
`;function b(e,t){return e.trim().split("\n").map((e,s)=>{let[a,o,i,n]=e.split("|").map(e=>e.trim());return{id:`${t}-${s}`,title:a,words:[o,i,n]}})}let w={easy:b(`
the vibe | aura | swagger | drip
group chat roles | the planner | the joker | the late one
midnight snacks | cereal | pickles | cold pizza
personality types | golden retriever | black cat | raccoon
sunday night | homework | laundry | one more ep
things in the junk drawer | batteries | mystery key | soy sauce
airport behavior | $19 sandwich | floor nap | gate change
main quests | hydrate | reply to mom | go outside
excuses | traffic | the wind | my dog
the fridge | oat milk | hot sauce | mystery tub
certified classics | yeet | bruh | oof
fits | jorts | crocs | tiny sunglasses
beverages | iced coffee | water, allegedly | pickle juice
red flags | no bookshelf | light mode | claps on landing
green flags | tips well | has a plant | owns a drill
texting styles | thumbs up | voice memo | seen
hobbies | sourdough | birdwatching | yapping
the party | playlist | chips | balloons
pet peeves | slow wi-fi | loud chewing | wet socks
sports | pickleball | parkour | dodgeball
small pets | gecko | roomba | sourdough jar
brain contents | static | theme song | one goose
desk setup | 9 mugs | tiny cactus | rgb
day out | mini golf | tacos | escape room
zoo favorites | capybara | moo deng | red panda
car stuff | aux | crumbs | check engine
wedding | giant cake | cha cha slide | uncle gary
camping | bug spray | hot dog | bear?
gym class | kickball | jump rope | big parachute
office lore | the microwave | kevin | reply all
snack tier list | takis | grapes | string cheese
cryptids | mothman | bigfoot | nessie
low effort dinner | toast | nuggets | more toast?
house party | dog | kitchen | karaoke
phone battery | 100% | 4% | borrowed charger
sleep schedule | nope | nap | 4 a.m.
villain origin | group project | paper straws | printer
bird rankings | pigeon | goose | that one owl
the group trip | spreadsheet | sunscreen | matching hats
old internet | dial-up | away message | top 8
cheese board | brie | grapes | fancy cracker
retail therapy | candle | tiny lamp | big lamp
space | moon | black hole | gary the alien
pasta shapes | bowtie | rigatoni | little ears
kitchen gear | air fryer | the good knife | wok
the weather | hoodie | too humid | fake spring
plot devices | evil twin | amnesia | prophecy
board game night | rules lawyer | table flip | snacks
toddler energy | sticky | why? | no shoes
dinosaurs | t. rex | stego | chicken
moods | sleepy | cozy | goofy
bodega order | bacon egg | arizona tea | the cat
music taste | sad banjo | hyperpop | shrek 2
long weekend | brunch | ikea | nap trap
haunted objects | doll | clown lamp | old ipad
power moves | firm nod | no notes | leaving early
soup season | ramen | pho | big ladle
gardening | basil | dirt | one tomato
pirate stuff | parrot | treasure | scurvy
beach day | sand | seagull | stolen fries
wizard stuff | orb | staff | huge sleeves
medieval jobs | jester | bard | guy with goose
diner | pancakes | booth | endless coffee
frog facts | round | damp | unbothered
crafts | glitter | hot glue | yarn hoard
the commute | podcast | elbow | wrong train
plants | monstera | cactus | fake one
photo dump | blurry dinner | dog | sunset #47
breakfast | bagel | leftovers | waffles
bath time | bubbles | duck | pruney fingers
`,"easy"),medium:b(g,"medium"),hard:b(y,"hard")},v={easy:{rounds:10,showMs:[5500,3e3],spinMs:[2600,4e3],degrees:[100,540],vary:[80,180],tumbleFrom:1/0},medium:{rounds:15,showMs:[4500,2400],spinMs:[3e3,4600],degrees:[240,800],vary:[120,300],tumbleFrom:13},hard:{rounds:20,showMs:[3800,1800],spinMs:[3300,5200],degrees:[400,1080],vary:[180,360],tumbleFrom:8}};function k(e,t){var s;let a,o,i,n,r=v[e],l=((t-1)/(r.rounds-1))**1.4,d=([e,t])=>e+(t-e)*l,u=(a=w[s=e],o=h(c,[]),(i=a.filter(e=>!o.includes(e.id))).length||(o=o.filter(e=>!e.startsWith(s)),i=a),n=i[Math.floor(Math.random()*i.length)],m(c,[...o,n.id]),n);return{title:u.title,words:function(e){let t=[...e];for(let e=t.length-1;e>0;e--){let s=Math.floor(Math.random()*(e+1));[t[e],t[s]]=[t[s],t[e]]}return t}(u.words),ask:u.words[Math.floor(3*Math.random())],showMs:d(r.showMs),spinMs:d(r.spinMs),degrees:(d(r.degrees)+Math.random()*d(r.vary))*(.5>Math.random()?-1:1),tumbles:t>=r.tumbleFrom?t>15?2:1:0}}var x=e.i(68225);let j=({children:e})=>(0,t.jsx)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0,children:e}),M=()=>(0,t.jsx)(j,{children:(0,t.jsx)("path",{d:"M8 5v14M16 5v14"})}),N=()=>(0,t.jsx)(j,{children:(0,t.jsx)("path",{d:"M6 6l12 12M18 6 6 18"})}),z=()=>(0,t.jsx)(j,{children:(0,t.jsx)("path",{d:"M6 11h12v9H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11"})}),E=()=>(0,t.jsx)(j,{children:(0,t.jsx)("path",{d:"M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"})}),T=()=>(0,t.jsx)(j,{children:(0,t.jsx)("path",{d:"M4 9.5v5h3.5L12 19V5L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"})});function C(e){let a=(0,s.useRef)(null);return(0,s.useEffect)(()=>{let e=a.current;return e?.showModal(),()=>e?.close()},[]),(0,t.jsxs)("dialog",{ref:a,className:"sheet","aria-label":e.title,onCancel:e=>e.preventDefault(),children:[(0,t.jsx)("h2",{children:e.title}),(0,t.jsx)("p",{children:e.note}),e.children]})}let q={easy:{name:"Easy",line:"Three words, nothing alike."},medium:{name:"Medium",line:"Phrases that love to blur together."},hard:{name:"Hard",line:"Near-identical words, in 3D. Sorry."}},S=["Locked in.","Clean.","No notes.","Too easy.","Certified."],L=["So close.","The triangle won.","Nope.","It was right there."];function R(){let[o,i]=(0,s.useReducer)(n,a),[c,g]=(0,s.useState)(null),[y,b]=(0,s.useState)(u),[w,j]=(0,s.useState)(!1),[R,$]=(0,s.useState)(!1),[A,P]=(0,s.useState)(!1),[F,O]=(0,s.useState)(null),B=(0,s.useRef)(null),D=(0,s.useRef)(null),V=(0,s.useRef)([]),W=(0,s.useRef)(null),I=(0,s.useRef)(null),Y=(0,s.useRef)(null),G=(0,s.useRef)(!1),{screen:H,difficulty:J,phase:K,round:Q,deal:U,guess:X}=o,_="play"===H,Z=_&&"recall"===K,ee=1===o.lives,et=Q?.ask??"",es=f(J,y);(0,s.useEffect)(()=>{let t=null,s=!1;return e.A(64961).then(({Stage:e})=>{!s&&B.current&&D.current&&((t=new e(B.current,D.current)).pills=V.current,g(t))}),()=>{s=!0,t?.dispose()}},[]),(0,s.useEffect)(()=>{let e=p(),t=h(d,!1);x.sound.setMuted(t),b(e),j(t);let s=r.findLast(t=>f(t,e));s&&i({type:"difficulty",difficulty:s})},[]),(0,s.useEffect)(()=>{document.documentElement.dataset.theme=J,c?.setTheme(J)},[c,J]),(0,s.useEffect)(()=>{c&&(c.paused=R),R&&x.sound.spin(0)},[c,R]),(0,s.useEffect)(()=>{c&&(c.idle=!_)},[c,_]);let ea=(0,s.useCallback)(()=>{let e="right"===K?o.level+1:o.level;i({type:"next",round:e>o.total||!o.lives?null:k(J,e)})},[J,o.level,o.total,o.lives,K]),eo=[0,1,2].map(e=>{let t=Q?.words[e],s="right"===K||"wrong"===K,a="hidden";return _?"show"===K?a="show":Z?a=X===e?"filled":"empty":s&&t===et?a="right":s&&(a=X===e?"wrong":"show"):a="hidden",{state:a,shown:"filled"===a?et:Z?"":t}});(0,s.useLayoutEffect)(()=>{c&&(c.setWords(eo.map(({state:e,shown:t},s)=>({text:t??"",state:F&&"filled"===e?"empty":e,over:F?.over===s}))),c.widths=V.current.map(e=>e?.firstElementChild?.offsetWidth??0))}),(0,s.useEffect)(()=>{if(!c||!_||!Q)return;let e=e=>()=>i({type:"phase",phase:e});switch(K){case"settle":return c.settle(650,e("show"));case"show":return c.run(Q.showMs,e("spin"),e=>{I.current?.style.setProperty("--left",String(1-e))});case"spin":{x.sound.hide();let t=c.run(320,()=>{t=c.spin(Q.degrees,Q.tumbles,Q.spinMs,()=>{x.sound.land(),e("recall")()})});return()=>t()}case"right":return x.sound.correct(),c.celebrate(),c.run(1e3,ea);case"wrong":x.sound.wrong(),c.fail()}},[c,_,K,U,Q,ea]),(0,s.useEffect)(()=>{("won"===H||"lost"===H)&&(P(function(e,t,s){let{completedDifficulties:a,highScores:o}=p(),i=t>(o[e]??0);return m(l,{completedDifficulties:s&&!a.includes(e)?[...a,e]:a,highScores:i?{...o,[e]:t}:o}),i}(J,o.score,"won"===H)),b(p()),"won"===H&&(x.sound.win(),c?.celebrate(!0)))},[H,J,o.score,c]),(0,s.useEffect)(()=>{if(!_)return;let e=()=>document.hidden&&$(!0),t=e=>{"Escape"===e.key&&$(e=>!e)};return document.addEventListener("visibilitychange",e),window.addEventListener("keydown",t),()=>{document.removeEventListener("visibilitychange",e),window.removeEventListener("keydown",t)}},[_]),(0,s.useEffect)(()=>()=>Y.current?.(),[K,R]);let ei=e=>{x.sound.unlock(),x.sound.pick(),$(!1),i({type:"start",round:k(e,1),total:v[e].rounds})},en=()=>{$(!1),i({type:"menu"})},er=()=>{x.sound.unlock(),x.sound.setMuted(!w),m(d,!w),j(!w)},el=e=>{x.sound.place(),c?.knock(e),i({type:"guess",corner:e})},ec=e=>{if(!Z||!c||e.button||!e.isPrimary)return;Y.current?.(),G.current=!1;let{pointerId:t,clientX:s,clientY:a}=e,o=!1,n=-1,r=e=>{if(e.pointerId!==t)return;let{clientX:i,clientY:r}=e;if(!o){if(8>Math.hypot(i-s,r-a))return;o=!0,x.sound.pick(),O({over:n})}W.current?.style.setProperty("transform",`translate3d(${i}px,${r}px,0)`);let l=c.corners.map(e=>Math.hypot(e.x-i,e.y-r)),d=l.indexOf(Math.min(...l)),u=l[d]<80*c.unit?d:-1;u!==n&&O({over:n=u})},l=()=>{window.removeEventListener("pointermove",r),window.removeEventListener("pointerup",d),window.removeEventListener("pointercancel",l),Y.current=null,O(null)},d=e=>{e.pointerId!==t||(l(),o&&(G.current=!0,setTimeout(()=>G.current=!1,50),n>=0?el(n):i({type:"guess",corner:null})))};window.addEventListener("pointermove",r),window.addEventListener("pointerup",d),window.addEventListener("pointercancel",l),Y.current=l,W.current?.style.setProperty("transform",`translate3d(${s}px,${a}px,0)`)},ed=Math.max(...(Q?.words??[""]).flatMap(e=>e.split(/[\s-]/).map(e=>e.length)),1),eu=null!==X,eh="show"===K?"Memorize these":"spin"===K?"Follow the corners":"recall"===K?eu?"Last life. You sure?":ee?"Last life. Where was this?":"Where was this?":"right"===K?S[U%S.length]:"wrong"===K?L[U%L.length]:`Round ${o.level}`;return(0,t.jsxs)("div",{className:"app","data-screen":H,"data-phase":K,style:{"--longest":ed},children:[(0,t.jsx)("canvas",{ref:B,className:"stage","aria-hidden":!0}),(0,t.jsxs)("header",{className:"hud",hidden:"menu"===H,children:[(0,t.jsx)("div",{className:"track",role:"img","aria-label":`Round ${o.level} of ${o.total}`,children:Array.from({length:o.total},(e,s)=>(0,t.jsx)("i",{"data-on":s<o.level-1||s===o.level-1&&"right"===K||void 0,"data-now":s===o.level-1||void 0},s))}),(0,t.jsxs)("div",{className:"stats",children:[(0,t.jsx)("span",{className:"lives",role:"img","aria-label":`${o.lives} lives left`,children:Array.from({length:3},(e,s)=>(0,t.jsx)("svg",{viewBox:"0 0 24 22","data-gone":s>=o.lives||void 0,children:(0,t.jsx)("path",{d:"M12 2.5 22 20H2Z"})},s))}),(0,t.jsx)("output",{className:"score","aria-label":"Score",children:o.score},o.score),(0,t.jsx)("button",{className:"icon",onClick:()=>$(!0),"aria-label":"Pause",children:(0,t.jsx)(M,{})})]})]}),"menu"===H&&(0,t.jsxs)("header",{className:"masthead",children:[(0,t.jsxs)("h1",{children:["Axis",(0,t.jsx)("br",{}),"Recall"]}),(0,t.jsx)("button",{className:"icon",onClick:er,"aria-label":w?"Turn sound on":"Turn sound off",children:w?(0,t.jsx)(T,{}):(0,t.jsx)(E,{})})]}),(0,t.jsx)("div",{ref:D,className:"area"}),(0,t.jsx)("div",{className:"pills","data-solid":c?.webgl||void 0,hidden:!_,children:eo.map(({state:e,shown:s},a)=>(0,t.jsx)("button",{ref:e=>{V.current[a]=e},className:"pill","data-state":e,"data-over":F?.over===a||void 0,"data-lifted":F&&"filled"===e||void 0,disabled:!Z,onPointerDown:"filled"===e?ec:void 0,onClick:()=>{Z&&!G.current&&el(a)},"aria-label":Z?`Corner ${a+1}: ${s||"empty"}`:s,children:(0,t.jsx)("span",{className:"face",children:s})},a))}),"menu"===H?(0,t.jsxs)("main",{className:"dock menu",children:[(0,t.jsx)("div",{className:"picker",role:"radiogroup","aria-label":"Difficulty",children:r.map(e=>{let s=f(e,y);return(0,t.jsxs)("button",{role:"radio","aria-checked":e===J,"aria-label":s?q[e].name:`${q[e].name}, locked`,onClick:()=>{x.sound.unlock(),x.sound.pick(),i({type:"difficulty",difficulty:e})},children:[q[e].name,!s&&(0,t.jsx)(z,{})]},e)})}),(0,t.jsxs)("p",{className:"about",children:[(0,t.jsx)("b",{children:q[J].line}),(0,t.jsxs)("span",{children:[v[J].rounds," rounds",y.highScores[J]?`, your best is ${y.highScores[J]}`:", 3 lives"]})]}),(0,t.jsx)("button",{className:"cta",disabled:!es||!c,onClick:()=>ei(J),children:es?"Play":`Beat ${q[r[r.indexOf(J)-1]].name} to unlock`}),(0,t.jsx)("p",{className:"how",children:"Memorize. Follow the spin. Place the word."})]}):(0,t.jsxs)("main",{className:"dock",children:[(0,t.jsxs)("div",{className:"prompt",children:[(0,t.jsx)("p",{className:"caption",children:Q?.title}),(0,t.jsx)("p",{className:"status","aria-live":"polite",style:{"--chars":eh.length},children:eh},eh)]}),(0,t.jsxs)("div",{className:"controls",children:["show"===K&&(0,t.jsx)("div",{className:"timer",ref:I,"aria-hidden":!0}),Z&&!eu&&(0,t.jsx)("div",{className:"tile","data-lifted":!!F||void 0,onPointerDown:ec,children:et}),Z&&eu&&(0,t.jsx)("button",{className:"cta",onClick:()=>i({type:"submit"}),children:"Lock it in"}),"wrong"===K&&_&&(0,t.jsx)("button",{className:"cta",onClick:ea,autoFocus:!0,children:o.lives?"Run it back":"See the damage"})]})]}),(0,t.jsx)("div",{ref:W,className:"ghost","data-on":!!F||void 0,"aria-hidden":!0,children:(0,t.jsx)("span",{children:et})}),_&&R&&(0,t.jsxs)(C,{title:"Paused",note:`Round ${o.level} of ${o.total}`,children:[(0,t.jsx)("button",{className:"cta",onClick:()=>$(!1),autoFocus:!0,children:"Resume"}),(0,t.jsxs)("div",{className:"row",children:[(0,t.jsxs)("button",{className:"plain",onClick:er,children:[w?(0,t.jsx)(T,{}):(0,t.jsx)(E,{}),w?"Sound off":"Sound on"]}),(0,t.jsxs)("button",{className:"plain",onClick:en,children:[(0,t.jsx)(N,{}),"Quit run"]})]})]}),("won"===H||"lost"===H)&&(0,t.jsxs)(C,{title:"won"===H?`${q[J].name}: cooked.`:"You got spun.",note:"won"===H?3===o.lives?"Not one miss. Frankly suspicious.":"Every round cleared.":`You made it to round ${o.level} of ${o.total}.`,children:[(0,t.jsxs)("p",{className:"final",children:[(0,t.jsx)("strong",{children:o.score}),(0,t.jsx)("span",{children:A?"New best":`Best ${y.highScores[J]??0}`})]}),"won"===H&&"hard"!==J?(0,t.jsxs)("button",{className:"cta",autoFocus:!0,onClick:()=>{let e=r[r.indexOf(J)+1];i({type:"difficulty",difficulty:e}),ei(e)},children:["Play"," ",q[r[r.indexOf(J)+1]].name]}):(0,t.jsx)("button",{className:"cta",autoFocus:!0,onClick:()=>ei(J),children:"Go again"}),(0,t.jsx)("button",{className:"plain",onClick:en,children:"Menu"})]})]})}e.s(["default",()=>R],41341)},64961,e=>{e.v(t=>Promise.all(["static/chunks/134677c80282ab91.js"].map(t=>e.l(t))).then(()=>t(24721)))}]);