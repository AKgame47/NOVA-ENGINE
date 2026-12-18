'use strict'
const {publish,file,hash,bytes,tag}=require('./publish.cjs')
async function tests(){
  let passed=0
  const target='a'.repeat(40)
  const page='https://github.com/AKgame47/NOVA-ENGINE/releases/tag/'+tag
  for(const fault of ['none','checksum','installer','missing','format','count','remoteHash','remoteSize','commit','visibility','duplicate','failedUpload']){
    const entries=[
      {name:file,digest:'sha256:'+hash,size:bytes},
      {name:'Nova-core-example.tar.gz',digest:'sha256:'+'b'.repeat(64),size:100,gzip:true},
      {name:'Nova-studio-native4.tar.gz',digest:'sha256:'+'c'.repeat(64),size:200,gzip:true},
      {name:'SHA256SUMS',text:hash+'  '+file+'\n',size:102,digest:'sha256:'+'d'.repeat(64)}
    ]
    for(const a of entries)a.path='/release/'+a.name
    if(fault==='checksum')entries[3].text='mismatch'
    if(fault==='installer')entries[0].digest='sha256:0000'
    if(fault==='missing')entries.splice(1,1)
    if(fault==='format')entries[1].gzip=false
    let created=false,visible=false,upload=false
    const fixture=async args=>{
      const release={id:5,tag_name:tag,prerelease:true,draft:!visible,target_commitish:target,html_url:page,
        assets:entries.map(a=>({...a,state:'uploaded'}))}
      if(args[0]==='release'&&args[1]==='create'){
        if(!args.includes('--draft'))throw Error('missing draft flag')
        created=true
        return page
      }
      if(args[0]==='release'&&args[1]==='upload'){
        if(fault==='failedUpload')throw Error('upload failed')
        if(!entries.every(a=>args.includes(a.path)))throw Error('missing upload')
        upload=true
        return ''
      }
      if(args[1].includes('?per_page='))return JSON.stringify(fault==='duplicate'?[release,release]:[release])
      if(args.includes('PATCH')){visible=true;return '{}'}
      if(fault==='count')release.assets.pop()
      if(fault==='remoteHash')release.assets[1].digest='different'
      if(fault==='remoteSize')release.assets[0].size=12
      if(fault==='commit')release.target_commitish='other'
      if(fault==='visibility')release.draft=false
      if(!upload)throw Error('readback before upload')
      return JSON.stringify(release)
    }
    let url,failed=false
    try{url=await publish(fixture,entries,'RELEASE.md',target)}catch{failed=true}
    if(['checksum','installer','missing','format'].includes(fault)&&created)throw Error('created draft with invalid inputs')
    if(fault==='none'?failed||url!==page||!visible||!upload||!created:!failed||visible)throw Error(fault)
    passed++
  }
  return passed
}
module.exports=tests
if(require.main===module)tests().then(n=>console.log(n,'fixture checks passed')).catch(e=>{console.error(e);process.exitCode=1})
