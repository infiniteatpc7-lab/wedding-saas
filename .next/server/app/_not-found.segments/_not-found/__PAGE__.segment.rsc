1:"$Sreact.fragment"
3:I[7121,[],""]
4:I[4581,[],""]
:HL["/swiper.css","style"]
:HL["/style.css","style"]
:HL["/intro-first.webp","image"]
2:Tb4c,(function f(){let a,b;if(window.inviteInstalled)return;window.inviteInstalled=!0;let c=matchMedia("(prefers-reduced-motion: reduce)").matches;document.addEventListener("click",d=>{let e,f,g,h,i,j,k,l=d.target.closest("button");if(!l)return;let m=document.querySelector("#song");if(!m)return;if("sound"===l.id)return void(m.paused?m.play().catch(()=>{}):m.pause());let n=l.closest(".intro");if(!n||window.filmDone)return;let o=n.querySelector("video"),p=n.querySelector(".mist"),q=n.querySelector(".prompt");if(a||(a=(a=!1)=>{window.filmDone||(window.filmDone=!0,window.fastReveal=a,clearTimeout(b),o.pause(),window.dispatchEvent(new Event("invitation:show")))}),l.matches(".skip"))return a(!0);if(window.filmStarted)return;window.filmStarted=!0,m.play().catch(()=>{}),c||(e=q.getBoundingClientRect(),f=d.detail?d.clientX:e.left+e.width/2,g=d.detail?d.clientY:e.top+e.height/2,q.animate([{scale:1},{scale:.91},{scale:1}],{duration:290}),h=n.clientWidth,j=Math.min(.84*h,1.22*(i=n.clientHeight)),k=[2,1,3,0,4,3,0,2,4,1,1,4,0,3,2],n.querySelectorAll(".wish").forEach((a,b)=>{let c=Math.floor(b/5),d=k[b],e=Math.min(.06*h,44)*(b%2?1:-1),f=h/2+j*((d-2)/5+(Math.random()-.5)*.08),g=[.93,.72,1.06,.8,.64][(b+c)%5],l=0===c?h/2+(f-h/2)*.43:f,m=i+34,n=1.7*b,o=Array.from({length:41},(a,b)=>{let c=b/40,d=l+(f-l)*(1-Math.pow(1-c,5))+e*Math.sin(8*c+n),h=12*Math.sin(n+7*c),j=g*(.62+.38*Math.min(1,6*c)+.045*Math.sin(12*c+n));return{transform:"translate3d("+d+"px,"+(m-(i+90)*c)+"px,0) rotate("+h+"deg) scale("+j+")",opacity:Math.min(.96,13*c,(1-c)*5)}});a.animate(o,{duration:2600+680*Math.random(),delay:555*c+b%5*76})}),n.querySelector(".ripple").animate([{transform:"translate("+f+"px,"+g+"px) scale(.15)",opacity:.95},{transform:"translate("+f+"px,"+g+"px) scale(4)",opacity:0}],{duration:700,easing:"ease-out"}));let r=setTimeout(()=>{window.filmDone||(q.firstElementChild.animate([{opacity:1},{opacity:0}],{duration:150,fill:"forwards"}),q.lastElementChild.animate([{opacity:0},{opacity:1}],{duration:180,delay:150,fill:"forwards"}))},550),s=!1,t=()=>{s||window.filmDone||(s=!0,clearTimeout(r),l.animate([{opacity:1},{opacity:0}],{duration:c?1:320,fill:"forwards"}))},u=()=>{clearTimeout(b),b=setTimeout(()=>{document.hidden||a(!0)},15e3)};u(),o.muted=!0,o.onended=()=>a(),o.onerror=()=>a(!0),o.onplaying=()=>{clearTimeout(b),o.requestVideoFrameCallback||requestAnimationFrame(()=>requestAnimationFrame(t))},o.onwaiting=u,o.requestVideoFrameCallback&&o.requestVideoFrameCallback(t);let v=p.animate([{opacity:0},{opacity:1}],{duration:1e3,fill:"both"});v.pause(),requestAnimationFrame(function a(){if(window.filmDone){window.fastReveal||c||(v.currentTime=1e3);return}if(!s&&o.readyState>=2&&o.currentTime>.12&&t(),!c&&Number.isFinite(o.duration)){let a=o.duration-o.currentTime;a<1.05&&(v.currentTime=Math.min(1e3,Math.max(0,(1.05-a)*1e3)))}requestAnimationFrame(a)}),o.play().catch(()=>a(!0))})})()6:X
a:X
a:C
b:[["children",{"s":"__PAGE__","h":160,"d":{"r":"$Lc","p":"$@d","v":null,"s":"$6"}}]]
7:[["children",{"s":"_not-found","h":96,"d":{"r":["$","$1","c",{"children":[null,"$L8"]}],"p":"$@9","v":"$a","s":"$6"},"c":"$Qb"}]]
0:{"t":{"t":{"s":"","h":80,"d":{"r":["$","$1","c",{"children":[null,["$","html",null,{"lang":"en","children":[["$","head",null,{"children":[["$","link",null,{"rel":"stylesheet","href":"/swiper.css"}],["$","link",null,{"rel":"stylesheet","href":"/style.css"}],["$","link",null,{"rel":"preload","as":"image","href":"/intro-first.webp"}],["$","script",null,{"dangerouslySetInnerHTML":{"__html":"$2"}}]]}],["$","body",null,{"children":["$","$L3",null,{"parallelRouterKey":"children","template":["$","$L4",null,{}]}]}]]}]]}],"p":"$@5","v":null,"s":"$6"},"c":"$Q7"},"h":{"r":["$","$1","h",{"children":[["$","meta",null,{"name":"robots","content":"noindex"}],"$Le","$Lf",null]}],"p":"$@10","v":null,"s":"$6"}},"u":"$@11","b":"NTR-XSJmQrvnEpHZo3vFw"}
12:I[484,[],"OutletBoundary"]
13:"$Sreact.suspense"
15:"ViewportBoundary"
16:I[484,[],"$15"]
17:"MetadataBoundary"
18:I[484,[],"$17"]
8:["$","$L3",null,{"parallelRouterKey":"children","template":["$","$L4",null,{}]}]
c:["$","$1","c",{"children":[[["$","title",null,{"children":"404: This page could not be found."}],["$","div",null,{"style":{"fontFamily":"system-ui,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif,\"Apple Color Emoji\",\"Segoe UI Emoji\"","height":"100vh","textAlign":"center","display":"flex","flexDirection":"column","alignItems":"center","justifyContent":"center"},"children":["$","div",null,{"children":[["$","style",null,{"dangerouslySetInnerHTML":{"__html":"body{color:#000;background:#fff;margin:0}.next-error-h1{border-right:1px solid rgba(0,0,0,.3)}@media (prefers-color-scheme:dark){body{color:#fff;background:#000}.next-error-h1{border-right:1px solid rgba(255,255,255,.3)}}"}}],["$","h1",null,{"className":"next-error-h1","style":{"display":"inline-block","margin":"0 20px 0 0","padding":"0 23px 0 0","fontSize":24,"fontWeight":500,"verticalAlign":"top","lineHeight":"49px"},"children":404}],["$","div",null,{"style":{"display":"inline-block"},"children":["$","h2",null,{"style":{"fontSize":14,"fontWeight":400,"lineHeight":"49px","margin":0},"children":"This page could not be found."}]}]]}]}]],null,["$","$L12",null,{"children":["$","$13",null,{"name":"Next.MetadataOutlet","children":"$@14"}]}]]}]
e:["$","$L16",null,{"children":[["$","meta","0",{"charSet":"utf-8"}],["$","meta","1",{"name":"viewport","content":"width=device-width, initial-scale=1"}]]}]
f:["$","$L18",null,{"children":[["$","div",null,{"hidden":true,"children":["$","$13",null,{"name":"Next.Metadata","children":[["$","title","0",{"children":"Mayank & Shreya | Wedding invitation"}]]}]}],null]}]
6:300
14:null
11:true
6:C
9:"$undefined"
5:"$undefined"
10:"$undefined"
d:"$undefined"
