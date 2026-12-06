'use strict';
/* NexTalk — мессенджер в одном файле. Запуск: node server.js  (Node 18+, без зависимостей) */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const UP_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UP_DIR, { recursive: true });
const DB_FILE = path.join(DATA_DIR, 'db.json');
const HTML = "<!doctype html>\n<html lang=\"ru\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#0f0a1e\">\n<title>NexTalk</title>\n<link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%228%22 fill=%22%238b5cf6%22/%3E%3Ctext x=%2216%22 y=%2224%22 font-size=%2222%22 text-anchor=%22middle%22 fill=%22white%22 font-family=%22sans-serif%22 font-weight=%22700%22%3EN%3C/text%3E%3C/svg%3E\">\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\"><link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n<link href=\"https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap\" rel=\"stylesheet\">\n<style>\n:root{--bg:#0f0a1e;--side:#140e29;--panel:#1a1335;--raise:#251b4d;--line:#2d2262;--acc:#8b5cf6;--acc2:#b9a1ff;--me:#6b3fe8;--txt:#f1ecff;--mut:#9d94c9;--ok:#4ade80;--bad:#f0436b;color-scheme:dark}\n*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}\n[hidden]{display:none!important}\nhtml,body{height:100%}\nbody{background:var(--bg);color:var(--txt);font:15px/1.4 Manrope,system-ui,-apple-system,\"Segoe UI\",sans-serif;overflow:hidden}\nbutton{font:inherit;color:inherit;background:none;border:0;cursor:pointer}\ninput,textarea{font:inherit;color:inherit}\nsvg.i{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}\n::-webkit-scrollbar{width:8px}::-webkit-scrollbar-thumb{background:var(--line);border-radius:8px}\n.ib{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--mut);flex:none;transition:background .15s,color .15s}\n.ib:hover{background:var(--raise);color:var(--txt)}\n:focus-visible{outline:2px solid var(--acc2);outline-offset:2px}\n\n/* вход */\n#splash,#auth{position:fixed;inset:0;display:grid;place-items:center;background:radial-gradient(800px 500px at 50% 0%,#3b1f8c66,transparent),var(--bg);z-index:5;padding:16px}\n.logo{width:64px;height:64px;border-radius:20px;background:linear-gradient(135deg,#9d6bff,#5b2fd6);display:grid;place-items:center;font-size:32px;font-weight:800;box-shadow:0 10px 40px #7c4dff55}\n#af{width:min(380px,100%);background:var(--panel);border:1px solid var(--line);border-radius:24px;padding:28px;display:flex;flex-direction:column;gap:12px;align-items:stretch}\n#af .logo{align-self:center}\n#af h1{text-align:center;font-size:26px;font-weight:800;margin-top:6px}\n.sub{text-align:center;color:var(--mut);font-size:14px;margin-bottom:6px}\n.tabs{display:flex;background:var(--bg);border-radius:14px;padding:4px}\n.tabs button{flex:1;padding:9px;border-radius:11px;color:var(--mut);font-weight:600}\n.tabs button.on{background:var(--raise);color:var(--txt)}\n#af input{background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:13px 14px;outline:0}\n#af input:focus{border-color:var(--acc)}\n.err{color:var(--bad);font-size:13px;min-height:18px}\n.btn{background:var(--acc);color:#fff;border-radius:14px;padding:13px;font-weight:700}\n.btn:hover{background:#9b72ff}.btn:disabled{opacity:.5}\n.hint{color:var(--mut);font-size:12.5px;text-align:center}\n\n/* каркас */\n#app{display:grid;grid-template-columns:minmax(300px,380px) 1fr;height:100dvh}\n#side{background:var(--side);border-right:1px solid var(--line);display:flex;flex-direction:column;min-height:0}\n.shead{display:flex;align-items:center;gap:10px;padding:12px 12px 8px}\n.shead .brand{font-weight:800;font-size:19px;flex:1}\n#sbox{margin:0 12px 8px;display:flex;align-items:center;gap:8px;background:var(--raise);border-radius:14px;padding:0 12px;color:var(--mut)}\n#q{flex:1;background:none;border:0;outline:0;padding:11px 0;color:var(--txt)}\n#net{background:#f59e0b22;color:#fbbf24;text-align:center;font-size:13px;padding:5px}\n#list{flex:1;overflow-y:auto;padding:4px 6px}\n.empty{color:var(--mut);text-align:center;padding:32px 24px;font-size:14px}\n.it{display:flex;gap:12px;padding:9px 10px;border-radius:14px;cursor:pointer;align-items:center}\n.it:hover{background:#ffffff0a}.it.sel{background:var(--raise)}\n.im{flex:1;min-width:0}.ir{display:flex;justify-content:space-between;gap:8px;align-items:center}\n.nm{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.tm{font-size:12px;color:var(--mut);flex:none}\n.pv{color:var(--mut);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.bd{background:var(--acc);color:#fff;border-radius:11px;min-width:21px;height:21px;padding:0 6px;font-size:12px;font-weight:700;display:grid;place-items:center;flex:none}\n.av{border-radius:50%;display:grid;place-items:center;font-weight:700;color:#fff;position:relative;flex:none;overflow:visible;user-select:none}\n.av img{width:100%;height:100%;border-radius:50%;object-fit:cover}\n.av .dot{position:absolute;right:0;bottom:0;width:28%;height:28%;border-radius:50%;background:var(--ok);border:3px solid var(--side)}\n\n#chat{display:flex;flex-direction:column;min-width:0;min-height:0;position:relative;background:var(--bg)}\n#none{flex:1;display:grid;place-items:center;text-align:center;color:var(--mut);padding:24px}\n#none .logo{margin:0 auto 16px;opacity:.9}\n#none b{display:block;color:var(--txt);font-size:20px;margin-bottom:6px}\n#chead{display:flex;align-items:center;gap:10px;padding:9px 12px;background:var(--side);border-bottom:1px solid var(--line)}\n#back{display:none}\n#hinfo{flex:1;min-width:0;display:flex;gap:12px;align-items:center;cursor:pointer}\n#hst{font-size:13px;color:var(--mut)}#hst.ty,#hst.on{color:var(--acc2)}\n#msgs{flex:1;overflow-y:auto;padding:14px clamp(10px,5vw,64px);display:flex;flex-direction:column;gap:3px;background:radial-gradient(1000px 500px at 85% -10%,#3a1f8a2e,transparent),var(--bg)}\n.day{align-self:center;background:#ffffff12;color:var(--mut);font-size:12.5px;padding:3px 12px;border-radius:12px;margin:10px 0 6px}\n.sys{align-self:center;color:var(--mut);font-size:13px;display:flex;gap:6px;align-items:center;padding:5px 12px;background:#ffffff0c;border-radius:12px;margin:4px 0}\n.sys svg{width:16px;height:16px}.sys.miss{color:#ff8fa8}\n.row{display:flex;-webkit-touch-callout:none}.row.me{justify-content:flex-end}\n.bub{position:relative;max-width:min(520px,84%);padding:7px 11px 5px;border-radius:17px;background:var(--raise);overflow-wrap:anywhere}\n.me .bub{background:var(--me);border-bottom-right-radius:5px}.them .bub{border-bottom-left-radius:5px}\n.row.flash .bub{animation:fl 1.2s}@keyframes fl{30%{box-shadow:0 0 0 3px var(--acc2)}}\n.txt{white-space:pre-wrap}.txt a{color:#d7c9ff}.txt.big{font-size:34px;line-height:1.2}\n.meta{display:flex;gap:5px;justify-content:flex-end;align-items:center;font-size:11px;color:#ffffffa0;margin-top:1px;user-select:none}\n.tk svg{width:14px;height:14px;stroke-width:2.6}.tk.rd{color:#7ee0ff}\n.bub .mb{position:absolute;top:2px;right:2px;width:24px;height:24px;border-radius:50%;background:#0006;opacity:0;display:grid;place-items:center}\n.bub .mb svg{width:15px;height:15px}.bub:hover .mb{opacity:1}\n.bub.img{padding:3px}.bub.img img{display:block;max-width:100%;height:auto;border-radius:14px;cursor:zoom-in;background:#0003}\n.bub.img .meta{position:absolute;right:10px;bottom:8px;background:#0009;color:#fff;padding:1px 7px;border-radius:10px;margin:0}\n.bub.img .txt,.bub.img .rp{margin:5px 8px 2px}\n.rp{border-left:3px solid var(--acc2);padding:1px 8px;margin-bottom:4px;font-size:13px;cursor:pointer;background:#00000020;border-radius:0 8px 8px 0}\n.rp b{display:block;color:var(--acc2);font-size:12.5px}.rp span{display:block;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px}\n.file{display:flex;gap:10px;align-items:center;color:inherit;text-decoration:none;min-width:200px}\n.file .fi{width:42px;height:42px;border-radius:12px;background:#ffffff22;display:grid;place-items:center}\n.file small{opacity:.75;display:block}\n.voice{display:flex;align-items:center;gap:10px;min-width:220px}\n.pl{width:38px;height:38px;border-radius:50%;background:#fff;color:var(--me);display:grid;place-items:center;flex:none}\n.them .pl{background:var(--acc);color:#fff}\n.pl svg{width:18px;height:18px}\n.bars{display:flex;align-items:center;gap:2px;height:30px;flex:1;cursor:pointer}\n.bars i{width:3px;border-radius:2px;background:currentColor;opacity:.35;min-height:3px}.bars i.on{opacity:1}\n.vt{font-size:12px;opacity:.85;min-width:34px;text-align:right}\n.rx{display:flex;gap:4px;flex-wrap:wrap;margin:3px 0 1px}\n.rc{background:#00000030;border-radius:11px;padding:1px 8px;font-size:13px;cursor:pointer;border:1px solid transparent}.rc.mine{border-color:var(--acc2);background:#b9a1ff30}\n.del{opacity:.6;font-style:italic}\n\n#ctx{display:flex;align-items:center;gap:10px;padding:7px 14px;background:var(--side);border-top:1px solid var(--line)}\n#ctx .rp{flex:1;margin:0;min-width:0}\n#comp{position:relative;display:flex;align-items:flex-end;gap:4px;padding:9px clamp(8px,2vw,16px) calc(9px + env(safe-area-inset-bottom));background:var(--side);border-top:1px solid var(--line)}\n#inp{flex:1;resize:none;max-height:140px;background:var(--raise);border:1px solid transparent;border-radius:20px;padding:10px 15px;outline:0;line-height:1.35}\n#inp:focus{border-color:var(--acc)}\n#sendb{background:var(--acc);color:#fff}#sendb:hover{background:#9b72ff;color:#fff}\n#rec{flex:1;display:none;align-items:center;gap:10px;padding:0 6px;color:var(--txt)}\n.rdot{width:11px;height:11px;border-radius:50%;background:var(--bad);animation:pu 1s infinite}@keyframes pu{50%{opacity:.25}}\n.recing #inp,.recing #emob,.recing #attb{display:none}.recing #rec{display:flex}\n#emo{position:absolute;left:8px;bottom:100%;margin-bottom:6px;width:min(350px,calc(100vw - 16px));height:310px;background:var(--panel);border:1px solid var(--line);border-radius:18px;display:none;flex-direction:column;overflow:hidden;box-shadow:0 12px 40px #0008}\n#emo.open{display:flex}\n.etabs{display:flex;border-bottom:1px solid var(--line)}.etabs button{flex:1;padding:8px 0;font-size:19px;opacity:.55}.etabs button.on{opacity:1;background:var(--raise)}\n.egrid{flex:1;overflow-y:auto;padding:8px;display:grid;grid-template-columns:repeat(8,1fr);gap:2px;align-content:start}\n.egrid button{font-size:24px;padding:4px 0;border-radius:8px}.egrid button:hover{background:var(--raise)}\n.menu{position:fixed;z-index:80;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:6px;min-width:210px;box-shadow:0 12px 40px #000a}\n.mrx{display:flex;justify-content:space-between;padding:2px 2px 6px;border-bottom:1px solid var(--line);margin-bottom:4px}\n.mrx button{font-size:22px;width:34px;height:34px;border-radius:50%}.mrx button:hover{background:var(--raise)}\n.mi{display:flex;align-items:center;gap:12px;width:100%;padding:9px 12px;border-radius:10px;text-align:left}.mi:hover{background:var(--raise)}.mi.bad{color:#ff7b95}\n.ov{position:fixed;inset:0;background:#05020ccc;z-index:70;display:grid;place-items:center;padding:16px}\n.md{width:min(400px,100%);background:var(--panel);border:1px solid var(--line);border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:12px;align-items:center;max-height:100%;overflow:auto}\n.md input{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:11px 14px;outline:0}.md input:focus{border-color:var(--acc)}\n.md .row2{display:flex;gap:8px;width:100%}.md .row2>*{flex:1}\n.btn2{background:var(--raise);border-radius:14px;padding:11px;font-weight:600}.btn2:hover{background:#312063}.btn2.bad{color:#ff7b95}\n#lb{background:#000d;cursor:zoom-out}#lb img{max-width:96vw;max-height:92vh;border-radius:8px}\n#toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:var(--raise);border:1px solid var(--line);padding:10px 18px;border-radius:14px;z-index:99;opacity:0;pointer-events:none;transition:opacity .2s;max-width:90vw;text-align:center}\n#toast.on{opacity:1}\n#drop{position:absolute;inset:0;background:#6b3fe8cc;display:none;place-items:center;font-size:22px;font-weight:700;z-index:20}\n#drop.on{display:grid}\n\n/* звонок */\n#call{position:fixed;inset:0;z-index:60;background:radial-gradient(900px 520px at 50% -5%,#4a28ad66,transparent),#0a0616;display:flex;flex-direction:column;padding:calc(18px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom))}\n.ctop{text-align:center}.cname{font-size:22px;font-weight:800}.cstat{color:var(--mut)}\n.stage{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:14px;min-height:0;padding:16px 0;position:relative;max-width:1100px;width:100%;margin:0 auto}\n.tile{position:relative;background:var(--panel);border:1px solid var(--line);border-radius:24px;overflow:hidden;display:grid;place-items:center;min-height:0;transition:box-shadow .15s}\n.tile video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;display:none}\n.tile.hv video{display:block}.tile.hv .av{display:none}\n.tile.mir.hv video{transform:scaleX(-1)}.tile.mir.scr.hv video{transform:none}\n.tile .av{width:min(128px,30vw);height:min(128px,30vw);font-size:48px}\n.tile.speak{box-shadow:0 0 0 3px var(--ok),0 0 36px #4ade8055}\n.who{position:absolute;left:12px;bottom:10px;background:#000a;padding:3px 11px;border-radius:12px;font-size:13px;display:flex;gap:6px;align-items:center}\n.who svg{width:15px;height:15px;color:var(--bad)}\n.stage.solo{grid-template-columns:1fr;max-width:420px}.stage.solo #tile-me{display:none}\n.stage.solo #tile-peer .av{width:150px;height:150px;font-size:60px;animation:ring 1.8s infinite}\n@keyframes ring{0%{box-shadow:0 0 0 0 #8b5cf688}100%{box-shadow:0 0 0 36px #8b5cf600}}\n.stage.big{grid-template-columns:1fr}\n.stage.big #tile-me{position:absolute;right:12px;bottom:12px;width:min(230px,38vw);aspect-ratio:16/10;z-index:2;border-radius:16px}\n.stage.big #tile-me .av{width:52px;height:52px;font-size:20px}\n.cbar{display:flex;gap:14px;justify-content:center}\n.cb{width:58px;height:58px;border-radius:50%;background:var(--raise);display:grid;place-items:center;transition:transform .1s,background .15s}\n.cb:hover{background:#34236f}.cb:active{transform:scale(.94)}\n.cb.off{background:#fff;color:#1a1335}.cb.act{background:var(--acc)}\n.cb.end{background:var(--bad)}.cb.end svg{transform:rotate(135deg)}.cb.ok{background:#22c55e}\n@media(max-width:760px){\n #app{grid-template-columns:1fr}#chat{display:none}#app.open #side{display:none}#app.open #chat{display:flex}\n #back{display:grid}.stage{grid-template-columns:1fr;grid-template-rows:1fr 1fr}.stage.big{grid-template-rows:1fr}.stage.solo{grid-template-rows:1fr}\n .bub{max-width:90%}#msgs{padding:12px 10px}\n}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n</style>\n</head>\n<body>\n<div id=\"splash\"><div class=\"logo\">N</div></div>\n\n<div id=\"auth\" hidden>\n <form id=\"af\">\n  <div class=\"logo\">N</div>\n  <h1>NexTalk</h1>\n  <p class=\"sub\">Чаты, голосовые сообщения и звонки с показом экрана</p>\n  <div class=\"tabs\"><button type=\"button\" data-m=\"login\" class=\"on\">Вход</button><button type=\"button\" data-m=\"register\">Регистрация</button></div>\n  <input id=\"au\" placeholder=\"Username\" autocomplete=\"username\" autocapitalize=\"off\" spellcheck=\"false\" maxlength=\"20\">\n  <input id=\"ap\" type=\"password\" placeholder=\"Пароль\" autocomplete=\"current-password\">\n  <div id=\"ae\" class=\"err\"></div>\n  <button class=\"btn\" id=\"ab\">Войти</button>\n  <p class=\"hint\">Username: 3–20 символов, латиница, цифры и _</p>\n </form>\n</div>\n\n<div id=\"app\" hidden>\n <aside id=\"side\">\n  <div class=\"shead\"><button class=\"ib\" id=\"meb\" title=\"Профиль\" style=\"width:auto;height:auto\"></button><span class=\"brand\">NexTalk</span></div>\n  <div id=\"sbox\"><svg class=\"i\" viewBox=\"0 0 24 24\"><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"M21 21l-4.3-4.3\"/></svg><input id=\"q\" placeholder=\"Найти по username\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\"></div>\n  <div id=\"net\" hidden>Нет соединения. Подключаемся…</div>\n  <div id=\"list\"></div>\n </aside>\n <main id=\"chat\">\n  <div id=\"none\"><div><div class=\"logo\">N</div><b>Выбери чат</b>Найди человека по username и начни разговор.</div></div>\n  <div id=\"chead\" hidden><button class=\"ib\" id=\"back\" title=\"Назад\"></button><div id=\"hinfo\"></div><button class=\"ib\" id=\"callb\" title=\"Позвонить\"></button></div>\n  <div id=\"msgs\" hidden></div>\n  <div id=\"ctx\" hidden></div>\n  <div id=\"comp\" hidden>\n   <div id=\"emo\"></div>\n   <button class=\"ib\" id=\"emob\" title=\"Смайлики\"></button>\n   <button class=\"ib\" id=\"attb\" title=\"Фото или файл\"></button>\n   <textarea id=\"inp\" rows=\"1\" placeholder=\"Сообщение\"></textarea>\n   <div id=\"rec\"><span class=\"rdot\"></span><span id=\"rt\">0:00</span><span style=\"flex:1\"></span><button class=\"ib\" id=\"rcx\" title=\"Отменить\"></button></div>\n   <button class=\"ib\" id=\"micb\" title=\"Голосовое сообщение\"></button>\n   <button class=\"ib\" id=\"sendb\" title=\"Отправить\" hidden></button>\n   <input type=\"file\" id=\"file\" multiple hidden>\n  </div>\n  <div id=\"drop\">Отпусти, чтобы отправить</div>\n </main>\n</div>\n\n<div id=\"call\" hidden>\n <div class=\"ctop\"><div class=\"cname\" id=\"cn\"></div><div class=\"cstat\" id=\"cs\"></div></div>\n <div class=\"stage\" id=\"stage\">\n  <div class=\"tile\" id=\"tile-peer\"><video id=\"rv\" autoplay playsinline></video><div id=\"pav\"></div><div class=\"who\" id=\"pwho\"></div></div>\n  <div class=\"tile mir\" id=\"tile-me\"><video id=\"lv\" autoplay playsinline muted></video><div id=\"mav\"></div><div class=\"who\" id=\"mwho\"></div></div>\n </div>\n <div class=\"cbar\" id=\"cbar\"></div>\n <audio id=\"ra\" autoplay></audio>\n</div>\n<div id=\"toast\"></div>\n\n<script>\n'use strict';\n/* ---------- помощники ---------- */\nconst $=s=>document.querySelector(s);\nfunction h(tag,a,...kids){const e=document.createElement(tag);if(a)for(const k in a){const v=a[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);else if(k==='style')e.style.cssText=v;else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat())if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e}\nconst IC={\nphone:'<path d=\"M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z\"/>',\nsend:'<path d=\"M22 2 11 13\"/><path d=\"M22 2 15 22l-4-9-9-4 20-7z\"/>',\nmic:'<path d=\"M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z\"/><path d=\"M19 10v2a7 7 0 0 1-14 0v-2\"/><path d=\"M12 19v4M8 23h8\"/>',\nmicoff:'<path d=\"M1 1l22 22\"/><path d=\"M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V4a3 3 0 0 0-5.9-.8\"/><path d=\"M19 10v2a7 7 0 0 1-1.1 3.8M5 10v2a7 7 0 0 0 11.6 5.3\"/><path d=\"M12 19v4M8 23h8\"/>',\nclip:'<path d=\"M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5\"/>',\nsmile:'<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01\"/>',\nback:'<path d=\"M19 12H5\"/><path d=\"M12 19l-7-7 7-7\"/>',\nx:'<path d=\"M18 6 6 18M6 6l12 12\"/>',\ntrash:'<path d=\"M3 6h18\"/><path d=\"M8 6V4h8v2\"/><path d=\"M19 6l-1 14H6L5 6\"/>',\nreply:'<path d=\"M9 17 4 12l5-5\"/><path d=\"M20 18v-2a4 4 0 0 0-4-4H4\"/>',\nscreen:'<rect x=\"2\" y=\"3\" width=\"20\" height=\"14\" rx=\"2\"/><path d=\"M8 21h8M12 17v4\"/>',\ncam:'<path d=\"M23 7l-7 5 7 5V7z\"/><rect x=\"1\" y=\"5\" width=\"15\" height=\"14\" rx=\"2\"/>',\ncamoff:'<path d=\"M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.7 0H14a2 2 0 0 1 2 2v3.3l1 1L23 7v10\"/><path d=\"M1 1l22 22\"/>',\ncheck:'<path d=\"M20 6 9 17l-5-5\"/>',\nplay:'<path d=\"M7 4l13 8-13 8V4z\" fill=\"currentColor\"/>',\npause:'<path d=\"M7 4h3v16H7zM14 4h3v16h-3z\" fill=\"currentColor\"/>',\nmore:'<path d=\"M6 9l6 6 6-6\"/>',\ndl:'<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"M7 10l5 5 5-5M12 15V3\"/>',\nfile:'<path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6\"/>',\nedit:'<path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z\"/>',\ncopy:'<rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/>',\nimg:'<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.5\"/><path d=\"M21 15l-5-5L5 21\"/>'};\nfunction ic(n){const t=document.createElement('template');t.innerHTML='<svg class=\"i\" viewBox=\"0 0 24 24\">'+IC[n]+'</svg>';return t.content.firstChild}\nconst K=s=>String(s).toLowerCase();\nconst pad=n=>String(n).padStart(2,'0');\nconst fmtT=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};\nconst fmtDur=s=>{s=Math.round(s||0);return Math.floor(s/60)+':'+pad(s%60)};\nconst dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()};\nconst sameDay=(a,b)=>dayKey(a)===dayKey(b);\nfunction dayLabel(t){const n=Date.now();if(sameDay(t,n))return'Сегодня';if(sameDay(t,n-864e5))return'Вчера';return new Date(t).toLocaleDateString('ru',{day:'numeric',month:'long',year:new Date(t).getFullYear()===new Date().getFullYear()?undefined:'numeric'})}\nfunction fmtList(t){const n=Date.now();if(sameDay(t,n))return fmtT(t);if(n-t<6*864e5)return new Date(t).toLocaleDateString('ru',{weekday:'short'});return new Date(t).toLocaleDateString('ru',{day:'2-digit',month:'2-digit',year:'2-digit'})}\nconst fmtSize=b=>b>1048576?(b/1048576).toFixed(1)+' МБ':Math.max(1,Math.round(b/1024))+' КБ';\nlet toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}\n\n/* ---------- состояние ---------- */\nconst S={me:null,token:localStorage.getItem('nt_token')||'',users:{},dl:{},msgs:{},more:{},cur:null,typing:{},ready:false,everReady:false,reply:null,edit:null,q:'',res:[],loading:false};\nconst meK=()=>S.me?K(S.me.u):'';\nconst U=k=>S.users[k]||{u:k,name:k,bio:'',avatar:'',online:false,seen:0};\nfunction setUser(u){S.users[K(u.u)]=u;if(S.me&&K(u.u)===meK())S.me=u}\n\nfunction av(u,size,dot){\n  let hs=0;for(const c of u.u)hs=(hs*31+c.charCodeAt(0))%360;\n  const e=h('div',{class:'av',style:'width:'+size+'px;height:'+size+'px;font-size:'+Math.round(size*.4)+'px;background:linear-gradient(135deg,hsl('+(250+hs%90)+',70%,62%),hsl('+(250+(hs+40)%90)+',65%,42%))'});\n  if(u.avatar)e.append(h('img',{src:u.avatar,alt:''}));else e.append((u.name||u.u)[0].toUpperCase());\n  if(dot&&u.online)e.append(h('span',{class:'dot'}));\n  return e;\n}\n\n/* ---------- соединение ---------- */\nlet ws,retry=0,pingT;\nfunction connect(){\n  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');\n  ws.onopen=()=>{retry=0;if(S.token)send({t:'resume',token:S.token});else showAuth();clearInterval(pingT);pingT=setInterval(()=>send({t:'ping'}),20000)};\n  ws.onmessage=e=>{try{on(JSON.parse(e.data))}catch(err){console.error(err)}};\n  ws.onclose=()=>{S.ready=false;clearInterval(pingT);if(S.everReady)$('#net').hidden=false;setTimeout(connect,Math.min(5000,400*++retry))};\n}\nfunction send(o){if(ws&&ws.readyState===1){ws.send(JSON.stringify(o));return true}return false}\n\nfunction showAuth(){$('#splash').hidden=true;$('#app').hidden=true;$('#auth').hidden=false;$('#ab').disabled=false}\nfunction showApp(){$('#splash').hidden=true;$('#auth').hidden=true;$('#app').hidden=false}\n\nlet amode='login';\ndocument.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{amode=b.dataset.m;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$('#ab').textContent=amode==='login'?'Войти':'Создать аккаунт';$('#ap').autocomplete=amode==='login'?'current-password':'new-password';$('#ae').textContent=''});\n$('#af').onsubmit=e=>{e.preventDefault();const u=$('#au').value.trim(),p=$('#ap').value;if(!u||!p)return;$('#ab').disabled=true;$('#ae').textContent='';if(!send({t:amode,u,p})){$('#ae').textContent='Нет соединения с сервером';$('#ab').disabled=false}\n  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()};\n\n/* ---------- входящие события ---------- */\nfunction on(m){\n  switch(m.t){\n  case'auth':\n    if(!m.ok){if(m.resume){S.token='';localStorage.removeItem('nt_token');showAuth()}else{$('#ae').textContent=m.err;$('#ab').disabled=false}return}\n    S.token=m.token;localStorage.setItem('nt_token',m.token);S.me=m.me;setUser(m.me);S.ready=S.everReady=true;$('#net').hidden=true;\n    S.dl={};for(const d of m.dialogs){setUser(d.user);S.dl[d.peer]={peer:d.peer,last:d.last,unread:d.unread}}\n    renderMe();showApp();renderDialogs();updTitle();\n    if(S.cur)send({t:'history',peer:S.cur});\n    break;\n  case'search':m.users.forEach(setUser);if(m.q===K(S.q).replace(/^@/,'')){S.res=m.users;renderDialogs()}break;\n  case'user':if(m.user){setUser(m.user);renderDialogs();if(S.cur)renderHead()}break;\n  case'history':{\n    const k=m.peer;\n    if(m.first){S.msgs[k]=m.msgs}else{const have=new Set((S.msgs[k]||[]).map(x=>x.id));S.msgs[k]=m.msgs.filter(x=>!have.has(x.id)).concat(S.msgs[k]||[])}\n    S.more[k]=m.more;S.loading=false;\n    if(S.cur===k){renderAll(m.first?'bottom':'keep');markRead()}\n    break}\n  case'msg':onMsg(m.msg);break;\n  case'read':{const l=S.msgs[m.by];if(l){l.forEach(x=>{if(x.from===meK())x.read=true});document.querySelectorAll('.row.me .tk').forEach(e=>{e.classList.add('rd');e.lastChild.style.display=''})}break}\n  case'typing':S.typing[m.from]=Date.now();if(S.cur===m.from){renderHead();setTimeout(renderHead,3600)}break;\n  case'presence':setUser(m.user);if(K(m.user.u)===meK())renderMe();renderDialogs();if(S.cur)renderHead();break;\n  case'call-in':onCallIn(m);break;\n  case'call-accepted':onCallAccepted();break;\n  case'call-end':onCallEnd(m);break;\n  case'call-stop':if(C&&C.state==='ringing')cleanupCall();break;\n  case'rtc':onRtc(m.data);break;\n  case'bye':localStorage.removeItem('nt_token');location.reload();break;\n  }\n}\n\nfunction onMsg(m){\n  const me=meK(),peer=m.from===me?m.to:m.from;\n  const list=S.msgs[peer];let isNew;\n  if(list){const i=list.findIndex(x=>x.id===m.id);isNew=i<0;if(i>=0)list[i]=m;else list.push(m)}\n  else isNew=!(S.dl[peer]&&S.dl[peer].last.id>=m.id);\n  let d=S.dl[peer];\n  if(!d){d=S.dl[peer]={peer,last:m,unread:0};if(!S.users[peer])send({t:'user',u:peer})}else if(m.id>=d.last.id)d.last=m;\n  if(isNew&&m.from!==me&&m.kind!=='call'){\n    if(S.cur===peer&&!document.hidden)send({t:'read',peer});\n    else{d.unread++;notifyMsg(m,peer)}\n  }\n  if(S.cur===peer&&list)domUpsert(m,list,isNew);\n  renderDialogs();updTitle();\n}\nfunction domUpsert(m,list,isNew){\n  const box=$('#msgs'),el=box.querySelector('[data-id=\"'+m.id+'\"]');\n  if(el){el.replaceWith(msgEl(m));return}\n  const near=box.scrollHeight-box.scrollTop-box.clientHeight<160,prev=list[list.length-2];\n  const empty=box.querySelector('.emp');if(empty)empty.remove();\n  if(!prev||!sameDay(prev.t,m.t))box.append(dayChip(m.t));\n  box.append(msgEl(m));\n  if(near||m.from===meK())box.scrollTop=box.scrollHeight;\n}\nfunction updTitle(){const n=Object.values(S.dl).reduce((a,d)=>a+d.unread,0);document.title=(n?'('+n+') ':'')+'NexTalk'}\nfunction markRead(){const d=S.dl[S.cur];if(d&&d.unread>0){d.unread=0;renderDialogs();updTitle()}if(S.cur)send({t:'read',peer:S.cur})}\ndocument.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.cur)markRead()});\naddEventListener('focus',()=>{if(S.cur)markRead()});\n\nfunction preview(m){\n  if(m.del)return'Сообщение удалено';\n  const p=m.from===meK()?'Вы: ':'';\n  if(m.kind==='image')return p+'Фото';if(m.kind==='voice')return p+'Голосовое сообщение';if(m.kind==='file')return p+(m.name||'Файл');\n  if(m.kind==='call')return m.missed?'Пропущенный звонок':'Звонок '+fmtDur(m.dur);\n  return p+m.text;\n}\n\n/* ---------- список чатов и поиск ---------- */\nfunction renderMe(){const b=$('#meb');b.textContent='';b.append(av(S.me,40))}\n$('#meb').onclick=()=>profileModal();\nfunction renderDialogs(){\n  const box=$('#list');box.textContent='';\n  if(S.q.trim()){\n    S.res.forEach(u=>box.append(item(u,null)));\n    if(!S.res.length)box.append(h('div',{class:'empty'},'Никого не нашли. Проверь username.'));\n    return;\n  }\n  const arr=Object.values(S.dl).sort((a,b)=>b.last.id-a.last.id);\n  if(!arr.length)box.append(h('div',{class:'empty'},'Пока нет чатов. Найди человека по username в поиске выше.'));\n  arr.forEach(d=>box.append(item(U(d.peer),d)));\n}\nfunction item(u,d){\n  const k=K(u.u);\n  return h('div',{class:'it'+(S.cur===k?' sel':''),onclick:()=>{$('#q').value='';S.q='';openChat(k)}},\n    av(u,48,true),\n    h('div',{class:'im'},\n      h('div',{class:'ir'},h('b',{class:'nm'},u.name),d&&h('span',{class:'tm'},fmtList(d.last.t))),\n      h('div',{class:'ir'},h('span',{class:'pv'},d?preview(d.last):'@'+u.u),d&&d.unread>0&&h('span',{class:'bd'},d.unread))));\n}\nlet qT;$('#q').oninput=e=>{S.q=e.target.value;clearTimeout(qT);const q=K(S.q).replace(/^@/,'').trim();if(!q){S.res=[];renderDialogs();return}qT=setTimeout(()=>send({t:'search',q}),220)};\n\n/* ---------- чат ---------- */\nfunction openChat(k,push=true){\n  S.cur=k;clearCtx();$('#app').classList.add('open');\n  $('#none').hidden=true;['#chead','#msgs','#comp'].forEach(s=>$(s).hidden=false);\n  closeEmoji();renderHead();renderDialogs();\n  if(S.msgs[k]){renderAll('bottom');markRead()}else{$('#msgs').textContent='';send({t:'history',peer:k});markRead()}\n  if(push&&innerWidth<=760)history.pushState({c:k},'');\n  if(innerWidth>760)$('#inp').focus();\n}\nfunction closeChat(back=true){\n  const had=S.cur;S.cur=null;$('#app').classList.remove('open');$('#none').hidden=false;['#chead','#msgs','#comp','#ctx'].forEach(s=>$(s).hidden=true);renderDialogs();\n  if(back&&had&&history.state&&history.state.c)history.back();\n}\naddEventListener('popstate',()=>{if(S.cur&&innerWidth<=760)closeChat(false)});\n$('#back').append(ic('back'));$('#back').onclick=()=>closeChat();\n$('#callb').append(ic('phone'));$('#callb').onclick=()=>S.cur&&startCall(S.cur);\n\nfunction statusText(u,k){\n  if(S.typing[k]&&Date.now()-S.typing[k]<3500)return['печатает…','ty'];\n  if(u.online)return['в сети','on'];\n  if(!u.seen)return['',''];\n  const same=sameDay(u.seen,Date.now());\n  return['был(а) '+(same?'в '+fmtT(u.seen):new Date(u.seen).toLocaleDateString('ru',{day:'numeric',month:'short'})),''];\n}\nfunction renderHead(){\n  const k=S.cur;if(!k)return;const u=U(k),[st,cl]=statusText(u,k);\n  const box=$('#hinfo');box.textContent='';\n  box.append(av(u,42,true),h('div',{style:'min-width:0'},h('b',{class:'nm',style:'display:block'},u.name),h('div',{id:'hst',class:cl},st)));\n  box.onclick=()=>userModal(k);\n}\nfunction dayChip(t){return h('div',{class:'day'},dayLabel(t))}\nfunction renderAll(mode){\n  const box=$('#msgs'),list=S.msgs[S.cur]||[],ph=box.scrollHeight,pt=box.scrollTop;\n  box.textContent='';let day=null;\n  if(!list.length)box.append(h('div',{class:'empty emp'},'Сообщений пока нет. Напиши первым.'));\n  for(const m of list){if(day===null||!sameDay(day,m.t)){day=m.t;box.append(dayChip(m.t))}box.append(msgEl(m))}\n  box.scrollTop=mode==='keep'?box.scrollHeight-ph+pt:box.scrollHeight;\n}\n$('#msgs').addEventListener('scroll',e=>{\n  const b=e.target,k=S.cur;\n  if(b.scrollTop<100&&k&&S.more[k]&&!S.loading&&S.msgs[k]&&S.msgs[k].length){S.loading=true;send({t:'history',peer:k,before:S.msgs[k][0].id})}\n});\n\nconst BIG=/^[\\p{Extended_Pictographic}\\u200d\\ufe0f\\s]{1,16}$/u;\nfunction linkify(t){\n  const out=[],re=/(https?:\\/\\/[^\\s<]+)/g;let i=0,m;\n  while((m=re.exec(t))){if(m.index>i)out.push(t.slice(i,m.index));let u=m[1],tail='';const tm=u.match(/[.,!?)]+$/);if(tm){tail=tm[0];u=u.slice(0,-tail.length)}out.push(h('a',{href:u,target:'_blank',rel:'noopener noreferrer'},u));if(tail)out.push(tail);i=m.index+m[0].length}\n  if(i<t.length)out.push(t.slice(i));return out;\n}\nfunction msgEl(m){\n  const me=meK(),mine=m.from===me;\n  if(m.kind==='call'){\n    return h('div',{class:'sys'+(m.missed?' miss':''),'data-id':m.id},ic('phone'),(m.missed?(mine?'Звонок без ответа':'Пропущенный звонок'):'Звонок '+fmtDur(m.dur))+' · '+fmtT(m.t));\n  }\n  const meta=h('div',{class:'meta'},m.edited&&!m.del?'изм.':null,fmtT(m.t),mine&&!m.del?h('span',{class:'tk'+(m.read?' rd':'')},ic('check'),ic('check')):null);\n  const tks=meta.querySelector('.tk');if(tks&&!m.read)tks.lastChild.style.display='none';\n  let body;\n  if(m.del)body=h('div',{class:'txt del'},'Сообщение удалено');\n  else if(m.kind==='image'){\n    const img=h('img',{src:m.url,alt:'Фото',loading:'lazy',width:m.w||null,height:m.h||null,onclick:()=>lightbox(m.url)});\n    if(m.w)img.style.width=Math.min(m.w,340)+'px';\n    body=[img,m.text?h('div',{class:'txt'},linkify(m.text)):null];\n  }else if(m.kind==='voice')body=voiceEl(m);\n  else if(m.kind==='file')body=h('a',{class:'file',href:m.url,download:m.name||'file'},h('div',{class:'fi'},ic('file')),h('div',null,h('b',null,m.name||'Файл'),h('small',null,fmtSize(m.size||0))));\n  else body=h('div',{class:'txt'+(BIG.test(m.text)?' big':'')},linkify(m.text));\n  let rp=null;\n  if(m.reply&&!m.del){const rk=m.reply.from===me?'Вы':U(m.reply.from).name;rp=h('div',{class:'rp',onclick:()=>jumpTo(m.reply.id)},h('b',null,rk),h('span',null,m.reply.kind==='image'?'Фото':m.reply.kind==='voice'?'Голосовое сообщение':m.reply.kind==='file'?'Файл':m.reply.text))}\n  let rx=null;\n  if(m.reactions&&!m.del){const c={};for(const u in m.reactions)(c[m.reactions[u]]=c[m.reactions[u]]||[]).push(u);rx=h('div',{class:'rx'},Object.keys(c).map(e=>h('span',{class:'rc'+(c[e].includes(me)?' mine':''),onclick:()=>send({t:'react',id:m.id,e})},e+(c[e].length>1?' '+c[e].length:''))))}\n  const bub=h('div',{class:'bub'+(m.kind==='image'&&!m.del?' img':'')},rp,body,rx,meta);\n  if(!m.del)bub.append(h('button',{class:'mb',title:'Действия',onclick:e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();openMenu(m,r.left-170,r.bottom+4)}},ic('more')));\n  const row=h('div',{class:'row '+(mine?'me':'them'),'data-id':m.id},bub);\n  if(!m.del){\n    row.addEventListener('contextmenu',e=>{e.preventDefault();openMenu(m,e.clientX,e.clientY)});\n    let lp;row.addEventListener('touchstart',e=>{const t=e.touches[0];lp=setTimeout(()=>openMenu(m,t.clientX,t.clientY),480)},{passive:true});\n    ['touchend','touchmove','touchcancel'].forEach(ev=>row.addEventListener(ev,()=>clearTimeout(lp),{passive:true}));\n  }\n  return row;\n}\nfunction jumpTo(id){const el=$('#msgs').querySelector('[data-id=\"'+id+'\"]');if(!el)return toast('Сообщение выше в истории');el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1300)}\n\n/* ---------- голосовые: воспроизведение ---------- */\nconst player=new Audio();player.preload='none';let pid=0;\nfunction voiceEl(m){\n  const n=30,bars=h('div',{class:'bars'});\n  let x=m.id*9301+49297;for(let i=0;i<n;i++){x=(x*9301+49297)%233280;bars.append(h('i',{style:'height:'+(18+Math.round(x/233280*82))+'%'}))}\n  bars.onclick=e=>{if(pid===m.id&&m.dur){const r=bars.getBoundingClientRect();player.currentTime=(e.clientX-r.left)/r.width*m.dur}};\n  const btn=h('button',{class:'pl',onclick:()=>{\n    if(pid===m.id){player.paused?player.play():player.pause();return}\n    player.src=m.url;pid=m.id;player.play().catch(()=>toast('Не удалось воспроизвести'))}},ic('play'));\n  return h('div',{class:'voice','data-vid':m.id,'data-dur':m.dur||0},btn,bars,h('span',{class:'vt'},fmtDur(m.dur)));\n}\nfunction syncVoice(){\n  document.querySelectorAll('.voice').forEach(v=>{\n    const id=+v.dataset.vid,dur=+v.dataset.dur,act=id===pid,pl=v.querySelector('.pl');\n    const want=act&&!player.paused?'pause':'play';if(pl.dataset.s!==want){pl.dataset.s=want;pl.textContent='';pl.append(ic(want))}\n    const p=act&&dur?Math.min(1,player.currentTime/dur):0,bs=v.querySelectorAll('.bars i');\n    bs.forEach((b,i)=>b.classList.toggle('on',i<Math.round(p*bs.length)));\n    v.querySelector('.vt').textContent=act&&!player.paused?fmtDur(player.currentTime):fmtDur(dur);\n  });\n}\n['play','pause','timeupdate','ended'].forEach(ev=>player.addEventListener(ev,()=>{if(ev==='ended'){pid=0;player.currentTime=0}syncVoice()}));\n\n/* ---------- меню сообщения ---------- */\nfunction closeMenu(){const m=$('#menu');if(m)m.remove()}\nfunction openMenu(m,x,y){\n  closeMenu();const mine=m.from===meK();\n  const mn=h('div',{class:'menu',id:'menu'},h('div',{class:'mrx'},['👍','❤️','😂','😮','😢','🔥'].map(e=>h('button',{onclick:()=>{send({t:'react',id:m.id,e});closeMenu()}},e))));\n  const add=(i,l,fn,cl)=>mn.append(h('button',{class:'mi '+(cl||''),onclick:()=>{closeMenu();fn()}},ic(i),l));\n  add('reply','Ответить',()=>startReply(m));\n  if(m.kind==='text')add('copy','Копировать',()=>navigator.clipboard&&navigator.clipboard.writeText(m.text).then(()=>toast('Скопировано')));\n  if(m.url)add('dl','Скачать',()=>{const a=h('a',{href:m.url,download:m.name||'file'});document.body.append(a);a.click();a.remove()});\n  if(mine&&m.kind==='text')add('edit','Изменить',()=>startEdit(m));\n  if(mine)add('trash','Удалить у всех',()=>send({t:'delete',id:m.id}),'bad');\n  document.body.append(mn);\n  const r=mn.getBoundingClientRect();mn.style.left=Math.max(8,Math.min(x,innerWidth-r.width-8))+'px';mn.style.top=Math.max(8,Math.min(y,innerHeight-r.height-8))+'px';\n}\ndocument.addEventListener('pointerdown',e=>{const m=$('#menu');if(m&&!m.contains(e.target))closeMenu();const em=$('#emo');if(em.classList.contains('open')&&!em.contains(e.target)&&!$('#emob').contains(e.target))closeEmoji()});\n\nfunction showCtx(title,text){\n  const c=$('#ctx');c.hidden=false;c.textContent='';\n  c.append(h('div',{class:'rp'},h('b',null,title),h('span',null,text)),h('button',{class:'ib',onclick:clearCtx},ic('x')));\n}\nfunction clearCtx(){const was=S.edit;S.reply=S.edit=null;$('#ctx').hidden=true;if(was){$('#inp').value='';autosize();toggleSend()}}\nfunction startReply(m){S.edit=null;S.reply=m;showCtx('Ответ: '+(m.from===meK()?'вам':U(m.from).name),m.kind==='text'?m.text:m.kind==='image'?'Фото':m.kind==='voice'?'Голосовое сообщение':'Файл');$('#inp').focus()}\nfunction startEdit(m){S.reply=null;S.edit=m;showCtx('Изменение',m.text);const i=$('#inp');i.value=m.text;autosize();toggleSend();i.focus()}\n\n/* ---------- ввод ---------- */\nconst inp=$('#inp');\n$('#emob').append(ic('smile'));$('#attb').append(ic('clip'));$('#micb').append(ic('mic'));$('#sendb').append(ic('send'));$('#rcx').append(ic('trash'));\nfunction autosize(){inp.style.height='auto';inp.style.height=Math.min(inp.scrollHeight,140)+'px'}\nfunction toggleSend(){const t=inp.value.trim().length>0;$('#sendb').hidden=!t;$('#micb').hidden=t}\nlet lastTy=0;\ninp.addEventListener('input',()=>{autosize();toggleSend();if(S.cur&&Date.now()-lastTy>2500){lastTy=Date.now();send({t:'typing',to:S.cur})}});\ninp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();sendText()}});\ninp.addEventListener('paste',e=>{const fs=[...(e.clipboardData&&e.clipboardData.files||[])];if(fs.length){e.preventDefault();fs.forEach(sendFile)}});\n$('#sendb').onclick=sendText;\nfunction sendText(){\n  const text=inp.value.trim();if(!text||!S.cur)return;\n  if(S.edit){if(text!==S.edit.text)send({t:'edit',id:S.edit.id,text});S.edit=null;$('#ctx').hidden=true}\n  else{if(!send({t:'send',to:S.cur,kind:'text',text,reply:S.reply&&S.reply.id}))return toast('Нет соединения');clearCtx()}\n  inp.value='';autosize();toggleSend();\n}\n$('#attb').onclick=()=>$('#file').click();\n$('#file').onchange=e=>{[...e.target.files].forEach(sendFile);e.target.value=''};\nconst chat=$('#chat');let dragN=0;\nchat.addEventListener('dragenter',e=>{if(S.cur&&e.dataTransfer.types.includes('Files')){dragN++;$('#drop').classList.add('on')}});\nchat.addEventListener('dragleave',()=>{if(--dragN<=0){dragN=0;$('#drop').classList.remove('on')}});\nchat.addEventListener('dragover',e=>e.preventDefault());\nchat.addEventListener('drop',e=>{e.preventDefault();dragN=0;$('#drop').classList.remove('on');if(S.cur)[...e.dataTransfer.files].forEach(sendFile)});\n\nasync function upload(blob,name){\n  const r=await fetch('/upload?token='+encodeURIComponent(S.token)+'&name='+encodeURIComponent(name),{method:'POST',headers:{'Content-Type':blob.type||'application/octet-stream'},body:blob});\n  if(!r.ok)throw new Error(r.status);return r.json();\n}\nasync function shrink(file){\n  const bm=await createImageBitmap(file),sc=Math.min(1,1600/Math.max(bm.width,bm.height)),w=Math.round(bm.width*sc),hh=Math.round(bm.height*sc);\n  const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,hh);x.drawImage(bm,0,0,w,hh);\n  return{blob:await new Promise(r=>c.toBlob(r,'image/jpeg',.86)),w,h:hh};\n}\nasync function sendFile(file){\n  if(!S.cur)return;const to=S.cur,reply=S.reply&&S.reply.id;\n  try{\n    let kind='file',blob=file,w=0,hh=0,name=file.name||'file';\n    if(/^image\\/(png|jpe?g|webp|gif)$/.test(file.type)){\n      kind='image';\n      if(file.type==='image/gif'){const b=await createImageBitmap(file);w=b.width;hh=b.height}\n      else{const r=await shrink(file);blob=r.blob;w=r.w;hh=r.h;name=name.replace(/\\.\\w+$/,'')+'.jpg'}\n    }\n    if(blob.size>25*1048576)return toast('Файл больше 25 МБ');\n    toast('Отправляю…');\n    const r=await upload(blob,name);\n    if(!send({t:'send',to,kind,fid:r.id,w,h:hh,reply}))toast('Нет соединения');else clearCtx();\n  }catch(e){toast('Не удалось отправить файл')}\n}\n\n/* ---------- запись голоса ---------- */\nlet REC=null;\n$('#micb').onclick=async()=>{\n  if(REC||!S.cur)return;\n  if(!navigator.mediaDevices||!window.MediaRecorder)return toast('Запись голоса недоступна. Нужен https или localhost.');\n  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return toast('Нет доступа к микрофону')}\n  const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t))||'';\n  const mr=new MediaRecorder(st,mt?{mimeType:mt}:undefined),chunks=[],to=S.cur;\n  const r=REC={mr,cancel:false,t0:Date.now()};\n  mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);\n  mr.onstop=async()=>{\n    st.getTracks().forEach(t=>t.stop());clearInterval(r.timer);$('#comp').classList.remove('recing');REC=null;recReset();\n    const dur=(Date.now()-r.t0)/1000;if(r.cancel)return;if(dur<.7)return toast('Слишком короткое сообщение');\n    try{toast('Отправляю…');const blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'});const up=await upload(blob,'voice');\n      send({t:'send',to,kind:'voice',fid:up.id,dur:Math.round(dur)})}catch(e){toast('Не удалось отправить')}\n  };\n  mr.start(250);$('#comp').classList.add('recing');$('#rt').textContent='0:00';\n  r.timer=setInterval(()=>{const s=(Date.now()-r.t0)/1000;$('#rt').textContent=fmtDur(s);if(s>600)mr.stop()},250);\n  $('#micb').title='Отправить';$('#micb').textContent='';$('#micb').append(ic('send'));$('#micb').style.color='#fff';$('#micb').style.background='var(--acc)';\n};\nfunction recReset(){const b=$('#micb');b.title='Голосовое сообщение';b.textContent='';b.append(ic('mic'));b.style.color=b.style.background=''}\n$('#micb').addEventListener('click',()=>{ // второй клик во время записи = отправить\n  if(REC&&Date.now()-REC.t0>400){const r=REC;r.mr.stop();recReset()}\n});\n$('#rcx').onclick=()=>{if(REC){REC.cancel=true;REC.mr.stop();recReset()}};\n\n/* ---------- смайлики ---------- */\nconst EMO=[['😀','😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫡 🤭 🤫 🙄 😬 😶 😐 😑 😯 😮 😲 🥱 😴 🤤 😪 😵 🥴 🤢 🤮 🤧 😷 🤒 🤕'],\n['👍','👍 👎 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👋 🤚 ✋ 🖖 👏 🙌 🫶 👐 🤲 🤝 🙏 ✍️ 💪 👀 🧠 👄 🫠 🫣 🤷 🤦 🙋 💃 🕺'],\n['❤️','❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 ✨ ⭐ 🌟 💫 🔥 💥 💯 ✅ ❌ ❓ ❗ 💤 🎉 🎊 🎁 🏆 🥇 👑 💎'],\n['🐶','🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🦆 🦉 🦄 🐝 🦋 🐢 🐙 🐬 🐳 🦈 🌸 🌹 🌻 🌲 🍀 🌈 ☀️ 🌙 ⛅ ❄️ 🌊'],\n['🍕','🍎 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥑 🍅 🥕 🌽 🍕 🍔 🍟 🌭 🌮 🍣 🍜 🍩 🍪 🎂 🍰 🍫 🍿 ☕ 🍺 🍷 🥂 🍦 🥐 🥞 🧀 🍳'],\n['🎮','🎮 🎧 🎵 🎶 🎤 📱 💻 📷 🎬 📚 ✈️ 🚗 🏠 ⚽ 🏀 🎯 🔔 💡 🔑 🌍 🚀 ⏰ 📌 🔒 🎸 🎹 🎲 🧩 🛒 💰']];\nlet emoTab=0;\nfunction buildEmoji(){\n  const p=$('#emo');p.textContent='';\n  p.append(h('div',{class:'etabs'},EMO.map((g,i)=>h('button',{class:i===emoTab?'on':'',onclick:()=>{emoTab=i;buildEmoji()}},g[0]))),\n    h('div',{class:'egrid'},EMO[emoTab][1].split(' ').map(e=>h('button',{onclick:()=>insertEmoji(e)},e))));\n}\nfunction insertEmoji(e){const s=inp.selectionStart??inp.value.length,t=inp.selectionEnd??s;inp.value=inp.value.slice(0,s)+e+inp.value.slice(t);inp.focus();inp.setSelectionRange(s+e.length,s+e.length);autosize();toggleSend()}\nfunction closeEmoji(){$('#emo').classList.remove('open')}\n$('#emob').onclick=()=>{const p=$('#emo');if(p.classList.toggle('open'))buildEmoji()};\n\n/* ---------- окна: профиль, пользователь, просмотр фото ---------- */\nfunction modal(...kids){const o=h('div',{class:'ov',onclick:e=>{if(e.target===o)o.remove()}},h('div',{class:'md'},kids));document.body.append(o);return o}\nfunction lightbox(url){const o=h('div',{class:'ov',id:'lb',onclick:()=>o.remove()},h('img',{src:url,alt:''}));document.body.append(o)}\naddEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();closeEmoji();document.querySelectorAll('.ov').forEach(o=>o.remove())}});\nfunction userModal(k){\n  const u=U(k),[st]=statusText(u,k);\n  const o=modal(av(u,96,true),h('b',{style:'font-size:20px'},u.name),h('div',{style:'color:var(--acc2)'},'@'+u.u),h('div',{style:'color:var(--mut);text-align:center'},u.bio||'Нет описания'),h('div',{style:'color:var(--mut);font-size:13px'},st),\n    h('div',{class:'row2'},h('button',{class:'btn',onclick:()=>{o.remove();startCall(k)}},'Позвонить'),h('button',{class:'btn2',onclick:()=>o.remove()},'Закрыть')));\n}\nfunction profileModal(){\n  const u=S.me;\n  const photo=h('div',{style:'cursor:pointer',title:'Сменить фото',onclick:()=>fi.click()},av(u,96));\n  const fi=h('input',{type:'file',accept:'image/*',hidden:true,onchange:async e=>{const f=e.target.files[0];if(!f)return;try{const bm=await createImageBitmap(f),s=Math.min(bm.width,bm.height),c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(bm,(bm.width-s)/2,(bm.height-s)/2,s,s,0,0,256,256);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));const up=await upload(blob,'avatar.jpg');send({t:'profile',avatar:up.id});o.remove();toast('Фото обновлено')}catch(er){toast('Не удалось загрузить фото')}}});\n  const nm=h('input',{value:u.name,maxlength:40,placeholder:'Имя'}),bio=h('input',{value:u.bio,maxlength:140,placeholder:'О себе'});\n  const o=modal(photo,fi,h('div',{style:'color:var(--acc2)'},'@'+u.u),nm,bio,\n    h('div',{class:'row2'},h('button',{class:'btn',onclick:()=>{send({t:'profile',name:nm.value,bio:bio.value});o.remove();toast('Сохранено')}},'Сохранить'),h('button',{class:'btn2',onclick:()=>o.remove()},'Закрыть')),\n    u.avatar?h('button',{class:'btn2',style:'width:100%',onclick:()=>{send({t:'profile',avatar:''});o.remove()}},'Убрать фото'):null,\n    h('button',{class:'btn2 bad',style:'width:100%',onclick:()=>{send({t:'logout'})}},'Выйти из аккаунта'));\n}\n\n/* ---------- уведомления и звуки ---------- */\nlet AC;function actx(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}\nfunction beep(f,d,v){try{const a=actx(),o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(a.destination);const t=a.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.05)}catch(e){}}\nlet toneT=null;\nfunction tone(kind){stopTone();const p=kind==='in'?()=>{beep(660,.25,.18);setTimeout(()=>beep(880,.35,.18),280)}:()=>beep(440,.8,.1);p();toneT=setInterval(p,kind==='in'?1800:3200)}\nfunction stopTone(){clearInterval(toneT);toneT=null}\nfunction notifyMsg(m,peer){\n  beep(900,.12);\n  if(document.hidden&&'Notification' in window&&Notification.permission==='granted'){\n    try{const n=new Notification(U(peer).name,{body:preview(m).replace(/^Вы: /,''),tag:'m'+peer});n.onclick=()=>{focus();openChat(peer);n.close()}}catch(e){}\n  }\n}\n\n/* ---------- звонки (WebRTC) ---------- */\nlet C=null;\nconst RTC_CFG={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};\nasync function getMic(){\n  if(!navigator.mediaDevices){toast('Звонки работают только по https или на localhost');return null}\n  try{return await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}\n  catch(e){toast('Нет доступа к микрофону. Разреши его в настройках браузера.');return null}\n}\nfunction newCall(peer,role){return{peer,role,state:'calling',mic:true,vid:'none',rst:{mic:true,vid:'none'},ice:[],timers:[],sec:0}}\nasync function startCall(peer){\n  if(C)return toast('Ты уже в звонке');\n  if(!S.ready)return toast('Нет соединения');\n  actx();const st=await getMic();if(!st)return;\n  C=newCall(peer,'caller');C.local=st;\n  send({t:'call',to:peer});tone('out');renderCall();\n}\nfunction onCallIn(m){\n  setUser(m.user);\n  if(C){return}\n  C=newCall(K(m.from),'callee');C.state='ringing';tone('in');renderCall();\n  if(document.hidden&&'Notification' in window&&Notification.permission==='granted'){try{new Notification('Входящий звонок',{body:m.user.name,tag:'call',requireInteraction:true})}catch(e){}}\n}\nasync function acceptCall(){\n  if(!C||C.state!=='ringing')return;\n  stopTone();actx();\n  const st=await getMic();if(!st){send({t:'call-reject'});cleanupCall();return}\n  C.local=st;C.state='connecting';mkPC();send({t:'call-accept'});renderCall();\n}\nfunction rejectCall(){send({t:'call-reject'});cleanupCall()}\nfunction hangup(){send({t:'call-end'});cleanupCall()}\nasync function onCallAccepted(){\n  if(!C||C.role!=='caller')return;\n  stopTone();C.state='connecting';mkPC();renderCall();\n  try{const o=await C.pc.createOffer();await C.pc.setLocalDescription(o);send({t:'rtc',data:{sdp:C.pc.localDescription}})}catch(e){console.error(e)}\n}\nfunction mkPC(){\n  const pc=C.pc=new RTCPeerConnection(RTC_CFG);\n  C.rs=new MediaStream();C.vs=new MediaStream();\n  pc.onicecandidate=e=>{if(e.candidate)send({t:'rtc',data:{ice:e.candidate}})};\n  pc.ontrack=e=>{\n    if(e.track.kind==='audio'){C.rs.addTrack(e.track);$('#ra').srcObject=C.rs;watch(new MediaStream([e.track]),'peer')}\n    else{C.vs.addTrack(e.track);const v=$('#rv');v.srcObject=C.vs;v.play().catch(()=>{})}\n  };\n  pc.onconnectionstatechange=()=>{\n    if(!C)return;const s=pc.connectionState;\n    if(s==='connected'&&C.state!=='connected'){C.state='connected';C.t0=Date.now();stopTone();sendState();\n      C.timers.push(setInterval(()=>{C.sec=Math.round((Date.now()-C.t0)/1000);$('#cs').textContent=fmtDur(C.sec)},1000));renderCall()}\n    else if(s==='failed'){C.state='failed';renderCall()}\n  };\n  C.local.getAudioTracks().forEach(t=>pc.addTrack(t,C.local));\n  if(C.role==='caller')C.vt=pc.addTransceiver('video',{direction:'sendrecv'});\n  watch(C.local,'me');\n}\nasync function onRtc(d){\n  if(!C||!C.pc)return;const pc=C.pc;\n  try{\n    if(d.sdp){\n      await pc.setRemoteDescription(d.sdp);\n      if(d.sdp.type==='offer'){\n        const vt=pc.getTransceivers().find(t=>t.receiver.track.kind==='video');\n        if(vt){vt.direction='sendrecv';C.vt=vt}\n        const a=await pc.createAnswer();await pc.setLocalDescription(a);send({t:'rtc',data:{sdp:pc.localDescription}});\n      }\n      for(const c of C.ice.splice(0))await pc.addIceCandidate(c).catch(()=>{});\n    }else if(d.ice){if(pc.remoteDescription)await pc.addIceCandidate(d.ice).catch(()=>{});else C.ice.push(d.ice)}\n    else if(d.state){C.rst=d.state;renderCall()}\n  }catch(e){console.error(e)}\n}\nfunction sendState(){if(C)send({t:'rtc',data:{state:{mic:C.mic,vid:C.vid}}})}\nfunction toggleMic(){if(!C||!C.local)return;C.mic=!C.mic;C.local.getAudioTracks().forEach(t=>t.enabled=C.mic);sendState();renderCall()}\nfunction stopVideo(){if(C&&C.vstream){C.vstream.getTracks().forEach(t=>{t.onended=null;t.stop()});C.vstream=null}}\nasync function setVideo(kind){\n  if(!C||!C.vt||C.state!=='connected')return;\n  const same=C.vid===kind;stopVideo();\n  if(kind==='none'||same){try{await C.vt.sender.replaceTrack(null)}catch(e){}C.vid='none';sendState();renderCall();return}\n  let st;\n  try{st=kind==='cam'?await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720}}}):await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:30}},audio:false})}\n  catch(e){if(C&&C.vid!=='none'){C.vid='none';try{await C.vt.sender.replaceTrack(null)}catch(x){}sendState();renderCall()}return toast(kind==='cam'?'Нет доступа к камере':'Показ экрана отменён')}\n  if(!C){st.getTracks().forEach(t=>t.stop());return}\n  const tr=st.getVideoTracks()[0];C.vstream=st;\n  await C.vt.sender.replaceTrack(tr);\n  tr.onended=()=>{if(C&&C.vstream===st)setVideo('none')};\n  C.vid=kind;sendState();renderCall();\n}\nfunction watch(stream,who){\n  try{\n    const a=actx(),src=a.createMediaStreamSource(stream),an=a.createAnalyser();an.fftSize=512;src.connect(an);const buf=new Uint8Array(an.fftSize);\n    const id=setInterval(()=>{if(!C)return;an.getByteTimeDomainData(buf);let s=0;for(const v of buf){const x=(v-128)/128;s+=x*x}\n      const on=Math.sqrt(s/buf.length)>.035&&(who==='peer'?C.rst.mic!==false:C.mic);const t=$('#tile-'+who);if(t)t.classList.toggle('speak',on)},100);\n    C.timers.push(id);\n  }catch(e){}\n}\nfunction cleanupCall(){\n  stopTone();stopVideo();\n  if(C){C.timers.forEach(clearInterval);if(C.local)C.local.getTracks().forEach(t=>t.stop());if(C.pc){C.pc.onconnectionstatechange=null;C.pc.close()}}\n  C=null;$('#ra').srcObject=null;$('#rv').srcObject=null;$('#lv').srcObject=null;\n  $('#tile-peer').classList.remove('speak');$('#tile-me').classList.remove('speak');renderCall();\n}\nfunction onCallEnd(m){\n  const was=C;if(!was)return;\n  const msg={rejected:'Звонок отклонён',busy:'Абонент занят',offline:'Абонент не в сети',dropped:'Связь прервалась',cancelled:'Звонок отменён',ended:'Звонок завершён'}[m.reason];\n  cleanupCall();if(msg)toast(msg);\n}\nfunction cb(icon,cls,fn,title){return h('button',{class:'cb '+(cls||''),onclick:fn,title},ic(icon))}\nfunction renderCall(){\n  const L=$('#call');\n  if(!C){L.hidden=true;return}\n  L.hidden=false;\n  const u=U(C.peer),rs=C.rst,live=C.state==='connecting'||C.state==='connected'||C.state==='failed';\n  $('#cn').textContent=u.name;\n  $('#cs').textContent={calling:'Вызываем…',ringing:'Входящий звонок',connecting:'Подключение…',connected:fmtDur(C.sec),failed:'Связь потеряна'}[C.state];\n  const rv=rs.vid!=='none';\n  $('#stage').className='stage'+(live?'':' solo')+(rv?' big':'');\n  $('#tile-peer').classList.toggle('hv',rv);\n  const pav=$('#pav');pav.textContent='';pav.append(av(u,128));\n  $('#pwho').textContent='';if(rs.mic===false)$('#pwho').append(ic('micoff'));$('#pwho').append(u.name+(rs.vid==='screen'?' · экран':''));\n  const lv=C.vid!=='none';\n  $('#tile-me').classList.toggle('hv',lv);$('#tile-me').classList.toggle('scr',C.vid==='screen');\n  $('#lv').srcObject=lv&&C.vstream?C.vstream:null;\n  const mav=$('#mav');mav.textContent='';mav.append(av(S.me,128));\n  $('#mwho').textContent='';if(!C.mic)$('#mwho').append(ic('micoff'));$('#mwho').append('Вы'+(C.vid==='screen'?' · экран':''));\n  const bar=$('#cbar');bar.textContent='';\n  if(C.state==='ringing')bar.append(cb('phone','ok',acceptCall,'Принять'),cb('phone','end',rejectCall,'Отклонить'));\n  else if(C.state==='calling'||C.state==='connecting')bar.append(cb('phone','end',hangup,'Завершить'));\n  else{\n    bar.append(cb(C.mic?'mic':'micoff',C.mic?'':'off',toggleMic,C.mic?'Выключить микрофон':'Включить микрофон'),\n      cb(C.vid==='cam'?'cam':'camoff',C.vid==='cam'?'act':'',()=>setVideo('cam'),'Камера'));\n    if(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&!/Android|iPhone|iPad/.test(navigator.userAgent))bar.append(cb('screen',C.vid==='screen'?'act':'',()=>setVideo('screen'),C.vid==='screen'?'Остановить показ экрана':'Показать экран'));\n    bar.append(cb('phone','end',hangup,'Завершить'));\n  }\n}\n\n/* ---------- старт ---------- */\nconnect();\n</script>\n</body>\n</html>\n";

