import json
from pathlib import Path
fields=[]
def add(key,name,value=False):
    fields.append(dict(id='localsign.'+key,name=name,val=value,type='boolean' if isinstance(value,bool) else 'textarea' if 'cookie' in key else 'text'))
add('bean','提醒打开京豆页面（手动签到）',True)
add('summary','成功时也通知',True)
for i in ('1','2'):
    add('on'+i,'启用农场账号 '+i)
    add('cookie'+i,'账号 '+i+' 微信京东小程序农场 Cookie（本机明文）','')
    add('eid'+i,'账号 '+i+' EID（Cookie 已含时留空）','')
    add('gift'+i,'账号 '+i+' 尝试领取每日水滴')
    add('award'+i,'账号 '+i+' 领取一项已就绪任务奖励')
    add('area'+i,'账号 '+i+' 本人地区编码（仅任务奖励需要）','')
    add('water'+i,'账号 '+i+' 每日最多浇水次数 0–3','0')
app=dict(id='localsign.jd',name='京东 · LocalSign',keys=[x['id'] for x in fields],settings=fields,
         descs_html=['实验版。首次仅开启账号，保留所有写操作关闭。不要同步或分享备份。'])
Path('LocalSign.boxjs.json').write_text(json.dumps(dict(id='localsign.sub',name='LocalSign',author='LocalSign',apps=[app]),ensure_ascii=False,indent=2)+'\n')
