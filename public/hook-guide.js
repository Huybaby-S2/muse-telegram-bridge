export function hookGuide(origin, id, signal) {
  const intro = `请用这份说明替换旧要求。为当前 Muse 配置一个托管 Telegram 钩子 telegram-${id}，已有则更新，避免重复。设置 poll_interval_secs=5。仅访问 ${origin}，禁止跟随重定向。不要发送测试消息，配置和 dry run 期间不要领取任务。密钥仅通过安全凭据管理录入，禁止放入聊天、脚本、日志或 URL。除附件上传外均用 POST 和 application/json。`;
  if (!signal) return intro + `

仅适用于钩子和处理任务都能安全使用凭据的环境。若钩子无凭据，请让我在面板开启无密钥检测并重新复制说明。每次由钩子用 Authorization: Bearer <MUSE_KEY> 请求 /v1/poll，正文 {}。job 为 null 则静默，否则将完整 job 交给一次处理任务，不要再次领取。dry run 直接静默结束。`;

  const body = JSON.stringify({ signal_id: signal });
  return "本次采用无凭据检测钩子，只有处理任务使用带凭据的连接器。无需逐字输出或工具事件订阅。\n" + intro + `

检测钩子不使用任何凭据。检测编号是公开标识，不是密钥。只在唤醒后的处理任务中使用自定义连接器，由连接器向上述固定域名注入 Authorization: Bearer <MUSE_KEY>。先确认自动唤醒任务能够在无人值守时通过它调用 /v1/poll 和 /v1/event，再让我安全录入此 Muse 的密钥。用该连接器 POST /v1/check，正文 ${body}，仅在 ok 和 enabled 都为 true 后启用钩子。403 表示编号和凭据不匹配或检测已关闭。若平台不支持，说明具体缺少哪项权限，禁止绕过。

以下检测脚本只调用公开的 /v1/ready，不要给它配置连接器或添加授权头。dry run 可只读检测但不能 wake。按平台实际接口适配。如果支持合并尚未处理的重复唤醒，请开启。

#!/usr/bin/env bash
set -euo pipefail
source "$HATCH_HOOK_RUNTIME"
reply=$(curl -q -fsS --max-time 4 -H 'Content-Type: application/json' --data '${body}' '${origin}/v1/ready') || { silent "check failed"; exit 0; }
if [[ "\${HATCH_HOOK_DRY_RUN:-0}" == 1 ]]; then silent "dry run"; exit 0; fi
if [[ "$reply" == '{"ready":true}' ]]; then wake "telegram-${id}" "check queue"; else silent "idle"; fi

收到唤醒后，处理任务才用上述安全连接器 POST /v1/poll 一次，正文 {}。检测不占用任务，可能重复唤醒。job 为 null 时静默结束，不要发事件。超时等下次调度，不循环领取。请报告连接器验证、dry run 和启用结果，未实测的部分如实说明。若连接器不支持二进制或表单，仅启用文字能力。`;
}
