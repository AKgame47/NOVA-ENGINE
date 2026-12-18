'use strict'
// In-memory installer failure cases. Does not touch the project directory.
const {install,files}=require('./nova.cjs')
const path={join:(...args)=>args.join('/')}
const test=(kind)=>{
const fsmap=new Map([['/x','dir'],['/x/project.godot','base']])
if(kind==='redirect')fsmap.set('/x/addons','link')
if(kind==='exists'){fsmap.set('/x/addons','dir');fsmap.set('/x/addons/nova_bridge','dir');fsmap.set('/x/addons/nova_bridge/bridge.gd','old')}
if(kind==='missing')fsmap.delete('/x/project.godot')
const fs={realpathSync:x=>fsmap.get(x)==='link'?'/other':x,lstatSync:x=>({isDirectory:()=>fsmap.get(x)==='dir',isFile:()=>fsmap.get(x)==='base'}),existsSync:x=>fsmap.has(x),mkdirSync(x){if(fsmap.has(x))throw Error('exists');fsmap.set(x,'dir')},writeFileSync(x,y,options){if(options.flag!=='wx'||(kind==='error'&&x.endsWith('plugin.cfg')))throw Error('denied');fsmap.set(x,y)},readFileSync:x=>kind==='corrupt'?'bad':fsmap.get(x),unlinkSync:x=>fsmap.delete(x),rmdirSync:x=>fsmap.delete(x)}
let ok=false
try{install(fs,path,'/x');ok=true}catch{}
if(ok!==(kind==='ok'))throw Error(kind)
if(ok&&Object.entries(files()).some(([n,v])=>fsmap.get('/x/addons/nova_bridge/'+n)!==v))throw Error('content')
if(!ok&&kind!=='exists'&&[...fsmap.keys()].some(p=>p.includes('nova_bridge')))throw Error('cleanup')
if(kind==='exists'&&fsmap.get('/x/addons/nova_bridge/bridge.gd')!=='old')throw Error('overwrite')
return kind
}

for(const name of ['ok','redirect','exists','missing','error','corrupt']){
  console.log('PASS',test(name))
}