/* ---------- база (JSON-файл) ---------- */
let db = { users: {}, tokens: {}, messages: [], files: {}, seq: 1 };
try { db = Object.assign(db, JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))); } catch (e) {}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const tmp = DB_FILE + '.tmp';
    fs.writeFile(tmp, JSON.stringify(db), err => { if (!err) fs.rename(tmp, DB_FILE, () => {}); });
  }, 300);
}
process.on('SIGTERM', () => { try { fs.writeFileSync(DB_FILE, JSON.stringify(db)); } catch (e) {} process.exit(0); });

/* ---------- утилиты ---------- */
const rnd = n => crypto.randomBytes(n).toString('hex');
const now = () => Date.now();
function hashPass(p, salt) {
  salt = salt || rnd(16);
  return salt + ':' + crypto.scryptSync(p, salt, 32).toString('hex');
}
function checkPass(p, stored) {
  const [salt, h] = stored.split(':');
  const a = Buffer.from(h, 'hex'), b = crypto.scryptSync(p, salt, 32);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const fails = new Map();
function limited(ip) {
  const f = fails.get(ip);
  return f && f.n >= 10 && now() - f.t < 600000;
}
function fail(ip) {
  const f = fails.get(ip);
  if (!f || now() - f.t > 600000) fails.set(ip, { n: 1, t: now() });
  else f.n++;
}
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, n);

