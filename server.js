'use strict';
/* NexTalk — мессенджер в одном файле. Запуск: node server.js  (Node 18+, без зависимостей) */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const UP_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UP_DIR, { recursive: true });
const DB_FILE = path.join(DATA_DIR, 'db.json');
const HTML = "<!doctype html>\n<html lang=\"ru\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#0f0a1e\">\n<title>NexTalk</title>\n<link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect width=%2232%22 height=%2232%22 rx=%228%22 fill=%22%238b5cf6%22/%3E%3Ctext x=%2216%22 y=%2224%22 font-size=%2222%22 text-anchor=%22middle%22 fill=%22white%22 font-family=%22sans-serif%22 font-weight=%22700%22%3EN%3C/text%3E%3C/svg%3E\">\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\"><link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n<link href=\"https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap\" rel=\"stylesheet\">\n<style>\n:root{--bg:#0f0a1e;--side:#140e29;--panel:#1a1335;--raise:#251b4d;--line:#2d2262;--acc:#8b5cf6;--acc2:#b9a1ff;--me:#6b3fe8;--txt:#f1ecff;--mut:#9d94c9;--ok:#4ade80;--bad:#f0436b;color-scheme:dark}\n*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}\n[hidden]{display:none!important}\nhtml,body{height:100%}\nbody{background:var(--bg);color:var(--txt);font:15px/1.4 Manrope,system-ui,-apple-system,\"Segoe UI\",sans-serif;overflow:hidden}\nbutton{font:inherit;color:inherit;background:none;border:0;cursor:pointer}\ninput,textarea{font:inherit;color:inherit}\nsvg.i{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}\n::-webkit-scrollbar{width:8px}::-webkit-scrollbar-thumb{background:var(--line);border-radius:8px}\n.ib{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--mut);flex:none;transition:background .15s,color .15s}\n.ib:hover{background:var(--raise);color:var(--txt)}\n:focus-visible{outline:2px solid var(--acc2);outline-offset:2px}\n\n/* вход */\n#splash,#auth{position:fixed;inset:0;display:grid;place-items:center;background:radial-gradient(800px 500px at 50% 0%,color-mix(in srgb,var(--acc) 38%,transparent),transparent),var(--bg);z-index:5;padding:16px}\n.logo{width:64px;height:64px;border-radius:20px;background:linear-gradient(135deg,#9d6bff,#5b2fd6);display:grid;place-items:center;font-size:32px;font-weight:800;box-shadow:0 10px 40px #7c4dff55}\n#af{width:min(380px,100%);background:var(--panel);border:1px solid var(--line);border-radius:24px;padding:28px;display:flex;flex-direction:column;gap:12px;align-items:stretch}\n#af .logo{align-self:center}\n#af h1{text-align:center;font-size:26px;font-weight:800;margin-top:6px}\n.sub{text-align:center;color:var(--mut);font-size:14px;margin-bottom:6px}\n.tabs{display:flex;background:var(--bg);border-radius:14px;padding:4px}\n.tabs button{flex:1;padding:9px;border-radius:11px;color:var(--mut);font-weight:600}\n.tabs button.on{background:var(--raise);color:var(--txt)}\n#af input{background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:13px 14px;outline:0}\n#af input:focus{border-color:var(--acc)}\n.err{color:var(--bad);font-size:13px;min-height:18px}\n.btn{background:var(--acc);color:#fff;border-radius:14px;padding:13px;font-weight:700}\n.btn:hover{background:color-mix(in srgb,var(--acc) 82%,#fff)}.btn:disabled{opacity:.5}\n.hint{color:var(--mut);font-size:12.5px;text-align:center}\n\n/* каркас */\n#app{display:grid;grid-template-columns:minmax(300px,380px) 1fr;height:100dvh}\n#side{background:var(--side);border-right:1px solid var(--line);display:flex;flex-direction:column;min-height:0}\n.shead{display:flex;align-items:center;gap:10px;padding:12px 12px 8px}\n.shead .brand{font-weight:800;font-size:19px;flex:1}\n#sbox{margin:0 12px 8px;display:flex;align-items:center;gap:8px;background:var(--raise);border-radius:14px;padding:0 12px;color:var(--mut)}\n#q{flex:1;background:none;border:0;outline:0;padding:11px 0;color:var(--txt)}\n#net{background:#f59e0b22;color:#fbbf24;text-align:center;font-size:13px;padding:5px}\n#list{flex:1;overflow-y:auto;padding:4px 6px}\n.empty{color:var(--mut);text-align:center;padding:32px 24px;font-size:14px}\n.it{display:flex;gap:12px;padding:9px 10px;border-radius:14px;cursor:pointer;align-items:center}\n.it:hover{background:#ffffff0a}.it.sel{background:var(--raise)}\n.im{flex:1;min-width:0}.ir{display:flex;justify-content:space-between;gap:8px;align-items:center}\n.nm{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.tm{font-size:12px;color:var(--mut);flex:none}\n.pv{color:var(--mut);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.bd{background:var(--acc);color:#fff;border-radius:11px;min-width:21px;height:21px;padding:0 6px;font-size:12px;font-weight:700;display:grid;place-items:center;flex:none}\n.av{border-radius:50%;display:grid;place-items:center;font-weight:700;color:#fff;position:relative;flex:none;overflow:visible;user-select:none}\n.av img{width:100%;height:100%;border-radius:50%;object-fit:cover}\n.av .dot{position:absolute;right:0;bottom:0;width:28%;height:28%;border-radius:50%;background:var(--ok);border:3px solid var(--side)}\n\n#chat{display:flex;flex-direction:column;min-width:0;min-height:0;position:relative;background:var(--bg)}\n#none{flex:1;display:grid;place-items:center;text-align:center;color:var(--mut);padding:24px}\n#none .logo{margin:0 auto 16px;opacity:.9}\n#none b{display:block;color:var(--txt);font-size:20px;margin-bottom:6px}\n#chead{display:flex;align-items:center;gap:10px;padding:9px 12px;background:var(--side);border-bottom:1px solid var(--line)}\n#back{display:none}\n#hinfo{flex:1;min-width:0;display:flex;gap:12px;align-items:center;cursor:pointer}\n#hst{font-size:13px;color:var(--mut)}#hst.ty,#hst.on{color:var(--acc2)}\n#msgs{flex:1;overflow-y:auto;padding:14px clamp(10px,5vw,64px);display:flex;flex-direction:column;gap:3px;background:radial-gradient(1000px 500px at 85% -10%,color-mix(in srgb,var(--acc) 18%,transparent),transparent),var(--bg)}\nbody[data-bg=flat] #msgs{background:var(--bg)}\nbody[data-bg=dots] #msgs{background:radial-gradient(circle,#ffffff14 1px,transparent 1.6px) 0 0/24px 24px,var(--bg)}\n.day{align-self:center;background:#ffffff12;color:var(--mut);font-size:12.5px;padding:3px 12px;border-radius:12px;margin:10px 0 6px}\n.sys{align-self:center;color:var(--mut);font-size:13px;display:flex;gap:6px;align-items:center;padding:5px 12px;background:#ffffff0c;border-radius:12px;margin:4px 0}\n.sys svg{width:16px;height:16px}.sys.miss{color:#ff8fa8}\n.row{display:flex;-webkit-touch-callout:none}.row.me{justify-content:flex-end}\n.bub{position:relative;max-width:min(520px,84%);padding:7px 11px 5px;border-radius:17px;background:var(--raise);overflow-wrap:anywhere}\n.me .bub{background:var(--me);border-bottom-right-radius:5px}.them .bub{border-bottom-left-radius:5px}\n.row.flash .bub{animation:fl 1.2s}@keyframes fl{30%{box-shadow:0 0 0 3px var(--acc2)}}\n.txt{white-space:pre-wrap;font-size:var(--fs,15px)}.txt a{color:#d7c9ff}.txt.big{font-size:34px;line-height:1.2}\n.meta{display:flex;gap:5px;justify-content:flex-end;align-items:center;font-size:11px;color:#ffffffa0;margin-top:1px;user-select:none}\n.tk svg{width:14px;height:14px;stroke-width:2.6}.tk.rd{color:#7ee0ff}\n.bub .mb{position:absolute;top:2px;right:2px;width:24px;height:24px;border-radius:50%;background:#0006;opacity:0;display:grid;place-items:center}\n.bub .mb svg{width:15px;height:15px}.bub:hover .mb{opacity:1}\n.bub.img{padding:3px}.bub.img img{display:block;max-width:100%;height:auto;border-radius:14px;cursor:zoom-in;background:#0003}\n.bub.img .meta{position:absolute;right:10px;bottom:8px;background:#0009;color:#fff;padding:1px 7px;border-radius:10px;margin:0}\n.bub.img .txt,.bub.img .rp{margin:5px 8px 2px}\n.rp{border-left:3px solid var(--acc2);padding:1px 8px;margin-bottom:4px;font-size:13px;cursor:pointer;background:#00000020;border-radius:0 8px 8px 0}\n.rp b{display:block;color:var(--acc2);font-size:12.5px}.rp span{display:block;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px}\n.file{display:flex;gap:10px;align-items:center;color:inherit;text-decoration:none;min-width:200px}\n.file .fi{width:42px;height:42px;border-radius:12px;background:#ffffff22;display:grid;place-items:center}\n.file small{opacity:.75;display:block}\n.voice{display:flex;align-items:center;gap:10px;min-width:220px}\n.pl{width:38px;height:38px;border-radius:50%;background:#fff;color:var(--me);display:grid;place-items:center;flex:none}\n.them .pl{background:var(--acc);color:#fff}\n.pl svg{width:18px;height:18px}\n.bars{display:flex;align-items:center;gap:2px;height:30px;flex:1;cursor:pointer}\n.bars i{width:3px;border-radius:2px;background:currentColor;opacity:.35;min-height:3px}.bars i.on{opacity:1}\n.vt{font-size:12px;opacity:.85;min-width:34px;text-align:right}\n.rx{display:flex;gap:4px;flex-wrap:wrap;margin:3px 0 1px}\n.rc{background:#00000030;border-radius:11px;padding:1px 8px;font-size:13px;cursor:pointer;border:1px solid transparent}.rc.mine{border-color:var(--acc2);background:#b9a1ff30}\n.del{opacity:.6;font-style:italic}\n\n#ctx{display:flex;align-items:center;gap:10px;padding:7px 14px;background:var(--side);border-top:1px solid var(--line)}\n#ctx .rp{flex:1;margin:0;min-width:0}\n#comp{position:relative;display:flex;align-items:flex-end;gap:4px;padding:9px clamp(8px,2vw,16px) calc(9px + env(safe-area-inset-bottom));background:var(--side);border-top:1px solid var(--line)}\n#inp{font-size:var(--fs,15px);flex:1;resize:none;max-height:140px;background:var(--raise);border:1px solid transparent;border-radius:20px;padding:10px 15px;outline:0;line-height:1.35}\n#inp:focus{border-color:var(--acc)}\n#sendb{background:var(--acc);color:#fff}#sendb:hover{background:color-mix(in srgb,var(--acc) 82%,#fff);color:#fff}\n#rec{flex:1;display:none;align-items:center;gap:10px;padding:0 6px;color:var(--txt)}\n.rdot{width:11px;height:11px;border-radius:50%;background:var(--bad);animation:pu 1s infinite}@keyframes pu{50%{opacity:.25}}\n.recing #inp,.recing #emob,.recing #attb{display:none}.recing #rec{display:flex}\n#emo{position:absolute;left:8px;bottom:100%;margin-bottom:6px;width:min(350px,calc(100vw - 16px));height:310px;background:var(--panel);border:1px solid var(--line);border-radius:18px;display:none;flex-direction:column;overflow:hidden;box-shadow:0 12px 40px #0008}\n#emo.open{display:flex}\n.etabs{display:flex;border-bottom:1px solid var(--line)}.etabs button{flex:1;padding:8px 0;font-size:19px;opacity:.55}.etabs button.on{opacity:1;background:var(--raise)}\n.egrid{flex:1;overflow-y:auto;padding:8px;display:grid;grid-template-columns:repeat(8,1fr);gap:2px;align-content:start}\n.egrid button{font-size:24px;padding:4px 0;border-radius:8px}.egrid button:hover{background:var(--raise)}\n.menu{position:fixed;z-index:80;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:6px;min-width:210px;box-shadow:0 12px 40px #000a}\n.mrx{display:flex;justify-content:space-between;padding:2px 2px 6px;border-bottom:1px solid var(--line);margin-bottom:4px}\n.mrx button{font-size:22px;width:34px;height:34px;border-radius:50%}.mrx button:hover{background:var(--raise)}\n.mi{display:flex;align-items:center;gap:12px;width:100%;padding:9px 12px;border-radius:10px;text-align:left}.mi:hover{background:var(--raise)}.mi.bad{color:#ff7b95}\n.ov{position:fixed;inset:0;background:#05020ccc;z-index:70;display:grid;place-items:center;padding:16px}\n.md{width:min(400px,100%);background:var(--panel);border:1px solid var(--line);border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:12px;align-items:center;max-height:100%;overflow:auto}\n.md input{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:11px 14px;outline:0}.md input:focus{border-color:var(--acc)}\n.md .row2{display:flex;gap:8px;width:100%}.md .row2>*{flex:1}\n.btn2{background:var(--raise);border-radius:14px;padding:11px;font-weight:600}.btn2:hover{background:color-mix(in srgb,var(--raise) 82%,#fff)}.btn2.bad{color:#ff7b95}\n#lb{background:#000d;cursor:zoom-out}#lb img{max-width:96vw;max-height:92vh;border-radius:8px}\n#toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:var(--raise);border:1px solid var(--line);padding:10px 18px;border-radius:14px;z-index:99;opacity:0;pointer-events:none;transition:opacity .2s;max-width:90vw;text-align:center}\n#toast.on{opacity:1}\n#drop{position:absolute;inset:0;background:#6b3fe8cc;display:none;place-items:center;font-size:22px;font-weight:700;z-index:20}\n#drop.on{display:grid}\n\n/* группы и настройки */\n.sn{font-size:12.5px;font-weight:700;margin-bottom:1px}\n.md.wide{width:min(460px,100%);align-items:stretch}\n.md.wide>.it{padding:7px 4px}\n.sec{color:var(--acc2);font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.04em;margin-top:6px}\n.md.wide h3{font-size:19px;text-align:center}\n.sws{display:flex;gap:10px;flex-wrap:wrap}\n.sw{width:34px;height:34px;border-radius:50%;border:3px solid transparent;box-shadow:0 0 0 1px #ffffff30}.sw.on{border-color:#fff}\n.seg{display:flex;background:var(--bg);border-radius:12px;padding:3px}\n.seg button{flex:1;padding:8px 4px;border-radius:9px;color:var(--mut);font-size:14px;font-weight:600}.seg button.on{background:var(--raise);color:var(--txt)}\n.trow{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:4px 0}\n.tg{width:46px;height:26px;border-radius:13px;background:var(--bg);border:1px solid var(--line);position:relative;flex:none;transition:background .15s}\n.tg::after{content:\"\";position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:var(--mut);transition:transform .15s,background .15s}\n.tg.on{background:var(--acc)}.tg.on::after{transform:translateX(20px);background:#fff}\n.md select{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:11px 12px;outline:0;color:var(--txt)}\n.md .lbl{font-size:13px;color:var(--mut);margin-bottom:-6px}\n.chips{display:flex;gap:6px;flex-wrap:wrap}\n.chip{background:var(--raise);border-radius:14px;padding:4px 11px;font-size:14px;cursor:pointer}.chip:hover{background:var(--line)}\n.pres{max-height:200px;overflow-y:auto;margin-top:6px}\n.pres .it{padding:6px 4px}\n\n/* подарки */\n.stc{background:var(--raise);border-radius:14px;padding:5px 11px;font-weight:700;font-size:14px;color:#ffd666;white-space:nowrap}.stc:hover{background:var(--line)}\n.gart{position:relative;width:140px;height:140px;border-radius:20px;display:grid;place-items:center;overflow:hidden;background:var(--bg);flex:none}\n.gart .gemo{position:relative;font-size:72px;line-height:1;display:block}\n.gart.s{width:64px;height:64px;border-radius:14px}.gart.s .gemo{font-size:34px}\n.gart.l{width:200px;height:200px;margin:0 auto}.gart.l .gemo{font-size:104px}\n.pat{position:absolute;inset:-14px;font-size:20px;line-height:26px;letter-spacing:10px;opacity:.17;color:#fff;overflow:hidden;word-break:break-all;transform:rotate(-12deg);pointer-events:none}\n@keyframes gfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8%)}}\n@keyframes gpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}\n@keyframes gsway{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}\n@keyframes gbounce{0%,100%{transform:translateY(0)}30%{transform:translateY(-14%)}60%{transform:translateY(0)}80%{transform:translateY(-4%)}}\n@keyframes gwiggle{0%,100%{transform:translateX(0) rotate(0)}25%{transform:translateX(-5%) rotate(-6deg)}75%{transform:translateX(5%) rotate(6deg)}}\n@keyframes gspin{0%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}\n@keyframes grain{to{filter:hue-rotate(360deg)}}\n.a-float{animation:gfloat 3s ease-in-out infinite}.a-pulse{animation:gpulse 1.8s ease-in-out infinite}.a-sway{animation:gsway 2.6s ease-in-out infinite}\n.a-bounce{animation:gbounce 2.2s infinite}.a-wiggle{animation:gwiggle 1.6s ease-in-out infinite}.a-spin{animation:gspin 4.5s linear infinite}\n.rainbow{animation:grain 4s linear infinite}\n.gcard{align-self:center;width:min(290px,88%);background:var(--panel);border:1px solid var(--line);border-radius:22px;padding:14px;margin:8px 0;display:flex;flex-direction:column;gap:6px;align-items:center;text-align:center;cursor:pointer}\n.gcard .gt{font-weight:800;font-size:17px}.gcard .gs{color:var(--mut);font-size:13.5px}.gcard .gx{background:var(--raise);border-radius:12px;padding:6px 10px;font-size:14px;max-width:100%;overflow-wrap:anywhere}\n.gcard .gb{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:4px}\n.gcard .gb button{padding:7px 11px;font-size:13px;border-radius:11px}\n.gcard.gone{opacity:.6}.gcard .gts{color:var(--mut);font-size:11px}\n.gtiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;width:100%}\n.gtile{position:relative;border-radius:14px;padding:0;line-height:0}.gtile.pin::after{content:\"📌\";position:absolute;top:-5px;right:-3px;font-size:13px;line-height:1}.gtile.hid{opacity:.45}\n.ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px}\n.gitem{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;border-radius:16px;background:var(--bg);border:2px solid transparent;font-size:13px;text-align:center}\n.gitem.on{border-color:var(--acc)}.gitem.out{opacity:.4;cursor:not-allowed}.gp{color:#ffd666;font-weight:800}.gl{font-size:11px;color:var(--mut)}\n.gshop{max-height:92vh}.gshop textarea{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:10px 12px;outline:0;resize:none;font:inherit;color:inherit}\n.attr{display:flex;justify-content:space-between;gap:8px;font-size:14px;padding:5px 0;border-bottom:1px solid var(--line);width:100%}.attr i{font-style:normal;color:var(--mut)}.attr b{text-align:right}\n.feed{font-size:13.5px;color:var(--mut);display:flex;gap:8px;align-items:center;padding:3px 0}\n.big-star{font-size:40px;font-weight:800;color:#ffd666;text-align:center}\n.tx{display:flex;justify-content:space-between;gap:8px;font-size:14px;padding:5px 0;border-bottom:1px solid var(--line)}.tx .pl2{color:#4ade80}.tx .mi2{color:#ff7b95}\n\n/* звонок */\n#call{position:fixed;inset:0;z-index:60;background:radial-gradient(900px 520px at 50% -5%,color-mix(in srgb,var(--acc) 35%,transparent),transparent),color-mix(in srgb,var(--bg) 70%,#000);display:flex;flex-direction:column;padding:calc(18px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom))}\n.ctop{text-align:center}.cname{font-size:22px;font-weight:800}.cstat{color:var(--mut)}\n.stage{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:14px;min-height:0;padding:16px 0;position:relative;max-width:1100px;width:100%;margin:0 auto}\n.tile{position:relative;background:var(--panel);border:1px solid var(--line);border-radius:24px;overflow:hidden;display:grid;place-items:center;min-height:0;transition:box-shadow .15s}\n.tile video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;display:none}\n.tile.hv video{display:block}.tile.hv .av{display:none}\n.tile.mir.hv video{transform:scaleX(-1)}.tile.mir.scr.hv video{transform:none}\n.tile .av{width:min(128px,30vw);height:min(128px,30vw);font-size:48px}\n.tile.speak{box-shadow:0 0 0 3px var(--ok),0 0 36px #4ade8055}\n.who{position:absolute;left:12px;bottom:10px;background:#000a;padding:3px 11px;border-radius:12px;font-size:13px;display:flex;gap:6px;align-items:center}\n.who svg{width:15px;height:15px;color:var(--bad)}\n.stage.solo{grid-template-columns:1fr;max-width:420px}.stage.solo #tile-me{display:none}\n.stage.solo #tile-peer .av{width:150px;height:150px;font-size:60px;animation:ring 1.8s infinite}\n@keyframes ring{0%{box-shadow:0 0 0 0 #8b5cf688}100%{box-shadow:0 0 0 36px #8b5cf600}}\n.stage.big{grid-template-columns:1fr}\n.stage.big #tile-me{position:absolute;right:12px;bottom:12px;width:min(230px,38vw);aspect-ratio:16/10;z-index:2;border-radius:16px}\n.stage.big #tile-me .av{width:52px;height:52px;font-size:20px}\n.cbar{display:flex;gap:14px;justify-content:center}\n.cb{width:58px;height:58px;border-radius:50%;background:var(--raise);display:grid;place-items:center;transition:transform .1s,background .15s}\n.cb:hover{background:color-mix(in srgb,var(--raise) 80%,#fff)}.cb:active{transform:scale(.94)}\n.cb.off{background:#fff;color:#1a1335}.cb.act{background:var(--acc)}\n.cb.end{background:var(--bad)}.cb.end svg{transform:rotate(135deg)}.cb.ok{background:#22c55e}\n@media(max-width:760px){\n #app{grid-template-columns:1fr}#chat{display:none}#app.open #side{display:none}#app.open #chat{display:flex}\n #back{display:grid}.stage{grid-template-columns:1fr;grid-template-rows:1fr 1fr}.stage.big{grid-template-rows:1fr}.stage.solo{grid-template-rows:1fr}\n .bub{max-width:90%}#msgs{padding:12px 10px}\n}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n</style>\n</head>\n<body>\n<div id=\"splash\"><div class=\"logo\">N</div></div>\n\n<div id=\"auth\" hidden>\n <form id=\"af\">\n  <div class=\"logo\">N</div>\n  <h1>NexTalk</h1>\n  <p class=\"sub\">Чаты, голосовые сообщения и звонки с показом экрана</p>\n  <div class=\"tabs\"><button type=\"button\" data-m=\"login\" class=\"on\">Вход</button><button type=\"button\" data-m=\"register\">Регистрация</button></div>\n  <input id=\"au\" placeholder=\"Username\" autocomplete=\"username\" autocapitalize=\"off\" spellcheck=\"false\" maxlength=\"20\">\n  <input id=\"ap\" type=\"password\" placeholder=\"Пароль\" autocomplete=\"current-password\">\n  <div id=\"ae\" class=\"err\"></div>\n  <button class=\"btn\" id=\"ab\">Войти</button>\n  <p class=\"hint\">Username: 3–20 символов, латиница, цифры и _</p>\n </form>\n</div>\n\n<div id=\"app\" hidden>\n <aside id=\"side\">\n  <div class=\"shead\"><button class=\"ib\" id=\"meb\" title=\"Профиль\" style=\"width:auto;height:auto\"></button><span class=\"brand\">NexTalk</span><button class=\"stc\" id=\"stb\" title=\"Мои звёзды\">★ 0</button><button class=\"ib\" id=\"newg\" title=\"Создать группу\"></button><button class=\"ib\" id=\"setb\" title=\"Настройки\"></button></div>\n  <div id=\"sbox\"><svg class=\"i\" viewBox=\"0 0 24 24\"><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"M21 21l-4.3-4.3\"/></svg><input id=\"q\" placeholder=\"Найти по username\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\"></div>\n  <div id=\"net\" hidden>Нет соединения. Подключаемся…</div>\n  <div id=\"list\"></div>\n </aside>\n <main id=\"chat\">\n  <div id=\"none\"><div><div class=\"logo\">N</div><b>Выбери чат</b>Найди человека по username и начни разговор.</div></div>\n  <div id=\"chead\" hidden><button class=\"ib\" id=\"back\" title=\"Назад\"></button><div id=\"hinfo\"></div><button class=\"ib\" id=\"giftb\" title=\"Подарок\"></button><button class=\"ib\" id=\"callb\" title=\"Позвонить\"></button></div>\n  <div id=\"msgs\" hidden></div>\n  <div id=\"ctx\" hidden></div>\n  <div id=\"comp\" hidden>\n   <div id=\"emo\"></div>\n   <button class=\"ib\" id=\"emob\" title=\"Смайлики\"></button>\n   <button class=\"ib\" id=\"attb\" title=\"Фото или файл\"></button>\n   <textarea id=\"inp\" rows=\"1\" placeholder=\"Сообщение\"></textarea>\n   <div id=\"rec\"><span class=\"rdot\"></span><span id=\"rt\">0:00</span><span style=\"flex:1\"></span><button class=\"ib\" id=\"rcx\" title=\"Отменить\"></button></div>\n   <button class=\"ib\" id=\"micb\" title=\"Голосовое сообщение\"></button>\n   <button class=\"ib\" id=\"sendb\" title=\"Отправить\" hidden></button>\n   <input type=\"file\" id=\"file\" multiple hidden>\n  </div>\n  <div id=\"drop\">Отпусти, чтобы отправить</div>\n </main>\n</div>\n\n<div id=\"call\" hidden>\n <div class=\"ctop\"><div class=\"cname\" id=\"cn\"></div><div class=\"cstat\" id=\"cs\"></div></div>\n <div class=\"stage\" id=\"stage\">\n  <div class=\"tile\" id=\"tile-peer\"><video id=\"rv\" autoplay playsinline></video><div id=\"pav\"></div><div class=\"who\" id=\"pwho\"></div></div>\n  <div class=\"tile mir\" id=\"tile-me\"><video id=\"lv\" autoplay playsinline muted></video><div id=\"mav\"></div><div class=\"who\" id=\"mwho\"></div></div>\n </div>\n <div class=\"cbar\" id=\"cbar\"></div>\n <audio id=\"ra\" autoplay></audio>\n</div>\n<div id=\"toast\"></div>\n\n<script>\n'use strict';\n/* ---------- помощники ---------- */\nconst $=s=>document.querySelector(s);\nfunction h(tag,a,...kids){const e=document.createElement(tag);if(a)for(const k in a){const v=a[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);else if(k==='style')e.style.cssText=v;else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat())if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e}\nconst IC={\nphone:'<path d=\"M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z\"/>',\nsend:'<path d=\"M22 2 11 13\"/><path d=\"M22 2 15 22l-4-9-9-4 20-7z\"/>',\nmic:'<path d=\"M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z\"/><path d=\"M19 10v2a7 7 0 0 1-14 0v-2\"/><path d=\"M12 19v4M8 23h8\"/>',\nmicoff:'<path d=\"M1 1l22 22\"/><path d=\"M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V4a3 3 0 0 0-5.9-.8\"/><path d=\"M19 10v2a7 7 0 0 1-1.1 3.8M5 10v2a7 7 0 0 0 11.6 5.3\"/><path d=\"M12 19v4M8 23h8\"/>',\nclip:'<path d=\"M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5\"/>',\nsmile:'<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01\"/>',\nback:'<path d=\"M19 12H5\"/><path d=\"M12 19l-7-7 7-7\"/>',\nx:'<path d=\"M18 6 6 18M6 6l12 12\"/>',\ntrash:'<path d=\"M3 6h18\"/><path d=\"M8 6V4h8v2\"/><path d=\"M19 6l-1 14H6L5 6\"/>',\nreply:'<path d=\"M9 17 4 12l5-5\"/><path d=\"M20 18v-2a4 4 0 0 0-4-4H4\"/>',\nscreen:'<rect x=\"2\" y=\"3\" width=\"20\" height=\"14\" rx=\"2\"/><path d=\"M8 21h8M12 17v4\"/>',\ncam:'<path d=\"M23 7l-7 5 7 5V7z\"/><rect x=\"1\" y=\"5\" width=\"15\" height=\"14\" rx=\"2\"/>',\ncamoff:'<path d=\"M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.7 0H14a2 2 0 0 1 2 2v3.3l1 1L23 7v10\"/><path d=\"M1 1l22 22\"/>',\ncheck:'<path d=\"M20 6 9 17l-5-5\"/>',\nplay:'<path d=\"M7 4l13 8-13 8V4z\" fill=\"currentColor\"/>',\npause:'<path d=\"M7 4h3v16H7zM14 4h3v16h-3z\" fill=\"currentColor\"/>',\nmore:'<path d=\"M6 9l6 6 6-6\"/>',\ndl:'<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"M7 10l5 5 5-5M12 15V3\"/>',\nfile:'<path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6\"/>',\nedit:'<path d=\"M12 20h9\"/><path d=\"M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z\"/>',\ncopy:'<rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/>',\ngift:'<rect x=\"3\" y=\"8\" width=\"18\" height=\"4\" rx=\"1\"/><path d=\"M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7\"/><path d=\"M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5\"/>',\nusers:'<path d=\"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8\"/>',\ngear:'<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z\"/>',\nimg:'<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.5\"/><path d=\"M21 15l-5-5L5 21\"/>'};\nfunction ic(n){const t=document.createElement('template');t.innerHTML='<svg class=\"i\" viewBox=\"0 0 24 24\">'+IC[n]+'</svg>';return t.content.firstChild}\nconst K=s=>String(s).toLowerCase();\nconst pad=n=>String(n).padStart(2,'0');\nconst fmtT=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};\nconst fmtDur=s=>{s=Math.round(s||0);return Math.floor(s/60)+':'+pad(s%60)};\nconst dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()};\nconst sameDay=(a,b)=>dayKey(a)===dayKey(b);\nfunction dayLabel(t){const n=Date.now();if(sameDay(t,n))return'Сегодня';if(sameDay(t,n-864e5))return'Вчера';return new Date(t).toLocaleDateString('ru',{day:'numeric',month:'long',year:new Date(t).getFullYear()===new Date().getFullYear()?undefined:'numeric'})}\nfunction fmtList(t){const n=Date.now();if(sameDay(t,n))return fmtT(t);if(n-t<6*864e5)return new Date(t).toLocaleDateString('ru',{weekday:'short'});return new Date(t).toLocaleDateString('ru',{day:'2-digit',month:'2-digit',year:'2-digit'})}\nconst fmtSize=b=>b>1048576?(b/1048576).toFixed(1)+' МБ':Math.max(1,Math.round(b/1024))+' КБ';\nlet toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}\n\n/* ---------- состояние ---------- */\nconst S={groups:{},pendingGroup:false,msearch:null,msq:'',me:null,token:localStorage.getItem('nt_token')||'',users:{},dl:{},msgs:{},more:{},cur:null,typing:{},ready:false,everReady:false,reply:null,edit:null,q:'',res:[],loading:false};\nconst meK=()=>S.me?K(S.me.u):'';\nS.stars=0;S.tx=[];S.bonusAt=0;S.shopData=null;\nconst isG=k=>typeof k==='string'&&k.startsWith('g:');\nconst plural=(n,f)=>n%10===1&&n%100!==11?f[0]:[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?f[1]:f[2];\nfunction setGroup(g){S.groups[g.id]=g;g.users.forEach(setUser)}\nfunction E(k){if(isG(k)){const g=S.groups[k]||{name:'Группа',avatar:''};return{u:k,name:g.name,avatar:g.avatar,isG:true,online:false,seen:0,bio:''}}return U(k)}\nconst dispName=u=>u.name+((u.g&&u.g.length)?' '+u.g.join(''):'');\nconst nameColor=k=>{let x=0;for(const c of String(k))x=(x*31+c.charCodeAt(0))%360;return'hsl('+x+',75%,74%)'};\n\n/* ---------- настройки (хранятся в браузере) ---------- */\nconst PAL={\nviolet:{n:'Фиолетовый',v:{acc:'#8b5cf6',acc2:'#b9a1ff',me:'#6b3fe8',bg:'#0f0a1e',side:'#140e29',panel:'#1a1335',raise:'#251b4d',line:'#2d2262'}},\nblue:{n:'Синий',v:{acc:'#3b82f6',acc2:'#9cc3ff',me:'#2563eb',bg:'#09101f',side:'#0d1629',panel:'#121c36',raise:'#1b2a4d',line:'#24366a'}},\npink:{n:'Розовый',v:{acc:'#ec4899',acc2:'#ffa8d3',me:'#be2f8a',bg:'#1a0b18',side:'#20101e',panel:'#2a1427',raise:'#3a1d38',line:'#52264f'}},\ngreen:{n:'Зелёный',v:{acc:'#22c55e',acc2:'#86efac',me:'#15803d',bg:'#08140f',side:'#0c1b14',panel:'#112619',raise:'#1a3827',line:'#24513a'}},\norange:{n:'Оранжевый',v:{acc:'#f97316',acc2:'#fdba74',me:'#c2560c',bg:'#1a1008',side:'#20150b',panel:'#2b1c0f',raise:'#3b2814',line:'#553819'}}};\nlet ST={accent:'violet',fs:15,bg:'grad',sound:true,notif:true,enter:true,mic:'',spk:''};\ntry{Object.assign(ST,JSON.parse(localStorage.getItem('nt_set')||'{}'))}catch(e){}\nconst saveST=()=>localStorage.setItem('nt_set',JSON.stringify(ST));\nfunction applyST(){\n  const p=PAL[ST.accent]||PAL.violet,r=document.documentElement.style;\n  for(const k in p.v)r.setProperty('--'+k,p.v[k]);\n  r.setProperty('--fs',ST.fs+'px');document.body.dataset.bg=ST.bg;\n  const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=p.v.bg;\n}\napplyST();\nconst U=k=>S.users[k]||{u:k,name:k,bio:'',avatar:'',online:false,seen:0};\nfunction setUser(u){S.users[K(u.u)]=u;if(S.me&&K(u.u)===meK())S.me=u}\n\nfunction av(u,size,dot){\n  let hs=0;for(const c of u.u)hs=(hs*31+c.charCodeAt(0))%360;\n  const e=h('div',{class:'av',style:'width:'+size+'px;height:'+size+'px;font-size:'+Math.round(size*.4)+'px;background:linear-gradient(135deg,hsl('+(250+hs%90)+',70%,62%),hsl('+(250+(hs+40)%90)+',65%,42%))'});\n  if(u.avatar)e.append(h('img',{src:u.avatar,alt:''}));else e.append((u.name||u.u)[0].toUpperCase());\n  if(dot&&u.online)e.append(h('span',{class:'dot'}));\n  return e;\n}\n\n/* ---------- соединение ---------- */\nlet ws,retry=0,pingT;\nfunction connect(){\n  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');\n  ws.onopen=()=>{retry=0;if(S.token)send({t:'resume',token:S.token});else showAuth();clearInterval(pingT);pingT=setInterval(()=>send({t:'ping'}),20000)};\n  ws.onmessage=e=>{try{on(JSON.parse(e.data))}catch(err){console.error(err)}};\n  ws.onclose=()=>{S.ready=false;clearInterval(pingT);if(S.everReady)$('#net').hidden=false;setTimeout(connect,Math.min(5000,400*++retry))};\n}\nfunction send(o){if(ws&&ws.readyState===1){ws.send(JSON.stringify(o));return true}return false}\n\nfunction showAuth(){$('#splash').hidden=true;$('#app').hidden=true;$('#auth').hidden=false;$('#ab').disabled=false}\nfunction showApp(){$('#splash').hidden=true;$('#auth').hidden=true;$('#app').hidden=false}\n\nlet amode='login';\ndocument.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{amode=b.dataset.m;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$('#ab').textContent=amode==='login'?'Войти':'Создать аккаунт';$('#ap').autocomplete=amode==='login'?'current-password':'new-password';$('#ae').textContent=''});\n$('#af').onsubmit=e=>{e.preventDefault();const u=$('#au').value.trim(),p=$('#ap').value;if(!u||!p)return;$('#ab').disabled=true;$('#ae').textContent='';if(!send({t:amode,u,p})){$('#ae').textContent='Нет соединения с сервером';$('#ab').disabled=false}\n  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission()};\n\n/* ---------- входящие события ---------- */\nfunction on(m){\n  switch(m.t){\n  case'auth':\n    if(!m.ok){if(m.resume){S.token='';localStorage.removeItem('nt_token');showAuth()}else{$('#ae').textContent=m.err;$('#ab').disabled=false}return}\n    S.token=m.token;localStorage.setItem('nt_token',m.token);S.me=m.me;setUser(m.me);S.stars=m.stars;S.ready=S.everReady=true;$('#net').hidden=true;\n    S.dl={};for(const d of m.dialogs){if(d.group)setGroup(d.group);else setUser(d.user);S.dl[d.peer]={peer:d.peer,last:d.last,unread:d.unread}}\n    renderMe();renderStars();showApp();renderDialogs();updTitle();\n    if(S.cur)send({t:'history',peer:S.cur});\n    break;\n  case'search':m.users.forEach(setUser);if(S.msearch&&m.q===S.msq){S.msearch(m.users);break}if(m.q===K(S.q).replace(/^@/,'')){S.res=m.users;renderDialogs()}break;\n  case'user':if(m.user){setUser(m.user);renderDialogs();if(S.cur)renderHead()}break;\n  case'history':{\n    const k=m.peer;\n    if(m.first){S.msgs[k]=m.msgs}else{const have=new Set((S.msgs[k]||[]).map(x=>x.id));S.msgs[k]=m.msgs.filter(x=>!have.has(x.id)).concat(S.msgs[k]||[])}\n    S.more[k]=m.more;S.loading=false;\n    if(S.cur===k){renderAll(m.first?'bottom':'keep');markRead()}\n    break}\n  case'msg':onMsg(m.msg);break;\n  case'read':{const l=S.msgs[m.by];if(l){l.forEach(x=>{if(x.from===meK())x.read=true});document.querySelectorAll('.row.me .tk').forEach(e=>{e.classList.add('rd');e.lastChild.style.display=''})}break}\n  case'typing':{const key=m.group||m.from;S.typing[key]=m.group?{t:Date.now(),name:U(m.from).name}:Date.now();if(S.cur===key){renderHead();setTimeout(renderHead,3600)}break}\n  case'presence':setUser(m.user);if(K(m.user.u)===meK())renderMe();renderDialogs();if(S.cur)renderHead();break;\n  case'group':{\n    const g=m.group;setGroup(g);\n    if(S.pendingGroup&&g.owner===meK()){S.pendingGroup=false;openChat(g.id)}\n    renderDialogs();if(S.cur===g.id)renderHead();\n    if(S.gmodal&&S.gmodal.id===g.id&&document.body.contains(S.gmodal.o))S.gmodal.render();\n    break}\n  case'group-gone':delete S.groups[m.id];delete S.dl[m.id];delete S.msgs[m.id];if(S.cur===m.id)closeChat();renderDialogs();updTitle();break;\n  case'passwd':toast(m.ok?'Пароль изменён':m.err);break;\n  case'err':toast(m.err);break;\n  case'stars':S.stars=m.stars;S.tx=m.tx||[];S.bonusAt=m.bonusAt||0;renderStars();if(S.starsModal&&document.body.contains(S.starsModal.o))S.starsModal.render();if(S.shopModal&&document.body.contains(S.shopModal.o))S.shopModal.render();break;\n  case'shop':S.shopData=m;S.stars=m.stars;renderStars();if(S.shopModal&&document.body.contains(S.shopModal.o))S.shopModal.render();break;\n  case'gifts':if(S.gwait&&S.gwait.u===m.u&&document.body.contains(S.gwait.o))renderTiles(S.gwait.box,m.list,m.u);break;\n  case'call-in':onCallIn(m);break;\n  case'call-accepted':onCallAccepted();break;\n  case'call-end':onCallEnd(m);break;\n  case'call-stop':if(C&&C.state==='ringing')cleanupCall();break;\n  case'rtc':onRtc(m.data);break;\n  case'bye':localStorage.removeItem('nt_token');location.reload();break;\n  }\n}\n\nfunction onMsg(m){\n  const me=meK(),peer=isG(m.to)?m.to:(m.from===me?m.to:m.from);\n  const list=S.msgs[peer];let isNew;\n  if(list){const i=list.findIndex(x=>x.id===m.id);isNew=i<0;if(i>=0)list[i]=m;else list.push(m)}\n  else isNew=!(S.dl[peer]&&S.dl[peer].last.id>=m.id);\n  let d=S.dl[peer];\n  if(!d){d=S.dl[peer]={peer,last:m,unread:0};if(!isG(peer)&&!S.users[peer])send({t:'user',u:peer})}else if(m.id>=d.last.id)d.last=m;\n  if(isNew&&m.from!==me&&m.kind!=='call'&&m.kind!=='sys'){\n    if(S.cur===peer&&!document.hidden)send({t:'read',peer});\n    else{d.unread++;notifyMsg(m,peer)}\n  }\n  if(S.cur===peer&&list)domUpsert(m,list,isNew);\n  renderDialogs();updTitle();\n}\nfunction domUpsert(m,list,isNew){\n  const box=$('#msgs'),el=box.querySelector('[data-id=\"'+m.id+'\"]');\n  if(el){el.replaceWith(msgEl(m));return}\n  const near=box.scrollHeight-box.scrollTop-box.clientHeight<160,prev=list[list.length-2];\n  const empty=box.querySelector('.emp');if(empty)empty.remove();\n  if(!prev||!sameDay(prev.t,m.t))box.append(dayChip(m.t));\n  box.append(msgEl(m));\n  if(near||m.from===meK())box.scrollTop=box.scrollHeight;\n}\nfunction updTitle(){const n=Object.values(S.dl).reduce((a,d)=>a+d.unread,0);document.title=(n?'('+n+') ':'')+'NexTalk'}\nfunction markRead(){const d=S.dl[S.cur];if(d&&d.unread>0){d.unread=0;renderDialogs();updTitle()}if(S.cur)send({t:'read',peer:S.cur})}\ndocument.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.cur)markRead()});\naddEventListener('focus',()=>{if(S.cur)markRead()});\n\nfunction preview(m){\n  if(m.del)return'Сообщение удалено';\n  if(m.kind==='sys')return m.text;\n  if(m.kind==='gift')return '🎁 '+(m.from===meK()?'Вы подарили: ':'Подарок: ')+(m.gift?m.gift.name+(m.gift.uniq?' #'+m.gift.uniq.num:''):'');\n  if(m.kind==='call')return m.missed?'Пропущенный звонок':'Звонок '+fmtDur(m.dur);\n  const p=m.from===meK()?'Вы: ':(isG(m.to)?U(m.from).name+': ':'');\n  if(m.kind==='image')return p+'Фото';if(m.kind==='voice')return p+'Голосовое сообщение';if(m.kind==='file')return p+(m.name||'Файл');\n  return p+m.text;\n}\n\n/* ---------- список чатов и поиск ---------- */\nfunction renderMe(){const b=$('#meb');b.textContent='';b.append(av(S.me,40))}\n$('#meb').onclick=$('#setb').onclick=()=>settingsModal();\n$('#newg').onclick=()=>createGroupModal();\n$('#stb').onclick=()=>starsModal();\n$('#giftb').onclick=()=>S.cur&&!isG(S.cur)&&shopModal(S.cur);\nfunction renderStars(){$('#stb').textContent='★ '+S.stars}\nfunction renderDialogs(){\n  const box=$('#list');box.textContent='';\n  if(S.q.trim()){\n    const q=K(S.q).replace(/^@/,'').trim();\n    Object.values(S.groups).filter(g=>g.name.toLowerCase().includes(q)).forEach(g=>box.append(item(E(g.id),S.dl[g.id]||null)));\n    S.res.forEach(u=>box.append(item(u,null)));\n    if(!S.res.length&&!box.children.length)box.append(h('div',{class:'empty'},'Никого не нашли. Проверь username.'));\n    return;\n  }\n  const arr=Object.values(S.dl).sort((a,b)=>b.last.id-a.last.id);\n  if(!arr.length)box.append(h('div',{class:'empty'},'Пока нет чатов. Найди человека по username в поиске выше или создай группу.'));\n  arr.forEach(d=>box.append(item(E(d.peer),d)));\n}\nfunction item(u,d){\n  const k=K(u.u);\n  return h('div',{class:'it'+(S.cur===k?' sel':''),onclick:()=>{$('#q').value='';S.q='';openChat(k)}},\n    av(u,48,true),\n    h('div',{class:'im'},\n      h('div',{class:'ir'},h('b',{class:'nm'},dispName(u)),d&&h('span',{class:'tm'},fmtList(d.last.t))),\n      h('div',{class:'ir'},h('span',{class:'pv'},d?preview(d.last):(u.isG?'Группа':'@'+u.u)),d&&d.unread>0&&h('span',{class:'bd'},d.unread))));\n}\nlet qT;$('#q').oninput=e=>{S.msearch=null;S.q=e.target.value;clearTimeout(qT);const q=K(S.q).replace(/^@/,'').trim();if(!q){S.res=[];renderDialogs();return}qT=setTimeout(()=>send({t:'search',q}),220)};\n\n/* ---------- чат ---------- */\nfunction openChat(k,push=true){\n  S.cur=k;clearCtx();$('#app').classList.add('open');\n  $('#none').hidden=true;['#chead','#msgs','#comp'].forEach(s=>$(s).hidden=false);\n  closeEmoji();renderHead();renderDialogs();\n  if(S.msgs[k]){renderAll('bottom');markRead()}else{$('#msgs').textContent='';send({t:'history',peer:k});markRead()}\n  if(push&&innerWidth<=760)history.pushState({c:k},'');\n  if(innerWidth>760)$('#inp').focus();\n}\nfunction closeChat(back=true){\n  const had=S.cur;S.cur=null;$('#app').classList.remove('open');$('#none').hidden=false;['#chead','#msgs','#comp','#ctx'].forEach(s=>$(s).hidden=true);renderDialogs();\n  if(back&&had&&history.state&&history.state.c)history.back();\n}\naddEventListener('popstate',()=>{if(S.cur&&innerWidth<=760)closeChat(false)});\n$('#newg').append(ic('users'));$('#setb').append(ic('gear'));$('#giftb').append(ic('gift'));$('#back').append(ic('back'));$('#back').onclick=()=>closeChat();\n$('#callb').append(ic('phone'));$('#callb').onclick=()=>S.cur&&startCall(S.cur);\n\nfunction statusText(u,k){\n  if(isG(k)){\n    const g=S.groups[k],t=S.typing[k];\n    if(t&&Date.now()-t.t<3500)return[t.name+' печатает…','ty'];\n    return[g?g.members.length+' '+plural(g.members.length,['участник','участника','участников']):'',''];\n  }\n  if(S.typing[k]&&Date.now()-S.typing[k]<3500)return['печатает…','ty'];\n  if(u.online)return['в сети','on'];\n  if(!u.seen)return['',''];\n  const same=sameDay(u.seen,Date.now());\n  return['был(а) '+(same?'в '+fmtT(u.seen):new Date(u.seen).toLocaleDateString('ru',{day:'numeric',month:'short'})),''];\n}\nfunction renderHead(){\n  const k=S.cur;if(!k)return;const u=E(k),[st,cl]=statusText(u,k);\n  const box=$('#hinfo');box.textContent='';\n  box.append(av(u,42,true),h('div',{style:'min-width:0'},h('b',{class:'nm',style:'display:block'},dispName(u)),h('div',{id:'hst',class:cl},st)));\n  box.onclick=()=>isG(k)?groupModal(k):userModal(k);\n  $('#callb').hidden=isG(k);$('#giftb').hidden=isG(k);\n}\nfunction dayChip(t){return h('div',{class:'day'},dayLabel(t))}\nfunction renderAll(mode){\n  const box=$('#msgs'),list=S.msgs[S.cur]||[],ph=box.scrollHeight,pt=box.scrollTop;\n  box.textContent='';let day=null;\n  if(!list.length)box.append(h('div',{class:'empty emp'},'Сообщений пока нет. Напиши первым.'));\n  for(const m of list){if(day===null||!sameDay(day,m.t)){day=m.t;box.append(dayChip(m.t))}box.append(msgEl(m))}\n  box.scrollTop=mode==='keep'?box.scrollHeight-ph+pt:box.scrollHeight;\n}\n$('#msgs').addEventListener('scroll',e=>{\n  const b=e.target,k=S.cur;\n  if(b.scrollTop<100&&k&&S.more[k]&&!S.loading&&S.msgs[k]&&S.msgs[k].length){S.loading=true;send({t:'history',peer:k,before:S.msgs[k][0].id})}\n});\n\nconst BIG=/^[\\p{Extended_Pictographic}\\u200d\\ufe0f\\s]{1,16}$/u;\nfunction linkify(t){\n  const out=[],re=/(https?:\\/\\/[^\\s<]+)/g;let i=0,m;\n  while((m=re.exec(t))){if(m.index>i)out.push(t.slice(i,m.index));let u=m[1],tail='';const tm=u.match(/[.,!?)]+$/);if(tm){tail=tm[0];u=u.slice(0,-tail.length)}out.push(h('a',{href:u,target:'_blank',rel:'noopener noreferrer'},u));if(tail)out.push(tail);i=m.index+m[0].length}\n  if(i<t.length)out.push(t.slice(i));return out;\n}\nfunction msgEl(m){\n  const me=meK(),mine=m.from===me;\n  if(m.kind==='sys')return h('div',{class:'sys','data-id':m.id},m.text);\n  if(m.kind==='gift'&&m.gift)return giftCard(m);\n  if(m.kind==='call'){\n    return h('div',{class:'sys'+(m.missed?' miss':''),'data-id':m.id},ic('phone'),(m.missed?(mine?'Звонок без ответа':'Пропущенный звонок'):'Звонок '+fmtDur(m.dur))+' · '+fmtT(m.t));\n  }\n  const meta=h('div',{class:'meta'},m.edited&&!m.del?'изм.':null,fmtT(m.t),mine&&!m.del?h('span',{class:'tk'+(m.read?' rd':'')},ic('check'),ic('check')):null);\n  const tks=meta.querySelector('.tk');if(tks&&!m.read)tks.lastChild.style.display='none';\n  const sn=isG(m.to)&&!mine&&!m.del?h('div',{class:'sn',style:'color:'+nameColor(m.from)},U(m.from).name):null;\n  let body;\n  if(m.del)body=h('div',{class:'txt del'},'Сообщение удалено');\n  else if(m.kind==='image'){\n    const img=h('img',{src:m.url,alt:'Фото',loading:'lazy',width:m.w||null,height:m.h||null,onclick:()=>lightbox(m.url)});\n    if(m.w)img.style.width=Math.min(m.w,340)+'px';\n    body=[img,m.text?h('div',{class:'txt'},linkify(m.text)):null];\n  }else if(m.kind==='voice')body=voiceEl(m);\n  else if(m.kind==='file')body=h('a',{class:'file',href:m.url,download:m.name||'file'},h('div',{class:'fi'},ic('file')),h('div',null,h('b',null,m.name||'Файл'),h('small',null,fmtSize(m.size||0))));\n  else body=h('div',{class:'txt'+(BIG.test(m.text)?' big':'')},linkify(m.text));\n  let rp=null;\n  if(m.reply&&!m.del){const rk=m.reply.from===me?'Вы':U(m.reply.from).name;rp=h('div',{class:'rp',onclick:()=>jumpTo(m.reply.id)},h('b',null,rk),h('span',null,m.reply.kind==='image'?'Фото':m.reply.kind==='voice'?'Голосовое сообщение':m.reply.kind==='file'?'Файл':m.reply.text))}\n  let rx=null;\n  if(m.reactions&&!m.del){const c={};for(const u in m.reactions)(c[m.reactions[u]]=c[m.reactions[u]]||[]).push(u);rx=h('div',{class:'rx'},Object.keys(c).map(e=>h('span',{class:'rc'+(c[e].includes(me)?' mine':''),onclick:()=>send({t:'react',id:m.id,e})},e+(c[e].length>1?' '+c[e].length:''))))}\n  const bub=h('div',{class:'bub'+(m.kind==='image'&&!m.del?' img':'')},sn,rp,body,rx,meta);\n  if(!m.del)bub.append(h('button',{class:'mb',title:'Действия',onclick:e=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();openMenu(m,r.left-170,r.bottom+4)}},ic('more')));\n  const row=h('div',{class:'row '+(mine?'me':'them'),'data-id':m.id},bub);\n  if(!m.del){\n    row.addEventListener('contextmenu',e=>{e.preventDefault();openMenu(m,e.clientX,e.clientY)});\n    let lp;row.addEventListener('touchstart',e=>{const t=e.touches[0];lp=setTimeout(()=>openMenu(m,t.clientX,t.clientY),480)},{passive:true});\n    ['touchend','touchmove','touchcancel'].forEach(ev=>row.addEventListener(ev,()=>clearTimeout(lp),{passive:true}));\n  }\n  return row;\n}\nfunction jumpTo(id){const el=$('#msgs').querySelector('[data-id=\"'+id+'\"]');if(!el)return toast('Сообщение выше в истории');el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1300)}\n\n/* ---------- голосовые: воспроизведение ---------- */\nconst player=new Audio();player.preload='none';let pid=0;\nfunction voiceEl(m){\n  const n=30,bars=h('div',{class:'bars'});\n  let x=m.id*9301+49297;for(let i=0;i<n;i++){x=(x*9301+49297)%233280;bars.append(h('i',{style:'height:'+(18+Math.round(x/233280*82))+'%'}))}\n  bars.onclick=e=>{if(pid===m.id&&m.dur){const r=bars.getBoundingClientRect();player.currentTime=(e.clientX-r.left)/r.width*m.dur}};\n  const btn=h('button',{class:'pl',onclick:()=>{\n    if(pid===m.id){player.paused?player.play():player.pause();return}\n    player.src=m.url;pid=m.id;player.play().catch(()=>toast('Не удалось воспроизвести'))}},ic('play'));\n  return h('div',{class:'voice','data-vid':m.id,'data-dur':m.dur||0},btn,bars,h('span',{class:'vt'},fmtDur(m.dur)));\n}\nfunction syncVoice(){\n  document.querySelectorAll('.voice').forEach(v=>{\n    const id=+v.dataset.vid,dur=+v.dataset.dur,act=id===pid,pl=v.querySelector('.pl');\n    const want=act&&!player.paused?'pause':'play';if(pl.dataset.s!==want){pl.dataset.s=want;pl.textContent='';pl.append(ic(want))}\n    const p=act&&dur?Math.min(1,player.currentTime/dur):0,bs=v.querySelectorAll('.bars i');\n    bs.forEach((b,i)=>b.classList.toggle('on',i<Math.round(p*bs.length)));\n    v.querySelector('.vt').textContent=act&&!player.paused?fmtDur(player.currentTime):fmtDur(dur);\n  });\n}\n['play','pause','timeupdate','ended'].forEach(ev=>player.addEventListener(ev,()=>{if(ev==='ended'){pid=0;player.currentTime=0}syncVoice()}));\n\n/* ---------- меню сообщения ---------- */\nfunction closeMenu(){const m=$('#menu');if(m)m.remove()}\nfunction openMenu(m,x,y){\n  closeMenu();const mine=m.from===meK();\n  const mn=h('div',{class:'menu',id:'menu'},h('div',{class:'mrx'},['👍','❤️','😂','😮','😢','🔥'].map(e=>h('button',{onclick:()=>{send({t:'react',id:m.id,e});closeMenu()}},e))));\n  const add=(i,l,fn,cl)=>mn.append(h('button',{class:'mi '+(cl||''),onclick:()=>{closeMenu();fn()}},ic(i),l));\n  add('reply','Ответить',()=>startReply(m));\n  if(m.kind==='text')add('copy','Копировать',()=>navigator.clipboard&&navigator.clipboard.writeText(m.text).then(()=>toast('Скопировано')));\n  if(m.url)add('dl','Скачать',()=>{const a=h('a',{href:m.url,download:m.name||'file'});document.body.append(a);a.click();a.remove()});\n  if(mine&&m.kind==='text')add('edit','Изменить',()=>startEdit(m));\n  if(mine)add('trash','Удалить у всех',()=>send({t:'delete',id:m.id}),'bad');\n  document.body.append(mn);\n  const r=mn.getBoundingClientRect();mn.style.left=Math.max(8,Math.min(x,innerWidth-r.width-8))+'px';mn.style.top=Math.max(8,Math.min(y,innerHeight-r.height-8))+'px';\n}\ndocument.addEventListener('pointerdown',e=>{const m=$('#menu');if(m&&!m.contains(e.target))closeMenu();const em=$('#emo');if(em.classList.contains('open')&&!em.contains(e.target)&&!$('#emob').contains(e.target))closeEmoji()});\n\nfunction showCtx(title,text){\n  const c=$('#ctx');c.hidden=false;c.textContent='';\n  c.append(h('div',{class:'rp'},h('b',null,title),h('span',null,text)),h('button',{class:'ib',onclick:clearCtx},ic('x')));\n}\nfunction clearCtx(){const was=S.edit;S.reply=S.edit=null;$('#ctx').hidden=true;if(was){$('#inp').value='';autosize();toggleSend()}}\nfunction startReply(m){S.edit=null;S.reply=m;showCtx('Ответ: '+(m.from===meK()?'вам':U(m.from).name),m.kind==='text'?m.text:m.kind==='image'?'Фото':m.kind==='voice'?'Голосовое сообщение':'Файл');$('#inp').focus()}\nfunction startEdit(m){S.reply=null;S.edit=m;showCtx('Изменение',m.text);const i=$('#inp');i.value=m.text;autosize();toggleSend();i.focus()}\n\n/* ---------- ввод ---------- */\nconst inp=$('#inp');\n$('#emob').append(ic('smile'));$('#attb').append(ic('clip'));$('#micb').append(ic('mic'));$('#sendb').append(ic('send'));$('#rcx').append(ic('trash'));\nfunction autosize(){inp.style.height='auto';inp.style.height=Math.min(inp.scrollHeight,140)+'px'}\nfunction toggleSend(){const t=inp.value.trim().length>0;$('#sendb').hidden=!t;$('#micb').hidden=t}\nlet lastTy=0;\ninp.addEventListener('input',()=>{autosize();toggleSend();if(S.cur&&Date.now()-lastTy>2500){lastTy=Date.now();send({t:'typing',to:S.cur})}});\ninp.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const coarse=matchMedia('(pointer:coarse)').matches;if(ST.enter?(!e.shiftKey&&!coarse):(e.ctrlKey||e.metaKey)){e.preventDefault();sendText()}});\ninp.addEventListener('paste',e=>{const fs=[...(e.clipboardData&&e.clipboardData.files||[])];if(fs.length){e.preventDefault();fs.forEach(sendFile)}});\n$('#sendb').onclick=sendText;\nfunction sendText(){\n  const text=inp.value.trim();if(!text||!S.cur)return;\n  if(S.edit){if(text!==S.edit.text)send({t:'edit',id:S.edit.id,text});S.edit=null;$('#ctx').hidden=true}\n  else{if(!send({t:'send',to:S.cur,kind:'text',text,reply:S.reply&&S.reply.id}))return toast('Нет соединения');clearCtx()}\n  inp.value='';autosize();toggleSend();\n}\n$('#attb').onclick=()=>$('#file').click();\n$('#file').onchange=e=>{[...e.target.files].forEach(sendFile);e.target.value=''};\nconst chat=$('#chat');let dragN=0;\nchat.addEventListener('dragenter',e=>{if(S.cur&&e.dataTransfer.types.includes('Files')){dragN++;$('#drop').classList.add('on')}});\nchat.addEventListener('dragleave',()=>{if(--dragN<=0){dragN=0;$('#drop').classList.remove('on')}});\nchat.addEventListener('dragover',e=>e.preventDefault());\nchat.addEventListener('drop',e=>{e.preventDefault();dragN=0;$('#drop').classList.remove('on');if(S.cur)[...e.dataTransfer.files].forEach(sendFile)});\n\nasync function upload(blob,name){\n  const r=await fetch('/upload?token='+encodeURIComponent(S.token)+'&name='+encodeURIComponent(name),{method:'POST',headers:{'Content-Type':blob.type||'application/octet-stream'},body:blob});\n  if(!r.ok)throw new Error(r.status);return r.json();\n}\nasync function shrink(file){\n  const bm=await createImageBitmap(file),sc=Math.min(1,1600/Math.max(bm.width,bm.height)),w=Math.round(bm.width*sc),hh=Math.round(bm.height*sc);\n  const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,hh);x.drawImage(bm,0,0,w,hh);\n  return{blob:await new Promise(r=>c.toBlob(r,'image/jpeg',.86)),w,h:hh};\n}\nasync function sendFile(file){\n  if(!S.cur)return;const to=S.cur,reply=S.reply&&S.reply.id;\n  try{\n    let kind='file',blob=file,w=0,hh=0,name=file.name||'file';\n    if(/^image\\/(png|jpe?g|webp|gif)$/.test(file.type)){\n      kind='image';\n      if(file.type==='image/gif'){const b=await createImageBitmap(file);w=b.width;hh=b.height}\n      else{const r=await shrink(file);blob=r.blob;w=r.w;hh=r.h;name=name.replace(/\\.\\w+$/,'')+'.jpg'}\n    }\n    if(blob.size>25*1048576)return toast('Файл больше 25 МБ');\n    toast('Отправляю…');\n    const r=await upload(blob,name);\n    if(!send({t:'send',to,kind,fid:r.id,w,h:hh,reply}))toast('Нет соединения');else clearCtx();\n  }catch(e){toast('Не удалось отправить файл')}\n}\n\n/* ---------- запись голоса ---------- */\nlet REC=null;\n$('#micb').onclick=async()=>{\n  if(REC||!S.cur)return;\n  if(!navigator.mediaDevices||!window.MediaRecorder)return toast('Запись голоса недоступна. Нужен https или localhost.');\n  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return toast('Нет доступа к микрофону')}\n  const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t))||'';\n  const mr=new MediaRecorder(st,mt?{mimeType:mt}:undefined),chunks=[],to=S.cur;\n  const r=REC={mr,cancel:false,t0:Date.now()};\n  mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);\n  mr.onstop=async()=>{\n    st.getTracks().forEach(t=>t.stop());clearInterval(r.timer);$('#comp').classList.remove('recing');REC=null;recReset();\n    const dur=(Date.now()-r.t0)/1000;if(r.cancel)return;if(dur<.7)return toast('Слишком короткое сообщение');\n    try{toast('Отправляю…');const blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'});const up=await upload(blob,'voice');\n      send({t:'send',to,kind:'voice',fid:up.id,dur:Math.round(dur)})}catch(e){toast('Не удалось отправить')}\n  };\n  mr.start(250);$('#comp').classList.add('recing');$('#rt').textContent='0:00';\n  r.timer=setInterval(()=>{const s=(Date.now()-r.t0)/1000;$('#rt').textContent=fmtDur(s);if(s>600)mr.stop()},250);\n  $('#micb').title='Отправить';$('#micb').textContent='';$('#micb').append(ic('send'));$('#micb').style.color='#fff';$('#micb').style.background='var(--acc)';\n};\nfunction recReset(){const b=$('#micb');b.title='Голосовое сообщение';b.textContent='';b.append(ic('mic'));b.style.color=b.style.background=''}\n$('#micb').addEventListener('click',()=>{ // второй клик во время записи = отправить\n  if(REC&&Date.now()-REC.t0>400){const r=REC;r.mr.stop();recReset()}\n});\n$('#rcx').onclick=()=>{if(REC){REC.cancel=true;REC.mr.stop();recReset()}};\n\n/* ---------- смайлики ---------- */\nconst EMO=[['😀','😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫡 🤭 🤫 🙄 😬 😶 😐 😑 😯 😮 😲 🥱 😴 🤤 😪 😵 🥴 🤢 🤮 🤧 😷 🤒 🤕'],\n['👍','👍 👎 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👋 🤚 ✋ 🖖 👏 🙌 🫶 👐 🤲 🤝 🙏 ✍️ 💪 👀 🧠 👄 🫠 🫣 🤷 🤦 🙋 💃 🕺'],\n['❤️','❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 ✨ ⭐ 🌟 💫 🔥 💥 💯 ✅ ❌ ❓ ❗ 💤 🎉 🎊 🎁 🏆 🥇 👑 💎'],\n['🐶','🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🦆 🦉 🦄 🐝 🦋 🐢 🐙 🐬 🐳 🦈 🌸 🌹 🌻 🌲 🍀 🌈 ☀️ 🌙 ⛅ ❄️ 🌊'],\n['🍕','🍎 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥑 🍅 🥕 🌽 🍕 🍔 🍟 🌭 🌮 🍣 🍜 🍩 🍪 🎂 🍰 🍫 🍿 ☕ 🍺 🍷 🥂 🍦 🥐 🥞 🧀 🍳'],\n['🎮','🎮 🎧 🎵 🎶 🎤 📱 💻 📷 🎬 📚 ✈️ 🚗 🏠 ⚽ 🏀 🎯 🔔 💡 🔑 🌍 🚀 ⏰ 📌 🔒 🎸 🎹 🎲 🧩 🛒 💰']];\nlet emoTab=0;\nfunction buildEmoji(){\n  const p=$('#emo');p.textContent='';\n  p.append(h('div',{class:'etabs'},EMO.map((g,i)=>h('button',{class:i===emoTab?'on':'',onclick:()=>{emoTab=i;buildEmoji()}},g[0]))),\n    h('div',{class:'egrid'},EMO[emoTab][1].split(' ').map(e=>h('button',{onclick:()=>insertEmoji(e)},e))));\n}\nfunction insertEmoji(e){const s=inp.selectionStart??inp.value.length,t=inp.selectionEnd??s;inp.value=inp.value.slice(0,s)+e+inp.value.slice(t);inp.focus();inp.setSelectionRange(s+e.length,s+e.length);autosize();toggleSend()}\nfunction closeEmoji(){$('#emo').classList.remove('open')}\n$('#emob').onclick=()=>{const p=$('#emo');if(p.classList.toggle('open'))buildEmoji()};\n\n/* ---------- окна: профиль, пользователь, просмотр фото ---------- */\nfunction modalC(cls,...kids){const o=h('div',{class:'ov',onclick:e=>{if(e.target===o)o.remove()}},h('div',{class:'md'+(cls?' '+cls:'')},kids));document.body.append(o);return o}\nfunction modal(...kids){return modalC('',...kids)}\nfunction lightbox(url){const o=h('div',{class:'ov',id:'lb',onclick:()=>o.remove()},h('img',{src:url,alt:''}));document.body.append(o)}\naddEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();closeEmoji();document.querySelectorAll('.ov').forEach(o=>o.remove())}});\nfunction userModal(k){\n  const u=U(k),[st]=statusText(u,k),self=k===meK(),gb=h('div',{class:'gtiles'});\n  const o=modalC('wide',h('div',{style:'align-self:center'},av(u,96,true)),h('b',{style:'font-size:20px;text-align:center'},dispName(u)),h('div',{style:'color:var(--acc2);text-align:center'},'@'+u.u),\n    h('div',{style:'color:var(--mut);text-align:center'},u.bio||'Нет описания'),h('div',{style:'color:var(--mut);font-size:13px;text-align:center'},st),\n    h('div',{class:'sec'},'Подарки'+(u.gc?' · '+u.gc:'')),gb,\n    h('div',{class:'row2'},h('button',{class:'btn',onclick:()=>{o.remove();shopModal(k)}},self?'Подарить себе':'Подарить'),self?null:h('button',{class:'btn2',onclick:()=>{o.remove();startCall(k)}},'Позвонить')),\n    h('button',{class:'btn2',onclick:()=>o.remove()},'Закрыть'));\n  S.gwait={u:k,box:gb,o};send({t:'gifts',u:k});\n}\nfunction renderTiles(box,list,k){\n  box.textContent='';\n  if(!list.length){box.style.display='block';box.append(h('div',{class:'empty',style:'padding:10px'},'Пока нет подарков'));return}\n  box.style.display='';\n  list.forEach(g=>box.append(h('button',{class:'gtile'+(g.pin?' pin':'')+(g.hidden?' hid':''),title:g.name+(g.uniq?' #'+g.uniq.num:''),onclick:()=>giftModal(g,k)},giftArt(g,'s'))));\n}\n\n/* ---------- звёзды и подарки ---------- */\nfunction giftArt(g,cls){\n  const u=g.uniq,el=h('div',{class:'gart'+(cls?' '+cls:'')});\n  if(u){el.style.background='linear-gradient(160deg,'+u.bg.c[0]+','+u.bg.c[1]+')';el.append(h('div',{class:'pat'},Array(60).fill(u.pat.s).join(' ')))}\n  const em=h('span',{class:'gemo a-'+(g.anim||'float')+(u&&u.model.f==='rainbow'?' rainbow':'')},g.emoji);\n  if(u&&u.model.f&&u.model.f!=='rainbow')em.style.filter=u.model.f;\n  el.append(em);return el;\n}\nconst gname=g=>g.name+(g.uniq?' #'+g.uniq.num:'');\nfunction giftButtons(g,done){\n  const go=(o,confirmMsg)=>e=>{e.stopPropagation();if(confirmMsg&&!confirm(confirmMsg))return;send(o);done&&done()};\n  const b=[h('button',{class:'btn2',onclick:go({t:'gift-hide',id:g.id,hidden:!g.hidden})},g.hidden?'Показать в профиле':'Скрыть из профиля')];\n  if(!g.hidden)b.push(h('button',{class:'btn2',onclick:go({t:'gift-pin',id:g.id,pin:!g.pin})},g.pin?'Открепить':'Закрепить'));\n  if(!g.uniq){\n    b.push(h('button',{class:'btn',onclick:go({t:'gift-upgrade',id:g.id},'Улучшить подарок до уникального за ★ 25? Случайные модель, фон и узор, номер навсегда.')},'Улучшить · ★ 25'));\n    b.push(h('button',{class:'btn2',onclick:go({t:'gift-convert',id:g.id},'Конвертировать подарок в ★ '+Math.floor(g.price*.85)+'? Подарок исчезнет.')},'В звёзды · +'+Math.floor(g.price*.85)));\n  }else b.push(h('button',{class:'btn2',onclick:e=>{e.stopPropagation();done&&done();transferModal(g)}},'Передать · ★ 25'));\n  return b;\n}\nfunction giftCard(m){\n  const g=m.gift,me=meK(),mine=m.from===me,self=m.from===m.to;\n  const who=self?'Подарок себе':mine?'Вы подарили '+U(m.to).name:U(m.from).name+' дарит вам';\n  const kids=[giftArt(g),h('div',{class:'gt'},gname(g)),h('div',{class:'gs'},who+(g.anon?' · имя скрыто для других':''))];\n  if(g.text)kids.push(h('div',{class:'gx'},g.text));\n  if(g.uniq)kids.push(h('div',{class:'gs'},g.uniq.model.n+' · '+g.uniq.bg.n+' · '+g.uniq.pat.n));\n  if(g.gone)kids.push(h('div',{class:'gs'},'Конвертирован в ★ '+g.conv));\n  else if(g.owner!==m.to)kids.push(h('div',{class:'gs'},'Подарок передан дальше'));\n  else if(g.owner===me)kids.push(h('div',{class:'gb'},giftButtons(g)));\n  kids.push(h('div',{class:'gts'},fmtT(m.t)));\n  return h('div',{class:'gcard'+(g.gone?' gone':''),'data-id':m.id,onclick:()=>giftModal(g,mine?m.to:m.from)},kids);\n}\nfunction giftModal(g,ctxTo){\n  const me=meK(),own=g.owner===me&&!g.gone,o=modalC('wide'),by=g.from?(g.from===me?'Вы':U(g.from).name):'Скрытый отправитель';\n  o.firstChild.append(giftArt(g,'l'),h('h3',null,gname(g)),\n    h('div',{class:'attr'},h('i',null,'Владелец'),h('b',null,g.owner===me?'Вы':U(g.owner).name)),\n    h('div',{class:'attr'},h('i',null,'От кого'),h('b',null,by)),\n    h('div',{class:'attr'},h('i',null,'Дата'),h('b',null,new Date(g.t).toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'}))),\n    h('div',{class:'attr'},h('i',null,'Стоимость'),h('b',null,'★ '+g.price)),\n    g.text?h('div',{class:'gx',style:'text-align:center;align-self:center'},g.text):null);\n  if(g.uniq){const u=g.uniq;o.firstChild.append(\n    h('div',{class:'attr'},h('i',null,'Номер'),h('b',null,'#'+u.num+' из '+g.cap)),\n    h('div',{class:'attr'},h('i',null,'Модель'),h('b',null,u.model.n+' · '+u.model.r+'%')),\n    h('div',{class:'attr'},h('i',null,'Фон'),h('b',null,u.bg.n+' · '+u.bg.r+'%')),\n    h('div',{class:'attr'},h('i',null,'Узор'),h('b',null,u.pat.n+' '+u.pat.s+' · '+u.pat.r+'%')))}\n  if(g.gone)o.firstChild.append(h('div',{class:'gs',style:'text-align:center;color:var(--mut)'},'Конвертирован в ★ '+g.conv));\n  if(own)o.firstChild.append(h('div',{class:'gb',style:'display:flex;gap:6px;flex-wrap:wrap;justify-content:center'},giftButtons(g,()=>o.remove())));\n  if(ctxTo&&ctxTo!==meK()||ctxTo===meK())o.firstChild.append(h('button',{class:'btn2',onclick:()=>{o.remove();shopModal(ctxTo,g.kind)}},'Подарить такой же'));\n  o.firstChild.append(h('button',{class:'btn2',onclick:()=>o.remove()},'Закрыть'));\n}\nfunction transferModal(g){\n  const o=modalC('wide',h('h3',null,'Передать '+gname(g)),h('div',{class:'lbl'},'Кому передать (комиссия ★ 25)'),\n    picker(u=>{if(confirm('Передать подарок пользователю '+u.name+' за ★ 25? Это нельзя отменить.')){send({t:'gift-transfer',id:g.id,to:K(u.u)});o.remove()}},()=>[meK()]),\n    h('button',{class:'btn2',onclick:()=>o.remove()},'Отмена'));\n}\nfunction ago(t){const s=Math.max(1,Math.round((Date.now()-t)/1000));if(s<60)return s+' с';if(s<3600)return Math.round(s/60)+' мин';if(s<86400)return Math.round(s/3600)+' ч';return Math.round(s/86400)+' дн'}\nfunction shopModal(to,pre){\n  const u=E(to);let sel=pre||null,tab='all';\n  const o=modalC('wide gshop'),box=o.firstChild;\n  const render=()=>{\n    box.textContent='';\n    box.append(h('h3',null,(to===meK()?'Подарок себе':'Подарок для '+u.name)),h('div',{class:'big-star',style:'font-size:26px'},'★ '+S.stars));\n    const d=S.shopData;\n    if(!d){box.append(h('div',{class:'empty'},'Загрузка…'));return}\n    box.append(seg([['all','Все'],['reg','Обычные'],['lim','Ограниченные']],()=>tab,v=>{tab=v;render()}));\n    const items=d.items.filter(x=>tab==='all'||(tab==='lim')===!!x.supply);\n    box.append(h('div',{class:'ggrid'},items.map(x=>{const out=x.supply&&x.left<=0;\n      return h('button',{class:'gitem'+(sel===x.id?' on':'')+(out?' out':''),onclick:()=>{if(out)return toast('Этот подарок закончился');sel=x.id;render()}},\n        giftArt({emoji:x.emoji,anim:x.anim},'s'),h('b',null,x.name),h('span',{class:'gp'},'★ '+x.price),x.supply?h('span',{class:'gl'},out?'Продано':'Осталось '+x.left+' из '+x.supply):null)})));\n    const it=sel&&d.items.find(x=>x.id===sel);\n    if(it){\n      const ta=h('textarea',{rows:2,maxlength:120,placeholder:'Комментарий к подарку (необязательно)'});let anon=false;\n      const can=S.stars>=it.price;\n      box.append(ta,tog('Скрыть моё имя и комментарий для других',()=>anon,v=>{anon=v}),\n        h('button',{class:'btn',disabled:!can,onclick:()=>{send({t:'gift-send',to,gid:it.id,text:ta.value,anon});o.remove();toast('Отправляем подарок…')}},can?'Подарить «'+it.name+'» за ★ '+it.price:'Не хватает ★ '+(it.price-S.stars)));\n      if(!can)box.append(h('button',{class:'btn2',onclick:()=>{o.remove();starsModal()}},'Получить звёзды'));\n    }\n    if(d.feed.length){box.append(h('div',{class:'sec'},'Недавние подарки'));d.feed.slice(0,6).forEach(f=>box.append(h('div',{class:'feed'},h('span',{style:'font-size:20px'},f.emoji),h('span',{style:'flex:1;min-width:0'},(f.from||'Скрытый отправитель')+' → '+f.to),h('span',null,ago(f.t)))))}\n    box.append(h('button',{class:'btn2',onclick:()=>o.remove()},'Закрыть'));\n  };\n  S.shopModal={o,render};render();send({t:'shop'});\n}\nfunction starsModal(){\n  const o=modalC('wide'),box=o.firstChild;\n  const render=()=>{\n    box.textContent='';\n    const left=S.bonusAt+864e5-Date.now();\n    box.append(h('h3',null,'Звёзды'),h('div',{class:'big-star'},'★ '+S.stars),\n      h('div',{class:'lbl',style:'text-align:center'},'Звёзды нужны для подарков. Это внутренняя валюта NexTalk, за деньги их купить нельзя.'),\n      h('button',{class:'btn',disabled:left>0,onclick:()=>send({t:'bonus'})},left>0?'Бонус через '+Math.ceil(left/36e5)+' ч':'Получить ежедневный бонус · ★ 100'));\n    if(S.tx.length){box.append(h('div',{class:'sec'},'История'));S.tx.slice(0,15).forEach(x=>box.append(h('div',{class:'tx'},h('span',null,x.text),h('b',{class:x.amt>0?'pl2':'mi2'},(x.amt>0?'+':'')+x.amt))))}\n    box.append(h('button',{class:'btn2',onclick:()=>o.remove()},'Закрыть'));\n  };\n  S.starsModal={o,render};render();send({t:'stars'});\n}\n\nasync function cropUpload(f){\n  const bm=await createImageBitmap(f),sz=Math.min(bm.width,bm.height),c=document.createElement('canvas');c.width=c.height=256;\n  c.getContext('2d').drawImage(bm,(bm.width-sz)/2,(bm.height-sz)/2,sz,sz,0,0,256,256);\n  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));return(await upload(blob,'avatar.jpg')).id;\n}\nfunction seg(opts,get,set){const w=h('div',{class:'seg'});const draw=()=>{w.textContent='';opts.forEach(([v,l])=>w.append(h('button',{type:'button',class:get()===v?'on':'',onclick:()=>{set(v);draw()}},l)))};draw();return w}\nfunction tog(label,get,set){const b=h('button',{type:'button',class:'tg'+(get()?' on':''),role:'switch','aria-checked':String(!!get()),onclick:()=>{set(!get());b.classList.toggle('on',!!get());b.setAttribute('aria-checked',String(!!get()))}});return h('div',{class:'trow'},h('span',null,label),b)}\nfunction picker(onPick,skip){\n  const inp=h('input',{placeholder:'Найти по username',autocapitalize:'off',spellcheck:'false'}),res=h('div',{class:'pres'});let t;\n  inp.oninput=()=>{\n    const q=K(inp.value).replace(/^@/,'').trim();clearTimeout(t);\n    if(!q){res.textContent='';S.msearch=null;return}\n    t=setTimeout(()=>{S.msq=q;S.msearch=us=>{res.textContent='';us.filter(u=>!skip().includes(K(u.u))).forEach(u=>res.append(h('div',{class:'it',onclick:()=>{onPick(u);inp.value='';res.textContent=''}},av(u,36),h('div',{class:'im'},h('b',{class:'nm'},u.name),h('div',{class:'pv'},'@'+u.u)))));if(!res.children.length)res.append(h('div',{class:'empty'},'Никого не нашли'))};send({t:'search',q})},220);\n  };\n  return h('div',{style:'width:100%'},inp,res);\n}\nfunction createGroupModal(){\n  const sel=[],name=h('input',{placeholder:'Название группы',maxlength:40}),chips=h('div',{class:'chips'});\n  const draw=()=>{chips.textContent='';sel.forEach(u=>chips.append(h('span',{class:'chip',title:'Убрать',onclick:()=>{sel.splice(sel.indexOf(u),1);draw()}},u.name+' ×')))};\n  const pk=picker(u=>{sel.push(u);draw()},()=>sel.map(u=>K(u.u)));\n  const o=modalC('wide',h('h3',null,'Новая группа'),name,h('div',{class:'lbl'},'Участники (можно добавить позже)'),chips,pk,\n    h('div',{class:'row2'},h('button',{class:'btn',onclick:()=>{if(!name.value.trim())return toast('Введи название группы');S.pendingGroup=true;send({t:'group-create',name:name.value,members:sel.map(u=>K(u.u))});o.remove()}},'Создать'),h('button',{class:'btn2',onclick:()=>o.remove()},'Отмена')));\n  name.focus();\n}\nfunction groupModal(id){\n  const o=modalC('wide'),box=o.firstChild;\n  const render=()=>{\n    const g=S.groups[id];if(!g){o.remove();return}\n    const me=meK(),mine=g.owner===me;box.textContent='';\n    const fi=h('input',{type:'file',accept:'image/*',hidden:true,onchange:async e=>{const f=e.target.files[0];if(!f)return;try{send({t:'group-update',id,avatar:await cropUpload(f)});toast('Фото обновлено')}catch(er){toast('Не удалось загрузить фото')}}});\n    const nm=h('input',{value:g.name,maxlength:40,disabled:!mine});\n    box.append(h('div',{style:'align-self:center'+(mine?';cursor:pointer':''),title:mine?'Сменить фото':'',onclick:()=>mine&&fi.click()},av(E(id),96)),fi,nm);\n    if(mine)box.append(h('button',{class:'btn2',onclick:()=>{send({t:'group-update',id,name:nm.value});toast('Сохранено')}},'Сохранить название'));\n    if(mine&&g.avatar)box.append(h('button',{class:'btn2',onclick:()=>send({t:'group-update',id,avatar:''})},'Убрать фото'));\n    box.append(h('div',{class:'sec'},g.members.length+' '+plural(g.members.length,['участник','участника','участников'])));\n    g.members.forEach(k=>{const u=U(k);box.append(h('div',{class:'it',onclick:()=>{if(k!==me){o.remove();openChat(k)}}},av(u,38,true),\n      h('div',{class:'im'},h('b',{class:'nm'},u.name+(k===me?' (вы)':'')),h('div',{class:'pv'},'@'+u.u+(k===g.owner?' · владелец':''))),\n      mine&&k!==me?h('button',{class:'ib',title:'Удалить из группы',onclick:e=>{e.stopPropagation();send({t:'group-remove',id,user:k})}},ic('trash')):null))});\n    if(mine)box.append(h('div',{class:'sec'},'Добавить участников'),picker(u=>send({t:'group-add',id,users:[K(u.u)]}),()=>g.members));\n    box.append(h('button',{class:'btn2 bad',onclick:()=>{if(confirm('Выйти из группы «'+g.name+'»?')){send({t:'group-leave',id});o.remove()}}},'Выйти из группы'));\n  };\n  S.gmodal={id,o,render};render();\n}\nasync function devSelects(box){\n  box.textContent='';\n  if(!navigator.mediaDevices||!navigator.mediaDevices.enumerateDevices){box.append(h('div',{class:'lbl'},'Список устройств недоступен (нужен https)'));return}\n  const devs=await navigator.mediaDevices.enumerateDevices(),ins=devs.filter(d=>d.kind==='audioinput'),outs=devs.filter(d=>d.kind==='audiooutput');\n  if(ins.length&&ins.every(d=>!d.label)){box.append(h('button',{class:'btn2',onclick:async()=>{try{(await navigator.mediaDevices.getUserMedia({audio:true})).getTracks().forEach(t=>t.stop())}catch(e){toast('Нет доступа к микрофону')}devSelects(box)}},'Показать мои микрофоны и динамики'));return}\n  const sel=(list,cur,fn)=>{const s=h('select',{onchange:e=>fn(e.target.value)},h('option',{value:''},'По умолчанию'),list.map((d,i)=>h('option',{value:d.deviceId},d.label||('Устройство '+(i+1)))));s.value=cur;if(s.value!==cur)s.value='';return s};\n  box.append(h('div',{class:'lbl'},'Микрофон'),sel(ins,ST.mic,v=>{ST.mic=v;saveST()}));\n  if(HTMLMediaElement.prototype.setSinkId)box.append(h('div',{class:'lbl'},'Динамики / наушники'),sel(outs,ST.spk,v=>{ST.spk=v;saveST();applySink()}));\n}\nfunction settingsModal(){\n  const u=S.me,o=modalC('wide'),box=o.firstChild;\n  const fi=h('input',{type:'file',accept:'image/*',hidden:true,onchange:async e=>{const f=e.target.files[0];if(!f)return;try{send({t:'profile',avatar:await cropUpload(f)});o.remove();toast('Фото обновлено')}catch(er){toast('Не удалось загрузить фото')}}});\n  const nm=h('input',{value:u.name,maxlength:40,placeholder:'Имя'}),bio=h('input',{value:u.bio,maxlength:140,placeholder:'О себе'});\n  const mg=h('div',{class:'gtiles'});S.gwait={u:meK(),box:mg,o};send({t:'gifts',u:meK()});\n  const sw=h('div',{class:'sws'});\n  const drawSw=()=>{sw.textContent='';Object.keys(PAL).forEach(k=>sw.append(h('button',{type:'button',class:'sw'+(ST.accent===k?' on':''),style:'background:'+PAL[k].v.acc,title:PAL[k].n,'aria-label':PAL[k].n,onclick:()=>{ST.accent=k;saveST();applyST();drawSw()}})))};drawSw();\n  const dev=h('div',{style:'display:flex;flex-direction:column;gap:8px'});devSelects(dev);\n  const op=h('input',{type:'password',placeholder:'Старый пароль',autocomplete:'current-password'}),np=h('input',{type:'password',placeholder:'Новый пароль (от 6 символов)',autocomplete:'new-password'});\n  box.append(\n    h('h3',null,'Настройки'),\n    h('div',{style:'align-self:center;cursor:pointer',title:'Сменить фото',onclick:()=>fi.click()},av(u,96)),fi,\n    h('div',{style:'color:var(--acc2);text-align:center'},'@'+u.u),nm,bio,\n    h('div',{class:'row2'},h('button',{class:'btn',onclick:()=>{send({t:'profile',name:nm.value,bio:bio.value});toast('Сохранено')}},'Сохранить профиль'),u.avatar?h('button',{class:'btn2',onclick:()=>{send({t:'profile',avatar:''});o.remove()}},'Убрать фото'):null),\n    h('div',{class:'sec'},'Мои подарки'),mg,\n    h('div',{class:'sec'},'Оформление'),\n    h('div',{class:'lbl'},'Цвет'),sw,\n    h('div',{class:'lbl'},'Размер текста'),seg([[13,'Мелкий'],[15,'Обычный'],[17,'Крупный']],()=>ST.fs,v=>{ST.fs=v;saveST();applyST()}),\n    h('div',{class:'lbl'},'Фон чата'),seg([['grad','Градиент'],['flat','Ровный'],['dots','Точки']],()=>ST.bg,v=>{ST.bg=v;saveST();applyST()}),\n    h('div',{class:'sec'},'Уведомления'),\n    tog('Звук новых сообщений',()=>ST.sound,v=>{ST.sound=v;saveST()}),\n    tog('Уведомления в системе',()=>ST.notif,v=>{ST.notif=v;saveST();if(v&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission()}),\n    h('div',{class:'sec'},'Ввод'),\n    tog('Enter отправляет сообщение',()=>ST.enter,v=>{ST.enter=v;saveST()}),\n    h('div',{class:'sec'},'Звонки'),dev,\n    h('div',{class:'sec'},'Безопасность'),op,np,\n    h('button',{class:'btn2',onclick:()=>{if(!op.value||!np.value)return toast('Заполни оба поля');send({t:'passwd',old:op.value,np:np.value});op.value=np.value=''}},'Сменить пароль'),\n    h('button',{class:'btn2 bad',onclick:()=>send({t:'logout'})},'Выйти из аккаунта'),\n    h('button',{class:'btn2',onclick:()=>o.remove()},'Закрыть'));\n}\n\n/* ---------- уведомления и звуки ---------- */\nlet AC;function actx(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}\nfunction beep(f,d,v){try{const a=actx(),o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(a.destination);const t=a.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.05)}catch(e){}}\nlet toneT=null;\nfunction tone(kind){stopTone();const p=kind==='in'?()=>{beep(660,.25,.18);setTimeout(()=>beep(880,.35,.18),280)}:()=>beep(440,.8,.1);p();toneT=setInterval(p,kind==='in'?1800:3200)}\nfunction stopTone(){clearInterval(toneT);toneT=null}\nfunction notifyMsg(m,peer){\n  if(ST.sound)beep(900,.12);\n  if(ST.notif&&document.hidden&&'Notification' in window&&Notification.permission==='granted'){\n    try{const g=isG(peer),n=new Notification(E(peer).name,{body:(g?U(m.from).name+': ':'')+preview(m).replace(/^Вы: /,'').replace(/^[^:]+: /,g?'':'$&'),tag:'m'+peer});n.onclick=()=>{focus();openChat(peer);n.close()}}catch(e){}\n  }\n}\n\n/* ---------- звонки (WebRTC) ---------- */\nlet C=null;\nconst RTC_CFG={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};\nasync function getMic(){\n  if(!navigator.mediaDevices){toast('Звонки работают только по https или на localhost');return null}\n  const audio={echoCancellation:true,noiseSuppression:true,autoGainControl:true};if(ST.mic)audio.deviceId={exact:ST.mic};\n  try{return await navigator.mediaDevices.getUserMedia({audio})}\n  catch(e){\n    if(ST.mic){delete audio.deviceId;try{return await navigator.mediaDevices.getUserMedia({audio})}catch(x){}}\n    toast('Нет доступа к микрофону. Разреши его в настройках браузера.');return null}\n}\nfunction applySink(){const a=$('#ra');if(ST.spk&&a.setSinkId)a.setSinkId(ST.spk).catch(()=>{})}\n$('#call').addEventListener('click',()=>{const a=$('#ra');if(a.srcObject&&a.paused)a.play().catch(()=>{})});\nfunction newCall(peer,role){return{peer,role,state:'calling',mic:true,vid:'none',rst:{mic:true,vid:'none'},ice:[],timers:[],sec:0}}\nasync function startCall(peer){\n  if(C)return toast('Ты уже в звонке');\n  if(!S.ready)return toast('Нет соединения');\n  actx();const st=await getMic();if(!st)return;\n  C=newCall(peer,'caller');C.local=st;\n  send({t:'call',to:peer});tone('out');renderCall();\n}\nfunction onCallIn(m){\n  setUser(m.user);\n  if(C){return}\n  C=newCall(K(m.from),'callee');C.state='ringing';tone('in');renderCall();\n  if(document.hidden&&'Notification' in window&&Notification.permission==='granted'){try{new Notification('Входящий звонок',{body:m.user.name,tag:'call',requireInteraction:true})}catch(e){}}\n}\nasync function acceptCall(){\n  if(!C||C.state!=='ringing')return;\n  stopTone();actx();\n  const st=await getMic();if(!st){send({t:'call-reject'});cleanupCall();return}\n  C.local=st;C.state='connecting';mkPC();send({t:'call-accept'});renderCall();\n}\nfunction rejectCall(){send({t:'call-reject'});cleanupCall()}\nfunction hangup(){send({t:'call-end'});cleanupCall()}\nasync function onCallAccepted(){\n  if(!C||C.role!=='caller')return;\n  stopTone();C.state='connecting';mkPC();renderCall();\n  try{const o=await C.pc.createOffer();await C.pc.setLocalDescription(o);send({t:'rtc',data:{sdp:C.pc.localDescription}})}catch(e){console.error(e)}\n}\nfunction mkPC(){\n  const pc=C.pc=new RTCPeerConnection(RTC_CFG);\n  C.rs=new MediaStream();C.vs=new MediaStream();\n  pc.onicecandidate=e=>{if(e.candidate)send({t:'rtc',data:{ice:e.candidate}})};\n  pc.ontrack=e=>{\n    if(e.track.kind==='audio'){C.rs.addTrack(e.track);const ra=$('#ra');ra.srcObject=C.rs;applySink();ra.play().catch(()=>toast('Нажми на экран, чтобы включить звук'));watch(new MediaStream([e.track]),'peer')}\n    else{C.vs.addTrack(e.track);const v=$('#rv');v.srcObject=C.vs;v.play().catch(()=>{})}\n  };\n  pc.onconnectionstatechange=()=>{\n    if(!C)return;const s=pc.connectionState;\n    if(s==='connected'&&C.state!=='connected'){C.state='connected';C.t0=Date.now();stopTone();sendState();\n      C.timers.push(setInterval(()=>{C.sec=Math.round((Date.now()-C.t0)/1000);$('#cs').textContent=fmtDur(C.sec)},1000));renderCall()}\n    else if(s==='failed'){C.state='failed';renderCall()}\n  };\n  C.local.getAudioTracks().forEach(t=>pc.addTrack(t,C.local));\n  if(C.role==='caller')C.vt=pc.addTransceiver('video',{direction:'sendrecv'});\n  watch(C.local,'me');\n}\nasync function onRtc(d){\n  if(!C||!C.pc)return;const pc=C.pc;\n  try{\n    if(d.sdp){\n      await pc.setRemoteDescription(d.sdp);\n      if(d.sdp.type==='offer'){\n        const vt=pc.getTransceivers().find(t=>t.receiver.track.kind==='video');\n        if(vt){vt.direction='sendrecv';C.vt=vt}\n        const a=await pc.createAnswer();await pc.setLocalDescription(a);send({t:'rtc',data:{sdp:pc.localDescription}});\n      }\n      for(const c of C.ice.splice(0))await pc.addIceCandidate(c).catch(()=>{});\n    }else if(d.ice){if(pc.remoteDescription)await pc.addIceCandidate(d.ice).catch(()=>{});else C.ice.push(d.ice)}\n    else if(d.state){C.rst=d.state;renderCall()}\n  }catch(e){console.error(e)}\n}\nfunction sendState(){if(C)send({t:'rtc',data:{state:{mic:C.mic,vid:C.vid}}})}\nfunction toggleMic(){if(!C||!C.local)return;C.mic=!C.mic;C.local.getAudioTracks().forEach(t=>t.enabled=C.mic);sendState();renderCall()}\nfunction stopVideo(){if(C&&C.vstream){C.vstream.getTracks().forEach(t=>{t.onended=null;t.stop()});C.vstream=null}}\nasync function setVideo(kind){\n  if(!C||!C.vt||C.state!=='connected')return;\n  const same=C.vid===kind;stopVideo();\n  if(kind==='none'||same){try{await C.vt.sender.replaceTrack(null)}catch(e){}C.vid='none';sendState();renderCall();return}\n  let st;\n  try{st=kind==='cam'?await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720}}}):await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:30}},audio:false})}\n  catch(e){if(C&&C.vid!=='none'){C.vid='none';try{await C.vt.sender.replaceTrack(null)}catch(x){}sendState();renderCall()}return toast(kind==='cam'?'Нет доступа к камере':'Показ экрана отменён')}\n  if(!C){st.getTracks().forEach(t=>t.stop());return}\n  const tr=st.getVideoTracks()[0];C.vstream=st;\n  await C.vt.sender.replaceTrack(tr);\n  tr.onended=()=>{if(C&&C.vstream===st)setVideo('none')};\n  C.vid=kind;sendState();renderCall();\n}\nfunction watch(stream,who){\n  try{\n    const a=actx(),src=a.createMediaStreamSource(stream),an=a.createAnalyser();an.fftSize=512;src.connect(an);const buf=new Uint8Array(an.fftSize);\n    const id=setInterval(()=>{if(!C)return;an.getByteTimeDomainData(buf);let s=0;for(const v of buf){const x=(v-128)/128;s+=x*x}\n      const on=Math.sqrt(s/buf.length)>.035&&(who==='peer'?C.rst.mic!==false:C.mic);const t=$('#tile-'+who);if(t)t.classList.toggle('speak',on)},100);\n    C.timers.push(id);\n  }catch(e){}\n}\nfunction cleanupCall(){\n  stopTone();stopVideo();\n  if(C){C.timers.forEach(clearInterval);if(C.local)C.local.getTracks().forEach(t=>t.stop());if(C.pc){C.pc.onconnectionstatechange=null;C.pc.close()}}\n  C=null;$('#ra').srcObject=null;$('#rv').srcObject=null;$('#lv').srcObject=null;\n  $('#tile-peer').classList.remove('speak');$('#tile-me').classList.remove('speak');renderCall();\n}\nfunction onCallEnd(m){\n  const was=C;if(!was)return;\n  const msg={rejected:'Звонок отклонён',busy:'Абонент занят',offline:'Абонент не в сети',dropped:'Связь прервалась',cancelled:'Звонок отменён',ended:'Звонок завершён'}[m.reason];\n  cleanupCall();if(msg)toast(msg);\n}\nfunction cb(icon,cls,fn,title){return h('button',{class:'cb '+(cls||''),onclick:fn,title},ic(icon))}\nfunction renderCall(){\n  const L=$('#call');\n  if(!C){L.hidden=true;return}\n  L.hidden=false;\n  const u=U(C.peer),rs=C.rst,live=C.state==='connecting'||C.state==='connected'||C.state==='failed';\n  $('#cn').textContent=u.name;\n  $('#cs').textContent={calling:'Вызываем…',ringing:'Входящий звонок',connecting:'Подключение…',connected:fmtDur(C.sec),failed:'Связь потеряна'}[C.state];\n  const rv=rs.vid!=='none';\n  $('#stage').className='stage'+(live?'':' solo')+(rv?' big':'');\n  $('#tile-peer').classList.toggle('hv',rv);\n  const pav=$('#pav');pav.textContent='';pav.append(av(u,128));\n  $('#pwho').textContent='';if(rs.mic===false)$('#pwho').append(ic('micoff'));$('#pwho').append(u.name+(rs.vid==='screen'?' · экран':''));\n  const lv=C.vid!=='none';\n  $('#tile-me').classList.toggle('hv',lv);$('#tile-me').classList.toggle('scr',C.vid==='screen');\n  $('#lv').srcObject=lv&&C.vstream?C.vstream:null;\n  const mav=$('#mav');mav.textContent='';mav.append(av(S.me,128));\n  $('#mwho').textContent='';if(!C.mic)$('#mwho').append(ic('micoff'));$('#mwho').append('Вы'+(C.vid==='screen'?' · экран':''));\n  const bar=$('#cbar');bar.textContent='';\n  if(C.state==='ringing')bar.append(cb('phone','ok',acceptCall,'Принять'),cb('phone','end',rejectCall,'Отклонить'));\n  else if(C.state==='calling'||C.state==='connecting')bar.append(cb('phone','end',hangup,'Завершить'));\n  else{\n    bar.append(cb(C.mic?'mic':'micoff',C.mic?'':'off',toggleMic,C.mic?'Выключить микрофон':'Включить микрофон'),\n      cb(C.vid==='cam'?'cam':'camoff',C.vid==='cam'?'act':'',()=>setVideo('cam'),'Камера'));\n    if(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&!/Android|iPhone|iPad/.test(navigator.userAgent))bar.append(cb('screen',C.vid==='screen'?'act':'',()=>setVideo('screen'),C.vid==='screen'?'Остановить показ экрана':'Показать экран'));\n    bar.append(cb('phone','end',hangup,'Завершить'));\n  }\n}\n\n/* ---------- старт ---------- */\nconnect();\n</script>\n</body>\n</html>\n";

