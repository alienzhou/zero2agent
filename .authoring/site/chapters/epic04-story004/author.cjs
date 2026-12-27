// Editable E04-S004 diagrams. Facts are traceable through sources.md.
// Every page chooses a visual form for its teaching task; no generic card stack.
const fs = require('node:fs');
const C = {ink:'#202622',paper:'#F4F1EA',muted:'#596057',line:'#C9CDC2',white:'#FFFEF9',soft:'#E7EADF',green:'#28614D',greenBg:'#E0EBDF',red:'#B53830',redBg:'#F2DED7',amber:'#896016',amberBg:'#F0E5C9'};
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const t = (x,y,s,size=32,color=C.ink,weight=400,anchor='start',mono=false) => `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" ${mono?'class="mono"':''}>${esc(s)}</text>`;
const ls = (x,y,ss,size=30,color=C.ink,gap=48) => ss.map((s,i)=>t(x,y+i*gap,s,size,color)).join('');
const rect = (x,y,w,h,fill=C.white,stroke='none',radius=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const path = (d,tone='ink',arrow=false,dash=false) => `<path d="${d}" fill="none" stroke="${C[tone]}" stroke-width="3" stroke-linecap="round" ${arrow?`marker-end="url(#${tone})"`:''} ${dash?'stroke-dasharray="9 8"':''}/>`;
const dot = (x,y,r=7,tone='ink') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C[tone]}"/>`;
const rule = (y,x=0,w=952) => path(`M${x} ${y}h${w}`,'line');
const tag = (x,y,w,s,tone='ink') => rect(x,y,w,48,C[tone+'Bg']||C.soft)+t(x+15,y+33,s,26,C[tone],650);
const consoleBox = (x,y,w,h,title,rows,size=29) => rect(x,y,w,h,C.ink,'none',10)+t(x+24,y+43,title,25,'#AEBFAF',500)+path(`M${x+24} ${y+62}h${w-48}`,'muted')+rows.map((s,i)=>t(x+24,y+108+i*49,s,size,C.paper,400,'start',true)).join('');
const file = (x,y,w,h,title,rows,tone='green') => `<path d="M${x} ${y}h${w-44}l44 44v${h-44}h-${w}Z" fill="${C.white}" stroke="${C[tone]}" stroke-width="3"/><path d="M${x+w-44} ${y}v44h44" fill="none" stroke="${C[tone]}" stroke-width="2"/>`+t(x+22,y+87,title,30,C[tone],700)+ls(x+22,y+149,rows,29,C.ink,45);
const svg = (label,body,h=680) => `<svg class="diagram" viewBox="0 0 952 ${h}" width="952" height="${h}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title><defs>${['ink','green','red','amber'].map(k=>`<marker id="${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${C[k]}"/></marker>`).join('')}</defs>${body}</svg>`;
const pages=[];
// Keep existing URLs stable; visible page numbers follow the current reading order.
const pageFiles={"cover":"01-cover.html","incident":"02-incident.html","timeline":"04-timeline.html","states":"05-states.html","before":"06-before.html","receipt":"07-receipt.html","batch":"09-batch.html","files":"10-files.html","shell":"11-shell.html","permissions":"12-permissions.html","guards":"13-guards.html","interface":"14-interface.html","storage":"16-storage.html","practice":"17-practice.html"};
const page=(slug,section,title,deck,body,note,sources,layout='')=>pages.push({file:pageFiles[slug],section,title,deck,body,note,sources,layout});

