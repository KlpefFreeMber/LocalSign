// SPDX-License-Identifier: MIT
// Loon build 662+. No remote dependencies.
(async function () {
  const read = key => $persistentStore.read('localsign.' + key)
  const enabled = (key, fallback = false) => {
    const v = read(key)
    return v == null || v === '' ? fallback : ['true','1'].includes(String(v))
  }
  function save(key, value) {
    if (!$persistentStore.write(value, 'localsign.' + key)) throw '本地写入失败'
  }
  const day = new Date(Date.now() + 28800000).toISOString().slice(0,10)
  const lines = []
  let failed = false

  function decode(resp, raw, fn) {
    if (!resp) throw '无响应'
    const status = Number(resp.status)
    if (status === 401) throw '登录失效，请更新小程序 Cookie'
    if (status !== 200) throw 'HTTP 异常或跳转，已停止'
    let json
    try { json = JSON.parse(raw) } catch (_) { throw '非 JSON，可能需要人工验证' }
    if (!json || typeof json !== 'object') throw '响应格式变化'
    const data = json.data
    if (fn === 'apTaskList' && json.success === true && json.code === 1000 && Array.isArray(data)) return data
    const codes = [String(json.code), String(data && data.bizCode)]
    const msg = [json.errorMessage,json.msg,json.errMsg,data && data.bizMsg].join(' ')
    if (/验证|太火爆|限流|频繁|风险/.test(msg) || codes.some(c => ['405','6002','6005'].includes(c)))
      throw '活动受限或需验证，请在官方页面检查'
    if (codes.includes('-201') || /未登录|未登陆|登录失效|请.*登录/.test(msg))
      throw '登录失效，请更新小程序 Cookie'
    if (json.success === false || !['0','200'].includes(codes[0]) || (data && data.bizCode != null && !['0','200'].includes(codes[1])))
      throw '业务未成功，请在官方页面核对'
    return data && (data.result || data)
  }

  async function run(i, report) {
    const key = 'cookie'+i
    let cookie = read(key) || ''
    const fields = Object.create(null)
    if (/[\r\n\x00]/.test(cookie)) throw 'Cookie 格式错误'
    for (const segment of cookie.split(';')) {
      const p = segment.indexOf('=')
      if (p > 0) fields[segment.slice(0,p).trim()] = segment.slice(p+1).trim()
    }
    const eid = read('eid'+i) || fields['3AB9D23F7A4B3CSS']
    if (!eid || !fields.pin || !fields.wq_uin || !fields.wq_skey || !fields.sdtoken)
      throw '缺少小程序 Cookie 字段或 EID'
    const limit = String(read('water'+i) || '0')
    const area = read('area'+i) || ''
    if (!/^[0-3]$/.test(limit)) throw '浇水次数须为 0–3'
    if (enabled('award'+i) && !/^\d+(-\d+){3}$/.test(area)) throw '请填写四段数字地区编码'
    async function call(fn, args = {}) {
      const task = fn.startsWith('apTask')
      const form = {
        functionId:fn, appid:task?'activities_platform':'signed_farm_mp',
        client:'android',clientVersion:'1.1.10',screen:'414*812',wqDefault:false,
        loginType:11,t:Date.now(),
        body:JSON.stringify(task ? args : Object.assign({version:30,channelParam:'2',babelChannel:'ttt13'},args))
      }
      if (!task) form['x-api-eid-token'] = eid
      const req = {
        url:'https://api.m.jd.com/' + (task?'':'client.action'),
        node:'DIRECT',timeout:7000,'auto-redirect':false,'auto-cookie':false,
        headers:{Cookie:cookie,Origin:'https://pro.m.jd.com',
          Referer:'https://pro.m.jd.com/mini/active/9RQKznJKT9x6SSfKcAqGhU31U1H/index.html?wxAppName=jd&babelChannel=ttt13&omitH5Params=1',
          'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},
        body:Object.keys(form).map(k=>k+'='+encodeURIComponent(form[k])).join('&')
      }
      const [resp,raw] = await new Promise((resolve,reject)=>{
        $httpClient.post(req,(err,r,b)=>err?reject('网络错误，结果未知'):resolve([r,b]))
      })
      const result = decode(resp,raw,fn)
      const headers = resp.headers || {}
      const token = headers[Object.keys(headers).find(k=>k.toLowerCase()==='x-rp-sdtoken')]
      const match = /^set;\d+;([^;\s]+)$/.exec(token || '')
      if (match) {
        if (read(key)!==cookie) throw '配置已更改'
        cookie = cookie.replace(/(^|;\s*)sdtoken=[^;]*/,(_,sep)=>sep+'sdtoken='+match[1])
        save(key,cookie)
      }
      return result
    }
    function balance(obj) {
      if (!obj || !/^\d+$/.test(String(obj.bottleWater))) throw '未确认水量，已停止'
      return Number(obj.bottleWater)
    }
    const start = await call('farm_home')
    let current = balance(start)
    report.push('初始 '+current)
    const claimed = action => read(i+'.'+action) === day
    function reserve(action) {
      // Reserve before sending. A timeout may still mean the action succeeded.
      if (read(key)!==cookie || claimed(action)) throw '配置变化或重复操作'
      save(i+'.'+action,day)
    }
    let finished = start.finished
    if (enabled('gift'+i) && !claimed('gift')) {
      reserve('gift')
      await call('water_pop_window',{requestType:1})
    }
    if (enabled('award'+i) && !claimed('award')) {
      const linkId = 'b_ob6ZUuE77kgDezYBbQKw'
      const list = await call('apTaskList',{linkId,channel:4,queryType:0,area})
      if (!Array.isArray(list)) throw '任务列表格式变化'
      const t = list.find(x=>x && Number(x.canDrawAwardNum)>0 && x.taskType && (x.id || x.taskId))
      if (t) {
        reserve('award')
        await call('apTaskDrawAward',{linkId,channel:4,checkVersion:true,taskType:t.taskType,
          taskId:t.id || t.taskId,pipeExt:t.pipeExt || {}})
      } else report.push('无可领奖任务')
    }
    if (enabled('award'+i) || enabled('gift'+i)) {
      const after = await call('farm_home')
      current = balance(after)
      finished = after.finished
      report.push('领奖阶段水量变化 '+(current-balance(start)))
    }
    const cost = Number(start.waterGramSingleTime)
    if (+limit && !(cost>0)) throw '单次耗水未知'
    let count = 0
    for (let n=0;n<Number(limit) && !finished && current>=cost;n++) {
      if (claimed('water'+n)) continue
      reserve('water'+n)
      const result = await call('farm_water',{waterType:1,onlineGiftPackageFlg:false})
      const next = balance(result)
      if (next>=current) throw '未确认浇水消耗'
      current = next
      finished = result.finished
      count++
    }
    report.push('浇水 '+count+' 次，余 '+current)
  }

  for (const i of [1,2]) {
    if (!enabled('on'+i)) continue
    const report = ['农场 '+i]
    try { await run(i,report) } catch (err) {
      failed = true
      report.push(typeof err==='string'?err:'运行异常')
    }
    lines.push(report.join(' · '))
  }
  const bean = enabled('bean',true)
  if (bean || failed || (lines.length && enabled('summary',true))) {
    const args = ['LocalSign',failed?'部分检查或操作未完成':'每日提醒',lines.join('\n')]
    if (bean) {
      args[2] += '\n点此打开京豆页面，需手动签到'
      args.push('https://bean.jd.com/myJingBean/list')
    }
    $notification.post(...args)
  }
})().catch(()=> $notification.post('LocalSign','运行异常','请检查本地配置')).then(()=>$done(),()=>$done())