/* ---------- база (JSON-файл) ---------- */
let db = { users: {}, tokens: {}, messages: [], files: {}, groups: {}, gread: {}, gifts: {}, supply: {}, uniqn: {}, seq: 1 };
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
  return { u: u.username, name: u.name || u.username, bio: u.bio || '', avatar: u.avatar || '', online: isOnline(u.key), seen: u.seen || 0, g: u.gtop || [], gc: u.gcount || 0 };
}
function toUser(key, obj) {
  for (const c of online.get(key) || []) c.send(obj);
}
function broadcast(obj) {
  for (const set of online.values()) for (const c of set) if (c.user) c.send(obj);
}
const dkey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
const isG = k => typeof k === 'string' && k.startsWith('g:');
function gpub(g) {
  return { id: g.id, name: g.name, avatar: g.avatar || '', owner: g.owner, members: g.members, users: g.members.map(k => db.users[k]).filter(Boolean).map(pub) };
}
function recips(m) {
  if (isG(m.to)) { const g = db.groups[m.to]; return g ? g.members : []; }
  return m.from === m.to ? [m.from] : [m.from, m.to];
}
const emit = (m, obj) => { for (const k of recips(m)) toUser(k, obj); };

/* ---------- звёзды и подарки ---------- */
const UP_FEE = 25, TR_FEE = 25, CONV = 0.85, UCAP_DEFAULT = 5000;
const CATALOG = [
  { id: 'bear', emoji: '🧸', name: 'Мишка', price: 15, supply: 0, anim: 'float' },
  { id: 'heart', emoji: '💝', name: 'Сердце', price: 15, supply: 0, anim: 'pulse' },
  { id: 'rose', emoji: '🌹', name: 'Роза', price: 25, supply: 0, anim: 'sway' },
  { id: 'box', emoji: '🎁', name: 'Подарок', price: 25, supply: 0, anim: 'bounce' },
  { id: 'cake', emoji: '🎂', name: 'Торт', price: 50, supply: 0, anim: 'float' },
  { id: 'bouquet', emoji: '💐', name: 'Букет', price: 50, supply: 0, anim: 'sway' },
  { id: 'rocket', emoji: '🚀', name: 'Ракета', price: 50, supply: 0, anim: 'bounce' },
  { id: 'champ', emoji: '🍾', name: 'Шампанское', price: 50, supply: 0, anim: 'wiggle' },
  { id: 'trophy', emoji: '🏆', name: 'Кубок', price: 100, supply: 0, anim: 'pulse' },
  { id: 'ring', emoji: '💍', name: 'Кольцо', price: 100, supply: 0, anim: 'spin' },
  { id: 'diamond', emoji: '💎', name: 'Алмаз', price: 100, supply: 0, anim: 'spin' },
  { id: 'tree', emoji: '🎄', name: 'Ёлка', price: 75, supply: 5000, anim: 'sway' },
  { id: 'moon', emoji: '🌙', name: 'Луна', price: 120, supply: 2500, anim: 'float' },
  { id: 'fire', emoji: '❤️‍🔥', name: 'Огненное сердце', price: 150, supply: 3000, anim: 'pulse' },
  { id: 'ufo', emoji: '🛸', name: 'НЛО', price: 200, supply: 1500, anim: 'wiggle' },
  { id: 'crown', emoji: '👑', name: 'Корона', price: 250, supply: 1000, anim: 'bounce' },
  { id: 'unicorn', emoji: '🦄', name: 'Единорог', price: 300, supply: 800, anim: 'float' },
  { id: 'dragon', emoji: '🐉', name: 'Дракон', price: 500, supply: 500, anim: 'wiggle' },
  { id: 'star', emoji: '🌟', name: 'Звезда', price: 1000, supply: 100, anim: 'spin' }
];
const gdef = id => CATALOG.find(d => d.id === id);
const MODELS = [
  { n: 'Классический', w: 400, f: '' }, { n: 'Золотой', w: 150, f: 'sepia(1) saturate(3.5) hue-rotate(-10deg) brightness(1.1)' },
  { n: 'Кристальный', w: 120, f: 'hue-rotate(160deg) saturate(1.6) brightness(1.2)' }, { n: 'Неоновый', w: 100, f: 'saturate(3) hue-rotate(280deg) brightness(1.15)' },
  { n: 'Призрачный', w: 80, f: 'grayscale(1) brightness(1.5) opacity(.85)' }, { n: 'Лавовый', w: 70, f: 'sepia(1) saturate(5) hue-rotate(-35deg)' },
  { n: 'Ледяной', w: 50, f: 'hue-rotate(185deg) saturate(1.2) brightness(1.3)' }, { n: 'Радужный', w: 20, f: 'rainbow' },
  { n: 'Космический', w: 10, f: 'invert(1) hue-rotate(200deg)' }];