page('cover','中断后的安全续跑','程序中断后，安全接着做','E04-S004 · 恢复执行记录，核对效果，再继续任务。',svg('先写入第一个文件，崩溃后恢复回执，再完成第二个文件的教学示意',
file(0,20,410,244,'first.json',['已经写入','回执已保存'],'green')+file(542,20,410,244,'second.json',['尚未执行','等待继续'],'amber')+
path('M440 145H510','red',true)+t(476,326,'进程被终止',43,C.red,700,'middle')+path('M476 361V432','green',true)+
rect(0,465,952,173,C.greenBg)+t(25,525,'恢复真实回执，保留未执行状态',37,C.green,700)+t(25,589,'明确继续后，只完成剩余工作',33)),
'教学示意。恢复不重放旧工具；未知效果需要先核对。正常的新调用仍由当前权限决定。',['S01','T01']);
page('incident','01 · 一次真实的中断','磁盘上的文件已经改完了，\n会话快照却还停在上一轮','工具产生磁盘效果与整轮对话收尾保存之间，天然存在一段崩溃窗口。',svg('磁盘上的新文件与上一轮会话对照',
file(0,30,420,280,'磁盘文件',['version = 2','修改已经落盘'],'green')+file(532,30,420,280,'旧会话快照',['version = 1','还没有工具回执'],'red')+
path('M476 45V330','line')+rule(393)+t(0,468,'如果重启后直接把上一轮“重做一遍”，就会重复写入。',34,C.red,700)+t(0,550,'缺少工具回执，决不能推断工具刚才没执行。',34)+t(0,621,'必须先把持久化推进到每个工具调用前后。',31,C.muted)),
'E03-S004 只在整轮开始和结束时保存会话；本课把保存粒度细化到每一个工具调用前后，补齐跨进程的工具执行事实。',['S01','S02']);
page('timeline','02 · 找到崩溃窗口','进程死在下面哪一步，\n决定了重启后我们能确知什么','每一份落盘快照只证明它发布那一刻之前已经确定的事实。',svg('执行记录、写文件、保存回执、保存整轮的纵向时间线',
path('M40 45V605','ink',true)+[['1. 保存完整模型响应','工具调用列表已入库，但尚未开始执行任何工具'],['2. 发布某工具的执行中标记','表明该工具即将跨入副作用边界'],['3. 实际执行写文件或命令','磁盘文件或外部状态可能正在改变'],['4. 发布该工具的真实回执','该工具的结算结果已持久化，重启可直接恢复'],['5. 保存整轮完成快照','清除运行中的 pending 标记，整轮正式收束']].map(([a,b],i)=>dot(40,71+i*118,10,i===2?'red':'green')+t(92,68+i*118,a,33,C.ink,700)+t(92,110+i*118,b,28,i===2?C.red:C.muted)).join('')),
'如果在第 2 步（写下执行标记）之后、第 4 步（写下真实回执）之前遭遇 SIGKILL，重启后只能诚实标记为“效果未知（unknown）”。',['S01','S02','T01']);
page('states','03 · 三种恢复状态','未执行、已结算、效果未知，\n绝不能笼统混成一个“失败”','恢复时的状态判定完全依据磁盘持久记录，而不是靠模型口头声明。',svg('三个恢复状态及依据',
[['未执行（not-started）','尚未进入该工具的执行边界','可确定本次调用还没启动，零副作用','green'],['已结算（settled）','真实工具回执已完整落盘发布','直接恢复已保存的成功或错误回执','ink'],['效果未知（unknown）','已写入执行标记，但缺少真实回执','必须先核对磁盘文件与现场，不能盲目重跑','red']].map(([a,b,c,k],i)=>rect(0,i*204,952,177,C[k+'Bg']||C.white)+t(24,52+i*204,a,34,C[k],700)+t(420,52+i*204,b,30)+t(420,113+i*204,c,28,C.muted)).join('')),
'“已结算”既包含工具执行成功，也包含工具明确返回业务错误；而“效果未知”既不能伪造成功，也不能当成没跑过直接重放。',['S01','T01']);
page('before','04 · 先保存，再执行','一旦前置保存失败，\n新的工具副作用必须立即刹住','持久化快照与文件 Checkpoint 一样，都是阻塞式的同步控制门。',svg('权限授权、发布执行快照、文件保护、工具调用的流程',
[['1. 当前权限批准','按当前策略鉴权，不沿用旧审批'],['2. 发布执行中快照','写临时文件、fsync、独占发布'],['3. 文件 Checkpoint','捕获受控写入路径的 before 快照'],['4. 真正执行工具','只有前 3 步全部成功才调用 execute']].map(([a,b],i)=>rect(i%2*496,Math.floor(i/2)*296,456,196,C.white,C.line)+t(i%2*496+22,Math.floor(i/2)*296+65,a,34,C.ink,700)+t(i%2*496+22,Math.floor(i/2)*296+128,b,25,C.muted)).join('')+
path('M470 100H482','green',true)+path('M724 212V260H228V283','green',true)+path('M470 396H482','green',true)+t(0,620,'任一前置保存失败 → 立即停止当前与后续工具调用',32,C.red,700)),
'如果连“即将执行工具”的进度都写不进磁盘（例如磁盘已满），宿主必须在副作用发生前停下，绝不进入无账可查的盲跑状态。',['S01','S03','T01']);
page('receipt','05 · 结束后留下真实回执','每跑完一个工具，\n立刻把真实回执发布进恢复快照','同批的下一个工具和下一轮模型请求，都必须等这份回执落盘。',svg('工具真实效果与回执发布连接',
file(0,0,390,250,'first.json',['{"stage":"first"}','实际写入磁盘'],'green')+path('M421 125H519','green',true)+consoleBox(550,0,402,250,'真实工具回执',['Created first.json','… bytes written'],26)+
path('M751 278V352H479','green',true)+rect(0,386,952,188,C.greenBg)+t(25,448,'工具调用 + 真实回执 + 来源身份 + 控制状态',34,C.green,700)+t(25,512,'打包在同一个新版本（generation）快照里原子发布',31)+t(0,640,'一旦发布完成，哪怕下一秒进程被 SIGKILL，这条回执也不会丢。',29)),
'这样当模型同批提出多个工具调用时，已完成的前序工具都有完整的落盘回执，恢复时无需重跑。',['S01','S02','T01']);
page('batch','06 · 批次只做完一半','同批第一个工具已完成，\n绝不能把整批从头重放一遍','同一个模型响应里的多个工具调用，按各自推进到的边界独立登记状态。',svg('三个工具的部分结算进度',
rect(0,0,952,70,C.ink)+t(22,47,'同一个完整模型响应提出的三个工具',34,C.paper,700)+[['工具 A','已结算','保留已保存的真实回执','green'],['工具 B','效果未知','暂停并核对现场实际效果','red'],['工具 C','未执行','保留尚未启动记录','amber']].map(([a,b,c,k],i)=>t(23,159+i*157,a,35,C.ink,700)+tag(265,118+i*157,225,b,k)+t(530,158+i*157,c,29)+rule(203+i*157)).join('')+
t(0,635,'恢复后的消息历史必须严格配对，但宿主中断占位绝不冒充真实回执。',28,C.red,650)),
'对于 B（效果未知）和 C（未执行），宿主会生成明确标明中断状态的错误占位以保持 tool_use / tool_result 配对，而只有 A 保留真实执行回执。',['S01','T01']);
page('files','07 · 核对已有文件保护','看到磁盘上已有目标文件，\n仍要核对它是工具写的还是人改的','复用 E03-S006 的文件 Checkpoint，对比 before / after / current 差异。',svg('写入前、记录的写入后、当前人工编辑版本并列',
file(0,20,294,300,'写入前',['旧版本内容','before'],'ink')+file(329,20,294,300,'写入后',['工具留下的版本','after'],'green')+file(658,20,294,300,'当前磁盘',['人工又编辑过','current'],'red')+
rule(397)+consoleBox(0,431,952,181,'复用既有文件检查入口',['/diff <checkpoint-id>','/recover <checkpoint-id>'],29)+t(0,665,'续跑前先重读文件；绝不静默覆盖用户后来的手动修改。',30,C.red,700)),
'对于受控文件工具（write_file / replace_in_file / delete），中断后可通过关联的 Checkpoint 核对磁盘状态，再决定是保留现状还是先 /recover 回退。',['S03','T01']);
page('shell','08 · 明确可恢复的范围','中断的普通 Shell 命令效果未知，\n必须由人在现场核对后再续跑','本课提供单机、单会话下受控文件工具的精确恢复，不替任意 Shell 猜副作用。',svg('受控文件与任意shell效果边界',
t(0,50,'受控文件工具',38,C.green,700)+t(516,50,'普通 Shell / 外部系统',33,C.red,700)+path('M476 12V472','line')+
ls(0,148,['写入目标路径明确','已有关联的文件 Checkpoint','可精确比对磁盘字节状态'],31,C.ink,91)+ls(516,148,['可能拉起后台进程','可能已发出外部网络请求','无通用回滚或恰好一次保证'],29,C.ink,91)+
rect(0,509,952,133,C.redBg)+t(25,560,'重启恢复不会复活旧进程，也绝不自动重跑中断的命令。',33,C.red,700)+t(25,609,'保留效果未知（unknown）记录，由人核对现场后显式继续。',29)),
'诚实划清边界：受控文件有 Checkpoint 对账，而中断的普通 Shell 命令必须由人在现场检查完副作用后，再显式执行 /recovery continue。',['D01','S03']);
page('permissions','09 · 恢复记录不恢复许可','昨天批准过的那次写入，\n今天续跑提出新调用仍按当前策略鉴权','已保存的工具记录只是历史事实；后续新调用必须重新过权限门与 Checkpoint。',svg('昨天批准、保存事实、今天重新权限判定',
rect(0,5,952,146,C.soft)+t(25,62,'崩溃前：已获准并写完 first.json',35,C.ink,700)+t(25,117,'落盘保存的是调用参数、真实回执与来源身份',29,C.muted)+path('M476 178V260','ink',true)+
rect(0,293,952,165,C.white,C.line)+t(25,356,'续跑后：模型提出新的 write_file(second.json)',33,C.ink,700)+t(25,412,'按当前进程的 default 策略 → 触发新的审批确认',29,C.red)+
rule(514)+t(0,581,'恢复会话不继承旧审批决定、API 凭据或进程句柄。',32,C.green,700)+t(0,641,'即使新调用被你拒绝，此前已完成的 first.json 记录依然保留。',29,C.muted)),
'新进程使用启动时传入的当前权限策略；无论是续跑新工具还是调用 read_tool_result 回读历史大输出，都按当前权限重新把关。',['S01','S02','T01']);
page('guards','10 · 接住前面三课','一次进程重启，\n决不能把“尚未校验通过”洗白成“已完成”','恢复快照会一并还原前三课的控制状态；只有显式续跑才开启新一轮预算。',svg('预算、读取和产物三条控制状态',
[['运行预算（S001）','完整保留中断轮已消耗的计数与停止原因','只有用户显式确认续跑，才建立新一轮运行预算'],['未解决读取（S002 / S003）','未读完的引用依然挂起，已用掉的纠错次数不清零','模型口头声称完成无法消除 pending read'],['显式产物契约（S003）','继续校验原任务要求的目标文件与 JSON 结构','已消耗过的结构修复机会不会因重启而重置']].map(([a,b,c],i)=>t(0,58+i*212,a,35,C.red,700)+t(0,121+i*212,b,30)+t(0,174+i*212,c,28,C.muted)+rule(200+i*212)).join('')),
'把 S001–S003 的控制状态随工具进度一起持久化，防止通过重启进程绕过未解决的证据读取或产物结构校验。',['S01','S04','T01']);
page('interface','11 · 恢复后的入口','先用 /recovery 看清中断账本，\n再用 /recovery continue 明确续跑','处于待恢复（recovery pending）状态时，普通聊天提问会被暂缓，防止覆盖现场。',svg('恢复命令和工具状态的教学示意',
consoleBox(0,0,952,366,'CLI / TUI · 恢复查看与状态账本',['/resume <session-id>','/recovery','first  write_file  已结算（settled）','second write_file  未执行（not-started）'],28)+
path('M476 396V449','green',true)+consoleBox(0,479,952,164,'核对现场后，显式下达续跑指令',['/recovery continue 完成剩余文件'],30)),
'单次非交互 CLI 可用 --resume <UUID> --resume-task "指令" 显式续跑；注意区分管理会话续跑的 /recovery 与回退单个文件的 /recover <checkpoint-id>。',['S05','T01']);
page('storage','12 · 保存失败也是任务状态','磁盘写满或最新快照损坏时，\n必须立刻停机报错','绝不为了“勉强继续运行”而偷偷退回旧版本、丢掉最近一次副作用记录。',svg('容量和错误处理表',
[['单份快照大小上限','32 MiB'],['单会话已发布版本上限','512 MiB / 2048 个版本'],['最新版本号文件损坏','直接报错，不偷偷退回旧版本'],['多进程并发保存冲突','保留内存，不覆盖另一写入者'],['原运行 PID 仍在存活','拒绝抢占，先处理原运行进程']].map(([a,b],i)=>t(0,64+i*111,a,31,C.ink,700)+t(459,64+i*111,b,28,i>1?C.red:C.green)+rule(104+i*111)).join('')+t(0,653,'0700 / 0600 私有目录权限提供本机隔离，但不等同于磁盘加密。',29,C.muted)),
'为什么最高版本损坏时不能自动退回上一版？因为最新一版往往记录着刚刚发生的工具写入，静默回退会让 Agent 忘掉那次写入并重复执行。',['S02','S04','T01']);
page('practice','13 · 离线跟练','一行命令启动两个真实进程，\n亲眼观察 SIGKILL 后的跨进程续跑','默认连接本机确定性服务，无需配置模型 API Key。',svg('离线跟练命令与预期结果',
consoleBox(0,0,952,219,'仓库根目录',['pnpm install && pnpm build','node researches/safe-resume/demo.mjs'],26)+
[['进程 A','写完 first.json 并发布首条回执后，被真实 SIGKILL 强杀'],['进程 B','从磁盘恢复已结算的 first.json 回执，只补写 second.json'],['磁盘核对','first.json 与 second.json 各自只被写入 1 次']].map(([a,b],i)=>t(0,311+i*121,a,34,C.red,700)+t(209,311+i*121,b,29)+rule(348+i*121)).join('')),
'SIGKILL 不会给进程留任何 finally 收尾机会；通过核对两个磁盘文件与调用次数，验证“已完成工具零重放、未执行工具精准补齐”。下一阶段进入 Epic 5 扩展能力。',['T02']);
if(pages.length<2 || pages.length>18) throw new Error('Course needs a cover and content, at most 18 pages');
const activeFiles=new Set(pages.map(p=>p.file));
if(activeFiles.size!==pages.length || pages.some(p=>!/^\d{2}-[a-z0-9-]+\.html$/.test(p.file))) throw new Error('Invalid or duplicate stable page filename');
if(fs.existsSync('pages.json')) {
 for(const entry of JSON.parse(fs.readFileSync('pages.json','utf8')).pages ?? []) {
  if(/^\d{2}-[a-z0-9-]+\.html$/.test(entry.file) && !activeFiles.has(entry.file)) fs.rmSync(entry.file,{force:true});
 }
}
for(const [i,p] of pages.entries()) {
 const number=String(i+1).padStart(2,'0');
 const header=`<header class="page-header"><span>Zero2Agent · ${esc(p.section)}</span><span class="page-number">${number}</span></header>`;
 const heading=`<div class="heading" data-block><h1>${esc(p.title).replaceAll('\n','<br>')}</h1><p class="deck" data-prose>${esc(p.deck)}</p></div>`;
 const content=`<div class="content">${p.body}<p class="explain" data-block data-prose>${esc(p.note)}</p></div>`;
 const cover=`<div class="cover-frame"><header class="page-header"><span>Zero2Agent · 健壮性与上下文</span><span class="page-number">E04-S004</span></header><div class="series-masthead" data-block><h1 class="series-title">从零到一做 <span>Agent</span></h1><p class="series-description" data-prose>亲手实现 Coding Agent · 开源实战课程</p><h2 class="lesson-title">中断后的安全续跑</h2><p class="lesson-promise" data-prose>恢复执行记录，核对效果，再继续任务。</p></div><div class="series-body">${p.body}<p class="explain" data-block data-prose>${esc(p.note)}</p></div><div class="cover-tags"><span>执行进度</span><span>安全续跑</span><span>开源课程</span></div></div>`;
 fs.writeFileSync(p.file,`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=1080"><title>${esc(p.title.replaceAll('\n',''))}</title><link rel="stylesheet" href="course.css"></head><body><main class="sheet ${i===0?'cover series-cover':''}" data-page="${number}">${i===0?cover:header+heading+content}</main></body></html>\n`);
}
fs.writeFileSync('pages.json',JSON.stringify({title:'Zero2Agent · E04-S004 中断后的安全续跑',date:'2026-10-16',draft:true,publicationStatus:'unpublished',width:1080,height:1440,maxImages:18,edition:'reading-review-2026-10-17',pages:pages.map((p,i)=>({file:p.file,title:p.title.replaceAll('\n',''),number:i+1,sources:p.sources}))},null,2)+'\n');
