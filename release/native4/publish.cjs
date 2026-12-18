// Maintainer tool for the existing 0.7 Native 4 Linux build.
// Usage: node publish.cjs [--publish] INSTALLER_PATH CORE_SOURCE_PATH STUDIO_SOURCE_PATH
// The two source files must be reviewed tar.gz archives of the matching source.
'use strict'
const repo='AKgame47/NOVA-ENGINE'
const tag='v0.7-native4'
const file='Nova-Setup-linux-0.7-native4-x64.run'
const hash='002d4a036e21199036b743a9df475758e5a9ae25d0465759a8a491c08d09e296'
const bytes=97833112
function requireCondition(test,reason){ if(!test)throw Error(reason) }
function checkFiles(assets){
  requireCondition(assets.length===4,'Expected the installer, two source archives and the checksum')
  const [installer,core,studio,manifest]=assets
  requireCondition(installer.name===file && installer.size===bytes && installer.digest==='sha256:'+hash,'Installer does not match Native 4')
  requireCondition(manifest.name==='SHA256SUMS'&&manifest.text===hash+'  '+file+'\n','Unexpected checksum file')
  for(const [asset,kind] of [[core,'core'],[studio,'studio']]){
    requireCondition(new RegExp('^Nova-'+kind+'-[a-zA-Z0-9._-]+\\.tar\\.gz$','i').test(asset.name)&&asset.gzip&&asset.size>0,'Expected Nova-'+kind+'-*.tar.gz')
  }
}
function checkServer(info,assets,expectedDraft,target){
  requireCondition(info.tag_name===tag&&info.draft===expectedDraft&&info.prerelease===true,'Unexpected release or visibility')
  requireCondition(info.target_commitish===target,'Unexpected target commit')
  requireCondition(info.assets.length===assets.length,'Unexpected release asset count')
  for(const asset of assets){
    const found=info.assets.find(a=>a.name===asset.name)
    requireCondition(found&&found.state==='uploaded'&&found.digest===asset.digest&&found.size===asset.size,'Remote verification failed for '+asset.name)
  }
}
async function publish(run,assets,notes,target){
  checkFiles(assets)
  requireCondition(/^[0-9a-f]{40}$/.test(target),'Expected a commit SHA')
  const url=await run(['release','create',tag,'--repo',repo,'--draft','--prerelease','--target',target,
    '--title','Nova Engine 0.7 Native 4 - Linux x86-64','--notes-file',notes])
  requireCondition(url.startsWith('https://github.com/'+repo+'/releases/'),'Unexpected draft response')
  const drafts=JSON.parse(await run(['api','repos/'+repo+'/releases?per_page=100']))
  const matches=drafts.filter(r=>r.tag_name===tag)
  requireCondition(matches.length===1&&matches[0].draft&&matches[0].target_commitish===target,'Could not uniquely identify the new draft')
  const id=matches[0].id
  requireCondition(Number.isSafeInteger(id)&&id>0,'Bad release identifier')
  const endpoint='repos/'+repo+'/releases/'+id
  await run(['release','upload',tag,'--repo',repo,...assets.map(a=>a.path)])
  checkServer(JSON.parse(await run(['api',endpoint])),assets,true,target)
  await run(['api','--method','PATCH',endpoint,'-F','draft=false','-F','prerelease=true','-f','make_latest=false'])
  const result=JSON.parse(await run(['api',endpoint]))
  checkServer(result,assets,false,target)
  return result.html_url
}
async function main(){
  const fs=require('node:fs'),path=require('node:path')
  const {createHash}=require('node:crypto')
  const execute=require('node:util').promisify(require('node:child_process').execFile)
  const run=async args=>(await execute('gh',args,{env:{...process.env,GH_HOST:'github.com',GH_PROMPT_DISABLED:'1'},maxBuffer:16777216})).stdout.trim()
  const args=process.argv.slice(2)
  const write=args[0]==='--publish'
  if(write)args.shift()
  requireCondition(args.length===3,'Pass installer, core source tar.gz and studio source tar.gz in that order')
  const notes=path.join(__dirname,'RELEASE.md')
  fs.accessSync(notes,fs.constants.R_OK)
  const assets=[]
  for(const name of [...args,path.join(__dirname,'SHA256SUMS')]){
    const full=path.resolve(name)
    const stat=fs.lstatSync(full)
    requireCondition(stat.isFile()&&stat.size>0&&stat.size<2147483648,'Invalid file or size')
    const sha=createHash('sha256')
    let gzip=false,first=true
    for await(const chunk of fs.createReadStream(full)){
      if(first){gzip=chunk[0]===31&&chunk[1]===139;first=false}
      sha.update(chunk)
    }
    assets.push({name:path.basename(full),size:stat.size,digest:'sha256:'+sha.digest('hex'),gzip,path:full,
      text:assets.length===3?fs.readFileSync(full,'utf8'):undefined})
  }
  checkFiles(assets)
  for(const a of assets) console.log(a.digest,a.name)
  if(!write)return console.log('Local checks only. Verify source contents and licenses before publication.')
  const target=await run(['api','repos/'+repo+'/commits/main','--jq','.sha'])
  const refs=JSON.parse(await run(['api','repos/'+repo+'/git/matching-refs/tags/'+tag]))
  requireCondition(!refs.some(x=>x.ref==='refs/tags/'+tag),'Tag already exists. Inspect the release instead of overwriting it.')
  const existing=JSON.parse(await run(['api','repos/'+repo+'/releases?per_page=100']))
  requireCondition(!existing.some(x=>x.tag_name===tag),'Release or draft already exists')
  console.log(await publish(run,assets,notes,target))
}
module.exports={checkFiles,checkServer,publish,file,hash,bytes,tag}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1})
