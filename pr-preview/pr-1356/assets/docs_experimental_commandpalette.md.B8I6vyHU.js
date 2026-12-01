import{_ as R}from"./chunks/PropsTable.RyU0_jML.js";import{_ as I}from"./chunks/SlotsTable.JZ0ikm0j.js";import{_ as ps}from"./chunks/EmitsTable.CH-nlXly.js";import{bl as fs,r as ws,V as ys,m as vs,l as xs,n as js,L as bs,o as zs,p as ks,bm as gs,q as Ps,bw as Cs,K as Y,bE as qs,ag as H}from"./chunks/theme.BLhvbSvF.js";import{J as z,b9 as K,ac as rs,Q as ss,ag as as,aV as cs,b2 as X,ae as w,p as C,bf as l,E as n,aG as o,$ as U,D as a,aw as b,ao as k,a2 as A,M as L,Z as is,at as Q,a0 as J,l as j,aD as os,r as v,o as s,bg as Is,b8 as Ss,q as S,aa as Es,ad as Ts,aq as Vs,ak as P,F as N,an as B,a1 as _s,ap as As,B as Z}from"./chunks/framework.B1VC1O-x.js";const Ls=z({name:"CommandPaletteFocusReturn",props:{open:{type:Boolean,required:!0}},setup(r){const m=fs();let c;return K(()=>r.open,p=>{p||(c=m.triggerElement.value??c,m.triggerElement.value=void 0)}),rs(()=>{const p=document.activeElement;(!p||p===document.body)&&c?.isConnected&&c.focus(),c=void 0}),()=>null}}),ds=Symbol("frappe-ui:command-palette"),ms=Symbol("frappe-ui:command-palette-group"),hs=Symbol("frappe-ui:command-palette-list");function Fs(r){as(ds,r)}function F(){return ss(ds,null)}function $s(r){as(ms,r)}function Ds(){return ss(ms,null)}function Ks(){as(hs,!0)}function us(){return ss(hs,null)}const ns=z({name:"CommandPalette",inheritAttrs:!1,__name:"CommandPalette",props:is({filterable:{type:Boolean,default:!0},title:{default:"Command palette"}},{open:{type:Boolean,default:!1},openModifiers:{},query:{default:""},queryModifiers:{}}),emits:is(["select"],["update:open","update:query"]),setup(r,{emit:m}){const c=r,p=m,_=cs(r,"open"),h=cs(r,"query"),u=X("listbox"),i=Q(),e=Q(),d=Q(new Map);function E(f,x){return d.value.set(f,x),os(d),()=>{d.value.delete(f),os(d)}}function T(f){for(const x of d.value.values())if(x.groupId===f&&x.visible.value)return!0;return!1}const q=j(()=>{for(const f of d.value.values())if(f.visible.value)return!1;return!0});function $(f,x){const V=h.value.trim().toLowerCase();return V?[f,...x].join(" ").toLowerCase().includes(V):!0}function D(f,x){p("select",f,x),!x.defaultPrevented&&(_.value=!1)}function t(){h.value="",i.value=void 0,e.value=void 0}function g(f){i.value=f?.value}K([_,h],async()=>{_.value&&(await J(),u.value?.highlightFirstItem())},{immediate:!0}),K(q,f=>{!f||!u.value||(u.value.highlightedElement=null,i.value=void 0)},{flush:"post"}),K(()=>Array.from(d.value.values(),f=>f.visible.value),()=>{u.value?.highlightedElement?.isConnected||J(G)},{flush:"post"});function O(){J(G)}function G(){const f=u.value;!_.value||q.value||!f||(i.value!==void 0&&f.highlightItem(i.value),f.highlightedElement?.isConnected||f.highlightFirstItem())}const y=j(()=>({query:h.value,active:i.value,empty:q.value}));return Fs({query:h,title:j(()=>c.title),filterable:j(()=>c.filterable),activeValue:i,empty:q,matches:$,registerItem:E,groupHasVisibleItems:T,select:D}),(f,x)=>(w(),C(xs,{open:_.value,"onUpdate:open":x[1]||(x[1]=V=>_.value=V),size:"xl",position:"top",bare:"",onAfterLeave:t},{default:l(()=>[n(o(ws),U({ref_key:"listbox",ref:u,modelValue:e.value,"onUpdate:modelValue":x[0]||(x[0]=V=>e.value=V),as:"div","data-slot":"command-palette",class:"flex max-h-[60vh] flex-col"},f.$attrs,{"highlight-on-hover":"","selection-behavior":"replace",onHighlight:g,onLeave:O}),{default:l(()=>[n(o(Ls),{open:_.value},null,8,["open"]),n(o(ys),{"as-child":""},{default:l(()=>[n(o(vs),null,{default:l(()=>[a(b(r.title),1)]),_:1})]),_:1}),k(f.$slots,"default",A(L(y.value)))]),_:3},16,["modelValue"])]),_:3},8,["open"]))}}),Gs={"data-slot":"command-palette-input",class:"flex shrink-0 items-center gap-3 border-b border-outline-gray-1 px-4.5 dark:border-outline-gray-2"},es=z({name:"CommandPaletteInput",inheritAttrs:!1,__name:"CommandPaletteInput",props:{placeholder:{default:"Search"}},setup(r){const m=F(),c=j({get:()=>m?.query.value??"",set:p=>{m&&(m.query.value=p)}});return(p,_)=>(w(),v("div",Gs,[k(p.$slots,"prefix",{},()=>[_[1]||(_[1]=s("span",{class:"lucide-search size-4 shrink-0 text-ink-gray-6"},null,-1))]),n(o(js),U({modelValue:c.value,"onUpdate:modelValue":_[0]||(_[0]=h=>c.value=h),as:"input","auto-focus":"",autocomplete:"off",placeholder:r.placeholder,class:"w-full border-none bg-transparent py-3 px-0 text-base leading-tighter text-ink-gray-8 placeholder-ink-gray-4 focus:ring-0"},p.$attrs),null,16,["modelValue","placeholder"]),k(p.$slots,"suffix")]))}}),ls=z({name:"CommandPaletteList",__name:"CommandPaletteList",setup(r){const m=F();return Ks(),(c,p)=>(w(),C(o(bs),{as:"div","data-slot":"command-palette-list","aria-label":o(m)?.title.value,class:"min-h-0 overflow-y-auto overscroll-contain focus-visible:outline-none"},{default:l(()=>[k(c.$slots,"default")]),_:3},8,["aria-label"]))}}),M=z({name:"CommandPaletteGroup",__name:"CommandPaletteGroup",props:{label:{}},setup(r){const m=F();us();const c=Symbol("command-palette-group");$s({id:c});const p=j(()=>m?.groupHasVisibleItems(c)??!0);return(_,h)=>Is((w(),C(o(ks),{as:"div","data-slot":"command-palette-group",class:"mb-2 mt-4.5 first:mt-3"},{default:l(()=>[r.label?(w(),C(o(zs),{key:0,as:"div","data-slot":"command-palette-group-label",class:"mb-2.5 px-4.5 text-base leading-tighter text-ink-gray-5"},{default:l(()=>[a(b(r.label),1)]),_:1})):S("",!0),k(_.$slots,"default")]),_:3},512)),[[Ss,p.value]])}}),Rs={key:0,class:"ms-auto whitespace-nowrap ps-2"},W=z({name:"CommandPaletteItem",inheritAttrs:!1,__name:"CommandPaletteItem",props:{value:{},label:{},keywords:{},disabled:{type:Boolean},as:{default:"div"}},emits:["select"],setup(r,{emit:m}){const c=r,p=m,_=F(),h=Ds();us();const u=Symbol("command-palette-item"),i=X("labelEl"),e=P("");function d(){const y=i.value?.textContent?.trim();y&&(e.value=y)}Es(()=>{d()}),Ts(()=>{d()});const E=j(()=>c.label??e.value),T=j(()=>!_||!_.filterable.value||!E.value?!0:_.matches(E.value,c.keywords??[])),q=_?.registerItem(u,{groupId:h?.id??null,visible:T});rs(()=>q?.());const $=gs(null),D=X("item"),t=j(()=>{const y=D.value?.$el;return!!y&&$?.highlightedElement.value===y}),g=j(()=>({active:t.value,disabled:c.disabled??!1}));function O(y){return"href"in y?{href:Cs(y.href)}:{}}function G(y){p("select",y),!y.defaultPrevented&&_?.select(c.value,y)}return(y,f)=>T.value?(w(),C(o(Ps),{key:0,ref_key:"item",ref:D,value:r.value,disabled:r.disabled,"as-child":"",onSelect:G},{default:l(()=>[(w(),C(Vs(r.as),U({"data-slot":"command-palette-item","data-state":t.value?"active":void 0,"data-disabled":r.disabled?"":void 0,class:"mx-2.5 flex min-w-0 cursor-default items-center rounded-4 px-2 py-2 text-base-medium leading-tighter text-ink-gray-8 outline-none data-[state=active]:bg-surface-gray-2 data-[disabled]:cursor-not-allowed data-[disabled]:text-ink-gray-4"},{...y.$attrs,...O(y.$attrs)}),{default:l(()=>[k(y.$slots,"prefix",A(L(g.value))),s("span",{ref_key:"labelEl",ref:i,"data-slot":"command-palette-item-label",class:"overflow-hidden text-ellipsis whitespace-nowrap"},[k(y.$slots,"default",A(L(g.value)))],512),y.$slots.suffix?(w(),v("span",Rs,[k(y.$slots,"suffix",A(L(g.value)))])):S("",!0)]),_:3},16,["data-state","data-disabled"]))]),_:3},8,["value","disabled"])):S("",!0)}}),Ns={role:"status"},ts=z({name:"CommandPaletteEmpty",inheritAttrs:!1,__name:"CommandPaletteEmpty",setup(r){const m=F(),c=j(()=>m?.empty.value??!1),p=j(()=>({query:m?.query.value??""})),_=j(()=>p.value.query?`No results for "${p.value.query}"`:"No results");return(h,u)=>(w(),v("div",Ns,[c.value?(w(),v("div",U({key:0},h.$attrs,{"data-slot":"command-palette-empty",class:"px-4.5 py-8 text-center text-base text-ink-gray-6"}),[k(h.$slots,"default",A(L(p.value)),()=>[a(b(_.value),1)])],16)):S("",!0)]))}}),Bs={"data-slot":"command-palette-footer",class:"flex shrink-0 items-center gap-4 border-t border-outline-gray-1 px-4.5 py-2 text-sm leading-tighter text-ink-gray-6 dark:border-outline-gray-2"},Ms=z({name:"CommandPaletteFooter",__name:"CommandPaletteFooter",setup(r){const m=F(),c=j(()=>({active:m?.activeValue.value}));return(p,_)=>(w(),v("div",Bs,[k(p.$slots,"default",A(L(c.value)))]))}}),Ws={class:"flex flex-col items-start gap-3"},Us={key:0,class:"text-p-sm text-ink-gray-6"},Os=z({__name:"Links",setup(r){const m=[{link:"/docs/components/button",text:"Button"},{link:"/docs/components/dialog",text:"Dialog"},{link:"/docs/components/combobox",text:"Combobox"}],c=P(!1),p=P("");function _(h,u){const i=h,e=u.detail.originalEvent;e.metaKey||e.ctrlKey||e.shiftKey||e.button===1||(e.preventDefault(),p.value=i.link)}return(h,u)=>(w(),v("div",Ws,[n(o(Y),{onClick:u[0]||(u[0]=i=>c.value=!0)},{default:l(()=>[...u[2]||(u[2]=[a("Search the docs",-1)])]),_:1}),p.value?(w(),v("p",Us," Would navigate to "+b(p.value),1)):S("",!0),n(o(ns),{open:c.value,"onUpdate:open":u[1]||(u[1]=i=>c.value=i),onSelect:_},{default:l(()=>[n(o(es),{placeholder:"Search documentation"}),n(o(ls),null,{default:l(()=>[n(o(M),{label:"Components"},{default:l(()=>[(w(),v(N,null,B(m,i=>n(o(W),{key:i.link,as:"a",href:i.link,value:i},{default:l(()=>[a(b(i.text),1)]),_:2},1032,["href","value"])),64))]),_:1})]),_:1}),n(o(ts))]),_:1},8,["open"])]))}}),Hs={class:"flex flex-col items-start gap-3"},Qs={key:0,class:"px-4.5 py-8 text-center text-base text-ink-gray-5"},Js={class:"text-ink-gray-5"},Zs=z({__name:"ServerSearch",setup(r){const m=[{name:"design-review",title:"Design review",team:"Product"},{name:"release-plan",title:"Release plan",team:"Engineering"},{name:"onboarding",title:"Onboarding checklist",team:"People"},{name:"q3-budget",title:"Q3 budget",team:"Finance"}],c=P(!1),p=P(""),_=P([]),h=P(!1);let u;return K(p,i=>{if(clearTimeout(u),!i){_.value=[],h.value=!1;return}h.value=!0,u=setTimeout(()=>{const e=i.toLowerCase();_.value=m.filter(d=>d.title.toLowerCase().includes(e)||d.team.toLowerCase().includes(e)),h.value=!1},300)}),(i,e)=>(w(),v("div",Hs,[n(o(Y),{onClick:e[0]||(e[0]=d=>c.value=!0)},{default:l(()=>[...e[3]||(e[3]=[a("Search the server",-1)])]),_:1}),n(o(ns),{open:c.value,"onUpdate:open":e[1]||(e[1]=d=>c.value=d),query:p.value,"onUpdate:query":e[2]||(e[2]=d=>p.value=d),filterable:!1},{default:l(()=>[n(o(es),{placeholder:"Search documents"}),h.value?(w(),v("div",Qs," Searching… ")):(w(),C(o(ls),{key:1},{default:l(()=>[n(o(M),{label:"Documents"},{default:l(()=>[(w(!0),v(N,null,B(_.value,d=>(w(),C(o(W),{key:d.name,value:d},{suffix:l(()=>[s("span",Js,b(d.team),1)]),default:l(()=>[a(b(d.title)+" ",1)]),_:2},1032,["value"]))),128))]),_:1})]),_:1})),h.value?S("",!0):(w(),C(o(ts),{key:2},{default:l(({query:d})=>[a(b(d?`No documents match "${d}"`:"Type to search"),1)]),_:1}))]),_:1},8,["open","query"])]))}}),Xs={class:"flex flex-col items-start gap-3"},Ys={key:0,class:"text-p-sm text-ink-gray-6"},sa=z({__name:"Default",setup(r){const m=[{name:"inbox",title:"Inbox",icon:"lucide-inbox",keywords:["mail"]},{name:"people",title:"People",icon:"lucide-users"},{name:"settings",title:"Settings",icon:"lucide-settings"}],c=[{name:"new-task",title:"New task",icon:"lucide-plus",combo:"Mod+N"},{name:"new-note",title:"New note",icon:"lucide-file-text",combo:"Mod+Shift+N"}],p=P(!1),_=P("");qs({combo:"Mod+K",description:"Open command palette",allowInInput:!0,handler:()=>p.value=!0});function h(u){_.value=u.title}return(u,i)=>(w(),v("div",Xs,[n(o(Y),{onClick:i[0]||(i[0]=e=>p.value=!0)},{default:l(()=>[...i[2]||(i[2]=[a("Open command palette (or press Mod+K)",-1)])]),_:1}),_.value?(w(),v("p",Ys,"Picked: "+b(_.value),1)):S("",!0),n(o(ns),{open:p.value,"onUpdate:open":i[1]||(i[1]=e=>p.value=e),onSelect:h},{default:l(()=>[n(o(es),{placeholder:"Search commands"}),n(o(ls),null,{default:l(()=>[n(o(M),{label:"Pages"},{default:l(()=>[(w(),v(N,null,B(m,e=>n(o(W),{key:e.name,value:e,keywords:e.keywords},{prefix:l(()=>[s("span",{class:_s([e.icon,"me-3 size-4 text-ink-gray-7"])},null,2)]),default:l(()=>[a(" "+b(e.title),1)]),_:2},1032,["value","keywords"])),64))]),_:1}),n(o(M),{label:"Actions"},{default:l(()=>[(w(),v(N,null,B(c,e=>n(o(W),{key:e.name,value:e},{prefix:l(()=>[s("span",{class:_s([e.icon,"me-3 size-4 text-ink-gray-7"])},null,2)]),suffix:l(()=>[n(o(H),{combo:e.combo},null,8,["combo"])]),default:l(()=>[a(" "+b(e.title)+" ",1)]),_:2},1032,["value"])),64))]),_:1})]),_:1}),n(o(ts),null,{default:l(({query:e})=>[a(' Nothing matches "'+b(e)+'" ',1)]),_:1}),n(o(Ms),null,{default:l(()=>[n(o(H),{combo:"Enter"}),i[3]||(i[3]=a(" to run ",-1)),n(o(H),{combo:"Escape"}),i[4]||(i[4]=a(" to close ",-1))]),_:1})]),_:1},8,["open"])]))}}),ia=JSON.parse('{"title":"CommandPalette","description":"","frontmatter":{},"headers":[],"relativePath":"docs/experimental/commandpalette.md","filePath":"docs/experimental/commandpalette.md","lastUpdated":0}'),aa={name:"docs/experimental/commandpalette.md"},oa=Object.assign(aa,{setup(r){const m=[{name:"filterable",description:"Filter the items against the query on the client. Set it to `false` when a\nserver search already decided what matches (ADR-0009), then refetch on\n`update:query` yourself.",required:!1,type:"boolean",default:"true"},{name:"title",description:`The dialog's accessible name, and the list's. It is read by screen readers
and never drawn, because the palette's shell has no header.`,required:!1,type:"string",default:'"Command palette"'},{name:"open",description:"Whether the palette is open.",required:!1,type:"boolean",default:"false"},{name:"query",description:"The search text. Cleared when the palette closes.",required:!1,type:"string",default:'""'}],c=[{name:"default",description:"The palette's parts. Receives the query, the active value and the empty state.",type:"CommandPaletteSlotProps"}],p=[{name:"update:open",description:"Fired when the open state changes.",type:"[value: boolean]"},{name:"select",description:"Fired when the user picks an item. The palette closes right after, unless\nthe handler calls `event.preventDefault()`.",type:"[value: AcceptableValue, event: CommandPaletteSelectEvent]"},{name:"update:query",description:"Fired when the query changes.",type:"[value: string]"}],_=[{name:"placeholder",description:"Placeholder text for the search field.",required:!1,type:"string",default:'"Search"'}],h=[{name:"prefix",description:"Replaces the leading search icon.",type:"any"},{name:"suffix",description:"Trailing content, after the field.",type:"any"}],u=[{name:"default",description:`The palette's groups and items. This element is the listbox itself, and a
listbox owns options and groups only, so anything else belongs outside it.`,type:"any"}],i=[{name:"label",description:"Heading above the group's items. Leave it out to group without a heading.",required:!1,type:"string"}],e=[{name:"default",description:"The group's `CommandPaletteItem`s.",type:"any"}],d=[{name:"value",description:"The value the palette reports in `select`.",required:!0,type:"AcceptableValue"},{name:"label",description:`Text the client filter matches. It defaults to the item's own rendered
text, so set it only when the default slot draws more than the label.
An item that draws no text at all has to set it, or the filter can never
narrow it away.`,required:!1,type:"string"},{name:"keywords",description:"Extra words the client filter matches, on top of the label.",required:!1,type:"string[]"},{name:"disabled",description:"Stop the user picking this item.",required:!1,type:"boolean"},{name:"as",description:"Element the item renders as. Use `a` with an `href` for a real link, so\nmiddle-click and modifier-click open a new tab.",required:!1,type:"string | Component",default:'"div"'}],E=[{name:"default",description:"The item's label. The client filter matches its text.",type:"CommandPaletteItemSlotProps"},{name:"prefix",description:"Leading content, before the label.",type:"CommandPaletteItemSlotProps"},{name:"suffix",description:"Trailing content, pushed to the end of the row.",type:"CommandPaletteItemSlotProps"}],T=[{name:"select",description:"Fired when this item is picked, before the palette's own `select`. Call\n`event.preventDefault()` to keep the palette open.",type:"[event: CommandPaletteSelectEvent]"}],q=[{name:"default",description:"The message. Receives the query so it can quote what the user typed.",type:"CommandPaletteEmptySlotProps"}],$=[{name:"default",description:"The footer's content. Receives the active value, so a hint can follow it.",type:"CommandPaletteFooterSlotProps"}];return(D,t)=>{const g=As("ComponentPreview");return w(),v("div",null,[t[7]||(t[7]=Z(`<h1 id="commandpalette" tabindex="-1">CommandPalette <a class="header-anchor" href="#commandpalette" aria-label="Permalink to “CommandPalette”">​</a></h1><p>A searchable list of commands in a dialog. Compose <code>CommandPaletteInput</code>, <code>CommandPaletteList</code>, <code>CommandPaletteGroup</code>, <code>CommandPaletteItem</code>, <code>CommandPaletteEmpty</code> and <code>CommandPaletteFooter</code> inside the <code>CommandPalette</code> root. The app writes the rows; the palette owns the dialog, the query, the keyboard and the filter.</p><p>Groups and items go inside <code>CommandPaletteList</code>, which is the list itself and the only part that scrolls. The field, the empty state and the footer are its siblings: a list may own rows and groups and nothing else, and keeping them outside it is also what stops them scrolling away.</p><div class="language-vue"><button title="Copy Code" class="copy"></button><span class="lang">vue</span><pre class="shiki shiki-themes tokyo-night github-light s_2cy0ei" tabindex="0" dir="ltr"><code><span class="line"><span class="s_1zd9e2">&lt;</span><span class="s_1uuh8p">CommandPalette</span><span class="s_1i4ay4"> v-model</span><span class="s_1jjt6x">:</span><span class="s_1i4ay4">open</span><span class="s_1jjt6x">=</span><span class="s_w1p9wo">&quot;</span><span class="s_22m8k2">open</span><span class="s_w1p9wo">&quot;</span><span class="s_1jjt6x"> @</span><span class="s_1i4ay4">select</span><span class="s_1jjt6x">=</span><span class="s_w1p9wo">&quot;</span><span class="s_22m8k2">select</span><span class="s_w1p9wo">&quot;</span><span class="s_1zd9e2">&gt;</span></span>
<span class="line"><span class="s_6am9cx">  &lt;CommandPaletteInput placeholder=&quot;Search commands&quot; /&gt;</span></span>
<span class="line"></span>
<span class="line"><span class="s_6am9cx">  &lt;CommandPaletteList&gt;</span></span>
<span class="line"><span class="s_6am9cx">    &lt;CommandPaletteGroup label=&quot;Pages&quot;&gt;</span></span>
<span class="line"><span class="s_6am9cx">      &lt;CommandPaletteItem :value=&quot;page&quot;&gt;Inbox&lt;/CommandPaletteItem&gt;</span></span>
<span class="line"><span class="s_6am9cx">    &lt;/CommandPaletteGroup&gt;</span></span>
<span class="line"><span class="s_6am9cx">  &lt;/CommandPaletteList&gt;</span></span>
<span class="line"></span>
<span class="line"><span class="s_6am9cx">  &lt;CommandPaletteEmpty&gt;No matches&lt;/CommandPaletteEmpty&gt;</span></span>
<span class="line"><span class="s_6am9cx">  &lt;CommandPaletteFooter&gt;&lt;KeyboardShortcut combo=&quot;Enter&quot; /&gt; to run&lt;/CommandPaletteFooter&gt;</span></span>
<span class="line"><span class="s_1zd9e2">&lt;/</span><span class="s_1uuh8p">CommandPalette</span><span class="s_1zd9e2">&gt;</span></span></code></pre></div><blockquote><p><strong>Experimental</strong> — the family ships from <a href="/pr-preview/pr-1356/docs/experimental"><code>frappe-ui/experimental</code></a> while its API settles, so it is exempt from the usual deprecation policy and can change shape or disappear in any release. The root <code>CommandPalette</code> was removed in <code>1.0.0</code>; see the <a href="/pr-preview/pr-1356/docs/migration#commandpalette">migration guide</a>.</p></blockquote><div class="language-ts"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes tokyo-night github-light s_2cy0ei" tabindex="0" dir="ltr"><code><span class="line"><span class="s_edvzsf">import</span><span class="s_13ahmt"> {</span></span>
<span class="line"><span class="s_4q1z3w">  CommandPalette</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_4q1z3w">  CommandPaletteInput</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_4q1z3w">  CommandPaletteList</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_4q1z3w">  CommandPaletteGroup</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_4q1z3w">  CommandPaletteItem</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_4q1z3w">  CommandPaletteEmpty</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_4q1z3w">  CommandPaletteFooter</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_13ahmt">}</span><span class="s_edvzsf"> from</span><span class="s_w1p9wo"> &#39;</span><span class="s_2575z4">frappe-ui/experimental</span><span class="s_w1p9wo">&#39;</span></span></code></pre></div>`,6)),n(g,{name:"CommandPalette-Default"},{code:l(()=>[...t[0]||(t[0]=[s("div",{class:"language-vue"},[s("button",{title:"Copy Code",class:"copy"}),s("span",{class:"lang"},"vue"),s("pre",{class:"shiki shiki-themes tokyo-night github-light s_2cy0ei",tabindex:"0",dir:"ltr"},[s("code",null,[s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"<"),s("span",{class:"s_1uuh8p"},"script"),s("span",{class:"s_1i4ay4"}," setup"),s("span",{class:"s_1i4ay4"}," lang"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"ts"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"ref"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"vue"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"Button"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_4q1z3w"}," KeyboardShortcut"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_4q1z3w"}," useKeyboardShortcut"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"frappe-ui"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPalette"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteEmpty"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteFooter"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteGroup"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteInput"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteList"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteItem"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},".."),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"CommandPaletteValue"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},".."),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"// The client filter runs by default, so this list is written once and the")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"// palette narrows it as the user types.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," pages"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_13ahmt"}," [")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {"),s("span",{class:"s_r4oegk"}," name"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"inbox"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," title"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Inbox"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," icon"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"lucide-inbox"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," keywords"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_13ahmt"}," ["),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_2575z4"},"mail"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_13ahmt"},"]"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {"),s("span",{class:"s_r4oegk"}," name"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"people"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," title"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"People"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," icon"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"lucide-users"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {"),s("span",{class:"s_r4oegk"}," name"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"settings"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," title"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Settings"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," icon"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"lucide-settings"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," actions"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_13ahmt"}," [")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"    name"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"new-task"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"    title"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"New task"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"    icon"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"lucide-plus"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"    combo"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Mod+N"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"    name"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"new-note"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"    title"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"New note"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"    icon"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"lucide-file-text"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"    combo"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Mod+Shift+N"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," open"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_indoxt"}," ref"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_40mev6"},"false"),s("span",{class:"s_13ahmt"},")")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," picked"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_indoxt"}," ref"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_w1p9wo"},"''"),s("span",{class:"s_13ahmt"},")")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"// The palette no longer registers a shortcut. The app decides when Mod+K")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"// belongs to it.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_indoxt"},"useKeyboardShortcut"),s("span",{class:"s_13ahmt"},"({")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"  combo"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Mod+K"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"  description"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Open command palette"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_r4oegk"},"  allowInInput"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_40mev6"}," true"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_indoxt"},"  handler"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_13ahmt"}," ()"),s("span",{class:"s_50ecpt"}," =>"),s("span",{class:"s_13ahmt"}," ("),s("span",{class:"s_22m8k2"},"open"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"value"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_40mev6"}," true"),s("span",{class:"s_13ahmt"},")"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"})")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"// `select` hands back exactly the object the item carried, typed as the")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"// palette's value union, so the handler narrows it.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_50ecpt"},"function"),s("span",{class:"s_indoxt"}," select"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_fsg3al"},"value"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_13ahmt"},")"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"  picked"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"value"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_13ahmt"}," ("),s("span",{class:"s_22m8k2"},"value"),s("span",{class:"s_2ekfrt"}," as"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_bsv8nz"},"title"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," string"),s("span",{class:"s_13ahmt"}," })"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"title")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"script"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"<"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"  <"),s("span",{class:"s_1uuh8p"},"div"),s("span",{class:"s_1i4ay4"}," class"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"flex flex-col items-start gap-3"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    <"),s("span",{class:"s_1uuh8p"},"Button"),s("span",{class:"s_1i4ay4"}," @click"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"open = true"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">"),s("span",{class:"s_6am9cx"},"Open command palette (or press Mod+K)"),s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"Button"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    <"),s("span",{class:"s_1uuh8p"},"p"),s("span",{class:"s_1i4ay4"}," v-if"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"picked"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1i4ay4"}," class"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"text-p-sm text-ink-gray-6"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">"),s("span",{class:"s_6am9cx"},"Picked: {{ picked }}"),s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"p"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    <"),s("span",{class:"s_wac0bt"},"CommandPalette"),s("span",{class:"s_1i4ay4"}," v-model:open"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"open"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1i4ay4"}," @select"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"select"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_wac0bt"},"CommandPaletteInput"),s("span",{class:"s_1i4ay4"}," placeholder"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"Search commands"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"}," />")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_wac0bt"},"CommandPaletteList"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"        <"),s("span",{class:"s_wac0bt"},"CommandPaletteGroup"),s("span",{class:"s_1i4ay4"}," label"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"Pages"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          <"),s("span",{class:"s_wac0bt"},"CommandPaletteItem")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            v-for"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"page in pages"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            :key"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"page.name"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            :value"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"page"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            :keywords"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"page.keywords"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          >")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"            <"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1jjt6x"}," #"),s("span",{class:"s_1i4ay4"},"prefix"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"              <"),s("span",{class:"s_1uuh8p"},"span"),s("span",{class:"s_1i4ay4"}," :class"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"[page.icon, 'me-3 size-4 text-ink-gray-7']"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_28rvie"}," /"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"            </"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_6am9cx"},"            {{ page.title }}")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          </"),s("span",{class:"s_wac0bt"},"CommandPaletteItem"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"        </"),s("span",{class:"s_wac0bt"},"CommandPaletteGroup"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"        <"),s("span",{class:"s_wac0bt"},"CommandPaletteGroup"),s("span",{class:"s_1i4ay4"}," label"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"Actions"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          <"),s("span",{class:"s_wac0bt"},"CommandPaletteItem")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            v-for"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"action in actions"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            :key"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"action.name"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            :value"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"action"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          >")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"            <"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1jjt6x"}," #"),s("span",{class:"s_1i4ay4"},"prefix"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"              <"),s("span",{class:"s_1uuh8p"},"span"),s("span",{class:"s_1i4ay4"}," :class"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"[action.icon, 'me-3 size-4 text-ink-gray-7']"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_28rvie"}," /"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"            </"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_6am9cx"},"            {{ action.title }}")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"            <"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1jjt6x"}," #"),s("span",{class:"s_1i4ay4"},"suffix"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"              <"),s("span",{class:"s_wac0bt"},"KeyboardShortcut"),s("span",{class:"s_1i4ay4"}," :combo"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"action.combo"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"}," />")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"            </"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          </"),s("span",{class:"s_wac0bt"},"CommandPaletteItem"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"        </"),s("span",{class:"s_wac0bt"},"CommandPaletteGroup"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      </"),s("span",{class:"s_wac0bt"},"CommandPaletteList"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_wac0bt"},"CommandPaletteEmpty"),s("span",{class:"s_1i4ay4"}," v-slot"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"{ query }"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_6am9cx"},'        Nothing matches "{{ query }}"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      </"),s("span",{class:"s_wac0bt"},"CommandPaletteEmpty"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_wac0bt"},"CommandPaletteFooter"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"        <"),s("span",{class:"s_wac0bt"},"KeyboardShortcut"),s("span",{class:"s_1i4ay4"}," combo"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"Enter"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"}," />"),s("span",{class:"s_6am9cx"}," to run")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"        <"),s("span",{class:"s_wac0bt"},"KeyboardShortcut"),s("span",{class:"s_1i4ay4"}," combo"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"Escape"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"}," />"),s("span",{class:"s_6am9cx"}," to close")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      </"),s("span",{class:"s_wac0bt"},"CommandPaletteFooter"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    </"),s("span",{class:"s_wac0bt"},"CommandPalette"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"  </"),s("span",{class:"s_1uuh8p"},"div"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1zd9e2"},">")])])])],-1)])]),default:l(()=>[n(sa)]),_:1}),t[8]||(t[8]=Z(`<h2 id="opening-it" tabindex="-1">Opening it <a class="header-anchor" href="#opening-it" aria-label="Permalink to “Opening it”">​</a></h2><p>The palette registers no shortcut. Write the one line yourself, so the app decides when <code>Mod+K</code> belongs to the palette and when it belongs to a focused editor:</p><div class="language-js"><button title="Copy Code" class="copy"></button><span class="lang">js</span><pre class="shiki shiki-themes tokyo-night github-light s_2cy0ei" tabindex="0" dir="ltr"><code><span class="line"><span class="s_indoxt">useKeyboardShortcut</span><span class="s_13ahmt">({</span></span>
<span class="line"><span class="s_r4oegk">  combo</span><span class="s_1jjt6x">:</span><span class="s_w1p9wo"> &#39;</span><span class="s_2575z4">Mod+K</span><span class="s_w1p9wo">&#39;</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_r4oegk">  description</span><span class="s_1jjt6x">:</span><span class="s_w1p9wo"> &#39;</span><span class="s_2575z4">Open command palette</span><span class="s_w1p9wo">&#39;</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_1th9sy">  // Guards are off by default, so without this the shortcut dies as soon as</span></span>
<span class="line"><span class="s_1th9sy">  // any field has focus.</span></span>
<span class="line"><span class="s_r4oegk">  allowInInput</span><span class="s_1jjt6x">:</span><span class="s_40mev6"> true</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_indoxt">  handler</span><span class="s_1jjt6x">:</span><span class="s_13ahmt"> ()</span><span class="s_50ecpt"> =&gt;</span><span class="s_13ahmt"> (</span><span class="s_22m8k2">open</span><span class="s_1jjt6x">.</span><span class="s_11933w">value</span><span class="s_2ekfrt"> =</span><span class="s_40mev6"> true</span><span class="s_13ahmt">)</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_13ahmt">})</span></span></code></pre></div><h2 id="filtering" tabindex="-1">Filtering <a class="header-anchor" href="#filtering" aria-label="Permalink to “Filtering”">​</a></h2><p><code>filterable</code> is on by default. Each item matches when the query is a substring of its text, the same rule <a href="/pr-preview/pr-1356/docs/components/combobox"><code>Combobox</code></a> applies to its options.</p><p>An item filters on the text it renders in its default slot. <code>#prefix</code> and <code>#suffix</code> are left out, so a trailing shortcut hint or badge never becomes searchable. Add <code>keywords</code> for aliases the row does not show, and set <code>label</code> when the default slot draws more than the label.</p><div class="language-vue"><button title="Copy Code" class="copy"></button><span class="lang">vue</span><pre class="shiki shiki-themes tokyo-night github-light s_2cy0ei" tabindex="0" dir="ltr"><code><span class="line"><span class="s_1zd9e2">&lt;</span><span class="s_1uuh8p">CommandPaletteItem</span><span class="s_1jjt6x"> :</span><span class="s_1i4ay4">value</span><span class="s_1jjt6x">=</span><span class="s_w1p9wo">&quot;</span><span class="s_22m8k2">page</span><span class="s_w1p9wo">&quot;</span><span class="s_1jjt6x"> :</span><span class="s_1i4ay4">keywords</span><span class="s_1jjt6x">=</span><span class="s_w1p9wo">&quot;</span><span class="s_13ahmt">[</span><span class="s_w1p9wo">&#39;</span><span class="s_2575z4">mail</span><span class="s_w1p9wo">&#39;</span><span class="s_1jjt6x">, </span><span class="s_w1p9wo">&#39;</span><span class="s_2575z4">unread</span><span class="s_w1p9wo">&#39;</span><span class="s_13ahmt">]</span><span class="s_w1p9wo">&quot;</span><span class="s_1zd9e2">&gt;</span></span>
<span class="line"><span class="s_6am9cx">  Inbox</span></span>
<span class="line"><span class="s_6am9cx">  &lt;template #suffix&gt;&lt;KeyboardShortcut combo=&quot;Mod+I&quot; /&gt;&lt;/template&gt;</span></span>
<span class="line"><span class="s_1zd9e2">&lt;/</span><span class="s_1uuh8p">CommandPaletteItem</span><span class="s_1zd9e2">&gt;</span></span></code></pre></div><p>A group hides itself, heading and all, once the filter empties it.</p><h2 id="server-side-search" tabindex="-1">Server-side search <a class="header-anchor" href="#server-side-search" aria-label="Permalink to “Server-side search”">​</a></h2><p>Set <code>:filterable=&quot;false&quot;</code> and refetch on <code>update:query</code>. The backend has already decided what matches, so a second pass on the client would drop its fuzzy and relevance-ranked rows.</p>`,10)),n(g,{name:"CommandPalette-ServerSearch"},{code:l(()=>[...t[1]||(t[1]=[s("div",{class:"language-vue"},[s("button",{title:"Copy Code",class:"copy"}),s("span",{class:"lang"},"vue"),s("pre",{class:"shiki shiki-themes tokyo-night github-light s_2cy0ei",tabindex:"0",dir:"ltr"},[s("code",null,[s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"<"),s("span",{class:"s_1uuh8p"},"script"),s("span",{class:"s_1i4ay4"}," setup"),s("span",{class:"s_1i4ay4"}," lang"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"ts"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"ref"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_4q1z3w"}," watch"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"vue"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"Button"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"frappe-ui"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPalette"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteEmpty"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteGroup"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteInput"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteList"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteItem"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},".."),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},'// `:filterable="false"` hands the matching to the server. Without it, a')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"// second literal substring pass on the client would drop the fuzzy and")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"// relevance-ranked rows the backend just returned (ADR-0009).")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," everything"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_13ahmt"}," [")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {"),s("span",{class:"s_r4oegk"}," name"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"design-review"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," title"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Design review"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," team"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Product"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {"),s("span",{class:"s_r4oegk"}," name"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"release-plan"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," title"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Release plan"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," team"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Engineering"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {"),s("span",{class:"s_r4oegk"}," name"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"onboarding"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," title"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Onboarding checklist"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," team"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"People"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {"),s("span",{class:"s_r4oegk"}," name"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"q3-budget"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," title"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Q3 budget"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," team"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Finance"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," open"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_indoxt"}," ref"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_40mev6"},"false"),s("span",{class:"s_13ahmt"},")")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," query"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_indoxt"}," ref"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_w1p9wo"},"''"),s("span",{class:"s_13ahmt"},")")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," results"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_indoxt"}," ref"),s("span",{class:"s_1jjt6x"},"<"),s("span",{class:"s_2ekfrt"},"typeof"),s("span",{class:"s_22m8k2"}," everything"),s("span",{class:"s_1jjt6x"},">"),s("span",{class:"s_13ahmt"},"([])")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," loading"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_indoxt"}," ref"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_40mev6"},"false"),s("span",{class:"s_13ahmt"},")")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"let"),s("span",{class:"s_2a1oer"}," timer"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," ReturnType"),s("span",{class:"s_1jjt6x"},"<"),s("span",{class:"s_2ekfrt"},"typeof"),s("span",{class:"s_22m8k2"}," setTimeout"),s("span",{class:"s_1jjt6x"},">"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_i592pt"}," undefined")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"// A debounced refetch stands in for the real request.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_indoxt"},"watch"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_22m8k2"},"query"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_13ahmt"}," ("),s("span",{class:"s_fsg3al"},"text"),s("span",{class:"s_13ahmt"},")"),s("span",{class:"s_50ecpt"}," =>"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_indoxt"},"  clearTimeout"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_22m8k2"},"timer"),s("span",{class:"s_13ahmt"},")")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_50ecpt"},"  if"),s("span",{class:"s_13ahmt"}," ("),s("span",{class:"s_50ecpt"},"!"),s("span",{class:"s_22m8k2"},"text"),s("span",{class:"s_13ahmt"},") {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"    results"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"value"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_13ahmt"}," []")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"    loading"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"value"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_40mev6"}," false")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_29n2kq"},"    return")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  }")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"  loading"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"value"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_40mev6"}," true")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"  timer"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_indoxt"}," setTimeout"),s("span",{class:"s_13ahmt"},"(() "),s("span",{class:"s_50ecpt"},"=>"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"    const"),s("span",{class:"s_295sjd"}," needle"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_22m8k2"}," text"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_indoxt"},"toLowerCase"),s("span",{class:"s_13ahmt"},"()")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"    results"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"value"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_22m8k2"}," everything"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_indoxt"},"filter"),s("span",{class:"s_13ahmt"},"(")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"      ("),s("span",{class:"s_fsg3al"},"row"),s("span",{class:"s_13ahmt"},") "),s("span",{class:"s_50ecpt"},"=>")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"        row"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"title"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_indoxt"},"toLowerCase"),s("span",{class:"s_13ahmt"},"()"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_indoxt"},"includes"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_22m8k2"},"needle"),s("span",{class:"s_13ahmt"},") "),s("span",{class:"s_50ecpt"},"||")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"        row"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"team"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_indoxt"},"toLowerCase"),s("span",{class:"s_13ahmt"},"()"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_indoxt"},"includes"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_22m8k2"},"needle"),s("span",{class:"s_13ahmt"},")"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"    )")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"    loading"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"value"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_40mev6"}," false")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  }"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_40mev6"}," 300"),s("span",{class:"s_13ahmt"},")")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"})")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"script"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"<"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"  <"),s("span",{class:"s_1uuh8p"},"div"),s("span",{class:"s_1i4ay4"}," class"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"flex flex-col items-start gap-3"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    <"),s("span",{class:"s_1uuh8p"},"Button"),s("span",{class:"s_1i4ay4"}," @click"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"open = true"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">"),s("span",{class:"s_6am9cx"},"Search the server"),s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"Button"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    <"),s("span",{class:"s_wac0bt"},"CommandPalette")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"      v-model:open"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"open"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"      v-model:query"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"query"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"      :filterable"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"false"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    >")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_wac0bt"},"CommandPaletteInput"),s("span",{class:"s_1i4ay4"}," placeholder"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"Search documents"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"}," />")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"      <!-- The palette's own slot is open, so a loading row needs no extra")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"      part. It sits outside the list, which owns options and groups only. -->")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_1uuh8p"},"div")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"        v-if"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"loading"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"        class"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"px-4.5 py-8 text-center text-base text-ink-gray-5"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      >")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_6am9cx"},"        Searching…")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      </"),s("span",{class:"s_1uuh8p"},"div"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_wac0bt"},"CommandPaletteList"),s("span",{class:"s_1i4ay4"}," v-else"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"        <"),s("span",{class:"s_wac0bt"},"CommandPaletteGroup"),s("span",{class:"s_1i4ay4"}," label"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"Documents"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          <"),s("span",{class:"s_wac0bt"},"CommandPaletteItem")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            v-for"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"row in results"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            :key"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"row.name"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            :value"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"row"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          >")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_6am9cx"},"            {{ row.title }}")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"            <"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1jjt6x"}," #"),s("span",{class:"s_1i4ay4"},"suffix"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"              <"),s("span",{class:"s_1uuh8p"},"span"),s("span",{class:"s_1i4ay4"}," class"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"text-ink-gray-5"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">"),s("span",{class:"s_6am9cx"},"{{ row.team }}"),s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"span"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"            </"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          </"),s("span",{class:"s_wac0bt"},"CommandPaletteItem"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"        </"),s("span",{class:"s_wac0bt"},"CommandPaletteGroup"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      </"),s("span",{class:"s_wac0bt"},"CommandPaletteList"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_wac0bt"},"CommandPaletteEmpty"),s("span",{class:"s_1i4ay4"}," v-if"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"!loading"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1i4ay4"}," v-slot"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"{ query: text }"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_6am9cx"},"        {{ text ? `No documents match \"${text}\"` : 'Type to search' }}")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      </"),s("span",{class:"s_wac0bt"},"CommandPaletteEmpty"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    </"),s("span",{class:"s_wac0bt"},"CommandPalette"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"  </"),s("span",{class:"s_1uuh8p"},"div"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1zd9e2"},">")])])])],-1)])]),default:l(()=>[n(Zs)]),_:1}),t[9]||(t[9]=s("h2",{id:"items-that-are-links",tabindex:"-1"},[a("Items that are links "),s("a",{class:"header-anchor",href:"#items-that-are-links","aria-label":"Permalink to “Items that are links”"},"​")],-1)),t[10]||(t[10]=s("p",null,[a("Give an item "),s("code",null,'as="a"'),a(" and an "),s("code",null,"href"),a(" and it renders a real anchor, so middle-click and modifier-click open a new tab natively. "),s("code",null,"select"),a(" carries the click that picked the row in "),s("code",null,"event.detail.originalEvent"),a(", which is where the modifier keys are.")],-1)),n(g,{name:"CommandPalette-Links"},{code:l(()=>[...t[2]||(t[2]=[s("div",{class:"language-vue"},[s("button",{title:"Copy Code",class:"copy"}),s("span",{class:"lang"},"vue"),s("pre",{class:"shiki shiki-themes tokyo-night github-light s_2cy0ei",tabindex:"0",dir:"ltr"},[s("code",null,[s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"<"),s("span",{class:"s_1uuh8p"},"script"),s("span",{class:"s_1i4ay4"}," setup"),s("span",{class:"s_1i4ay4"}," lang"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"ts"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"ref"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"vue"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"Button"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"frappe-ui"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPalette"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteEmpty"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteGroup"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteInput"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteList"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_4q1z3w"},"  CommandPaletteItem"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},".."),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"CommandPaletteSelectEvent"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_4q1z3w"}," CommandPaletteValue"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},".."),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},'// `as="a"` plus `href` makes the row a real link, so middle-click,')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},'// Cmd-click and "open in a new tab" all work the way the browser does')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"// them. Nothing here re-implements that.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," docs"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_13ahmt"}," [")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {"),s("span",{class:"s_r4oegk"}," link"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"/docs/components/button"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," text"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Button"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {"),s("span",{class:"s_r4oegk"}," link"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"/docs/components/dialog"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," text"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Dialog"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  {"),s("span",{class:"s_r4oegk"}," link"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"/docs/components/combobox"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_r4oegk"}," text"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"Combobox"),s("span",{class:"s_w1p9wo"},"'"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_1jjt6x"},",")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," open"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_indoxt"}," ref"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_40mev6"},"false"),s("span",{class:"s_13ahmt"},")")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"const"),s("span",{class:"s_295sjd"}," visited"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_indoxt"}," ref"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_w1p9wo"},"''"),s("span",{class:"s_13ahmt"},")")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_50ecpt"},"function"),s("span",{class:"s_indoxt"}," select"),s("span",{class:"s_13ahmt"},"("),s("span",{class:"s_fsg3al"},"value"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_fsg3al"}," event"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_13ahmt"},")"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"  const"),s("span",{class:"s_295sjd"}," item"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_22m8k2"}," value"),s("span",{class:"s_2ekfrt"}," as"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_bsv8nz"},"link"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," string"),s("span",{class:"s_13ahmt"}," }")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_252irl"},"  const"),s("span",{class:"s_295sjd"}," click"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_22m8k2"}," event"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_22m8k2"},"detail"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"originalEvent")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  // Let the browser take modifier-clicks through the `href`.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_50ecpt"},"  if"),s("span",{class:"s_13ahmt"}," ("),s("span",{class:"s_22m8k2"},"click"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"metaKey"),s("span",{class:"s_50ecpt"}," ||"),s("span",{class:"s_22m8k2"}," click"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"ctrlKey"),s("span",{class:"s_50ecpt"}," ||"),s("span",{class:"s_22m8k2"}," click"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"shiftKey"),s("span",{class:"s_50ecpt"}," ||"),s("span",{class:"s_22m8k2"}," click"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"button"),s("span",{class:"s_50ecpt"}," ==="),s("span",{class:"s_40mev6"}," 1"),s("span",{class:"s_13ahmt"},") {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_29n2kq"},"    return")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"  }")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"  click"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_indoxt"},"preventDefault"),s("span",{class:"s_13ahmt"},"()")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_22m8k2"},"  visited"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"value"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_22m8k2"}," item"),s("span",{class:"s_1jjt6x"},"."),s("span",{class:"s_11933w"},"link")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"script"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"<"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"  <"),s("span",{class:"s_1uuh8p"},"div"),s("span",{class:"s_1i4ay4"}," class"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"flex flex-col items-start gap-3"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    <"),s("span",{class:"s_1uuh8p"},"Button"),s("span",{class:"s_1i4ay4"}," @click"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"open = true"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">"),s("span",{class:"s_6am9cx"},"Search the docs"),s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"Button"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    <"),s("span",{class:"s_1uuh8p"},"p"),s("span",{class:"s_1i4ay4"}," v-if"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"visited"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1i4ay4"}," class"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"text-p-sm text-ink-gray-6"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_6am9cx"},"      Would navigate to {{ visited }}")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    </"),s("span",{class:"s_1uuh8p"},"p"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    <"),s("span",{class:"s_wac0bt"},"CommandPalette"),s("span",{class:"s_1i4ay4"}," v-model:open"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"open"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1i4ay4"}," @select"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"select"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_wac0bt"},"CommandPaletteInput"),s("span",{class:"s_1i4ay4"}," placeholder"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"Search documentation"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"}," />")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_wac0bt"},"CommandPaletteList"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"        <"),s("span",{class:"s_wac0bt"},"CommandPaletteGroup"),s("span",{class:"s_1i4ay4"}," label"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"Components"),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          <"),s("span",{class:"s_wac0bt"},"CommandPaletteItem")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            v-for"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"page in docs"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            :key"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"page.link"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            as"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"a"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            :href"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"page.link"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1i4ay4"},"            :value"),s("span",{class:"s_1jjt6x"},"="),s("span",{class:"s_w1p9wo"},'"'),s("span",{class:"s_2575z4"},"page"),s("span",{class:"s_w1p9wo"},'"')]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          >")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_6am9cx"},"            {{ page.text }}")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"          </"),s("span",{class:"s_wac0bt"},"CommandPaletteItem"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"        </"),s("span",{class:"s_wac0bt"},"CommandPaletteGroup"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      </"),s("span",{class:"s_wac0bt"},"CommandPaletteList"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"      <"),s("span",{class:"s_wac0bt"},"CommandPaletteEmpty"),s("span",{class:"s_1zd9e2"}," />")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"    </"),s("span",{class:"s_wac0bt"},"CommandPalette"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"  </"),s("span",{class:"s_1uuh8p"},"div"),s("span",{class:"s_1zd9e2"},">")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1zd9e2"},"</"),s("span",{class:"s_1uuh8p"},"template"),s("span",{class:"s_1zd9e2"},">")])])])],-1)])]),default:l(()=>[n(Os)]),_:1}),t[11]||(t[11]=Z(`<h2 id="keeping-it-open" tabindex="-1">Keeping it open <a class="header-anchor" href="#keeping-it-open" aria-label="Permalink to “Keeping it open”">​</a></h2><p>The palette closes after a pick. Call <code>event.preventDefault()</code> in the <code>select</code> handler to keep it open, for a row that switches the palette into a mode instead of running a command.</p><div class="language-js"><button title="Copy Code" class="copy"></button><span class="lang">js</span><pre class="shiki shiki-themes tokyo-night github-light s_2cy0ei" tabindex="0" dir="ltr"><code><span class="line"><span class="s_50ecpt">function</span><span class="s_indoxt"> select</span><span class="s_13ahmt">(</span><span class="s_fsg3al">value</span><span class="s_1jjt6x">,</span><span class="s_fsg3al"> event</span><span class="s_13ahmt">)</span><span class="s_13ahmt"> {</span></span>
<span class="line"><span class="s_50ecpt">  if</span><span class="s_13ahmt"> (</span><span class="s_22m8k2">value</span><span class="s_1jjt6x">.</span><span class="s_11933w">kind</span><span class="s_50ecpt"> ===</span><span class="s_w1p9wo"> &#39;</span><span class="s_2575z4">mode</span><span class="s_w1p9wo">&#39;</span><span class="s_13ahmt">) {</span></span>
<span class="line"><span class="s_22m8k2">    event</span><span class="s_1jjt6x">.</span><span class="s_indoxt">preventDefault</span><span class="s_13ahmt">()</span></span>
<span class="line"><span class="s_22m8k2">    mode</span><span class="s_1jjt6x">.</span><span class="s_11933w">value</span><span class="s_2ekfrt"> =</span><span class="s_22m8k2"> value</span><span class="s_1jjt6x">.</span><span class="s_11933w">name</span></span>
<span class="line"><span class="s_13ahmt">  }</span></span>
<span class="line"><span class="s_13ahmt">}</span></span></code></pre></div><p>When the rows change under the same query, such as after a mode switch, the keyboard stays on the same row when its value is still listed, else moves to the first row.</p><p>On close, the focus returns to whatever opened the palette, unless a picked command moved it. Move it in a post-flush watcher on <code>open</code>, because the dialog still traps the focus while the <code>select</code> handler runs.</p><div class="language-js"><button title="Copy Code" class="copy"></button><span class="lang">js</span><pre class="shiki shiki-themes tokyo-night github-light s_2cy0ei" tabindex="0" dir="ltr"><code><span class="line"><span class="s_indoxt">watch</span><span class="s_13ahmt">(</span></span>
<span class="line"><span class="s_22m8k2">  open</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_13ahmt">  (</span><span class="s_fsg3al">isOpen</span><span class="s_13ahmt">)</span><span class="s_50ecpt"> =&gt;</span><span class="s_13ahmt"> {</span></span>
<span class="line"><span class="s_50ecpt">    if</span><span class="s_13ahmt"> (</span><span class="s_50ecpt">!</span><span class="s_22m8k2">isOpen</span><span class="s_50ecpt"> &amp;&amp;</span><span class="s_22m8k2"> picked</span><span class="s_1jjt6x">.</span><span class="s_11933w">value</span><span class="s_13ahmt">) </span><span class="s_22m8k2">field</span><span class="s_1jjt6x">.</span><span class="s_11933w">value</span><span class="s_1jjt6x">.</span><span class="s_indoxt">focus</span><span class="s_13ahmt">()</span></span>
<span class="line"><span class="s_13ahmt">  }</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_13ahmt">  {</span><span class="s_r4oegk"> flush</span><span class="s_1jjt6x">:</span><span class="s_w1p9wo"> &#39;</span><span class="s_2575z4">post</span><span class="s_w1p9wo">&#39;</span><span class="s_13ahmt"> }</span><span class="s_1jjt6x">,</span></span>
<span class="line"><span class="s_13ahmt">)</span></span></code></pre></div><h2 id="styling-hooks" tabindex="-1">Styling hooks <a class="header-anchor" href="#styling-hooks" aria-label="Permalink to “Styling hooks”">​</a></h2><p>Every part stamps <code>data-slot</code>. An item adds <code>data-state=&quot;active&quot;</code> while the keyboard or the pointer is on it, and <code>data-disabled</code> when it cannot be picked. Items hand <code>active</code> and <code>disabled</code> to every one of their slots.</p><p>There is no selected state. A pick closes the palette, and a pick that keeps it open does so by preventing the event, which is the same signal that tells the list not to record the row.</p><h2 id="api-reference" tabindex="-1">API Reference <a class="header-anchor" href="#api-reference" aria-label="Permalink to “API Reference”">​</a></h2><h3 id="commandpalette-1" tabindex="-1">CommandPalette <a class="header-anchor" href="#commandpalette-1" aria-label="Permalink to “CommandPalette”">​</a></h3>`,11)),n(R,{name:"CommandPalette",data:m},{code:l(()=>[...t[3]||(t[3]=[s("div",{class:"language-typescript"},[s("button",{title:"Copy Code",class:"copy"}),s("span",{class:"lang"},"typescript"),s("pre",{class:"shiki shiki-themes tokyo-night github-light s_2cy0ei",tabindex:"0",dir:"ltr"},[s("code",null,[s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"AcceptableValue"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"reka-ui"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"Component"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"vue"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"/**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * A value a `CommandPaletteItem` can carry. The palette hands it back")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * untouched in `select`, so most apps pass their own command object.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_euu481"}," AcceptableValue")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"/**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * The event `CommandPalette` and `CommandPaletteItem` emit on `select`.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," *")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * `detail.originalEvent` is the click that picked the item, so a caller can")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * read `metaKey`, `ctrlKey`, `shiftKey` and `button`. Call `preventDefault()`")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * on the event itself to keep the palette open.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_euu481"}," CustomEvent"),s("span",{class:"s_1jjt6x"},"<"),s("span",{class:"s_13ahmt"},"{")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  originalEvent"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," PointerEvent")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  value"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_euu481"}," CommandPaletteValue")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}"),s("span",{class:"s_1jjt6x"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Filter the items against the query on the client. Set it to `false` when a")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * server search already decided what matches (ADR-0009), then refetch on")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * `update:query` yourself.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  filterable"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * The dialog's accessible name, and the list's. It is read by screen readers")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * and never drawn, because the palette's shell has no header.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  title"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteEmits"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Fired when the user picks an item. The palette closes right after, unless")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * the handler calls `event.preventDefault()`.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  select"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_13ahmt"}," ["),s("span",{class:"s_euu481"},"value"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_euu481"}," event"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The current search text. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  query"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value of the item the keyboard is on, or `undefined`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_i592pt"}," undefined")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether no item is on screen, hidden by the query or never given. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  empty"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteInputProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Placeholder text for the search field. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  placeholder"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteGroupProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Heading above the group's items. Leave it out to group without a heading. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  label"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value the palette reports in `select`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  value"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Text the client filter matches. It defaults to the item's own rendered")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * text, so set it only when the default slot draws more than the label.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * An item that draws no text at all has to set it, or the filter can never")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * narrow it away.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  label"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Extra words the client filter matches, on top of the label. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  keywords"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string"),s("span",{class:"s_13ahmt"},"[]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Stop the user picking this item. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  disabled"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Element the item renders as. Use `a` with an `href` for a real link, so")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * middle-click and modifier-click open a new tab.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  as"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_euu481"}," Component")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemEmits"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Fired when this item is picked, before the palette's own `select`. Call")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * `event.preventDefault()` to keep the palette open.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  select"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_13ahmt"}," ["),s("span",{class:"s_euu481"},"event"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether the keyboard or the pointer is on this item. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether the item cannot be picked. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  disabled"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteEmptySlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The current search text. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  query"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteFooterSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value of the item the keyboard is on, or `undefined`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_i592pt"}," undefined")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")])])])],-1)])]),_:1}),n(I,{data:c}),n(ps,{data:p}),t[12]||(t[12]=s("h3",{id:"commandpaletteinput",tabindex:"-1"},[a("CommandPaletteInput "),s("a",{class:"header-anchor",href:"#commandpaletteinput","aria-label":"Permalink to “CommandPaletteInput”"},"​")],-1)),n(R,{name:"CommandPaletteInput",data:_},{code:l(()=>[...t[4]||(t[4]=[s("div",{class:"language-typescript"},[s("button",{title:"Copy Code",class:"copy"}),s("span",{class:"lang"},"typescript"),s("pre",{class:"shiki shiki-themes tokyo-night github-light s_2cy0ei",tabindex:"0",dir:"ltr"},[s("code",null,[s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"AcceptableValue"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"reka-ui"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"Component"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"vue"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"/**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * A value a `CommandPaletteItem` can carry. The palette hands it back")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * untouched in `select`, so most apps pass their own command object.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_euu481"}," AcceptableValue")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"/**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * The event `CommandPalette` and `CommandPaletteItem` emit on `select`.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," *")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * `detail.originalEvent` is the click that picked the item, so a caller can")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * read `metaKey`, `ctrlKey`, `shiftKey` and `button`. Call `preventDefault()`")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * on the event itself to keep the palette open.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_euu481"}," CustomEvent"),s("span",{class:"s_1jjt6x"},"<"),s("span",{class:"s_13ahmt"},"{")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  originalEvent"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," PointerEvent")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  value"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_euu481"}," CommandPaletteValue")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}"),s("span",{class:"s_1jjt6x"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Filter the items against the query on the client. Set it to `false` when a")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * server search already decided what matches (ADR-0009), then refetch on")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * `update:query` yourself.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  filterable"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * The dialog's accessible name, and the list's. It is read by screen readers")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * and never drawn, because the palette's shell has no header.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  title"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteEmits"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Fired when the user picks an item. The palette closes right after, unless")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * the handler calls `event.preventDefault()`.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  select"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_13ahmt"}," ["),s("span",{class:"s_euu481"},"value"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_euu481"}," event"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The current search text. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  query"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value of the item the keyboard is on, or `undefined`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_i592pt"}," undefined")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether no item is on screen, hidden by the query or never given. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  empty"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteInputProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Placeholder text for the search field. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  placeholder"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteGroupProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Heading above the group's items. Leave it out to group without a heading. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  label"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value the palette reports in `select`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  value"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Text the client filter matches. It defaults to the item's own rendered")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * text, so set it only when the default slot draws more than the label.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * An item that draws no text at all has to set it, or the filter can never")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * narrow it away.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  label"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Extra words the client filter matches, on top of the label. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  keywords"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string"),s("span",{class:"s_13ahmt"},"[]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Stop the user picking this item. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  disabled"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Element the item renders as. Use `a` with an `href` for a real link, so")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * middle-click and modifier-click open a new tab.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  as"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_euu481"}," Component")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemEmits"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Fired when this item is picked, before the palette's own `select`. Call")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * `event.preventDefault()` to keep the palette open.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  select"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_13ahmt"}," ["),s("span",{class:"s_euu481"},"event"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether the keyboard or the pointer is on this item. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether the item cannot be picked. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  disabled"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteEmptySlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The current search text. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  query"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteFooterSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value of the item the keyboard is on, or `undefined`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_i592pt"}," undefined")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")])])])],-1)])]),_:1}),n(I,{data:h}),t[13]||(t[13]=s("h3",{id:"commandpalettelist",tabindex:"-1"},[a("CommandPaletteList "),s("a",{class:"header-anchor",href:"#commandpalettelist","aria-label":"Permalink to “CommandPaletteList”"},"​")],-1)),n(I,{data:u}),t[14]||(t[14]=s("h3",{id:"commandpalettegroup",tabindex:"-1"},[a("CommandPaletteGroup "),s("a",{class:"header-anchor",href:"#commandpalettegroup","aria-label":"Permalink to “CommandPaletteGroup”"},"​")],-1)),n(R,{name:"CommandPaletteGroup",data:i},{code:l(()=>[...t[5]||(t[5]=[s("div",{class:"language-typescript"},[s("button",{title:"Copy Code",class:"copy"}),s("span",{class:"lang"},"typescript"),s("pre",{class:"shiki shiki-themes tokyo-night github-light s_2cy0ei",tabindex:"0",dir:"ltr"},[s("code",null,[s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"AcceptableValue"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"reka-ui"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"Component"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"vue"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"/**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * A value a `CommandPaletteItem` can carry. The palette hands it back")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * untouched in `select`, so most apps pass their own command object.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_euu481"}," AcceptableValue")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"/**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * The event `CommandPalette` and `CommandPaletteItem` emit on `select`.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," *")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * `detail.originalEvent` is the click that picked the item, so a caller can")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * read `metaKey`, `ctrlKey`, `shiftKey` and `button`. Call `preventDefault()`")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * on the event itself to keep the palette open.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_euu481"}," CustomEvent"),s("span",{class:"s_1jjt6x"},"<"),s("span",{class:"s_13ahmt"},"{")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  originalEvent"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," PointerEvent")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  value"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_euu481"}," CommandPaletteValue")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}"),s("span",{class:"s_1jjt6x"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Filter the items against the query on the client. Set it to `false` when a")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * server search already decided what matches (ADR-0009), then refetch on")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * `update:query` yourself.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  filterable"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * The dialog's accessible name, and the list's. It is read by screen readers")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * and never drawn, because the palette's shell has no header.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  title"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteEmits"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Fired when the user picks an item. The palette closes right after, unless")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * the handler calls `event.preventDefault()`.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  select"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_13ahmt"}," ["),s("span",{class:"s_euu481"},"value"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_euu481"}," event"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The current search text. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  query"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value of the item the keyboard is on, or `undefined`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_i592pt"}," undefined")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether no item is on screen, hidden by the query or never given. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  empty"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteInputProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Placeholder text for the search field. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  placeholder"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteGroupProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Heading above the group's items. Leave it out to group without a heading. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  label"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value the palette reports in `select`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  value"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Text the client filter matches. It defaults to the item's own rendered")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * text, so set it only when the default slot draws more than the label.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * An item that draws no text at all has to set it, or the filter can never")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * narrow it away.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  label"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Extra words the client filter matches, on top of the label. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  keywords"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string"),s("span",{class:"s_13ahmt"},"[]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Stop the user picking this item. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  disabled"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Element the item renders as. Use `a` with an `href` for a real link, so")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * middle-click and modifier-click open a new tab.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  as"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_euu481"}," Component")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemEmits"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Fired when this item is picked, before the palette's own `select`. Call")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * `event.preventDefault()` to keep the palette open.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  select"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_13ahmt"}," ["),s("span",{class:"s_euu481"},"event"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether the keyboard or the pointer is on this item. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether the item cannot be picked. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  disabled"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteEmptySlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The current search text. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  query"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteFooterSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value of the item the keyboard is on, or `undefined`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_i592pt"}," undefined")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")])])])],-1)])]),_:1}),n(I,{data:e}),t[15]||(t[15]=s("h3",{id:"commandpaletteitem",tabindex:"-1"},[a("CommandPaletteItem "),s("a",{class:"header-anchor",href:"#commandpaletteitem","aria-label":"Permalink to “CommandPaletteItem”"},"​")],-1)),n(R,{name:"CommandPaletteItem",data:d},{code:l(()=>[...t[6]||(t[6]=[s("div",{class:"language-typescript"},[s("button",{title:"Copy Code",class:"copy"}),s("span",{class:"lang"},"typescript"),s("pre",{class:"shiki shiki-themes tokyo-night github-light s_2cy0ei",tabindex:"0",dir:"ltr"},[s("code",null,[s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"AcceptableValue"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"reka-ui"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"import"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_13ahmt"}," { "),s("span",{class:"s_4q1z3w"},"Component"),s("span",{class:"s_13ahmt"}," }"),s("span",{class:"s_edvzsf"}," from"),s("span",{class:"s_w1p9wo"}," '"),s("span",{class:"s_2575z4"},"vue"),s("span",{class:"s_w1p9wo"},"'")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"/**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * A value a `CommandPaletteItem` can carry. The palette hands it back")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * untouched in `select`, so most apps pass their own command object.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_euu481"}," AcceptableValue")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"/**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * The event `CommandPalette` and `CommandPaletteItem` emit on `select`.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," *")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * `detail.originalEvent` is the click that picked the item, so a caller can")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * read `metaKey`, `ctrlKey`, `shiftKey` and `button`. Call `preventDefault()`")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," * on the event itself to keep the palette open.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"}," */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," type"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_2ekfrt"}," ="),s("span",{class:"s_euu481"}," CustomEvent"),s("span",{class:"s_1jjt6x"},"<"),s("span",{class:"s_13ahmt"},"{")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  originalEvent"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," PointerEvent")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  value"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_euu481"}," CommandPaletteValue")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}"),s("span",{class:"s_1jjt6x"},">")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Filter the items against the query on the client. Set it to `false` when a")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * server search already decided what matches (ADR-0009), then refetch on")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * `update:query` yourself.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  filterable"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * The dialog's accessible name, and the list's. It is read by screen readers")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * and never drawn, because the palette's shell has no header.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  title"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteEmits"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Fired when the user picks an item. The palette closes right after, unless")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * the handler calls `event.preventDefault()`.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  select"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_13ahmt"}," ["),s("span",{class:"s_euu481"},"value"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_1jjt6x"},","),s("span",{class:"s_euu481"}," event"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The current search text. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  query"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value of the item the keyboard is on, or `undefined`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_i592pt"}," undefined")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether no item is on screen, hidden by the query or never given. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  empty"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteInputProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Placeholder text for the search field. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  placeholder"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteGroupProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Heading above the group's items. Leave it out to group without a heading. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  label"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value the palette reports in `select`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  value"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Text the client filter matches. It defaults to the item's own rendered")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * text, so set it only when the default slot draws more than the label.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * An item that draws no text at all has to set it, or the filter can never")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * narrow it away.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  label"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Extra words the client filter matches, on top of the label. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  keywords"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string"),s("span",{class:"s_13ahmt"},"[]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Stop the user picking this item. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  disabled"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Element the item renders as. Use `a` with an `href` for a real link, so")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * middle-click and modifier-click open a new tab.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  as"),s("span",{class:"s_2ekfrt"},"?:"),s("span",{class:"s_i592pt"}," string"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_euu481"}," Component")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemEmits"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /**")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * Fired when this item is picked, before the palette's own `select`. Call")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   * `event.preventDefault()` to keep the palette open.")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"   */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  select"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_13ahmt"}," ["),s("span",{class:"s_euu481"},"event"),s("span",{class:"s_1jjt6x"},":"),s("span",{class:"s_euu481"}," CommandPaletteSelectEvent"),s("span",{class:"s_13ahmt"},"]")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteItemSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether the keyboard or the pointer is on this item. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** Whether the item cannot be picked. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  disabled"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," boolean")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteEmptySlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The current search text. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  query"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_i592pt"}," string")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")]),a(`
`),s("span",{class:"line"}),a(`
`),s("span",{class:"line"},[s("span",{class:"s_edvzsf"},"export"),s("span",{class:"s_50ecpt"}," interface"),s("span",{class:"s_euu481"}," CommandPaletteFooterSlotProps"),s("span",{class:"s_13ahmt"}," {")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_1th9sy"},"  /** The value of the item the keyboard is on, or `undefined`. */")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_bsv8nz"},"  active"),s("span",{class:"s_2ekfrt"},":"),s("span",{class:"s_euu481"}," CommandPaletteValue"),s("span",{class:"s_2ekfrt"}," |"),s("span",{class:"s_i592pt"}," undefined")]),a(`
`),s("span",{class:"line"},[s("span",{class:"s_13ahmt"},"}")])])])],-1)])]),_:1}),n(I,{data:E}),n(ps,{data:T}),t[16]||(t[16]=s("h3",{id:"commandpaletteempty",tabindex:"-1"},[a("CommandPaletteEmpty "),s("a",{class:"header-anchor",href:"#commandpaletteempty","aria-label":"Permalink to “CommandPaletteEmpty”"},"​")],-1)),n(I,{data:q}),t[17]||(t[17]=s("h3",{id:"commandpalettefooter",tabindex:"-1"},[a("CommandPaletteFooter "),s("a",{class:"header-anchor",href:"#commandpalettefooter","aria-label":"Permalink to “CommandPaletteFooter”"},"​")],-1)),n(I,{data:$})])}}});export{ia as __pageData,oa as default};
