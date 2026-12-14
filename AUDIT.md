# 源码及兼容性评估 · 2026-12-14

核对当日 git clone 默认分支快照，未执行上游代码。

* [SignIn-Skill e7a20b3](https://github.com/Litre-WU/SignIn-Skill/tree/e7a20b34c21328acb2490010063eee0066bb3195) 未找到明确开源许可，不能假定可复制。README 标记 jd_signin.py 的 signBeanIndex 于 10 月 12 日下线。jd_web_signin.py 使用浏览器状态及 Node 生成时效性 h5st，查询与执行都依赖签名。Loon 脚本环境没有相同的浏览器上下文和 Node 运行环境。未实现签名模拟、重放或自动提交。上游也报告互动抽奖失效。
* jd_farm.py 描述微信小程序独立会话与表单请求。京东活动页仍加载 main.4a9d7475.js，静态可见 farm_home、farm_water、water_pop_window 和 apTaskListBatch，存在安全处理钩子。无法证明仅靠 Cookie 能通过。单项 apTaskList 和 apTaskDrawAward 基于上游协议，当前包中未确认相同调用链。client=android 是上游表单参数，iPhone 兼容性未证实。
* [wool_scripts ba0c19e](https://github.com/fmz200/wool_scripts/tree/ba0c19e22f5217f010d1e75f15ba74b95970f8ed) 根 LICENSE 为 GPLv3。Scripts/jingdong/jd_cookie.js 管理网页 Cookie，jingdong.js 修改响应，均未提供可确认的新版京豆签到。仅核对配置格式。没有复制两个仓库的代码或素材。MIT 仅适用于本项目独立实现。
* [Loon 脚本](https://github.com/Loon0x00/LoonManual/blob/master/docs/cn/script.md) 和 [API](https://github.com/Loon0x00/LoonManual/blob/master/docs/cn/script_api.md) 用于核对 cron、本地路径、超时单位和通知参数。

## 无 Cookie 探测

初次缺少 Origin 的表单返回 HTTP 403。按接口分别复核，以下均为匿名结果，不代表已登录状态。

| 请求 | 观察 | 结论 |
|---|---|---|
| POST signBeanIndex，ld | code 3，用户未登录 | 网关检查登录，无法推翻上游下线记录 |
| GET pc_interact_sign_query，asset-h5，无签名 | code 3 | 无法证明签到可用 |
| POST farm_home，signed_farm_mp，无 EID | HTTP 200，业务码 405，活动太火爆 | 原因不明，不能认定登录失效 |
| POST apTaskList，activities_platform | code 1000，success true，data 空数组 | 不证明实际有奖励 |

没有账号实测或领取收益。Node VM 模拟覆盖默认无请求、只读、多账号、令牌轮换、已就绪任务选择、水量变化、日限额、超时、跳转、业务错误和通知脱敏。未验证 iPhone 的插件导入、BoxJs 本地文件支持、系统定时、DIRECT 策略、通知跳转及登录后接口。小米商城、小米有品、阿里云盘待各自协议及许可评估。
