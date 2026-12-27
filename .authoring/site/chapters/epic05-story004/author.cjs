// Editable E05-S004 figures. Each page cites the implementation/standard in sources.md.
const fs = require('node:fs');
const path = require('node:path');
const C = {ink:'#202622',paper:'#F4F1EA',muted:'#596057',line:'#C9CDC2',white:'#FFFEF9',soft:'#E7EADF',green:'#28614D',greenBg:'#E0EBDF',red:'#B53830',redBg:'#F2DED7',amber:'#896016',amberBg:'#F0E5C9'};
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const t = (x,y,s,size=32,color=C.ink,weight=400,anchor='start',mono=false) => `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" ${mono?'class="mono"':''}>${esc(s)}</text>`;
const ls = (x,y,ss,size=30,color=C.ink,gap=48) => ss.map((s,i)=>t(x,y+i*gap,s,size,color)).join('');
const rect = (x,y,w,h,fill=C.white,stroke='none',radius=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const line = (d,tone='ink',arrow=false,dash=false) => `<path d="${d}" fill="none" stroke="${C[tone]}" stroke-width="3" stroke-linecap="round" ${arrow?`marker-end="url(#${tone})"`:''} ${dash?'stroke-dasharray="9 8"':''}/>`;
const dot = (x,y,r=7,tone='ink') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C[tone]}"/>`;
const rule = (y,x=0,w=952) => line(`M${x} ${y}h${w}`,'line');
const tag = (x,y,w,s,tone='ink') => rect(x,y,w,48,C[tone+'Bg']||C.soft)+t(x+15,y+33,s,26,C[tone],650);
const terminal = (x,y,w,h,title,rows,size=29) => {
  h=Math.max(h,108+(rows.length-1)*49+24);
  return `<g data-terminal="${x} ${y} ${w} ${h}">`+rect(x,y,w,h,C.ink,'none',10)+t(x+24,y+43,title,25,'#B8C8B9',500)+line(`M${x+24} ${y+62}h${w-48}`,'muted')+rows.map((s,i)=>t(x+24,y+108+i*49,s,size,C.paper,400,'start',true)).join('')+'</g>';
};
const file = (x,y,w,h,title,rows,tone='green') => `<path d="M${x} ${y}h${w-40}l40 40v${h-40}h-${w}Z" fill="${C.white}" stroke="${C[tone]}" stroke-width="3"/><path d="M${x+w-40} ${y}v40h40" fill="none" stroke="${C[tone]}" stroke-width="2"/>`+t(x+22,y+75,title,31,C[tone],700)+ls(x+22,y+132,rows,28,C.ink,44);
const svg = (label,body,h=680) => `<svg class="diagram" viewBox="0 0 952 ${h}" width="952" height="${h}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title><defs>${['ink','green','red','amber'].map(k=>`<marker id="${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${C[k]}"/></marker>`).join('')}</defs>${body}</svg>`;
const pages=[];
const page=(slug,section,title,deck,body,note,sources)=>pages.push({file:`${String(pages.length+1).padStart(2,'0')}-${slug}.html`,section,title,deck,body,note,sources});



page('cover','Hooks 与扩展验收','检查进入执行链，\n事实和结论分别保存','E05-S004 · 从一次已写入但检查失败的操作开始。',svg('工具事实与Hook检查结论分别记录在同一Harness中',
rect(150,0,652,130,C.ink)+t(476,57,'Agent Harness',43,C.paper,700,'middle')+t(476,104,'权限 · 预算 · 结果 · 恢复',29,C.paper,400,'middle')+
line('M310 155V250H215','green',true)+line('M650 155V250H735','red',true)+
rect(0,290,430,185,C.greenBg)+t(215,353,'工具事实',38,C.green,700,'middle')+t(215,413,'文件已经写入',31,C.ink,500,'middle')+
rect(522,290,430,185,C.redBg)+t(737,353,'检查结论',38,C.red,700,'middle')+t(737,413,'后置检查未通过',31,C.ink,500,'middle')+
line('M215 500V560H735V500','ink')+t(476,637,'保留效果，任务仍未完成',35,C.ink,700,'middle')),
'工具回执说明发生了什么；Hook 说明必要检查是否通过。两种事实不能互相覆盖，恢复也不能靠重放旧操作补齐。',['S01','S03','T02']);

