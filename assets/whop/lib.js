(function(){
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const A='https://swaevon.github.io/fta-guides/assets/whop/';
async function waitFor(fn,ms=25000,lab=''){const t=Date.now();while(Date.now()-t<ms){const v=fn();if(v)return v;await sleep(250);}throw new Error('timeout '+lab);}
const btn=txt=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===txt);
window.FTA={
 sleep,waitFor,
 setVal(el,v){const s=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set;s.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));},
 async setFile(el,url,name,type){const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw new Error('fetch '+r.status+' '+name);const b=await r.blob();const dt=new DataTransfer();dt.items.add(new File([b],name,{type}));el.files=dt.files;el.dispatchEvent(new Event('change',{bubbles:true}));el.dispatchEvent(new Event('input',{bubbles:true}));return b.size;},
 async content(html){const ed=document.querySelector('[contenteditable="true"]');ed.focus();const dt=new DataTransfer();dt.setData('text/html',html);dt.setData('text/plain','x');ed.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));await sleep(600);ed.dispatchEvent(new InputEvent('beforeinput',{inputType:'insertText',data:' ',bubbles:true,cancelable:true}));await sleep(250);ed.dispatchEvent(new InputEvent('beforeinput',{inputType:'deleteContentBackward',bubbles:true,cancelable:true}));await sleep(500);},
 title(v){const t=[...document.querySelectorAll('input')].find(i=>i.placeholder==='Lesson title');FTA.setVal(t,v);},
 async save(lab){(await waitFor(()=>btn('Save changes'),15000,'save btn '+lab)).click();await waitFor(()=>btn('Saved'),20000,'saved '+lab);await sleep(1500);},
 imgs(){return [...document.querySelectorAll('input[type=file]')].filter(i=>/image/.test(i.accept));},
 rowTitles(){return FTA.imgs().map(i=>{let p=i;for(let k=0;k<6;k++){p=p.parentElement;const t=p.innerText.trim();if(t&&t.length<160)return t.split('\n')[0].trim();}return '?';});},
 async thumb(idx,png){await FTA.setFile(FTA.imgs()[idx],A+png,png,'image/png');await sleep(3000);},
 async renameChapter(oldT,newT){const ch=[...document.querySelectorAll('input')].find(i=>i.value===oldT);if(!ch)throw new Error('no chapter '+oldT);ch.focus();FTA.setVal(ch,newT);ch.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));ch.blur();ch.dispatchEvent(new FocusEvent('focusout',{bubbles:true}));await sleep(2000);},
 async addLesson(chapterTitle,kind){
  const chIn=[...document.querySelectorAll('input')].find(i=>i.value===chapterTitle); if(!chIn) throw new Error('no chapter '+chapterTitle);
  let box=chIn,plus=null; for(let k=0;k<6&&!plus;k++){box=box.parentElement;plus=[...box.querySelectorAll('button')].find(b=>b.querySelector('svg')&&!b.textContent.trim()&&b.getBoundingClientRect().left>chIn.getBoundingClientRect().right);}
  const before=location.href; plus.click();
  const re=kind==='video'?/Includes text, images, videos/:/Embed a PDF document/;
  const opt=await waitFor(()=>[...document.querySelectorAll('button,[role=radio],label,div')].find(e=>e.children.length<6&&re.test(e.textContent)&&e.getBoundingClientRect().height<120&&e.getBoundingClientRect().height>30),15000,'opt');
  opt.click(); await sleep(300);
  (await waitFor(()=>btn('Create lesson'),15000,'create')).click();
  await waitFor(()=>location.href!==before,20000,'nav'); await sleep(2500);
 },
 async fill(d,rowIdx){
  const pdf=[...document.querySelectorAll('input[type=file]')].find(i=>/pdf/.test(i.accept));
  await FTA.setFile(pdf,A+d.pdf,d.pdf,'application/pdf');
  await waitFor(()=>/Delete PDF/.test(document.body.innerText),40000,'pdf '+d.title); await sleep(3000);
  await FTA.content(d.html); FTA.title(d.title); await sleep(400);
  await FTA.save(d.title);
  await waitFor(()=>FTA.imgs().length>rowIdx,10000,'img row');
  await FTA.thumb(rowIdx,d.png);
  return d.title+' ok';
 },
 run(chapter,list,startIdx){window.FTA_LOG=[];window.FTA_DONE=false;(async()=>{try{let i=startIdx;for(const d of list){await FTA.addLesson(chapter,'pdf');FTA_LOG.push(await FTA.fill(d,i++));}}catch(e){FTA_LOG.push('ERR '+e.message);}FTA_DONE=true;})();return 'started';}
};
})();
