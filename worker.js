const HTML_TEMPLATE = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>eSIM 保号管理面板</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style> dialog::backdrop { background: rgba(0, 0, 0, 0.5); } </style>
</head>
<body class="bg-gray-50 min-h-screen font-sans text-gray-800">

    <!-- 登录界面 -->
    <div id="login-view" class="flex items-center justify-center min-h-screen">
        <div class="bg-white p-8 rounded-xl shadow-lg w-96 text-center">
            <h1 class="text-2xl font-bold mb-6 text-gray-700">📶 eSIM 保号系统</h1>
            <input type="password" id="pwd-input" placeholder="请输入访问密码" class="w-full px-4 py-2 border rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500">
            <button onclick="login()" class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">登录面板</button>
        </div>
    </div>

    <!-- 管理面板界面 -->
    <div id="dashboard-view" class="hidden max-w-5xl mx-auto py-10 px-4">
        <div class="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h1 class="text-3xl font-bold text-gray-800">📶 我的 eSIM 卡</h1>
            <div class="flex gap-2">
                <button onclick="showAddModal()" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium">+ 添加新卡</button>
                <button onclick="showSettingsModal()" class="bg-indigo-500 text-white px-4 py-2 rounded-lg hover:bg-indigo-600 font-medium">🔔 通知设置</button>
                <button onclick="logout()" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300">退出</button>
            </div>
        </div>
        
        <div id="cards-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"></div>
    </div>

    <!-- 添加/编辑卡片弹窗 -->
    <dialog id="edit-modal" class="p-0 rounded-xl shadow-2xl">
        <div class="w-96 p-6 bg-white">
            <h2 class="text-xl font-bold mb-4" id="modal-title">添加 eSIM</h2>
            <input type="hidden" id="card-id">
            
            <label class="block mb-2 text-sm text-gray-600">卡片名称 (如: Giffgaff)</label>
            <input type="text" id="card-name" class="w-full border p-2 rounded mb-4 focus:ring-2 focus:ring-blue-500 outline-none">
            
            <!-- 新增的账号信息输入框 -->
            <label class="block mb-2 text-sm text-gray-600">手机号/账号信息 (选填)</label>
            <input type="text" id="card-account" placeholder="如: +44 77... 或 user@mail.com" class="w-full border p-2 rounded mb-4 focus:ring-2 focus:ring-blue-500 outline-none">
            
            <label class="block mb-2 text-sm text-gray-600">保号周期 (天)</label>
            <input type="number" id="card-cycle" class="w-full border p-2 rounded mb-4 focus:ring-2 focus:ring-blue-500 outline-none" value="180">
            
            <label class="block mb-2 text-sm text-gray-600">提前几天开始提醒</label>
            <input type="number" id="card-alert" class="w-full border p-2 rounded mb-4 focus:ring-2 focus:ring-blue-500 outline-none" value="15">
            
            <label class="block mb-2 text-sm font-bold text-blue-600">下次保号日期 (到期时间)</label>
            <input type="date" id="card-expire-date" class="w-full border p-2 rounded mb-6 focus:ring-2 focus:ring-blue-500 outline-none border-blue-300 bg-blue-50">
            
            <div class="flex justify-end gap-2">
                <button onclick="closeModal('edit-modal')" class="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200">取消</button>
                <button onclick="saveCard()" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">保存</button>
            </div>
        </div>
    </dialog>

    <!-- 通知设置弹窗 -->
    <dialog id="settings-modal" class="p-0 rounded-xl shadow-2xl">
        <div class="w-[450px] p-6 bg-white max-h-[80vh] overflow-y-auto">
            <h2 class="text-xl font-bold mb-4">🔔 通知设置</h2>
            <p class="text-xs text-gray-500 mb-4">只需填写你想使用的通知方式即可，留空即为不开启。</p>

            <div class="mb-6 p-4 border rounded-lg bg-gray-50">
                <h3 class="font-bold text-blue-600 mb-3">▶ Telegram 机器人</h3>
                <label class="block mb-1 text-sm text-gray-600">Bot Token</label>
                <input type="text" id="set-tg-token" class="w-full border p-2 rounded mb-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="123456:ABCdef...">
                <label class="block mb-1 text-sm text-gray-600">Chat ID</label>
                <input type="text" id="set-tg-chat" class="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="你的数字ID">
            </div>

            <div class="mb-6 p-4 border rounded-lg bg-gray-50">
                <h3 class="font-bold text-green-600 mb-3">▶ 企业微信 (群机器人)</h3>
                <label class="block mb-1 text-sm text-gray-600">Webhook URL</label>
                <input type="text" id="set-wx-webhook" class="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-green-500 outline-none" placeholder="https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=...">
            </div>

            <div class="mb-6 p-4 border rounded-lg bg-gray-50">
                <h3 class="font-bold text-green-700 mb-3">▶ 企业微信 (自建应用推送)</h3>
                <label class="block mb-1 text-sm text-gray-600">企业 ID (CorpID)</label>
                <input type="text" id="set-wx-corpid" class="w-full border p-2 rounded mb-3 text-sm focus:ring-2 focus:ring-green-500 outline-none">
                <label class="block mb-1 text-sm text-gray-600">应用 Secret (CorpSecret)</label>
                <input type="text" id="set-wx-secret" class="w-full border p-2 rounded mb-3 text-sm focus:ring-2 focus:ring-green-500 outline-none">
                <label class="block mb-1 text-sm text-gray-600">应用 ID (AgentID)</label>
                <input type="text" id="set-wx-agent" class="w-full border p-2 rounded mb-3 text-sm focus:ring-2 focus:ring-green-500 outline-none">
                <label class="block mb-1 text-sm text-gray-600">接收用户 (ToUser, 默认 @all)</label>
                <input type="text" id="set-wx-user" class="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-green-500 outline-none" placeholder="@all">
            </div>
            
            <div class="flex justify-end gap-2 sticky bottom-0 bg-white pt-2">
                <button onclick="testNotification()" class="px-4 py-2 bg-orange-100 text-orange-700 rounded hover:bg-orange-200 text-sm font-medium">发送测试提醒</button>
                <div class="flex-grow"></div>
                <button onclick="closeModal('settings-modal')" class="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200 text-sm">取消</button>
                <button onclick="saveSettings()" class="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-sm">保存设置</button>
            </div>
        </div>
    </dialog>

    <script>
        let password = localStorage.getItem('esim_pwd') || '';
        if (password) fetchData();

        async function apiCall(path, method = 'GET', body = null) {
            const res = await fetch(path, {
                method,
                headers: { 'x-password': password, 'Content-Type': 'application/json' },
                body: body ? JSON.stringify(body) : null
            });
            if (res.status === 401) { logout(); alert('密码错误或已失效'); throw new Error('Unauthorized'); }
            return res.json();
        }

        function login() {
            password = document.getElementById('pwd-input').value;
            localStorage.setItem('esim_pwd', password);
            fetchData();
        }

        function logout() {
            password = '';
            localStorage.removeItem('esim_pwd');
            document.getElementById('login-view').classList.remove('hidden');
            document.getElementById('dashboard-view').classList.add('hidden');
            document.getElementById('pwd-input').value = '';
        }

        async function fetchData() {
            try {
                const data = await apiCall('/api/esims');
                document.getElementById('login-view').classList.add('hidden');
                document.getElementById('dashboard-view').classList.remove('hidden');
                renderCards(data);
            } catch (e) { console.log(e); }
        }

        function renderCards(data) {
            const container = document.getElementById('cards-container');
            container.innerHTML = '';
            const now = new Date();

            Object.keys(data).forEach(id => {
                const card = data[id];
                const lastActive = new Date(card.last_active);
                
                const expireDate = new Date(lastActive.getTime() + card.cycle_days * 86400000);
                const alertStartDate = new Date(expireDate.getTime() - card.alert_days * 86400000);
                const daysLeft = Math.floor((expireDate - now) / 86400000);
                
                let statusColor = daysLeft > card.alert_days ? 'text-green-600' : (daysLeft >= 0 ? 'text-orange-500' : 'text-red-600');
                
                // 处理账号显示的 HTML
                let accountHtml = card.account_info 
                    ? \`<p class="text-sm text-gray-600 mb-2">账号/手机: <span class="font-mono bg-gray-100 px-1 py-0.5 rounded text-gray-800">\${card.account_info}</span></p>\` 
                    : '';

                container.innerHTML += \`
                    <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition relative">
                        <div class="flex justify-between items-start mb-2">
                            <h3 class="text-xl font-bold">\${card.name}</h3>
                            <button onclick="deleteCard('\${id}')" class="text-red-400 hover:text-red-600 text-sm">删除</button>
                        </div>
                        \${accountHtml}
                        <p class="text-sm text-gray-800 font-medium mb-1 mt-2">下次保号日期: <span class="text-blue-600">\${expireDate.toISOString().split('T')[0]}</span></p>
                        <p class="text-xs text-gray-400 mb-4">将于 \${alertStartDate.toISOString().split('T')[0]} 开始发送待办</p>
                        <p class="text-lg font-bold \${statusColor} mb-4">剩余 \${daysLeft} 天</p>
                        
                        <div class="flex gap-2">
                            <button onclick="renewCard('\${id}')" class="flex-1 bg-green-50 text-green-700 border border-green-200 py-1.5 rounded hover:bg-green-100 text-sm font-medium transition">✅ 今日已保号</button>
                            <button onclick="editCard('\${id}', '\${card.name}', '\${card.account_info || ''}', \${card.cycle_days}, \${card.alert_days}, '\${card.last_active}')" class="bg-gray-50 text-gray-700 border border-gray-200 px-3 py-1.5 rounded hover:bg-gray-100 text-sm transition">编辑</button>
                        </div>
                    </div>
                \`;
            });
            if(Object.keys(data).length === 0) {
                container.innerHTML = '<div class="col-span-full text-center py-16 bg-white rounded-xl border border-dashed border-gray-300 text-gray-500">暂无 eSIM 数据，请点击右上角添加。</div>';
            }
        }

        function showAddModal() {
            document.getElementById('modal-title').innerText = '添加 eSIM';
            document.getElementById('card-id').value = 'id_' + Date.now();
            document.getElementById('card-name').value = '';
            document.getElementById('card-account').value = ''; // 清空账号框
            document.getElementById('card-cycle').value = '180';
            document.getElementById('card-alert').value = '15';
            const defaultExpire = new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0];
            document.getElementById('card-expire-date').value = defaultExpire;
            document.getElementById('edit-modal').showModal();
        }

        function editCard(id, name, account, cycle, alert, last_active) {
            document.getElementById('modal-title').innerText = '编辑 eSIM';
            document.getElementById('card-id').value = id;
            document.getElementById('card-name').value = name;
            document.getElementById('card-account').value = account; // 填入已有账号
            document.getElementById('card-cycle').value = cycle;
            document.getElementById('card-alert').value = alert;
            const expireDate = new Date(new Date(last_active).getTime() + cycle * 86400000).toISOString().split('T')[0];
            document.getElementById('card-expire-date').value = expireDate;
            document.getElementById('edit-modal').showModal();
        }

        async function saveCard() {
            const cycle = parseInt(document.getElementById('card-cycle').value);
            const expireDateStr = document.getElementById('card-expire-date').value;
            const expireDate = new Date(expireDateStr);
            const lastActive = new Date(expireDate.getTime() - cycle * 86400000).toISOString().split('T')[0];

            const payload = {
                id: document.getElementById('card-id').value,
                name: document.getElementById('card-name').value,
                account_info: document.getElementById('card-account').value.trim(), // 保存账号
                cycle_days: cycle,
                alert_days: parseInt(document.getElementById('card-alert').value),
                last_active: lastActive
            };
            if(!payload.name) return alert('请输入名称');
            await apiCall('/api/esims', 'POST', payload);
            closeModal('edit-modal');
            fetchData();
        }

        async function deleteCard(id) {
            if (confirm('确定要删除这张卡吗？')) {
                await apiCall(\`/api/esims?id=\${id}\`, 'DELETE');
                fetchData();
            }
        }

        async function renewCard(id) {
            if (confirm('确认将「上次活跃时间」更新为今天，并自动往后顺延到期日吗？\\n(核销保号待办任务)')) {
                await apiCall('/api/renew', 'POST', { id: id });
                fetchData();
            }
        }

        async function showSettingsModal() {
            const settings = await apiCall('/api/settings', 'GET');
            document.getElementById('set-tg-token').value = settings.tg_token || '';
            document.getElementById('set-tg-chat').value = settings.tg_chat_id || '';
            document.getElementById('set-wx-webhook').value = settings.wecom_webhook || '';
            document.getElementById('set-wx-corpid').value = settings.wecom_corpid || '';
            document.getElementById('set-wx-secret').value = settings.wecom_corpsecret || '';
            document.getElementById('set-wx-agent').value = settings.wecom_agentid || '';
            document.getElementById('set-wx-user').value = settings.wecom_touser || '@all';
            document.getElementById('settings-modal').showModal();
        }

        async function saveSettings() {
            const payload = {
                tg_token: document.getElementById('set-tg-token').value.trim(),
                tg_chat_id: document.getElementById('set-tg-chat').value.trim(),
                wecom_webhook: document.getElementById('set-wx-webhook').value.trim(),
                wecom_corpid: document.getElementById('set-wx-corpid').value.trim(),
                wecom_corpsecret: document.getElementById('set-wx-secret').value.trim(),
                wecom_agentid: document.getElementById('set-wx-agent').value.trim(),
                wecom_touser: document.getElementById('set-wx-user').value.trim() || '@all'
            };
            await apiCall('/api/settings', 'POST', payload);
            closeModal('settings-modal');
            alert('通知设置已保存');
        }

        async function testNotification() {
            try {
                const res = await apiCall('/api/test_notify', 'POST');
                if(res.success) alert('测试通知已触发，请检查你的接收端！\\n' + (res.msg || ''));
            } catch(e) { alert('测试失败'); }
        }

        function closeModal(id) { document.getElementById(id).close(); }
    </script>
</body>
</html>
`;

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const path = url.pathname;

        if (path === '/') {
            return new Response(HTML_TEMPLATE, { headers: { 'Content-Type': 'text/html;charset=UTF-8' } });
        }

        if (path.startsWith('/api/')) {
            const clientPwd = request.headers.get('x-password');
            if (clientPwd !== env.PANEL_PASSWORD) {
                return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
            }

            if (path === '/api/esims') {
                let data = await env.KV.get("ESIM_DATA", { type: "json" }) || {};
                
                if (request.method === 'GET') {
                    return new Response(JSON.stringify(data));
                }
                if (request.method === 'POST') {
                    const body = await request.json();
                    data[body.id] = {
                        name: body.name,
                        account_info: body.account_info || '',  // 接收并保存账号信息
                        cycle_days: body.cycle_days,
                        alert_days: body.alert_days,
                        last_active: body.last_active
                    };
                    await env.KV.put("ESIM_DATA", JSON.stringify(data));
                    return new Response(JSON.stringify({ success: true }));
                }
                if (request.method === 'DELETE') {
                    const id = url.searchParams.get('id');
                    delete data[id];
                    await env.KV.put("ESIM_DATA", JSON.stringify(data));
                    return new Response(JSON.stringify({ success: true }));
                }
            }

            if (path === '/api/renew' && request.method === 'POST') {
                let data = await env.KV.get("ESIM_DATA", { type: "json" }) || {};
                const { id } = await request.json();
                if (data[id]) {
                    data[id].last_active = new Date().toISOString().split('T')[0];
                    await env.KV.put("ESIM_DATA", JSON.stringify(data));
                }
                return new Response(JSON.stringify({ success: true }));
            }

            if (path === '/api/settings') {
                if (request.method === 'GET') {
                    const settings = await env.KV.get("ESIM_SETTINGS", { type: "json" }) || {};
                    return new Response(JSON.stringify(settings));
                }
                if (request.method === 'POST') {
                    const body = await request.json();
                    await env.KV.put("ESIM_SETTINGS", JSON.stringify(body));
                    return new Response(JSON.stringify({ success: true }));
                }
            }

            if (path === '/api/test_notify' && request.method === 'POST') {
                const settings = await env.KV.get("ESIM_SETTINGS", { type: "json" }) || {};
                const msgHtml = "⚠️ <b>eSIM 保号测试通知</b>\\n\\n这是一条测试提醒，说明你的通知配置正确！";
                const msgText = "⚠️ eSIM 保号测试通知\\n\\n这是一条测试提醒，说明你的通知配置正确！";
                let results =[];
                
                if(settings.tg_token && settings.tg_chat_id) {
                    await sendTelegram(settings, msgHtml);
                    results.push("Telegram 已触发");
                }
                if(settings.wecom_webhook || (settings.wecom_corpid && settings.wecom_secret)) {
                    await sendWeCom(settings, msgText);
                    results.push("企业微信 已触发");
                }
                
                return new Response(JSON.stringify({ success: true, msg: results.join(', ') || "未配置任何通知" }));
            }
        }
        return new Response("Not Found", { status: 404 });
    },

    async scheduled(event, env, ctx) {
        ctx.waitUntil(checkAndNotify(env));
    }
};

// ================= 后台核心函数 =================
async function checkAndNotify(env) {
    const data = await env.KV.get("ESIM_DATA", { type: "json" }) || {};
    const settings = await env.KV.get("ESIM_SETTINGS", { type: "json" }) || {};
    
    const now = new Date();
    let alertsHtml = [];
    let alertsText =[];

    for (const key in data) {
        const card = data[key];
        const lastActive = new Date(card.last_active);
        const expireDate = new Date(lastActive.getTime() + card.cycle_days * 86400000);
        const expireStr = expireDate.toISOString().split('T')[0];
        const daysLeft = Math.floor((expireDate - now) / 86400000);
        
        // 提取账号信息用于通知显示
        const accountDisplayHtml = card.account_info ? `\n👤 账号信息: <code>${card.account_info}</code>` : '';
        const accountDisplayText = card.account_info ? `\n👤 账号信息: ${card.account_info}` : '';

        if (daysLeft <= card.alert_days && daysLeft >= 0) {
            alertsHtml.push(`📝 <b>【保号待办】${card.name}</b>${accountDisplayHtml}\n⏳ 剩余期限: 仅剩 ${daysLeft} 天\n📅 截止日期: ${expireStr}\n👉 任务动作: 请立即发送短信或产生账单消费。\n✅ 完成后请前往面板点击「今日已保号」以核销此待办。`);
            alertsText.push(`📝 【保号待办】${card.name}${accountDisplayText}\n⏳ 剩余期限: 仅剩 ${daysLeft} 天\n📅 截止日期: ${expireStr}\n👉 任务动作: 请立即发送短信或产生账单消费。\n✅ 完成后请前往面板点击「今日已保号」以核销此待办。`);
        } else if (daysLeft < 0) {
            alertsHtml.push(`❌ <b>【任务逾期】${card.name}</b>${accountDisplayHtml}\n已逾期 ${Math.abs(daysLeft)} 天！请立即检查卡片是否被注销。`);
            alertsText.push(`❌ 【任务逾期】${card.name}${accountDisplayText}\n已逾期 ${Math.abs(daysLeft)} 天！请立即检查卡片是否被注销。`);
        }
    }

    if (alertsHtml.length > 0) {
        const finalHtml = `🎯 <b>今日 eSIM 保号待办任务</b> 🎯\n\n` + alertsHtml.join('\n\n┈┈┈┈┈┈┈┈┈┈┈┈┈\n');
        const finalText = `🎯 今日 eSIM 保号待办任务 🎯\n\n` + alertsText.join('\n\n┈┈┈┈┈┈┈┈┈┈┈┈┈\n');
        
        await Promise.all([
            sendTelegram(settings, finalHtml),
            sendWeCom(settings, finalText)
        ]);
    }
}

async function sendTelegram(settings, textHtml) {
    if (!settings.tg_token || !settings.tg_chat_id) return;
    const url = `https://api.telegram.org/bot${settings.tg_token}/sendMessage`;
    await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: settings.tg_chat_id, text: textHtml, parse_mode: "HTML" })
    }).catch(e => console.error("TG通知失败", e));
}

async function sendWeCom(settings, textPlain) {
    if (settings.wecom_webhook) {
        await fetch(settings.wecom_webhook, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ msgtype: "text", text: { content: textPlain } })
        }).catch(e => console.error("WeCom Webhook失败", e));
    }

    if (settings.wecom_corpid && settings.wecom_corpsecret && settings.wecom_agentid) {
        try {
            const tokenUrl = `https://qyapi.weixin.qq.com/cgi-bin/gettoken?corpid=${settings.wecom_corpid}&corpsecret=${settings.wecom_corpsecret}`;
            const tokenRes = await fetch(tokenUrl).then(res => res.json());
            
            if (tokenRes.access_token) {
                const sendUrl = `https://qyapi.weixin.qq.com/cgi-bin/message/send?access_token=${tokenRes.access_token}`;
                await fetch(sendUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        touser: settings.wecom_touser || "@all",
                        msgtype: "text",
                        agentid: settings.wecom_agentid,
                        text: { content: textPlain }
                    })
                });
            }
        } catch(e) { console.error("WeCom App通知失败", e); }
    }
}