/* ---------- пользователи ---------- */
const online = new Map(); // username(lower) -> Set<Client>
const isOnline = k => online.has(k) && online.get(k).size > 0;
function pub(u) {
  return { u: u.username, name: u.name || u.username, bio: u.bio || '', avatar: u.avatar || '', online: isOnline(u.key), seen: u.seen || 0 };
}
function toUser(key, obj) {
  for (const c of online.get(key) || []) c.send(obj);
}
function broadcast(obj) {
  for (const set of online.values()) for (const c of set) if (c.user) c.send(obj);
}
const dkey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);

/* ---------- сообщения ---------- */
function msgPub(m) {
  if (m.del) return { id: m.id, from: m.from, to: m.to, t: m.t, kind: m.kind, del: true };
  return m;
}
function dialogs(key) {
  const map = new Map();
  for (let i = db.messages.length - 1; i >= 0; i--) {
    const m = db.messages[i];
    if (m.from !== key && m.to !== key) continue;
    const peer = m.from === key ? m.to : m.from;
    let d = map.get(peer);
    if (!d) { d = { peer, last: msgPub(m), unread: 0 }; map.set(peer, d); }
    if (m.to === key && !m.read && !m.del && m.kind !== 'call') d.unread++;
  }
  return [...map.values()].map(d => ({ ...d, user: db.users[d.peer] ? pub(db.users[d.peer]) : null })).filter(d => d.user);
}
function addMsg(m) {
  m.id = db.seq++;
  m.t = now();
  db.messages.push(m);
  save();
  return m;
}
function sendMsg(m) {
  toUser(m.from, { t: 'msg', msg: msgPub(m) });
  if (m.to !== m.from) toUser(m.to, { t: 'msg', msg: msgPub(m) });
}

