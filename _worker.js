// 密码门（build_flip.py 自动生成）：密码在 Cloudflare Pages 环境变量 FLIP_PASSWORD 里
const COOKIE = 'flip_auth';
const DUR = 30 * 24 * 3600;                     // 登录保持 30 天

async function sign(secret, s){
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(s));
  return Array.from(new Uint8Array(sig), function(b){ return b.toString(16).padStart(2, '0'); }).join('');
}
function page(msg){
  return new Response('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
    + '<meta name="robots" content="noindex,nofollow"><title>知识切片 · 登录</title><style>'
    + 'body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;'
    + 'background:#0b0f16;color:#e7ecf4;font-family:-apple-system,"PingFang SC",system-ui,sans-serif}'
    + 'form{display:flex;flex-direction:column;gap:14px;width:min(320px,84vw);padding:34px 26px;'
    + 'background:#151b26;border:1px solid #232c3c;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.45)}'
    + 'h1{margin:0 0 2px;font-size:1.2em;text-align:center}'
    + 'p{margin:0;text-align:center;font-size:.72em;color:#7d8798}'
    + 'input{padding:12px 14px;border-radius:12px;border:1px solid #232c3c;background:#0f141d;'
    + 'color:#e7ecf4;font-size:16px;outline:none;-webkit-appearance:none}'
    + 'input:focus{border-color:#3b82f6}button{padding:12px;border:none;border-radius:12px;'
    + 'background:#3b82f6;color:#fff;font-size:16px;font-weight:600;cursor:pointer}'
    + '.err{color:#f87171;font-size:13px;text-align:center;min-height:1em}'
    + '</style></head><body><form method="POST" action="/__login">'
    + '<h1>📚 知识切片</h1><p>私有笔记 · 请输入访问密码</p>'
    + '<input type="password" name="password" placeholder="访问密码" autofocus autocomplete="current-password">'
    + '<div class="err">' + msg + '</div><button type="submit">进入</button></form></body></html>',
    { status: 401, headers: { 'content-type': 'text/html; charset=utf-8' } });
}

export default {
  async fetch(request, env){
    const pass = (env && env.FLIP_PASSWORD) || '';
    const secret = ((env && env.FLIP_SECRET) || 'flip-') + pass;   // 签名密钥：可选环境变量 + 密码
    const now = Math.floor(Date.now() / 1000);
    const m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([\\w.]+)').exec(request.headers.get('cookie') || '');
    if(m){
      const t = /^(\d+)\.([0-9a-f]+)$/.exec(m[1]);
      if(t && +t[1] > now && (await sign(secret, t[1])) === t[2]){
        return env.ASSETS.fetch(request);        // cookie 有效：直接放行静态资源
      }
    }
    if(!pass){
      return page('未配置密码：Pages 控制台 → Settings → Environment variables 添加 FLIP_PASSWORD 后 Redeploy');
    }
    const url = new URL(request.url);
    if(request.method === 'POST' && url.pathname === '/__login'){
      const form = await request.formData();
      if(form.get('password') === pass){
        const exp = now + DUR;
        const res = new Response(null, { status: 302 });
        res.headers.set('location', '/');
        res.headers.set('set-cookie', COOKIE + '=' + exp + '.' + (await sign(secret, String(exp)))
          + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + DUR);
        return res;
      }
      return page('密码不对，再试一次');
    }
    return page('');
  }
};