const BACKS = [
  { n: 'Лазурный', w: 220, c: ['#1e3a8a', '#0ea5e9'] }, { n: 'Закат', w: 180, c: ['#9d174d', '#f97316'] }, { n: 'Изумруд', w: 160, c: ['#064e3b', '#10b981'] },
  { n: 'Лаванда', w: 140, c: ['#4c1d95', '#a78bfa'] }, { n: 'Полночь', w: 120, c: ['#0f172a', '#4338ca'] }, { n: 'Рубин', w: 90, c: ['#7f1d1d', '#ef4444'] },
  { n: 'Мята', w: 50, c: ['#134e4a', '#5eead4'] }, { n: 'Мидас', w: 30, c: ['#78350f', '#fbbf24'] }, { n: 'Аврора', w: 10, c: ['#065f46', '#c026d3'] }];
const PATS = [
  { n: 'Искры', w: 250, s: '✦' }, { n: 'Снежинки', w: 200, s: '❄' }, { n: 'Сердца', w: 160, s: '♥' }, { n: 'Клевер', w: 130, s: '☘' },
  { n: 'Звёзды', w: 110, s: '★' }, { n: 'Луны', w: 80, s: '☾' }, { n: 'Молнии', w: 50, s: '⚡' }, { n: 'Цветы', w: 20, s: '✿' }];
