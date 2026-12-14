# LocalSign 0.1 · iPhone 实验版

已有 Loon 和 BoxJs 即可运行，无外部运行服务。默认仅在每天设备时间 09:15 提醒打开京豆页面，签到由本人完成。农场需要登录，实号效果未知。请遵守平台规则。

## 安装

1. 使用 Loon build 662 或更新版本。在插件管理中添加并启用 [LocalSign 京东](https://raw.githubusercontent.com/KlpefFreeMber/LocalSign/main/LocalSign.lpx)。已有订阅请刷新，确认说明显示“在线版 0.1.1”。停用旧版本地定时任务，避免重复运行。允许通知，保持 Loon 运行，iOS 可能延迟或跳过任务。
2. 在同一 Loon 环境的 BoxJs 订阅管理中添加 [LocalSign 订阅](https://raw.githubusercontent.com/KlpefFreeMber/LocalSign/main/LocalSign.boxjs.json)。关闭敏感配置的云同步和远程备份。
3. 先保留默认设置，手动运行一次 LocalSign，检查是否收到京豆手动签到提醒。在线插件下载固定提交的脚本，由手机执行。若只用本地文件，将 LocalSign.js 存入 Loon 本地脚本目录，把插件中 script-path 的网址替换为 LocalSign.js，仅启用本地版。
4. 打开「京东 · LocalSign」。先只启用账号 1，在本机填写本人微信京东小程序农场的有效 Cookie。至少需要 pin、wq_uin、wq_skey、sdtoken 和 3AB9D23F7A4B3CSS，最后一项可改填独立 EID。普通网页 pt_key 不适用。脚本不会自动获取凭证。没有相应会话时请使用官方客户端。不要把 Cookie 发给他人。
5. 保持三个写操作关闭，保留成功通知，手动运行一次 LocalSign.js。出现初始水量后与官方页面核对。明确提示登录失效时在官方客户端登录后更新本机配置。405 或验证提示时停止自动任务，手动确认。只读检查可能更新本机 sdtoken。
6. 确认后逐项开启免费水、领取已就绪奖励或浇水。领奖需要本人地区编码（四组数字用短横线连接），每天最多选一项 canDrawAwardNum 大于零的任务。不会代做浏览、购买、助力或换作物。浇水上限 0–3。两个槽位独立，勿重复填写同一账号。

## 统计和隐私

通知显示运行前水量、领取阶段前后水量差、确认消耗水量的浇水次数、剩余水量。差值可能含并发变化，无法归因到具体奖励。没有京豆收益、红包金额或跨日累计统计。写入前按北京时间日期和账号槽位记录尝试，超时也占用次数，当天替换账号会沿用额度。避免并行启动。异常后请手动核对实际余额。

脚本只向 https://api.m.jd.com 直连提交会话，关闭自动跳转和共享 Cookie，不记录响应原文，无第三方通知或 MITM 规则。订阅更新从 GitHub 下载公开文件，任何能更新脚本的来源都需要信任。点击京豆通知才打开官方页面。Cookie 为本机明文，同一 Loon 中的其他脚本、BoxJs 备份、调试抓包可能接触数据。请关闭相关同步和抓包，移除不可信脚本，停用时清空两个 Cookie 和 EID 并删除插件。不要分享日志或本机导出的订阅。

开发机用 node test.cjs 执行离线测试，python3 build.py 重新生成空白 BoxJs 文件。手机无需安装开发工具。详见 [评估记录](AUDIT.md)。