page('purpose','01 · 为什么还需要 Hook','把规范写进文档是软约束，\n把检查焊进执行链才是硬门禁','以保护只读配置文件 readonly.json 不被修改为例。',svg('项目规则技能与程序Hook各自负责的工作',
[['项目规则（AGENTS.md）','声明目录约定','告诉模型“配置文件不应被修改”','ink'],['技能（SKILL.md）','提供操作步骤','指导模型“先改业务代码，再跑测试”','green'],['程序钩子（Hooks）','执行链同步门禁','在实际写入发生前硬性拦截受保护路径','red']].map(([a,b,c,tone],i)=>rect(0,i*220,952,181,C[tone+'Bg']||C.soft)+t(27,53+i*220,a,35,C[tone],700)+t(27,112+i*220,b,30)+t(345,112+i*220,c,29,C.muted)).join('')),
'自然语言约定靠模型自觉遵守；而 Hook 由宿主在固定阶段同步调用并等待结果。记住：Hook 只能通过或阻止（block），绝不能放行已被宿主权限门拒绝的操作。',['O01','S01','S03']);

page('stages','02 · 三处同步检查点','前置 Hook 可以阻止副作用，\n后置 Hook 保留已发生的真实回执','beforeTool、afterTool、beforeComplete 均作为阻塞式控制门接入主循环。',svg('从授权到工具结果再到最终完成的同步检查顺序',
line('M45 20V650','ink',true)+[
['1. 当前宿主权限批准','若权限门拒绝，直接返回拒绝回执，不跑前置 Hook','ink'],['2. beforeTool → 文件 Checkpoint','前置检查 pass 后，才捕获快照并执行写入','green'],['3. 工具执行 → 发布真实回执','工具结果与“待运行 afterTool”义务一并落盘','ink'],['4. afterTool 后置检查','若返回 block 则停止后续调用，但不篡改原工具回执','red'],['5. beforeComplete → 产物契约','完成前检查与 JSON 结构校验全部通过才算完成','green']
].map(([a,b,tone],i)=>dot(45,40+i*128,8,tone)+t(87,45+i*128,a,32,C[tone],700)+t(87,91+i*128,b,28,C.muted)).join('')),
'前置（beforeTool）失败代表“工具未执行”；后置（afterTool）失败代表“工具已执行，但后续检查未过”，两条事实分开记账。',['S03','S04','T02']);

page('trust','03 · 启用绑定具体版本','光发现配置文件不会自动运行，\n信任令牌必须绑定脚本的具体版本','先用 --hooks 查看计算出的身份哈希，再由用户显式传入 --hook-trust。',svg('配置与脚本版本生成身份再由用户显式启用',
file(0,0,430,200,'hooks.json',['command / argv / sources','watch / stage'],'ink')+line('M455 100H545','ink',true)+
rect(585,0,367,200,C.amberBg)+t(610,56,'当前版本身份哈希',33,C.amber,700)+ls(610,114,['汇总配置 + 可执行文件路径','+ 脚本内容哈希 + 物理身份'],26,C.ink,47)+
terminal(0,290,952,184,'CLI 启用 Hook 的两个独立步骤',['--hooks-config /path/hooks.json --hooks','--hook-trust gate:<identity>'],27)+
t(0,574,'一旦配置文件或脚本内容被改动 → 旧的信任哈希立即失效',32,C.red,700)+t(0,634,'防止模型在任务中途悄悄改写 Hook 脚本来放行自己。',29,C.muted)),
'为什么信任令牌必须绑定脚本内容的 SHA-256？因为如果不锁死代码版本，恶意提示词一旦改写检查脚本就会直接获得宿主级代码执行权。',['S01','S05','T01']);