function roll(list) {
  let r = Math.random() * 1000, i = 0;
  for (; i < list.length - 1; i++) { r -= list[i].w; if (r < 0) break; }
  const x = list[i];
  return { ...x, r: x.w / 10 };
}
function bal(u) { if (u.stars === undefined) { u.stars = 500; txAdd(u, 'Приветственный бонус', 500); } return u.stars; }
function txAdd(u, text, amt) { u.tx = u.tx || []; u.tx.unshift({ t: now(), text, amt }); if (u.tx.length > 40) u.tx.length = 40; }
function spend(u, n, text) { if (bal(u) < n) return false; u.stars -= n; txAdd(u, text, -n); return true; }
function earn(u, n, text) { bal(u); u.stars += n; txAdd(u, text, n); }
function starsTo(k) { const x = db.users[k]; if (x) toUser(k, { t: 'stars', stars: bal(x), tx: x.tx || [], bonusAt: x.bonusAt || 0 }); }
function giftFull(g) {
  const d = gdef(g.kind) || { emoji: '🎁', name: 'Подарок', anim: 'float', supply: 0 };
  return { id: g.id, kind: g.kind, emoji: d.emoji, name: d.name, anim: d.anim, price: g.price, from: g.from, owner: g.owner, t: g.t, text: g.text, anon: g.anon, hidden: g.hidden, pin: g.pin, gone: g.gone, conv: g.conv, uniq: g.uniq, cap: d.supply || UCAP_DEFAULT };
}
function giftMasked(g, viewer) {
  const p = giftFull(g);
  if (viewer !== g.owner && viewer !== g.from) { p.text = ''; if (g.anon) p.from = ''; }
  return p;
}
function ownedGifts(k, all) {
  return Object.values(db.gifts).filter(g => g.owner === k && !g.gone && (all || !g.hidden)).sort((a, b) => (b.pin - a.pin) || (b.t - a.t));
}
function refreshTop(k) {
  const x = db.users[k]; if (!x) return;
  const vis = ownedGifts(k, false);
  x.gtop = vis.slice(0, 3).map(g => (gdef(g.kind) || {}).emoji).filter(Boolean);
  x.gcount = vis.length;
  broadcast({ t: 'presence', user: pub(x) });
}
function reemit(g) { for (const m of db.messages) if (m.gid === g.id) sendMsg(m); save(); }
function giftFeed() {
  return Object.values(db.gifts).filter(g => !g.gone && !g.hidden).sort((a, b) => b.t - a.t).slice(0, 10).map(g => {
    const d = gdef(g.kind) || {}, to = db.users[g.owner], fr = db.users[g.from];
    return { emoji: d.emoji, name: d.name, t: g.t, from: g.anon || !fr ? '' : fr.name, to: to ? to.name : '', uniq: !!g.uniq };
  });
}

