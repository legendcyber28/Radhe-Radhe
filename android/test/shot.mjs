import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--headless=new','--disable-gpu','--allow-file-access-from-files'],headless:true});
const p=await b.newPage();await p.setViewport({width:390,height:780,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.env.HOME+'/radhe/test/testbuild.html');
await new Promise(r=>setTimeout(r,500));
await p.screenshot({path:'/tmp/home0.png'});
console.log('errors:',JSON.stringify(errs));
await b.close();
