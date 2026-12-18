import{p as b,a as H,s as T,r as J,b as m}from"./disclose-version-Diga5Ouu.js";import{v as ee,m as h,f as F,e as C,w as G,j as B,a as u,p as K,b as O,g as a,r as te,h as y,u as I,s as Q,d as oe,n as R,i as _,c as ae,k as se,t as j,l as L,o as M}from"../blessing-islands.js";import{i as U}from"./if-DTjq2lnM.js";import{b as q}from"./this-3SCtOSlS.js";import{r as ne}from"./useMedia.svelte-C2zUOgEA.js";import{u as le}from"./useFloating.svelte-NsEca1l_.js";const z=new Set;function re(d,t){if(!(z.has(d)||typeof document>"u"||typeof CSSStyleSheet>"u")){z.add(d);try{const r=new CSSStyleSheet;r.replaceSync(t),document.adoptedStyleSheets=[...document.adoptedStyleSheets,r]}catch{}}}var ie=new Set(["$$slots","$$events","$$legacy","text","placement","delay","class","content","children"]),ce=y('<span class="bless-tooltip__anchor"><!></span><span><!> <span class="bless-tooltip__arrow" aria-hidden="true"></span></span>',1);function de(d,t){const r=ee();O(t,!0);let g=b(t,"placement",3,"top"),k=b(t,"delay",3,400),P=b(t,"class",3,""),A=J(t,ie),s=T(!1),n=T(void 0),i=T(void 0),l;const v=le(()=>a(n),()=>a(i),()=>a(s),()=>({placement:g(),offset:8,arrow:5})),w=I(()=>v.styleText);function f(e=k()){clearTimeout(l),l=setTimeout(()=>{m(s,!0)},e)}function p(){clearTimeout(l),m(s,!1)}function S(){clearTimeout(l)}function N(){clearTimeout(l),l=setTimeout(()=>{m(s,!1)},150)}function x(e){e.key==="Escape"&&a(s)&&p()}h(()=>{if(typeof document>"u")return;const e=a(n)?.firstElementChild,o=e?.getAttribute("aria-describedby");e&&!o?.split(" ").includes(r)&&e.setAttribute("aria-describedby",o?`${o} ${r}`:r)}),h(()=>(a(s)?document.addEventListener("keydown",x):document.removeEventListener("keydown",x),()=>document.removeEventListener("keydown",x))),h(()=>{const e=a(s),o=a(i);!o||typeof o.showPopover!="function"||te().then(()=>{e&&!o.matches(":popover-open")?o.showPopover():!e&&o.matches(":popover-open")&&o.hidePopover()})}),h(()=>(re("bless-tooltip-flip",`@container anchored(fallback: flip-block) or anchored(fallback: flip-block flip-inline) or anchored(fallback: flip-inline flip-block) {
  .bless-tooltip--top .bless-tooltip__arrow {
    bottom: auto;
    top: -6px;
  }
  .bless-tooltip--bottom .bless-tooltip__arrow {
    top: auto;
    bottom: -6px;
  }
}
@container anchored(fallback: flip-inline) or anchored(fallback: flip-block flip-inline) or anchored(fallback: flip-inline flip-block) {
  .bless-tooltip--left .bless-tooltip__arrow {
    right: auto;
    left: -6px;
  }
  .bless-tooltip--right .bless-tooltip__arrow {
    left: auto;
    right: -6px;
  }
}
`),()=>clearTimeout(l)));const V=I(()=>ne()?0:void 0);var D=ce(),c=F(D),W=_(c);C(W,()=>t.children??R),q(c,e=>m(n,e),()=>a(n));var E=Q(c);H(E,e=>({id:r,popover:"manual",role:"tooltip",class:e,style:`${a(w)}${a(V)===0?";animation-duration:0ms":""}`,onmouseenter:S,onmouseleave:N,...A}),[()=>["bless-tooltip",`bless-tooltip--${v.side}`,P()].filter(Boolean).join(" ")]);var X=_(E);{var Y=e=>{var o=ae(),$=F(o);C($,()=>t.content),u(e,o)},Z=e=>{var o=se();j(()=>L(o,t.text)),u(e,o)};U(X,e=>{t.content?e(Y):e(Z,-1)})}q(E,e=>m(i,e),()=>a(i)),G("mouseenter",c,()=>f()),G("mouseleave",c,N),B("focusin",c,()=>f(0)),B("focusout",c,p),B("keydown",c,e=>{e.key==="Escape"&&a(s)&&(e.preventDefault(),p())}),u(d,D),K()}oe(["focusin","focusout","keydown"]);var fe=new Set(["$$slots","$$events","$$legacy","definition","term","placement","class","children"]),pe=y("<button><!></button>"),ue=y('<strong class="bless-glossary__term"> </strong>'),me=y('<span class="bless-glossary__tip"><!> <span> </span></span>');function ke(d,t){O(t,!0);let r=b(t,"placement",3,"top"),g=b(t,"class",3,""),k=J(t,fe);de(d,{get placement(){return r()},delay:200,children:s=>{var n=pe();H(n,l=>({type:"button",class:l,...k}),[()=>["bless-glossary",g()].filter(Boolean).join(" ")]);var i=_(n);C(i,()=>t.children??R),u(s,n)},content:s=>{var n=me(),i=_(n);{var l=f=>{var p=ue(),S=M(p,!0);j(()=>L(S,t.term)),u(f,p)};U(i,f=>{t.term&&f(l)})}var v=Q(i,2),w=M(v,!0);j(()=>L(w,t.definition)),u(s,n)},$$slots:{default:!0,content:!0}}),K()}export{ke as default};
