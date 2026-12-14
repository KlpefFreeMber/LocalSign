const vm = require('node:vm')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const source = fs.readFileSync('LocalSign.js','utf8')
const app = JSON.parse(fs.readFileSync('LocalSign.boxjs.json')).apps[0]
const base = Object.fromEntries(app.settings.map(s=>[s.id.slice(10),String(s.val)]))
assert.equal(app.keys.length,new Set(app.keys).size)
assert.equal(base.bean,'true')
assert(fs.readFileSync('LocalSign.lpx','utf8').includes('script-path=https://raw.githubusercontent.com/KlpefFreeMber/LocalSign/deba72e238c281c99ffc1411cfe71bb790fdf1bb/LocalSign.js'))
const cookie = 'pin=secret;wq_uin=A;wq_skey=B;sdtoken=C;3AB9D23F7A4B3CSS=D'
const user = {...base,on1:'true',cookie1:cookie}
const home = n=>({code:'0',data:{bizCode:0,result:{bottleWater:n,waterGramSingleTime:10}}})
async function simulate(db,queue=[]) {
  const requests=[],notes=[]
  let done=0
  await vm.runInNewContext(source,{
    $persistentStore:{read:k=>db[k.slice(10)],write:(v,k)=>{db[k.slice(10)]=v;return true}},
    $notification:{post:(...a)=>notes.push(a.join(' '))},$done:()=>done++,
    $httpClient:{post:(r,cb)=>{
      requests.push(r)
      const value=queue.shift()
      if (!value) return cb('secret')
      cb(null,{status:value.status||200,headers:{'X-RP-Sdtoken':'set;1800;rotated'}},JSON.stringify(value))
    }}
  })
  assert.equal(done,1)
  assert(!notes.join('').includes('secret'))
  for(const r of requests){
    assert(['https://api.m.jd.com/','https://api.m.jd.com/client.action'].includes(r.url))
    assert.equal(r['auto-redirect'],false)
    assert.equal(r['auto-cookie'],false)
    assert.equal(r.node,'DIRECT')
  }
  return {requests,notes:notes.join(' '),calls:requests.map(r=>new URLSearchParams(r.body).get('functionId'))}
}
;(async()=>{
  assert.deepEqual((await simulate(base)).calls,[])
  assert.deepEqual((await simulate({...user},[home(20)])).calls,['farm_home'])
  const db={...user,gift1:'true',water1:'3',award1:'true',area1:'1-2-3-4'}
  const r=await simulate(db,[home(10),{code:0},{code:1000,success:true,data:[
    {id:1,taskType:'skip',canDrawAwardNum:0},{id:2,taskType:'ready',canDrawAwardNum:1}
  ]},{code:0},home(20),home(10),home(0)])
  assert.deepEqual(r.calls,['farm_home','water_pop_window','apTaskList','apTaskDrawAward','farm_home','farm_water','farm_water'])
  assert.match(r.requests[1].headers.Cookie,/sdtoken=rotated/)
  assert.match(r.notes,/变化 10.*浇水 2 次/)
  assert.deepEqual((await simulate(db,[home(20),home(20),home(10)])).calls,['farm_home','farm_home','farm_water'])
  const multi=await simulate({...user,on2:'true',cookie2:cookie.replace('secret','other')},[{code:3,errorMessage:'用户未登录 secret'},home(5)])
  assert.match(multi.notes,/登录失效.*农场 2.*余 5/s)
  assert.match(multi.requests[1].headers.Cookie,/pin=other/)
  for(const v of [{code:405},{status:302},{code:0,data:{}},null,{code:0,data:{bizCode:6002}}]){
    const x=await simulate({...user,gift1:'true'},[v])
    assert.equal(x.calls.length,1)
    assert.match(x.notes,/未完成/)
    assert.doesNotMatch(x.notes,/登录失效/)
  }
  const timeout={...user,gift1:'true'}
  await simulate(timeout,[home(10),null])
  assert.deepEqual((await simulate(timeout,[home(10),home(10)])).calls,['farm_home','farm_home'])
  console.log('LocalSign tests passed')
})()
