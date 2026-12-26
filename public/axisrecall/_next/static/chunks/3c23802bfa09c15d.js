(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,68225,e=>{"use strict";let t=new class{muted=!1;ctx;out;wind;unlock(){"undefined"!=typeof AudioContext&&(this.ctx||(this.ctx=new AudioContext,this.out=this.ctx.createGain(),this.out.gain.value=.5*!this.muted,this.out.connect(this.ctx.destination),this.wind=this.makeWind(this.ctx,this.out)),"running"!==this.ctx.state&&this.ctx.resume())}setMuted(e){this.muted=e,this.ctx&&this.out?.gain.setTargetAtTime(.5*!e,this.ctx.currentTime,.02)}spin(e){if(!this.ctx||!this.wind)return;let t=this.ctx.currentTime;this.wind.gain.gain.setTargetAtTime(.35*e,t,.04),this.wind.filter.frequency.setTargetAtTime(180+1500*e,t,.04)}pick(){this.note(660,.07,"triangle",.18)}place(){this.note(330,.12,"sine",.4,0,180),this.note(990,.05,"triangle",.1),this.buzz(8)}hide(){[520,440,350].forEach((e,t)=>this.note(e,.12,"sine",.2,.05*t))}land(){this.note(140,.22,"sine",.5,0,60),this.buzz(15)}correct(){[523,659,784,1175].forEach((e,t)=>this.note(e,.32,"triangle",.2,.065*t)),this.buzz([12,40,20])}wrong(){this.note(196,.3,"sawtooth",.14,0,130),this.note(185,.45,"square",.07,.14,90),this.buzz([60,40,60])}win(){[392,523,659,784,1047,1319,1568].forEach((e,t)=>this.note(e,.5,"triangle",.18,.09*t))}buzz(e){this.muted||navigator.vibrate?.(e)}note(e,t,a,s,i=0,r=e){if(!this.ctx||!this.out)return;let n=this.ctx.currentTime+i,o=this.ctx.createOscillator(),l=this.ctx.createGain();o.type=a,o.frequency.setValueAtTime(e,n),o.frequency.exponentialRampToValueAtTime(r,n+t),l.gain.setValueAtTime(0,n),l.gain.linearRampToValueAtTime(s,n+.008),l.gain.exponentialRampToValueAtTime(1e-4,n+t),o.connect(l).connect(this.out),o.start(n),o.stop(n+t+.02)}makeWind(e,t){let a=e.createBuffer(1,2*e.sampleRate,e.sampleRate),s=a.getChannelData(0);for(let e=0;e<s.length;e++)s[e]=2*Math.random()-1;let i=e.createBufferSource();i.buffer=a,i.loop=!0;let r=e.createBiquadFilter();r.type="bandpass",r.Q.value=1.4;let n=e.createGain();return n.gain.value=0,i.connect(r).connect(n).connect(t),i.start(),{gain:n,filter:r}}};e.s(["sound",0,t])},41341,e=>{"use strict";var t=e.i(43476),a=e.i(71645);let s=[null,null,null],i={screen:"menu",difficulty:"easy",deal:0,level:1,total:10,score:0,lives:3,phase:"settle",round:null,placed:s,held:null};function r(e,t){return{...e,round:t,deal:e.deal+1,phase:"settle",placed:s,held:null}}function n(e,t){switch(t.type){case"menu":return{...i,difficulty:e.difficulty,deal:e.deal};case"difficulty":return{...e,difficulty:t.difficulty};case"start":return r({...i,difficulty:e.difficulty,deal:e.deal,screen:"play",total:t.total},t.round);case"next":if("wrong"===e.phase)return e.lives?r(e,t.round):{...e,screen:"lost"};if("right"!==e.phase)return e;return e.level===e.total?{...e,screen:"won"}:r({...e,level:e.level+1},t.round);case"phase":return{...e,phase:t.phase,held:"recall"===t.phase?e.round.tray[0]:null}}if("recall"!==e.phase)return e;switch(t.type){case"hold":return{...e,held:t.word};case"place":var a,s;let n,o,l,d;return a=t.word,s=t.corner,o=(n=[...e.placed]).indexOf(a),l=n[s],o>=0&&(n[o]=l),n[s]=a,1===(d=e.round.tray.filter(e=>!n.includes(e))).length&&o<0&&!l&&(n[n.indexOf(null)]=d[0],d=[]),{...e,placed:n,held:d[0]??null};case"unplace":return{...e,placed:e.placed.map(e=>e===t.word?null:e),held:t.word};case"submit":{if(e.placed.includes(null))return e;let t=e.placed.every((t,a)=>t===e.round.words[a]);return{...e,held:null,phase:t?"right":"wrong",score:t?e.score+100:Math.max(0,e.score-50),lives:t?e.lives:e.lives-1}}}}let o=["easy","medium","hard"],l="axisrecall-progress",d="axisrecall-seen",c="axisrecall-muted",u={completedDifficulties:[],highScores:{}};function h(e,t){try{let a=localStorage.getItem(e);return a?JSON.parse(a):t}catch{return t}}function p(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}let m=()=>({...u,...h(l,{})});function f(e,t){let a=o[o.indexOf(e)-1];return!a||t.completedDifficulties.includes(a)}let g=`
bare minimum | touch grass | drink water | log off
left on... | left on read | left on seen | left on delivered
era check | flop era | villain era | nap era
aesthetics | dadcore | swampcore | corncore
hits different | cold pizza | cold pillow | cold brew
it's giving | giving lamp | giving intern | giving tax fraud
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
dinner discourse | girl dinner | boy dinner | goblin dinner
soft launch | soft launch | hard launch | rocket launch
let him | let him cook | let him nap | let him yap
who let | who let bro cook | who let bro drive | who let bro dj
sir | sir, a wendy's | sir, a library | sir, my car
unserious | deeply unserious | deeply unwell | deeply asleep
mode | goblin mode | beast mode | airplane mode
plot | plot twist | plot armor | plot hole
red flags | red flag | beige flag | checkered flag
that's | that's wild | that's crazy | that's rough
be so for real | be for real | be so serious | be right back
hot takes | hot take | hot mess | hot dog
walks | hot girl walk | sad boy walk | long dog walk
not me | not me crying | not me clapping | not me napping
cat behavior | cat loaf | cat liquid | cat burrito
wi-fi names | get off my lan | pretty fly | fbi van 3
pov | pov: monday | pov: moss | pov: mosquito
just a | just a guy | just a lil guy | just a girl
the lore | deep lore | fake lore | family lore
guys | wife guy | lamp guy | sandwich guy
in this economy | in this economy | in this weather | in this outfit
hours | sad girl hours | happy hour | rush hour
brain rot | brain rot | brain fog | brain freeze
side eye | side eye | side quest | side salad
the ick | the ick | the itch | the itis
no thoughts | head empty | inbox empty | tank empty
chaotic good | chaotic good | chaotic evil | chaotic tuesday
living my | best life | worst life | shelf life
understood | the assignment | the mission | the vibe shift
situations | situationship | friendship | battleship
no notes | no notes | no crumbs | no survivors
bestie | bestie no | bestie yes | bestie why
unhinged | unhinged | unbothered | unemployed
fell off | fell off | fell asleep | fell for it
it is what it is | it is what it is | it was what it was | it be like that
lil treat | lil treat | lil nap | lil crime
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
crying | crying | cry | crine
haha | haha | hahaha | hahahaha
lol | lol | lolol | loll
okay | ok | okay | okie
k | k | kk | k.
hmm | hmm | hm | hmmm
dude | dude | duude | duuude
same | same | sane | some
him | i'm him | he's him | him?
word order | i can't even | even i can't | can i even
dog | doge | dodge | dog
cat | chat | cat | chad
chat | chat, is this real | is this real, chat | this is real, chat
yeet | yeet | yeeted | yote
glow | glow up | glow down | grow up
ghost | ghosted | toasted | roasted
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
wine | wine | whine | wino
pasta | pasta | paste | past
bonk | bonk | honk | boink
snack | snack | snacc | snacks
grape | grape | gripe | drape
ship | ship it | skip it | shrimp it
nacho | nacho | macho | gazpacho
final file names | final | final_v2 | final_final
passwords | password | password1 | passw0rd
wifi | wifi | wife | wifey
sent | sent | scent | send
queue | queue | cue | q
there | their | there | they're
your | your | you're | yore
weird | weird | wired | wiled
lose | lose | loose | louse
definitely | definitely | defiantly | definately
espresso | espresso | expresso | express
bath | bath | math | moth bath
burrito | burrito | burro | bandito
sleep | sleep | sheep | steep
boots | boots | boost | books
gif | gif | jif | giff
alarms | 7:05 | 7:15 | 7:50
`;function b(e,t){return e.trim().split("\n").map((e,a)=>{let[s,i,r,n]=e.split("|").map(e=>e.trim());return{id:`${t}-${a}`,title:s,words:[i,r,n]}})}let w={easy:b(`
the vibe | aura | rizz | drip
group chat roles | the planner | the lurker | the menace
3 a.m. menu | cereal | shame | cold pizza
personality types | golden retriever | black cat | raccoon
sunday scaries | dread | laundry | one more ep
things in the junk drawer | batteries | mystery key | soy sauce
airport behavior | $19 sandwich | floor nap | gate change
main quests | hydrate | reply to mom | go outside
excuses | traffic | mercury | my dog
the fridge | oat milk | hot sauce | regret
certified classics | yeet | bruh | oof
fits | jorts | crocs | tiny sunglasses
beverages | iced coffee | water, allegedly | mystery punch
red flags | no bookshelf | light mode | claps on landing
green flags | tips well | has a plant | owns a drill
texting styles | thumbs up | voice memo | seen
hobbies | sourdough | lurking | yapping
the function | aux cord | chips | corner guy
ick list | baby talk | loud chewing | vests
sports | pickleball | parkour | doomscroll
small pets | gecko | roomba | sourdough jar
brain contents | static | theme song | one goose
desk setup | 9 mugs | dead succulent | rgb
first date | mini golf | tapas | escape room
zoo favorites | capybara | moo deng | red panda
car stuff | aux | crumbs | check engine
wedding | open bar | cha cha slide | uncle gary
camping | bug spray | hot dog | bear?
gym people | grunter | mirror guy | treadmill walker
office lore | the microwave | kevin | reply all
snack tier list | takis | grapes | string cheese
cryptids | mothman | bigfoot | my landlord
low effort dinner | toast | girl dinner | vibes
house party | dog | kitchen | irish exit
phone battery | 100% | 4% | borrowed charger
sleep schedule | nope | nap | 4 a.m.
villain origin | group project | paper straws | printer
bird rankings | pigeon | goose | that one owl
the group trip | spreadsheet | sunburn | silence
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
moods | feral | cozy | unwell
bodega order | bacon egg | arizona tea | the cat
music taste | sad banjo | hyperpop | shrek 2
long weekend | brunch | ikea | nap trap
haunted objects | doll | clown lamp | old ipad
power moves | firm nod | no notes | leaving early
soup season | ramen | pho | big ladle
gardening | basil | dirt | false hope
pirate stuff | parrot | treasure | scurvy
beach day | sand | seagull | stolen fries
wizard stuff | orb | staff | huge sleeves
medieval jobs | jester | bard | guy with goose
diner | pancakes | booth | endless coffee
frog facts | round | damp | unbothered
crafts | glitter | hot glue | yarn hoard
the commute | podcast | elbow | wrong train
plants | monstera | cactus | fake one
photo dump | blurry dinner | dog | feet by pool
breakfast | bagel | leftovers | denial
bath time | bubbles | duck | existential
`,"easy"),medium:b(g,"medium"),hard:b(y,"hard")},v={easy:{rounds:10,showMs:[3600,2300],spinMs:[2400,3600],degrees:[180,640],tumbleFrom:1/0},medium:{rounds:15,showMs:[3600,2100],spinMs:[2700,4400],degrees:[270,800],tumbleFrom:13},hard:{rounds:20,showMs:[3400,1700],spinMs:[3e3,5400],degrees:[360,1e3],tumbleFrom:8}};function k(e){let t=[...e];for(let e=t.length-1;e>0;e--){let a=Math.floor(Math.random()*(e+1));[t[e],t[a]]=[t[a],t[e]]}return t}function x(e,t){var a;let s,i,r,n,o=v[e],l=(t-1)/(o.rounds-1),c=([e,t])=>e+(t-e)*l,u=(s=w[a=e],i=h(d,[]),(r=s.filter(e=>!i.includes(e.id))).length||(i=i.filter(e=>!e.startsWith(a)),r=s),n=r[Math.floor(Math.random()*r.length)],p(d,[...i,n.id]),n);return{title:u.title,words:k(u.words),tray:k(u.words),showMs:c(o.showMs),spinMs:c(o.spinMs),degrees:(c(o.degrees)+360*Math.random())*(.5>Math.random()?-1:1),tumbles:t>=o.tumbleFrom?t>15?2:1:0}}var j=e.i(68225);let M=({children:e})=>(0,t.jsx)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0,children:e}),N=()=>(0,t.jsx)(M,{children:(0,t.jsx)("path",{d:"M8 5v14M16 5v14"})}),z=()=>(0,t.jsx)(M,{children:(0,t.jsx)("path",{d:"M6 6l12 12M18 6 6 18"})}),T=()=>(0,t.jsx)(M,{children:(0,t.jsx)("path",{d:"M6 11h12v9H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11"})}),E=()=>(0,t.jsx)(M,{children:(0,t.jsx)("path",{d:"M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"})}),C=()=>(0,t.jsx)(M,{children:(0,t.jsx)("path",{d:"M4 9.5v5h3.5L12 19V5L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"})});function q(e){let s=(0,a.useRef)(null);return(0,a.useEffect)(()=>{let e=s.current;return e?.showModal(),()=>e?.close()},[]),(0,t.jsxs)("dialog",{ref:s,className:"sheet","aria-label":e.title,onCancel:e=>e.preventDefault(),children:[(0,t.jsx)("h2",{children:e.title}),(0,t.jsx)("p",{children:e.note}),e.children]})}let S={easy:{name:"Easy",line:"Three words, nothing alike."},medium:{name:"Medium",line:"Phrases that love to blur together."},hard:{name:"Hard",line:"Near-identical words, in 3D. Sorry."}},$=["Locked in.","Clean.","No notes.","Too easy.","Certified."],R=["So close.","The triangle won.","Nope.","It was right there."];function L(){let[s,r]=(0,a.useReducer)(n,i),[d,g]=(0,a.useState)(null),[y,b]=(0,a.useState)(u),[w,k]=(0,a.useState)(!1),[M,L]=(0,a.useState)(!1),[A,P]=(0,a.useState)(!1),[F,O]=(0,a.useState)(null),B=(0,a.useRef)(null),D=(0,a.useRef)(null),V=(0,a.useRef)([]),I=(0,a.useRef)(null),W=(0,a.useRef)(null),G=(0,a.useRef)(null),H=(0,a.useRef)(!1),{screen:Y,difficulty:J,phase:K,round:Q,deal:U,placed:X,held:_}=s,Z="play"===Y,ee=Z&&"recall"===K,et=f(J,y);(0,a.useEffect)(()=>{let t=null,a=!1;return e.A(64961).then(({Stage:e})=>{!a&&B.current&&D.current&&((t=new e(B.current,D.current)).pills=V.current,g(t))}),()=>{a=!0,t?.dispose()}},[]),(0,a.useEffect)(()=>{let e=m(),t=h(c,!1);j.sound.setMuted(t),b(e),k(t);let a=o.findLast(t=>f(t,e));a&&r({type:"difficulty",difficulty:a})},[]),(0,a.useEffect)(()=>{document.documentElement.dataset.theme=J,d?.setTheme(J)},[d,J]),(0,a.useEffect)(()=>{d&&(d.paused=M),M&&j.sound.spin(0)},[d,M]),(0,a.useEffect)(()=>{d&&(d.idle=!Z)},[d,Z]);let ea=(0,a.useCallback)(()=>{let e="right"===K?s.level+1:s.level;r({type:"next",round:e>s.total||!s.lives?null:x(J,e)})},[J,s.level,s.total,s.lives,K]);(0,a.useEffect)(()=>{if(!d||!Z||!Q)return;let e=e=>()=>r({type:"phase",phase:e});switch(K){case"settle":return d.settle(650,e("show"));case"show":return d.run(Q.showMs,e("spin"),e=>{W.current?.style.setProperty("--left",String(1-e))});case"spin":{j.sound.hide();let t=d.run(320,()=>{t=d.spin(Q.degrees,Q.tumbles,Q.spinMs,()=>{j.sound.land(),e("recall")()})});return()=>t()}case"right":return j.sound.correct(),d.celebrate(),d.run(1250,ea);case"wrong":j.sound.wrong(),d.fail()}},[d,Z,K,U,Q,ea]),(0,a.useEffect)(()=>{("won"===Y||"lost"===Y)&&(P(function(e,t,a){let{completedDifficulties:s,highScores:i}=m(),r=t>(i[e]??0);return p(l,{completedDifficulties:a&&!s.includes(e)?[...s,e]:s,highScores:r?{...i,[e]:t}:i}),r}(J,s.score,"won"===Y)),b(m()),"won"===Y&&(j.sound.win(),d?.celebrate(!0)))},[Y,J,s.score,d]),(0,a.useEffect)(()=>{if(!Z)return;let e=()=>document.hidden&&L(!0),t=e=>{"Escape"===e.key&&L(e=>!e)};return document.addEventListener("visibilitychange",e),window.addEventListener("keydown",t),()=>{document.removeEventListener("visibilitychange",e),window.removeEventListener("keydown",t)}},[Z]),(0,a.useEffect)(()=>()=>G.current?.(),[K,M]);let es=e=>{j.sound.unlock(),j.sound.pick(),L(!1),r({type:"start",round:x(e,1),total:v[e].rounds})},ei=()=>{L(!1),r({type:"menu"})},er=()=>{j.sound.unlock(),j.sound.setMuted(!w),p(c,!w),k(!w)},en=(e,t)=>{j.sound.place(),r({type:"place",word:e,corner:t})},eo=(e,t)=>{if(!ee||!t||!d||e.button||!e.isPrimary)return;G.current?.(),H.current=!1;let{pointerId:a,clientX:s,clientY:i}=e,n=!1,o=-1,l=e=>{if(e.pointerId!==a)return;let{clientX:r,clientY:l}=e;if(!n){if(8>Math.hypot(r-s,l-i))return;n=!0,j.sound.pick(),O({word:t,over:o})}I.current?.style.setProperty("transform",`translate3d(${r}px,${l}px,0)`);let c=d.corners.map(e=>Math.hypot(e.x-r,e.y-l)),u=c.indexOf(Math.min(...c)),h=c[u]<105?u:-1;h!==o&&O({word:t,over:o=h})},c=()=>{window.removeEventListener("pointermove",l),window.removeEventListener("pointerup",u),window.removeEventListener("pointercancel",c),G.current=null,O(null)},u=e=>{e.pointerId!==a||(c(),n&&(H.current=!0,setTimeout(()=>H.current=!1,50),o>=0?en(t,o):X.includes(t)&&r({type:"unplace",word:t})))};window.addEventListener("pointermove",l),window.addEventListener("pointerup",u),window.addEventListener("pointercancel",c),G.current=c,I.current?.style.setProperty("transform",`translate3d(${s}px,${i}px,0)`)},el=Math.max(...(Q?.words??[""]).flatMap(e=>e.split(/[\s-]/).map(e=>e.length)),1),ed=!X.includes(null),ec="show"===K?"Memorize these":"spin"===K?"Follow the corners":"recall"===K?ed?"Happy with that?":_?`Where was “${_}”?`:"Pick a word":"right"===K?$[U%$.length]:"wrong"===K?R[U%R.length]:`Round ${s.level}`;return(0,t.jsxs)("div",{className:"app","data-screen":Y,"data-phase":K,style:{"--longest":el},children:[(0,t.jsx)("canvas",{ref:B,className:"stage","aria-hidden":!0}),(0,t.jsxs)("header",{className:"hud",hidden:"menu"===Y,children:[(0,t.jsx)("div",{className:"track",role:"img","aria-label":`Round ${s.level} of ${s.total}`,children:Array.from({length:s.total},(e,a)=>(0,t.jsx)("i",{"data-on":a<s.level-1||a===s.level-1&&"right"===K||void 0,"data-now":a===s.level-1||void 0},a))}),(0,t.jsxs)("div",{className:"stats",children:[(0,t.jsx)("span",{className:"lives",role:"img","aria-label":`${s.lives} lives left`,children:Array.from({length:3},(e,a)=>(0,t.jsx)("svg",{viewBox:"0 0 24 22","data-gone":a>=s.lives||void 0,children:(0,t.jsx)("path",{d:"M12 2.5 22 20H2Z"})},a))}),(0,t.jsx)("output",{className:"score","aria-label":"Score",children:s.score},s.score),(0,t.jsx)("button",{className:"icon",onClick:()=>L(!0),"aria-label":"Pause",children:(0,t.jsx)(N,{})})]})]}),"menu"===Y&&(0,t.jsxs)("header",{className:"masthead",children:[(0,t.jsxs)("h1",{children:["Axis",(0,t.jsx)("br",{}),"Recall"]}),(0,t.jsx)("button",{className:"icon",onClick:er,"aria-label":w?"Turn sound on":"Turn sound off",children:w?(0,t.jsx)(C,{}):(0,t.jsx)(E,{})})]}),(0,t.jsx)("div",{ref:D,className:"area"}),(0,t.jsx)("div",{className:"pills",hidden:!Z,children:[0,1,2].map(e=>{let a=Q?.words[e],s=X[e],i="right"===K||"wrong"===K,n=i&&s!==a,o="show"===K||i?a:s,l="show"===K?"show":i?n?"wrong":"right":"recall"===K?s?"filled":"empty":"hidden";return(0,t.jsx)("button",{ref:t=>{V.current[e]=t},className:"pill","data-state":l,"data-over":F?.over===e||void 0,"data-held":ee&&s&&_===s||void 0,"data-lifted":F&&F.word===s||void 0,disabled:!ee,onPointerDown:e=>eo(e,s),onClick:()=>(e=>{if(H.current||!ee)return;let t=X[e];if(_&&_!==t)return en(_,e);j.sound.pick(),r({type:"hold",word:_?null:t})})(e),"aria-label":ee?`Corner ${e+1}: ${s??"empty"}`:o??void 0,children:(0,t.jsxs)("span",{className:"face",children:[n&&s&&(0,t.jsx)("s",{children:s}),o]})},e)})}),"menu"===Y?(0,t.jsxs)("main",{className:"dock menu",children:[(0,t.jsx)("div",{className:"picker",role:"radiogroup","aria-label":"Difficulty",children:o.map(e=>{let a=f(e,y);return(0,t.jsxs)("button",{role:"radio","aria-checked":e===J,"aria-label":a?S[e].name:`${S[e].name}, locked`,onClick:()=>{j.sound.unlock(),j.sound.pick(),r({type:"difficulty",difficulty:e})},children:[S[e].name,!a&&(0,t.jsx)(T,{})]},e)})}),(0,t.jsxs)("p",{className:"about",children:[(0,t.jsx)("b",{children:S[J].line}),(0,t.jsxs)("span",{children:[v[J].rounds," rounds",y.highScores[J]?`, your best is ${y.highScores[J]}`:", 3 lives"]})]}),(0,t.jsx)("button",{className:"cta",disabled:!et||!d,onClick:()=>es(J),children:et?"Play":`Beat ${S[o[o.indexOf(J)-1]].name} to unlock`}),(0,t.jsx)("p",{className:"how",children:"Memorize. Follow the spin. Put them back."})]}):(0,t.jsxs)("main",{className:"dock",children:[(0,t.jsxs)("div",{className:"prompt",children:[(0,t.jsx)("p",{className:"caption",children:Q?.title}),(0,t.jsx)("p",{className:"status","aria-live":"polite",style:{"--chars":ec.length},children:ec},ec)]}),(0,t.jsxs)("div",{className:"controls",children:["show"===K&&(0,t.jsx)("div",{className:"timer",ref:W,"aria-hidden":!0}),"recall"===K&&(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("div",{className:"tray",children:Q?.tray.map(e=>(0,t.jsx)("button",{className:"tile","data-used":X.includes(e)||void 0,"data-held":_===e||void 0,"data-lifted":F?.word===e||void 0,"aria-pressed":_===e,"aria-label":X.includes(e)?`${e}, placed. Take back`:e,onPointerDown:t=>eo(t,e),onClick:()=>{!H.current&&(j.sound.pick(),r(X.includes(e)?{type:"unplace",word:e}:{type:"hold",word:e}))},children:e},e))}),(0,t.jsx)("button",{className:"cta",disabled:!ed,onClick:()=>r({type:"submit"}),children:"Lock it in"})]}),"wrong"===K&&Z&&(0,t.jsx)("button",{className:"cta",onClick:ea,autoFocus:!0,children:s.lives?"Run it back":"See the damage"})]})]}),(0,t.jsx)("div",{ref:I,className:"ghost","data-on":!!F||void 0,"aria-hidden":!0,children:(0,t.jsx)("span",{children:F?.word})}),Z&&M&&(0,t.jsxs)(q,{title:"Paused",note:`Round ${s.level} of ${s.total}`,children:[(0,t.jsx)("button",{className:"cta",onClick:()=>L(!1),autoFocus:!0,children:"Resume"}),(0,t.jsxs)("div",{className:"row",children:[(0,t.jsxs)("button",{className:"plain",onClick:er,children:[w?(0,t.jsx)(C,{}):(0,t.jsx)(E,{}),w?"Sound off":"Sound on"]}),(0,t.jsxs)("button",{className:"plain",onClick:ei,children:[(0,t.jsx)(z,{}),"Quit run"]})]})]}),("won"===Y||"lost"===Y)&&(0,t.jsxs)(q,{title:"won"===Y?`${S[J].name}: cooked.`:"You got spun.",note:"won"===Y?3===s.lives?"Not one miss. Frankly suspicious.":"Every round cleared.":`You made it to round ${s.level} of ${s.total}.`,children:[(0,t.jsxs)("p",{className:"final",children:[(0,t.jsx)("strong",{children:s.score}),(0,t.jsx)("span",{children:A?"New best":`Best ${y.highScores[J]??0}`})]}),"won"===Y&&"hard"!==J?(0,t.jsxs)("button",{className:"cta",autoFocus:!0,onClick:()=>{let e=o[o.indexOf(J)+1];r({type:"difficulty",difficulty:e}),es(e)},children:["Play"," ",S[o[o.indexOf(J)+1]].name]}):(0,t.jsx)("button",{className:"cta",autoFocus:!0,onClick:()=>es(J),children:"Go again"}),(0,t.jsx)("button",{className:"plain",onClick:ei,children:"Menu"})]})]})}e.s(["default",()=>L],41341)},64961,e=>{e.v(t=>Promise.all(["static/chunks/2a5af9521c713da9.js"].map(t=>e.l(t))).then(()=>t(24721)))}]);