page('before','04 · 写入前的门','前置检查通过也不代表扩权：\n先过权限门、再过 Hook、再写文件','Hook 收到的是只读参数摘要，宿主不接受 Hook 返回“修改后参数”或“代批权限”。',svg('权限门前置Hook与文件保护依次发生',
[['宿主权限','规则与审批','ink'],['前置 Hook','pass / block','red'],['Checkpoint','捕获旧文件','amber'],['执行工具','写入磁盘','green']].map(([a,b,tone],i)=>rect(i*242,0,226,155,C[tone+'Bg']||C.soft)+t(i*242+113,58,a,33,C[tone],700,'middle')+t(i*242+113,116,b,24,C.muted,400,'middle')+(i<3?line(`M${i*242+228} 77h12`,'ink',true):'')).join('')+
rule(254)+t(0,320,'宿主权限拒绝',35,C.red,700)+t(290,320,'前置 Hook 与工具都不启动',31,C.red)+
rule(385)+t(0,452,'前置 Hook 阻止',35,C.red,700)+t(290,452,'工具零副作用，同批后续调用停止',31,C.red)+
rule(515)+t(0,582,'前置 Hook 通过',35,C.green,700)+t(290,582,'继续捕获 Checkpoint 并执行工具',31,C.green)),
'不管是 AGENTS.md、SKILL.md、MCP 注解还是 Hook 返回值，四类扩展里没有任何一方能替用户批准被宿主拒绝的操作。',['S03','T02','T03']);

page('after','05 · 已写入但没通过','后置检查（afterTool）失败时，\n已落盘的文件与成功回执依然保留','用“工具账本”和“检查账本”两本独立账记录真实状态。',svg('真实工具成功和后置检查失败是两个独立事实',
rect(0,0,452,280,C.greenBg)+t(28,62,'工具账本',37,C.green,700)+ls(28,128,['write_file 已经执行','磁盘文件已经改变','工具回执：成功'],30,C.ink,58)+
rect(500,0,452,280,C.redBg)+t(528,62,'检查账本',37,C.red,700)+ls(528,128,['afterTool 已经运行','返回 decision: block','必要后置检查未通过'],30,C.ink,58)+
line('M226 308V370H726V308','ink')+t(476,433,'合在一起：文件已改，但本轮任务未完成',36,C.red,700,'middle')+
terminal(0,495,952,145,'正确的后续恢复路径',['保留已写文件 → 人工核对现场 → 显式授权运行新检查'],28)),
'绝不能因为后置检查失败就把工具回执改成“没写成功”；保留两本独立账，恢复时才不需要靠重写一遍文件来补跑检查。',['S03','S04','T02','T03']);

page('completion','06 · 最后一道完成判断','beforeComplete 检查通过后，\n原有的完成门槛依然逐项把关','五道门槛同时通过才算本轮完成；任一失败立即停止本轮。',svg('未解决读取待检查文件审计与产物契约共同决定完成',
[['1. 未解决读取','必要证据引用是否已成功读回','ink'],['2. 待检查义务','历史遗留的后置检查是否已处理','amber'],['3. beforeComplete','完成前 Hook 程序是否返回 pass','green'],['4. 受控文件审计','Hook 运行期间是否违规篡改了受保护文件','red'],['5. 显式产物契约','目标报告 JSON 是否符合声明结构','green']].map(([a,b,tone],i)=>rect(0,i*132,952,102,C[tone+'Bg']||C.soft)+t(25,64+i*132,a,32,C[tone],700)+t(370,64+i*132,b,29,C.ink)).join('')),
'完成前 Hook 的职责是“只读校验”；宿主会在它运行前后比对受控文件与产物哈希，一旦发现 Hook 偷偷改了文件就直接判定失败。',['S01','S03','T01','T02']);