/* ---------- сообщения ---------- */
function msgPub(m) {
  if (m.kind === 'gift') { const g = db.gifts[m.gid]; return g ? { ...m, gift: giftFull(g) } : m; }
  if (m.del) return { id: m.id, from: m.from, to: m.to, t: m.t, kind: m.kind, del: true };
  return m;
}
function dialogs(key) {
  const map = new Map();
  for (let i = db.messages.length - 1; i >= 0; i--) {
    const m = db.messages[i];
    let peer;
    if (isG(m.to)) { const g = db.groups[m.to]; if (!g || !g.members.includes(key)) continue; peer = m.to; }
    else { if (m.from !== key && m.to !== key) continue; peer = m.from === key ? m.to : m.from; }
    let d = map.get(peer);
    if (!d) { d = { peer, last: msgPub(m), unread: 0 }; map.set(peer, d); }
    if (m.from !== key && !m.del && m.kind !== 'call' && m.kind !== 'sys') {
      if (isG(peer)) { if (m.id > ((db.gread[peer] || {})[key] || 0)) d.unread++; }
      else if (m.to === key && !m.read) d.unread++;
    }
  }
  return [...map.values()].map(d => isG(d.peer)
    ? { ...d, group: gpub(db.groups[d.peer]) }
    : { ...d, user: db.users[d.peer] ? pub(db.users[d.peer]) : null }).filter(d => d.group || d.user);
}
function addMsg(m) {
  m.id = db.seq++;
  m.t = now();
  db.messages.push(m);
  save();
  return m;
}
function sendMsg(m) { emit(m, { t: 'msg', msg: msgPub(m) }); }
function sysMsg(g, actor, text) { sendMsg(addMsg({ from: actor, to: g.id, kind: 'sys', text })); }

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
      const grp = isG(peer);
      if (grp ? !(db.groups[peer] && db.groups[peer].members.includes(me)) : !db.users[peer]) return;
      const before = o.before || Infinity;
      const list = [];
      for (let i = db.messages.length - 1; i >= 0 && list.length < 50; i--) {
        const m = db.messages[i];
        if (m.id >= before) continue;
        const ok = grp ? m.to === peer : ((m.from === me && m.to === peer) || (m.from === peer && m.to === me));
        if (ok) list.push(msgPub(m));
      }
      list.reverse();
      return c.send({ t: 'history', peer, msgs: list, more: list.length === 50, first: !o.before });
    }
    case 'send': {
      const to = String(o.to || '').toLowerCase();
      const grp = isG(to) ? db.groups[to] : null;
      if (isG(to) ? !(grp && grp.members.includes(me)) : !db.users[to]) return;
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
        if (r && !r.del && (grp ? r.to === to : dkey(r.from, r.to) === dkey(me, to))) m.reply = { id: r.id, from: r.from, kind: r.kind, text: clean(r.text || '', 120) };
      }
      return sendMsg(addMsg(m));
    }
    case 'read': {
      const peer = String(o.peer || '').toLowerCase();
      if (isG(peer)) {
        const g = db.groups[peer];
        if (!g || !g.members.includes(me)) return;
        (db.gread[peer] = db.gread[peer] || {})[me] = db.seq - 1; save();
        return c.send({ t: 'read-ok', peer });
      }
      let ch = false;
      for (const m of db.messages) if (m.from === peer && m.to === me && !m.read) { m.read = true; ch = true; }
      if (ch) { save(); toUser(peer, { t: 'read', by: me }); }
      return c.send({ t: 'read-ok', peer });
    }
    case 'typing': {
      const to = String(o.to || '').toLowerCase();
      if (isG(to)) {
        const g = db.groups[to];
        if (g && g.members.includes(me)) for (const k of g.members) if (k !== me) toUser(k, { t: 'typing', from: me, group: to });
        return;
      }
      return toUser(to, { t: 'typing', from: me });
    }
    case 'delete': {
      const m = db.messages.find(x => x.id === o.id);
      if (!m || m.from !== me || m.del || m.kind === 'sys' || m.kind === 'gift') return;
      m.del = true; m.text = ''; delete m.url; delete m.reactions; delete m.reply;
      save(); emit(m, { t: 'msg', msg: msgPub(m) });
      return;
    }
    case 'edit': {
      const m = db.messages.find(x => x.id === o.id);
      const text = clean(o.text, 4000);
      if (!m || m.from !== me || m.del || m.kind !== 'text' || !text.trim()) return;
      m.text = text; m.edited = true; save();
      emit(m, { t: 'msg', msg: msgPub(m) });
      return;
    }
    case 'react': {
      const m = db.messages.find(x => x.id === o.id);
      if (!m || m.del || m.kind === 'sys' || m.kind === 'call' || m.kind === 'gift' || !recips(m).includes(me)) return;
      m.reactions = m.reactions || {};
      const e = clean(o.e, 8);
      if (!e || m.reactions[me] === e) delete m.reactions[me]; else m.reactions[me] = e;
      if (!Object.keys(m.reactions).length) delete m.reactions;
      save(); emit(m, { t: 'msg', msg: msgPub(m) });
      return;
    }
    /* --- группы --- */
    case 'group-create': {
      const name = clean(o.name, 40).trim();
      if (!name) return;
      const ms = [me];
      for (const x of (Array.isArray(o.members) ? o.members : []).slice(0, 199)) {
        const k = String(x).toLowerCase();
        if (db.users[k] && !ms.includes(k)) ms.push(k);
      }
      const id = 'g:' + rnd(6);
      const g = db.groups[id] = { id, name, avatar: '', owner: me, members: ms, created: now() };
      db.gread[id] = {};
      save();
      for (const k of ms) toUser(k, { t: 'group', group: gpub(g) });
      sysMsg(g, me, u.name + ' создал(а) группу «' + name + '»');
      return;
    }
    case 'group-update': {
      const g = db.groups[String(o.id || '')];
      if (!g || g.owner !== me) return;
      if (o.name != null) {
        const n = clean(o.name, 40).trim();
        if (n && n !== g.name) { g.name = n; sysMsg(g, me, u.name + ' переименовал(а) группу в «' + n + '»'); }
      }
      if (o.avatar != null) {
        if (o.avatar === '') g.avatar = '';
        else { const f = db.files[String(o.avatar)]; if (f && f.owner === me && /^image\//.test(f.mime)) g.avatar = '/f/' + o.avatar; }
      }
      save();
      for (const k of g.members) toUser(k, { t: 'group', group: gpub(g) });
      return;
    }
    case 'group-add': {
      const g = db.groups[String(o.id || '')];
      if (!g || g.owner !== me) return;
      const added = [];
      for (const x of (Array.isArray(o.users) ? o.users : []).slice(0, 50)) {
        const k = String(x).toLowerCase();
        if (db.users[k] && !g.members.includes(k) && g.members.length < 200) { g.members.push(k); added.push(k); (db.gread[g.id] = db.gread[g.id] || {})[k] = db.seq - 1; }
      }
      if (!added.length) return;
      save();
      for (const k of g.members) toUser(k, { t: 'group', group: gpub(g) });
      sysMsg(g, me, u.name + ' добавил(а): ' + added.map(k => db.users[k].name).join(', '));
      return;
    }
    case 'group-remove': {
      const g = db.groups[String(o.id || '')], k = String(o.user || '').toLowerCase();
      if (!g || g.owner !== me || k === me || !g.members.includes(k)) return;
      g.members = g.members.filter(x => x !== k);
      if (db.gread[g.id]) delete db.gread[g.id][k];
      save();
      toUser(k, { t: 'group-gone', id: g.id });
      for (const x of g.members) toUser(x, { t: 'group', group: gpub(g) });
      sysMsg(g, me, db.users[k].name + ' удалён(а) из группы');
      return;
    }
    case 'group-leave': {
      const g = db.groups[String(o.id || '')];
      if (!g || !g.members.includes(me)) return;
      g.members = g.members.filter(x => x !== me);
      if (db.gread[g.id]) delete db.gread[g.id][me];
      toUser(me, { t: 'group-gone', id: g.id });
      if (!g.members.length) {
        delete db.groups[g.id]; delete db.gread[g.id];
        db.messages = db.messages.filter(m => m.to !== g.id);
        save(); return;
      }
      if (g.owner === me) g.owner = g.members[0];
      save();
      for (const x of g.members) toUser(x, { t: 'group', group: gpub(g) });
      sysMsg(g, me, u.name + ' вышел(а) из группы');
      return;
    }
    case 'passwd': {
      if (!checkPass(String(o.old || ''), u.pass)) return c.send({ t: 'passwd', ok: false, err: 'Старый пароль неверный' });
      const np = String(o.np || '');
      if (np.length < 6) return c.send({ t: 'passwd', ok: false, err: 'Новый пароль — минимум 6 символов' });
      u.pass = hashPass(np);
      for (const t in db.tokens) if (db.tokens[t] === me && t !== c.token) delete db.tokens[t];
      save();
      return c.send({ t: 'passwd', ok: true });
    }
    /* --- звёзды и подарки --- */
    case 'stars': return starsTo(me);
    case 'bonus': {
      const left = (u.bonusAt || 0) + 864e5 - now();
      if (left > 0) return c.send({ t: 'err', err: 'Бонус будет доступен через ' + Math.ceil(left / 36e5) + ' ч' });
      u.bonusAt = now(); earn(u, 100, 'Ежедневный бонус'); save(); return starsTo(me);
    }
    case 'shop':
      return c.send({ t: 'shop', items: CATALOG.map(d => ({ ...d, left: d.supply ? Math.max(0, d.supply - (db.supply[d.id] || 0)) : null })), stars: bal(u), feed: giftFeed() });
    case 'gifts': {
      const k = String(o.u || '').toLowerCase();
      if (!db.users[k]) return;
      return c.send({ t: 'gifts', u: k, list: ownedGifts(k, k === me).map(g => giftMasked(g, me)) });
    }
    case 'gift-send': {
      const to = String(o.to || '').toLowerCase(), d = gdef(String(o.gid || ''));
      if (!db.users[to] || isG(to) || !d) return;
      if (d.supply && (db.supply[d.id] || 0) >= d.supply) return c.send({ t: 'err', err: 'Этот подарок закончился' });
      if (!spend(u, d.price, 'Подарок «' + d.name + '» для ' + db.users[to].name)) return c.send({ t: 'err', err: 'Не хватает звёзд' });
      db.supply[d.id] = (db.supply[d.id] || 0) + 1;
      const id = rnd(6);
      db.gifts[id] = { id, kind: d.id, from: me, owner: to, price: d.price, t: now(), text: clean(o.text, 120).trim(), anon: !!o.anon, hidden: false, pin: false, uniq: null, gone: false };
      refreshTop(to);
      sendMsg(addMsg({ from: me, to, kind: 'gift', gid: id, text: '' }));
      starsTo(me); save();
      return;
    }
    case 'gift-hide': {
      const g = db.gifts[String(o.id || '')];
      if (!g || g.owner !== me || g.gone) return;
      g.hidden = !!o.hidden; if (g.hidden) g.pin = false;
      refreshTop(me); reemit(g); return;
    }
    case 'gift-pin': {
      const g = db.gifts[String(o.id || '')];
      if (!g || g.owner !== me || g.gone || g.hidden) return;
      if (o.pin && ownedGifts(me, true).filter(x => x.pin).length >= 6) return c.send({ t: 'err', err: 'Можно закрепить не больше 6 подарков' });
      g.pin = !!o.pin; refreshTop(me); reemit(g); return;
    }
    case 'gift-convert': {
      const g = db.gifts[String(o.id || '')];
      if (!g || g.owner !== me || g.gone || g.uniq) return;
      g.conv = Math.floor(g.price * CONV); g.gone = true; g.pin = false;
      earn(u, g.conv, 'Конвертация подарка «' + (gdef(g.kind) || {}).name + '»');
      refreshTop(me); reemit(g); starsTo(me); return;
    }
    case 'gift-upgrade': {
      const g = db.gifts[String(o.id || '')], d = g && gdef(g.kind);
      if (!g || !d || g.owner !== me || g.gone || g.uniq) return;
      const cap = d.supply || UCAP_DEFAULT;
      if ((db.uniqn[d.id] || 0) >= cap) return c.send({ t: 'err', err: 'Все улучшения этого подарка уже сделаны' });
      if (!spend(u, UP_FEE, 'Улучшение подарка «' + d.name + '»')) return c.send({ t: 'err', err: 'Не хватает звёзд' });
      const num = db.uniqn[d.id] = (db.uniqn[d.id] || 0) + 1;
      const mo = roll(MODELS), bg = roll(BACKS), pt = roll(PATS);
      g.uniq = { num, model: { n: mo.n, r: mo.r, f: mo.f }, bg: { n: bg.n, r: bg.r, c: bg.c }, pat: { n: pt.n, r: pt.r, s: pt.s } };
      refreshTop(me); reemit(g); starsTo(me); return;
    }
    case 'gift-transfer': {
      const g = db.gifts[String(o.id || '')], to = String(o.to || '').toLowerCase();
      if (!g || g.owner !== me || g.gone || !g.uniq || !db.users[to] || to === me || isG(to)) return;
      if (!spend(u, TR_FEE, 'Передача подарка → ' + db.users[to].name)) return c.send({ t: 'err', err: 'Не хватает звёзд' });
      g.owner = to; g.hidden = false; g.pin = false;
      refreshTop(me); refreshTop(to);
      reemit(g);
      sendMsg(addMsg({ from: me, to, kind: 'gift', gid: g.id, text: '' }));
      starsTo(me); return;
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
  c.send({ t: 'auth', ok: true, token, me: pub(u), stars: bal(u), dialogs: dialogs(key) });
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
