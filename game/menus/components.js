'use strict';
const $=q=>document.querySelector(q),ui=$('#ui'),layer=$('#layer'),tools=$('#tools');
const icons={
 Battle:'M3 3l4 1 12 12-3 3L4 7z M14 19l5-5m-1 4 3 3M4 21l5-5M3 15l6 6m4-13 4-4 4-1-1 4-4 4',
 Arcade:'M3 21h18M5 21V6h2V3h3v3h4V3h3v3h2v15M5 10h14m-9 11v-5a2 2 0 014 0v5',
 Survival:'M12 2c3 2 6 3 9 3v6c0 5-4 9-9 11-5-2-9-6-9-11V5c3 0 6-1 9-3zM12 5v14M7 10h10',
 'Boss Battles':'M5 10C1 9 2 4 2 3c2 2 4 2 6 3m11 4c4-1 3-6 3-7-2 2-4 2-6 3M9 19v2h6v-2l4-3V9l-3-4H8L5 9v7zM8 11l2 2H8zm8 0-2 2h2zm-4 4-1 2h2z',
 Training:'M21 12a9 9 0 11-9-9M17 12a5 5 0 11-5-5M12 12l7-7m-3 3V5l4-4v3h3l-4 4z',
 Archives:'M12 6C8 3 4 4 2 4v15c3 0 6-1 10 2 4-3 7-2 10-2V4c-3 0-6-1-10 2v15M5 8l4 1M5 12l4 1m6-4 4-1m-4 5 4-1',
 Settings:'M10 2h4l.7 2.5 2.2 1.2 2.6-.6 2 3.6-1.9 1.9v2.8l1.9 1.9-2 3.6-2.6-.6-2.2 1.2L14 22h-4l-.7-2.5-2.2-1.2-2.6.6-2-3.6 1.9-1.9v-2.8L2.5 8.7l2-3.6 2.6.6 2.2-1.2zM16 12a4 4 0 11-8 0 4 4 0 018 0',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 exit:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
 pad:'M8 6h8c4 0 5 4 6 11 0 3-3 3-5 1l-2-2H9l-2 2c-2 2-5 2-5-1C3 10 4 6 8 6zM6 11h4M8 9v4m7-1h.2M18 10h.2',
 close:'M5 5l14 14M19 5 5 19',plus:'M12 4v16M4 12h16',pause:'M8 5v14M16 5v14',
 back:'M9 5l-6 7 6 7M3 12h12a5 5 0 010 10h-2',
 star:'M12 1l2.7 8L23 12l-8.3 2.5L12 23l-2.5-8.5L1 12l8.5-3z',
 random:'M3 6h4l10 12h4m-4-4 4 4-4 4M3 18h4l3-4m4-5 3-3h4m-4-4 4 4-4 4',
 heart:'M12 21L3 12C-2 5 7 0 12 7c5-7 14-2 9 5z'
}
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k==='pause'?3:1.65}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(a,t,c='tiny',attrs='')=>`<button class="${c}" data-a="${a}" ${attrs}>${t}</button>`;
const iconBtn=(a,k,t)=>btn(a,ico(k),'circle',`aria-label="${t}" title="${t}"`);
const face=(id,c='')=>`<span class="face ${c}" style="--x:${.4+(id%4)*99.2/3}%;--y:${.4+Math.floor(id/4)*99.2/3}%"></span>`;
const bossFace=k=>{const v=bossDefinitions[k].visual;return `<span class="bossart row${v.cardRow}" style="--x:${v.cardX}%;--y:${v.cardY}%"></span>`};
const keyName=k=>k.startsWith('Arrow')?k.slice(5):k.replace('Key','').replace('Digit','').replace('Left',' L').replace('Right',' R').replace('Control','Ctrl');
const kb=k=>`<kbd>${prefs.bindings[k]?keyName(prefs.bindings[k]):k}</kbd>`;
const opts=(list,n)=>list.map((s,i)=>`<option value="${i}" ${i===n?'selected':''}>${s}</option>`).join('');
const sel=(key,list,n,title)=>`<select data-s="${key}" aria-label="${title}">${opts(list,n)}</select>`;
const header=(title,sub,back='back')=>`<header>${iconBtn(back,'back','Back')}<div><div class="eyebrow">${sub}</div><h2>${title}</h2></div></header>`;