page('protocol','07 · 小而明确的进程契约','stdin 传最小元信息、stdout 收控制 JSON，\n对话正文与密钥绝不默认传入','本课 JSON v1 协议专为同步门禁设计：只认 pass 或 block，拒绝多余字段。',svg('Hook输入元信息stdout控制JSON和stderr隔离',
terminal(0,0,952,185,'stdin · 传入最小必要元信息',['stage / cwd / checkId','tool 身份与目标路径 / 回执状态与哈希摘要'],28)+
terminal(0,242,952,185,'stdout · 严格校验的控制响应',['{"version":1,"decision":"pass"}','或 decision:"block"；出现未声明控制字段直接拒绝'],27)+
rect(0,490,952,149,C.redBg)+t(25,545,'stderr：独立排空并限流，绝不注入模型上下文或运行日志',30,C.red,650)+t(25,600,'遇到非法 JSON、非零退出码、输出超限或超时，一律按失败停机。',28,C.muted)),
'最小权限传输：宿主不会把整段聊天历史、完整工具输出正文、模型 API Key 或人工终端字节塞给 Hook 子进程。',['S01','S02','T01']);

page('guardian','08 · 宿主被强杀之后','当宿主遭遇 SIGKILL 强杀时，\n管道守护进程负责清理残留的 Hook','SIGKILL 不会执行 Node.js 的 finally，必须靠独立的父管道 EOF 监测收尾。',svg('管道守护进程在宿主死亡后终止真实Hook命令',
[['Agent 宿主','发起并等待检查','ink'],['管道守护进程','监测父进程管道 EOF','amber'],['真实 Hook 子进程','运行检查程序','green']].map(([a,b,tone],i)=>rect(i*326,0,300,200,C[tone+'Bg']||C.soft)+t(i*326+150,67,a,33,C[tone],700,'middle')+t(i*326+150,132,b,26,C.ink,400,'middle')+(i<2?line(`M${i*326+303} 100h20`,'ink',true):'')).join('')+
t(0,298,'① Agent 宿主收到 SIGKILL，父子管道瞬间断开（EOF）',32,C.red,700)+line('M35 326V380','red',true)+t(0,439,'② 管道守护进程立即向整个 Hook 进程组发送终止信号',32,C.amber,700)+line('M35 467V521','amber',true)+t(0,580,'③ 重启恢复后该次检查标为未知（unknown），绝不自动重跑',32,C.green,700)),
'这与 E02-S003 终端守护一脉相承：宿主暴毙时既要靠守护进程回收外部子进程组，又要靠磁盘上的启动意图把检查状态标为 unknown。',['S02','T03']);

page('recovery','09 · 恢复必要检查','恢复事实，\n不恢复进程或旧信任','工具结算与检查开始、结算分别等待保存。',svg('工具事实检查义务和用户显式新检查的恢复时间线',
line('M35 15V650','ink',true)+[
['保存工具回执','同时记下 afterTool 尚未开始','green'],['保存 Hook 启动意图','再启动进程；中断后视为未知','amber'],['恢复会话，展示两本账','旧工具和旧 Hook 都不自动重放','ink'],['用户核对并授权新检查','旧失败保留，新检查有独立 ID','green']].map(([a,b,tone],i)=>dot(35,45+i*165,8,tone)+t(80,49+i*165,a,34,C[tone],700)+t(80,98+i*165,b,29,C.muted)).join('')),
'使用 /recovery check <核对说明>，再明确 continue。脚本改动需重新查看并信任当前版本；显式新检查关联旧记录，不能悄悄删除必要检查。',['S01','S04','S05','T03']);

page('combined','10 · 四种扩展同一条链','从项目约定到完成校验，\n逐项核对实际证据','沿用固定金额缺陷和本地工单，不连接业务系统。',svg('AGENTS技能MCP内置工具Hook和报告组成完整案例',
[['AGENTS.md','根规则 + api 目录约定','ink'],['fix-with-tests','明确激活，按需读取报告资源','green'],['MCP issue / logs','服务身份 + 长日志尾页回读','amber'],['内置工具','实际修改、回归测试与报告','ink'],['Hooks + 原契约','前后检查、完成检查及 JSON 结构','red']].map(([a,b,tone],i)=>rect(0,i*132,952,104,C[tone+'Bg']||C.soft)+t(24,64+i*132,a,31,C[tone],700)+t(360,64+i*132,b,28,C.ink)).join('')),
'核对实际请求中的作用域和技能来源、服务调用、文件字节、测试退出码与检查记录；不能只看最终回答是否出现四个关键词。',['D01','T04']);

