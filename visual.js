const paths={
home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
org:'M9 3h6v5H9z M12 8v4M5 16v-4h14v4 M2 16h6v5H2zM16 16h6v5h-6z',
city:'M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2',
farm:'M2 11l4-6 6-3 6 3 4 6M4 10v11h16V10M8 21V11h8v10m-8-10 8 10m0-10-8 10',
house:'M2 9l10-6 10 6v12H2zM6 21V10h12v11M6 14h12M6 17h12',
people:'M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 3a4 4 0 0 1 0 8M18 14q4 1 4 6',
price:'M3 3h10l9 9-10 10-9-9zM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
weight:'M3 20l3-12h12l3 12zM15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 12v4',
egg:'M20 14a8 8 0 0 1-16 0C4 9 8 2 12 2s8 7 8 12zM8 14q0 3 3 4',
bird:'M2 11q6 3 9-3c2-7 9-6 9 0l2 2-3 1q-2 10-13 6zM10 18v3m4-4v4M16 7h.2M6 15l4-2',
box:'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10M7 5l10 5',
list:'M9 4H5v17h14V4h-4M9 2h6v5H9zM9 13l2 2 4-4',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11z',
plus:'M12 5v14M5 12h14',arrow:'M5 12h14m-6-6 6 6-6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',close:'M6 6l12 12M6 18 18 6',menu:'M3 6h18M3 12h18M3 18h18',
time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
check:'M4 12l5 5L20 6',edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
settings:'M3 7h5m5 0h8M3 17h10m5 0h3M8 5h5v4H8zM13 15h5v4h-5z',
pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
const icon=(k,n=19)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const landscape=`<svg class="land" aria-hidden="true" viewBox="0 0 640 168" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#cee8ff"/><stop offset="1" stop-color="#fff7d9"/></linearGradient><pattern id="roof" patternUnits="userSpaceOnUse" width="9" height="9" patternTransform="skewX(32)"><path d="M1 0v9" stroke="#fff" opacity=".21" stroke-width="2"/></pattern><g id="tree"><path d="M0 0v-47" stroke="#394a37" stroke-width="4"/><path d="M-1-12C-35-9-9-74 0-72S27-8-1-12" fill="#397968"/><path d="M0-12Q21-14 0-72" fill="#246055"/></g></defs>
<path fill="url(#sky)" d="M0 0h640v168H0z"/><circle cx="488" cy="51" r="32" fill="#ffce54"/>
<path fill="white" opacity=".87" d="M302 37q4-11 19-9 12-29 34-4 18-3 23 13M541 57q12-13 22-9 10-20 29-3 18 0 26 12M79 55q6-10 22-10 17-28 39 1 14-1 18 9"/>
<path fill="#9bc5b7" d="M0 90Q70 42 160 71T300 72T430 78T540 75T640 59V168H0"/><path fill="#6ba68c" d="M0 54Q165 126 255 86T455 96T640 76V168H0"/><path fill="#b4cf70" d="M0 104Q135 70 282 106T640 82V168H0"/>
<g transform="translate(0 6)"><use href="#tree" x="577" y="115"/><use href="#tree" x="604" y="123"/><use href="#tree" x="163" y="106"/><use href="#tree" x="147" y="123"/></g>
<g transform="translate(201 40)"><path fill="#718ba4" d="M0 83V19L23 3l23 16v64z"/><path fill="#b6ccdc" d="M0 19h27v64H0z"/><path stroke="#e4f2f6" d="M0 20h46M0 33h46M0 46h46M0 59h46"/><path fill="#344c66" d="M-3 19L22 1l27 18z"/></g>
<path fill="#fcf5dd" d="M244 88l51-33 53 33v47H244z"/><path fill="#ded8bc" d="M348 88h202v47H348z"/>
<path fill="var(--brand)" d="M294 51h204l63 42H347z"/><path fill="url(#roof)" d="M294 51h204l63 42H347z"/>
<path stroke="#263e5c" stroke-width="6" fill="none" d="M233 94l61-42 57 42h208"/>
<path fill="#344c66" d="M272 135V96h45v39zM286 74h17v10h-17z"/>
<path stroke="#fcf5dd" stroke-width="2" d="M273 97l43 37m0-37-43 37m22 0V97"/>
${Array.from({length:7},(_,i)=>'<path fill="#445f74" d="M'+(357+i*27)+' 102h20v14h-20z"/>').join('')}
<path fill="#82ae51" d="M0 119Q127 102 240 134H555L640 119V168H0"/><path fill="#e2db83" d="M0 132Q136 111 340 168H0"/><path fill="#588d53" d="M640 122Q508 125 403 168h237"/><path fill="#f3d9a1" d="M278 134h37l76 34H285z"/>
<use href="#tree" x="58" y="144"/><use href="#tree" x="92" y="132"/>
<path stroke="#3b5568" stroke-width="2" fill="none" d="M392 33q6-1 9 4 2-6 8-7m-1 15q5-2 8 2 2-5 7-5"/>
</svg>`