/* ---------- звонки ---------- */
const calls = new Map(); // key -> info
function endCall(info, reason, by) {
  if (!info || info.over) return;
  info.over = true;
  calls.delete(info.a); calls.delete(info.b);
  const other = by === info.a ? info.b : info.a;
  toUser(other, { t: 'call-end', from: by, reason });
  if (by === info.b && !info.bSock) toUser(info.b, { t: 'call-stop' });
  const dur = info.started ? Math.round((now() - info.started) / 1000) : 0;
  const m = addMsg({ from: info.a, to: info.b, kind: 'call', dur, missed: !info.started, text: '' });
  sendMsg(m);
}

/* ---------- обработка сообщений клиента ---------- */
function handle(c, o) {
  const ip = c.ip;
  if (!c.user) {
    if (o.t === 'register' || o.t === 'login') {
      if (limited(ip)) return c.send({ t: 'auth', ok: false, err: 'Слишком много попыток. Подожди 10 минут.' });
      const name = clean(o.u, 30).trim(), pass = String(o.p || '');
      if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) return c.send({ t: 'auth', ok: false, err: 'Username: 3–20 символов, латиница, цифры и _' });
      const key = name.toLowerCase();
      if (o.t === 'register') {
        if (pass.length < 6) return c.send({ t: 'auth', ok: false, err: 'Пароль — минимум 6 символов' });
        if (db.users[key]) return c.send({ t: 'auth', ok: false, err: 'Этот username уже занят' });
        db.users[key] = { key, username: name, name: name, bio: '', avatar: '', pass: hashPass(pass), created: now(), seen: now() };
      } else {
        const u = db.users[key];
        if (!u || !checkPass(pass, u.pass)) { fail(ip); return c.send({ t: 'auth', ok: false, err: 'Неверный username или пароль' }); }
      }
      const token = rnd(32);
      db.tokens[token] = key;
      save();
      return login(c, key, token);
    }
    if (o.t === 'resume') {
      const key = db.tokens[String(o.token || '')];
      if (!key || !db.users[key]) return c.send({ t: 'auth', ok: false, err: '', resume: true });
      return login(c, key, o.token);
    }
    return;
  }
  const me = c.user, u = db.users[me];
  switch (o.t) {
    case 'ping': return c.send({ t: 'pong' });
    case 'logout': delete db.tokens[c.token]; save(); return c.send({ t: 'bye' });
    case 'search': {
      const q = clean(o.q, 20).toLowerCase().replace(/^@/, '');
      if (!q) return c.send({ t: 'search', q, users: [] });
      const r = Object.values(db.users).filter(x => x.key !== me && (x.key.includes(q) || (x.name || '').toLowerCase().includes(q)));
      r.sort((a, b) => (b.key.startsWith(q) - a.key.startsWith(q)) || a.key.localeCompare(b.key));
      return c.send({ t: 'search', q, users: r.slice(0, 20).map(pub) });
    }
    case 'user': {
      const x = db.users[String(o.u || '').toLowerCase()];
      return c.send({ t: 'user', user: x ? pub(x) : null });
    }
    case 'history': {
      const peer = String(o.peer || '').toLowerCase();
      if (!db.users[peer]) return;
      const before = o.before || Infinity;
      const list = [];
      for (let i = db.messages.length - 1; i >= 0 && list.length < 50; i--) {
        const m = db.messages[i];
        if (m.id >= before) continue;
        if ((m.from === me && m.to === peer) || (m.from === peer && m.to === me)) list.push(msgPub(m));
      }
      list.reverse();
      return c.send({ t: 'history', peer, msgs: list, more: list.length === 50, first: !o.before });
    }
    case 'send': {
      const to = String(o.to || '').toLowerCase();
      if (!db.users[to]) return;
      const kind = ['text', 'image', 'voice', 'file'].includes(o.kind) ? o.kind : 'text';
      const m = { from: me, to, kind, text: clean(o.text, 4000), cid: o.cid };
      if (kind === 'text' && !m.text.trim()) return;
      if (kind !== 'text') {
        const f = db.files[String(o.fid || '')];
        if (!f || f.owner !== me) return;
        m.url = '/f/' + o.fid; m.name = f.name; m.size = f.size; m.mime = f.mime;
        if (kind === 'voice') m.dur = Math.min(+o.dur || 0, 3600);
        if (kind === 'image') { m.w = +o.w || 0; m.h = +o.h || 0; }
      }
      if (o.reply) {
        const r = db.messages.find(x => x.id === o.reply);
        if (r && !r.del && dkey(r.from, r.to) === dkey(me, to)) m.reply = { id: r.id, from: r.from, kind: r.kind, text: clean(r.kind === 'text' ? r.text : r.text || '', 120) };
      }
      return sendMsg(addMsg(m));
    }
    case 'read': {
      const peer = String(o.peer || '').toLowerCase();
      let ch = false;
      for (const m of db.messages) if (m.from === peer && m.to === me && !m.read) { m.read = true; ch = true; }
      if (ch) { save(); toUser(peer, { t: 'read', by: me }); }
      return c.send({ t: 'read-ok', peer });
    }
    case 'typing': return toUser(String(o.to || '').toLowerCase(), { t: 'typing', from: me });
    case 'delete': {
      const m = db.messages.find(x => x.id === o.id);
      if (!m || m.from !== me || m.del) return;
      m.del = true; m.text = ''; delete m.url; delete m.reactions; delete m.reply;
      save(); toUser(m.from, { t: 'msg', msg: msgPub(m) }); toUser(m.to, { t: 'msg', msg: msgPub(m) });
      return;
    }
    case 'edit': {
      const m = db.messages.find(x => x.id === o.id);
      const text = clean(o.text, 4000);
      if (!m || m.from !== me || m.del || m.kind !== 'text' || !text.trim()) return;
      m.text = text; m.edited = true; save();
      toUser(m.from, { t: 'msg', msg: m }); toUser(m.to, { t: 'msg', msg: m });
      return;
    }
    case 'react': {
      const m = db.messages.find(x => x.id === o.id);
      if (!m || m.del || (m.from !== me && m.to !== me)) return;
      m.reactions = m.reactions || {};
      const e = clean(o.e, 8);
      if (!e || m.reactions[me] === e) delete m.reactions[me]; else m.reactions[me] = e;
      if (!Object.keys(m.reactions).length) delete m.reactions;
      save(); toUser(m.from, { t: 'msg', msg: m }); toUser(m.to, { t: 'msg', msg: m });
      return;
    }
    case 'profile': {
      if (o.name != null) u.name = clean(o.name, 40).trim() || u.username;
      if (o.bio != null) u.bio = clean(o.bio, 140);
      if (o.avatar != null) {
        if (o.avatar === '') u.avatar = '';
        else { const f = db.files[String(o.avatar)]; if (f && f.owner === me && /^image\//.test(f.mime)) u.avatar = '/f/' + o.avatar; }
      }
      save(); broadcast({ t: 'presence', user: pub(u) });
      return;
    }
    /* --- звонки --- */
    case 'call': {
      const to = String(o.to || '').toLowerCase();
      if (!db.users[to] || to === me) return;
      if (!isOnline(to)) { const m = addMsg({ from: me, to, kind: 'call', dur: 0, missed: true, text: '' }); sendMsg(m); return c.send({ t: 'call-end', from: to, reason: 'offline', local: true }); }
      if (calls.has(me) || calls.has(to)) return c.send({ t: 'call-end', from: to, reason: 'busy', local: true });
      const info = { a: me, b: to, aSock: c, bSock: null, started: 0 };
      calls.set(me, info); calls.set(to, info);
      return toUser(to, { t: 'call-in', from: me, user: pub(u) });
    }
    case 'call-accept': {
      const info = calls.get(me);
      if (!info || info.b !== me || info.bSock || info.over) return;
      info.bSock = c; info.started = now();
      for (const s of online.get(me) || []) if (s !== c) s.send({ t: 'call-stop' });
      return info.aSock.send({ t: 'call-accepted', from: me });
    }
    case 'call-reject': {
      const info = calls.get(me);
      if (info && info.b === me && !info.bSock) endCall(info, 'rejected', me);
      return;
    }
    case 'call-end': {
      const info = calls.get(me);
      if (info) endCall(info, info.started ? 'ended' : (info.a === me ? 'cancelled' : 'rejected'), me);
      return;
    }
    case 'rtc': {
      const info = calls.get(me);
      if (!info || info.over) return;
      const dst = c === info.aSock ? info.bSock : c === info.bSock ? info.aSock : null;
      if (dst) dst.send({ t: 'rtc', from: me, data: o.data });
      return;
    }
  }
}

function login(c, key, token) {
  const u = db.users[key];
  c.user = key; c.token = token;
  if (!online.has(key)) online.set(key, new Set());
  online.get(key).add(c);
  u.seen = now();
  c.send({ t: 'auth', ok: true, token, me: pub(u), dialogs: dialogs(key) });
  if (online.get(key).size === 1) broadcast({ t: 'presence', user: pub(u) });
}

function dropClient(c) {
  if (!c.user) return;
  const set = online.get(c.user);
  if (set) set.delete(c);
  const info = calls.get(c.user);
  if (info && (info.aSock === c || info.bSock === c || (!info.bSock && info.b === c.user && !isOnline(c.user)))) endCall(info, 'dropped', c.user);
  if (!isOnline(c.user)) {
    online.delete(c.user);
    const u = db.users[c.user];
    if (u) { u.seen = now(); save(); broadcast({ t: 'presence', user: pub(u) }); }
  }
}

/* ---------- WebSocket (минимальная реализация RFC 6455) ---------- */
const MAX_WS = 1 << 20;
function frame(op, payload) {
  const len = payload.length;
  let h;
  if (len < 126) h = Buffer.from([128 | op, len]);
  else if (len < 65536) { h = Buffer.alloc(4); h[0] = 128 | op; h[1] = 126; h.writeUInt16BE(len, 2); }
  else { h = Buffer.alloc(10); h[0] = 128 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(len), 2); }
  return Buffer.concat([h, payload]);
}
class Client {
  constructor(sock, ip) {
    this.sock = sock; this.ip = ip; this.buf = Buffer.alloc(0); this.frag = []; this.fragOp = 0; this.user = null; this.alive = true;
    sock.on('data', d => { this.buf = Buffer.concat([this.buf, d]); try { this.parse(); } catch (e) { sock.destroy(); } });
    sock.on('close', () => dropClient(this));
    sock.on('error', () => {});
    sock.setNoDelay(true);
  }
  send(o) { if (!this.sock.destroyed && this.sock.writable) this.sock.write(frame(1, Buffer.from(JSON.stringify(o)))); }
  parse() {
    for (;;) {
      const b = this.buf;
      if (b.length < 2) return;
      const fin = !!(b[0] & 128), op = b[0] & 15, masked = !!(b[1] & 128);
      let len = b[1] & 127, off = 2;
      if (len === 126) { if (b.length < 4) return; len = b.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (b.length < 10) return; len = Number(b.readBigUInt64BE(2)); off = 10; }
      if (len > MAX_WS) return this.sock.destroy();
      const need = off + (masked ? 4 : 0) + len;
      if (b.length < need) return;
      let p = b.subarray(off + (masked ? 4 : 0), need);
      if (masked) { const m = b.subarray(off, off + 4); p = Buffer.from(p); for (let i = 0; i < p.length; i++) p[i] ^= m[i & 3]; }
      this.buf = b.subarray(need);
      this.onFrame(fin, op, p);
    }
  }
  onFrame(fin, op, p) {
    if (op === 8) { this.sock.end(frame(8, p)); return; }
    if (op === 9) { this.sock.write(frame(10, p)); return; }
    if (op === 10) { this.alive = true; return; }
    if (op === 1 || op === 2) { this.frag = [p]; this.fragOp = op; } else if (op === 0) this.frag.push(p);
    if (fin) {
      const full = Buffer.concat(this.frag); this.frag = [];
      if (this.fragOp === 1) {
        let o; try { o = JSON.parse(full.toString('utf8')); } catch (e) { return; }
        if (o && typeof o === 'object') { try { handle(this, o); } catch (e) { console.error(e); } }
      }
    }
  }
}
setInterval(() => {
  for (const set of online.values()) for (const c of set) {
    if (!c.alive) { c.sock.destroy(); continue; }
    c.alive = false; c.sock.write(frame(9, Buffer.alloc(0)));
  }
}, 25000);