page('practice','11 · 固定正例与两个故障','正常完成要有证据，\n断线与崩溃也要能收束','同一预算：8 请求 / 12 工具 / 120 秒。',svg('组合正常与两个故障版本的固定验收判据',
[['正常组合','修复 → 实际测试 → Hook → 合法报告','规则、技能、MCP 与检查均有证据','green'],['MCP 效果后断线','效果计数 1，旧调用不重放','明确继续仍使用当前权限与配置','amber'],['已写入，Hook 尚未结算','保留真实回执，检查显示未知','用户核对，再明确授权新检查','red']].map(([a,b,c,tone],i)=>rect(0,i*205,952,169,C[tone+'Bg'])+t(24,51+i*205,a,35,C[tone],700)+t(24,104+i*205,b,29,C.ink)+t(24,149+i*205,c,27,C.muted)).join('')+
t(0,659,'跟练：node researches/hooks/demo.mjs',29,C.ink,650,'start',true)),
'默认离线使用确定性模型响应，实际启动进程、写文件与跑测试。真实模型、CLI/PTY、SIGKILL 和双端阅读分别验收；完整配置与故障表下沉到跟练。',['T03','T04','D01']);

if(pages.length<2 || pages.length>18) throw new Error('Course needs cover and content, at most 18 pages');
if(pages.some(p=>!p.sources.length)) throw new Error('Every page needs traceable sources');
if(fs.existsSync('pages.json')) {
  const previous=JSON.parse(fs.readFileSync('pages.json','utf8'));
  const current=new Set(pages.map(p=>p.file));
  for(const entry of previous.pages??[]) if(/^\d{2}-[a-z0-9-]+\.html$/.test(entry.file)&&!current.has(entry.file)) fs.rmSync(entry.file,{force:true});
}
fs.copyFileSync(path.join(__dirname,'style.css'),'course.css');
for(const [i,p] of pages.entries()) {
  const number=String(i+1).padStart(2,'0');
  const header=`<header class="page-header"><span>Zero2Agent · ${esc(p.section)}</span><span class="page-number">${number}</span></header>`;
  const heading=`<div class="heading" data-block><h1>${esc(p.title).replaceAll('\n','<br>')}</h1><p class="deck" data-prose>${esc(p.deck)}</p></div>`;
  const content=`<div class="content">${p.body}<p class="explain" data-block data-prose>${esc(p.note)}</p></div>`;
  const cover=`<div class="cover-frame"><header class="page-header"><span>Zero2Agent · 扩展能力</span><span class="page-number">E05-S004</span></header><div class="series-masthead" data-block><h1 class="series-title">从零到一做 <span>Agent</span></h1><p class="series-description" data-prose>亲手实现 Coding Agent · 开源实战课程</p><h2 class="lesson-title">Hooks 与扩展验收</h2><p class="lesson-promise" data-prose>让必要检查进入执行链，四种扩展一起验收。</p></div><div class="series-body">${p.body}<p class="explain" data-block data-prose>${esc(p.note)}</p></div><div class="cover-tags"><span>同步检查</span><span>恢复事实</span><span>开源课程</span></div></div>`;
  fs.writeFileSync(p.file,`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=1080"><title>${esc(p.title.replaceAll('\n',''))}</title><link rel="stylesheet" href="course.css"></head><body><main class="sheet ${i===0?'cover series-cover':''}" data-page="${number}">${i===0?cover:header+heading+content}</main></body></html>\n`);
}
fs.writeFileSync('pages.json',JSON.stringify({title:'Zero2Agent · E05-S004 Hooks 与扩展验收',date:'2026-10-17',draft:true,publicationStatus:'unpublished',width:1080,height:1440,maxImages:18,edition:'hooks-extension-acceptance',pages:pages.map((p,i)=>({file:p.file,title:p.title.replaceAll('\n',''),number:i+1,sources:p.sources}))},null,2)+'\n');