/* ---------- HTTP ---------- */
const SAFE_MIME = /^(image\/(png|jpeg|gif|webp)|audio\/(webm|ogg|mp4|mpeg|wav|x-m4a|aac)|video\/(webm|mp4))(;.*)?$/;
const ipOf = req => (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(HTML);
  }
  if (req.method === 'GET' && url.pathname === '/health') return res.end('ok');
  if (req.method === 'POST' && url.pathname === '/upload') {
    const key = db.tokens[url.searchParams.get('token')];
    if (!key) { res.writeHead(401); return res.end('auth'); }
    const mime = clean(req.headers['content-type'] || 'application/octet-stream', 100);
    const name = clean(url.searchParams.get('name') || 'file', 120).replace(/[\\/]/g, '_');
    const chunks = []; let size = 0, dead = false;
    req.on('data', d => {
      size += d.length;
      if (size > 25 * 1024 * 1024) { dead = true; res.writeHead(413); res.end('big'); req.destroy(); return; }
      chunks.push(d);
    });
    req.on('end', () => {
      if (dead) return;
      const id = rnd(16);
      fs.writeFile(path.join(UP_DIR, id), Buffer.concat(chunks), err => {
        if (err) { res.writeHead(500); return res.end('err'); }
        db.files[id] = { owner: key, name, mime, size, t: now() };
        save();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ id, url: '/f/' + id }));
      });
    });
    return;
  }
  const fm = url.pathname.match(/^\/f\/([a-f0-9]{32})$/);
  if (req.method === 'GET' && fm) {
    const f = db.files[fm[1]], file = path.join(UP_DIR, fm[1]);
    if (!f || !fs.existsSync(file)) { res.writeHead(404); return res.end('404'); }
    const safe = SAFE_MIME.test(f.mime);
    const h = { 'Content-Type': safe ? f.mime : 'application/octet-stream', 'Cache-Control': 'private, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes' };
    if (!safe) h['Content-Disposition'] = "attachment; filename*=UTF-8''" + encodeURIComponent(f.name);
    const total = fs.statSync(file).size;
    const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (r) {
      let s = r[1] === '' ? Math.max(0, total - +r[2]) : +r[1], e = r[1] === '' || r[2] === '' ? total - 1 : Math.min(+r[2], total - 1);
      if (s > e || s >= total) { res.writeHead(416, { 'Content-Range': 'bytes */' + total }); return res.end(); }
      res.writeHead(206, { ...h, 'Content-Range': `bytes ${s}-${e}/${total}`, 'Content-Length': e - s + 1 });
      return fs.createReadStream(file, { start: s, end: e }).pipe(res);
    }
    res.writeHead(200, { ...h, 'Content-Length': total });
    return fs.createReadStream(file).pipe(res);
  }
  res.writeHead(404); res.end('404');
});

server.on('upgrade', (req, socket) => {
  if (!req.url.startsWith('/ws') || !req.headers['sec-websocket-key']) return socket.destroy();
  const acc = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + acc + '\r\n\r\n');
  new Client(socket, ipOf(req));
});

server.listen(PORT, () => console.log('NexTalk: http://localhost:' + PORT));
