// Editable E04-S002 diagrams. Facts are traceable through sources.md.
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
const pageFiles={"cover":"01-cover.html","needle":"02-needle.html","reuse":"03-reuse.html","receipt":"04-receipt.html","flow":"05-flow.html","sizes":"06-sizes.html","utf8":"07-utf8.html","tail":"08-tail.html","long-line":"09-long-line.html","permission":"10-permission.html","lifecycle":"12-lifecycle.html","restart":"13-restart.html","failure":"14-failure.html","terminal":"15-terminal.html","practice":"18-practice.html"};
const page=(slug,section,title,deck,body,note,sources,layout='')=>pages.push({file:pageFiles[slug],section,title,deck,body,note,sources,layout});

page('cover','大工具结果按需读取','保存大结果，按需取证','E04-S002 · 几十万字日志，只取需要的那一段。',svg('教学示意：大日志存一份，模型只收引用，按范围取回末尾证据',
file(0,15,380,320,'完整日志',['synthetic-log-entry …','… 约 300 KB …','EVIDENCE=RESULT-…'])+
path('M405 174H583','red',true)+t(618,134,'引用',46,C.red,700)+t(618,194,'大小 · 来源 · 校验',27,C.muted)+
path('M722 241V421H435','green',true)+rect(0,395,405,123,C.greenBg)+t(24,444,'只回读末尾 512 字节',30,C.green,700)+t(24,491,'找到随机证据',29)+
rule(582)+t(0,638,'复用落盘 · 有界读取 · 重启后仍可核对',32,C.ink,650)),
'图为机制示意。真实模型验收使用随机证据，答案不在提示词里；读取范围由模型调用工具指定。',['S01','S02','T02']);

page('needle','01 · 从一份日志开始','输出很长，\n问题却很具体','用户只想知道测试最后报告了哪个证据编号。',svg('一份很长的日志折叠，中间重复行淡化，底部证据突出；完整存储与阅读范围区分',
rect(0,0,595,540,C.white,C.line)+t(24,52,'large.log',31,C.ink,700)+rule(80,24,547)+
Array.from({length:8},(_,i)=>t(25,126+i*43,'synthetic-log-entry …',28,i>1&&i<6?'#ABB0A5':C.muted,400,'start',true)).join('')+
rect(17,458,561,62,C.greenBg)+t(30,500,'EVIDENCE=RESULT-…',30,C.green,700,'start',true)+
path('M620 489H690V195H735','green',true)+t(741,110,'只取',32,C.muted)+t(741,227,'512',78,C.green,700)+t(741,300,'字节',30,C.green)+
rule(584)+t(0,638,'完整保留是存储问题；取多少是上下文问题。',32,C.ink,650)),
'案例是合成日志。末尾位置是练习已知条件；如果证据位置未知，需要分段查找，不能保证一次读取就找到。',['T01','T02']);

page('reuse','02 · 与终端那课的区别','前面已经有过落盘，\n这一课补齐按字节回读契约','把终端、读文件、搜索的大输出统一收敛到同一套结果引用机制。',svg('三层能力时间线：终端输出收集、上下文缩短、统一结果引用与回读',
path('M33 32V583','ink')+
[[65,'E02-S003','终端输出过长 → 流式写临时文件','解决单一工具（terminal）超长输出的收集问题。','ink'],[277,'E03-S001','上下文水位偏高 → 旧结果换临时路径','在水位越过 65% 时，事后缩短已入史的大工具正文。','amber'],[489,'E04-S002','超过 20 KiB → 入史前换成受控引用','所有工具共用 ResultStore，支持校验权限与按字节分页回读。','green']].map(([y,a,b,c,k])=>dot(33,y,11,k)+t(79,y+7,a,31,C[k],700)+t(79,y+69,b,35,C.ink,650)+t(79,y+125,c,29,C.muted)).join('')),
'E02-S003 解决了终端流式收集，E03-S001 解决了水位偏高时的事后缩短；本课则把所有超过 20 KiB 的新工具结果在入史前统一换成受控引用。',['S01','S02','S03']);

page('receipt','03 · 看懂工具回执','模型拿到一条结果引用，\n里面包含哪五项信息？','引用只给受控 UUID 与元信息，不暴露任意磁盘路径，也不代表永久授权。',svg('结果回执字段解剖：引用定位、来源归因、大小分页、哈希校验、失效时间决定生命周期',
consoleBox(0,0,952,137,'tool_result_reference · 实际调用须传完整 UUID',['reference: "a31…（完整 UUID）"'],31)+
[['source','read_file / 真实来源路径','记录这次输出最初来自哪个工具与目标'],['bytes','315050','总字节数，方便直接计算末尾分页偏移'],['sha256','7b4…（64 位十六进制）','回读时校验底层正文是否被篡改'],['expiresAt','创建时间 + 7 天','明确本地结果正文的有效期边界']].map(([a,b,c],i)=>t(0,215+i*109,a,29,C.red,650,'start',true)+t(255,215+i*109,b,30,C.ink,650)+t(255,258+i*109,c,28,C.muted)+rule(282+i*109)).join('')),
'回执里同时提供第一页预览或直接调用 read_tool_result 的起始参数；模型必须传入完整 UUID，不能用截短前缀。',['S01']);

page('flow','04 · 接入循环','先在本地完整落盘，\n再把短引用写进对话历史','短引用与原 tool_use_id 严格配对；需要细节时再发起 read_tool_result。',svg('模型工具调用到完整保存、引用进入历史、下轮按需读取的回路，存储与模型分离',
rect(0,0,290,105,C.soft)+t(22,65,'工具执行完成',33,C.ink,700)+path('M322 52H583','ink',true)+rect(612,0,340,105,C.greenBg)+t(636,65,'ResultStore 保存',31,C.green,700)+
path('M786 131V227','green',true)+file(612,252,340,238,'正文 × 1',['私有目录 / 0600','SHA-256 校验'])+
path('M585 297H302','red',true)+rect(0,242,282,118,C.redBg)+t(24,290,'短引用回执',36,C.red,700)+t(24,336,'保持原 tool_use_id',25,C.muted)+
path('M140 388V466','ink',true)+t(0,522,'模型下一轮',34,C.ink,700)+path('M245 509H570','green',true)+t(600,522,'read_tool_result',28,C.green,650,'start',true)+
t(0,635,'每一次按需回读都是一次普通工具调用，同样计入本轮运行预算。',30,C.ink,650)),
'同一会话内若产生完全相同的正文，底层按 SHA-256 去重存一份，但每条引用各自保留独立的调用来源与权限归属。',['S01','S02']);

page('sizes','05 · 限制每次带入的正文','300 KB 的长日志，\n不必在每一轮请求里反复重发','入史阈值（20 KiB）、单页回读上限（4096 B）与请求总预算各司其职。',svg('不同数量级的大小条，标注不按比例；完整正文大于20KiB转引用，回读4096字节，再过模型输入预算',
t(0,42,'原始工具输出 · 示例 300 KB',32,C.ink,700)+rect(0,76,952,94,C.ink)+t(24,137,'完整保存在本机 ResultStore 私有目录',31,C.paper)+
t(0,249,'超过 20 KiB → 入史前自动替换为短引用',33,C.red,700)+path('M470 277V335','red',true)+
rect(0,356,420,97,C.greenBg)+t(23,418,'单次回读 ≤ 4096 字节',31,C.green,700)+t(481,398,'每次只取需要的字节区间',31)+t(481,445,'JSON 包装与转义还会略微增加长度',27,C.muted)+
rule(515)+t(0,577,'发送模型前：整份请求仍须通过 ContextBudget 检查',30,C.ink,650)+t(0,630,'按需分页能显著减轻窗口压力，但不会绕过总输入预算。',29,C.muted)),
'4096 字节是单次切片的原始字节上限；回读结果进入消息后，依然受 E03-S001 的上下文水位与硬预算保护。',['S01','S02','S03']);

page('utf8','06 · 字节不等于字符','一个“𠮷”字占 4 个 UTF-8 字节，\n切分页尾时绝不能劈开字符','自动退回到完整字符边界并返回 next_offset，让模型无缝翻到下一页。',svg('UTF-8字节尺：A占1，中占3，𠮷占4；一个页尾切在四字节字符中时向前收缩',
t(0,54,'示例文本：A中𠮷B',42,C.ink,700)+
Array.from({length:9},(_,i)=>rect(i*102,108,98,110,i===0||i===8?C.soft:i<4?C.amberBg:C.greenBg)+t(i*102+49,181,String(i),36,C.ink,650,'middle')).join('')+
t(49,271,'A',35,C.ink,650,'middle')+t(253,271,'中',35,C.amber,650,'middle')+t(661,271,'𠮷',35,C.green,650,'middle')+t(865,271,'B',35,C.ink,650,'middle')+
path('M565 330V407','red',true)+t(0,384,'若请求 limit = 6，恰好切在“𠮷”字中间',32,C.red,700)+
rect(0,447,952,124,C.white,C.line)+t(24,496,'安全回退：本页返回 "A中"（前 4 字节）',34,C.green,700)+t(24,548,'同时返回 next_offset = 4，下一页从完整的“𠮷”字开始。',30)+
t(0,643,'若起始 offset 本身就落在字符中间 → 返回 INVALID_RESULT_RANGE',27,C.red,650)),
'按字节切分多字节字符时，分页器自动向回退到完整字符边界并返回准确的 next_offset；遇到非 UTF-8 原始字节则附带 raw_base64。',['S01','T03']);

page('tail','07 · 第一次按需读取','已知证据在末尾，\n直接算最后一页','先读回执中的 bytes，再向前取一个有限范围。',svg('尾部读取偏移公式和回执实参，分页器指向文件末端',
t(0,65,'offset = max(0, bytes − 512)',42,C.green,700,'start',true)+
rect(0,117,952,85,C.soft)+rect(726,117,226,85,C.greenBg)+t(23,173,'完整文件',31,C.muted)+t(749,173,'最后 512 字节',26,C.green,650)+
path('M726 225V278','green',true)+consoleBox(0,307,952,246,'read_tool_result · 教学参数',['reference: "完整 UUID"','offset: 314538','limit: 512'],31)+
t(0,624,'检查 untrusted_text，再核对 eof 与 source。',30,C.ink,650)),
'偏移单位是字节。任意尾部偏移可能切入 UTF-8 字符；遇到边界错误可以小幅向前调整，随后沿 next_offset 读取。',['S01','S04']);

page('long-line','08 · 大结果的回读方式','哪怕一整行日志有几兆大，\n内存中也只切片保留一页','按字节控制读取范围，并用 64 KiB 固定大小流式缓冲校验全文哈希。',svg('单行日志通过64KiB验证缓冲，只有选中4096字节进入页响应，其他部分用于哈希',
rect(0,0,952,128,C.ink)+t(24,51,'超长单行输出（例如未格式化的 JSON 或打包产物）',31,C.paper,650)+t(24,101,'𠮷single-line𠮷single-line…END-EVIDENCE',27,C.paper,400,'start',true)+
path('M250 157V226','ink',true)+t(0,286,'64 KiB 流式缓冲',38,C.ink,700)+t(0,337,'边读边算完整 SHA-256',28,C.muted)+
path('M355 272H579','green',true)+rect(615,217,337,139,C.greenBg)+t(638,271,'≤ 4096 字节',34,C.green,700)+t(638,321,'仅目标切片进入响应',27,C.green)+
rule(425)+ls(0,494,['无需额外维护复杂的行索引文件。','每次回读会流式校验原文件 SHA-256 是否一致，','省下的是模型上下文与常驻内存。'],31,C.ink,62)),
'单份结果上限为 16 MiB；哪怕整份输出只有超长的一行，回读时也只用 64 KiB 缓冲流式校验哈希，只把 4096 字节切片送回模型。',['S01','S03','T03']);

page('permission','09 · 重新检查读取权限','上一轮允许读取的文件，\n这一轮回读仍要按当前权限判断','结果引用里绑定了最初的真实来源路径，模型无法篡改来源。',svg('三条权限路径：工作区内只读允许、外部原来源重新审批、显式拒绝不返回正文',
[['工作区内文件来源','read-only 模式','允许回读结果切片','green'],['工作区外文件来源','default 模式','触发当前审批确认','amber'],['命中显式 deny 规则','read_tool_result','直接拒绝返回正文','red']].map(([a,b,d,c],i)=>{
const y=i*184;return t(0,y+44,a,34,C.ink,700)+t(0,y+99,b,28,C.muted,400,'start',true)+path(`M394 ${y+66}H648`,c,true)+tag(685,y+34,267,d,c)+rule(y+146);
}).join('')+t(0,632,'会话快照只保存事实与引用，不继承昨天的审批许可。',32,C.ink,650)),
'来源路径在工具执行那一刻按 realpath 绑定；回读 terminal 的历史输出切片只做读取鉴权，不会再次启动任何子进程。',['S02','S04','T03']);

page('lifecycle','10 · 引用的生命周期','过期、丢失、被篡改，\n三种异常各自返回明确错误码','看清具体原因，才能避免模型盲目重跑有副作用的原命令。',svg('结果的七天有效窗口时间线，下方给出三种不可读状态的不同解释',
path('M42 96H906','ink',true)+dot(55,96,11,'green')+dot(676,96,11,'red')+rect(66,61,588,69,C.greenBg)+t(86,107,'创建后默认保留 7 天有效期',34,C.green,700)+t(52,168,'创建',28,C.muted)+t(649,168,'到期',28,C.red,650)+
[['RESULT_EXPIRED','当前时间已超过引用的 expiresAt 有效期'],['RESULT_MISSING','本地结果正文文件已被清理或不存在'],['RESULT_CHANGED','磁盘文件大小或 SHA-256 与记录不一致']].map(([a,b],i)=>t(0,283+i*112,a,31,C.red,650,'start',true)+t(0,330+i*112,b,31)+rule(363+i*112)).join('')),
'这三种错误码都明确告诉模型“历史缓存不可读”，而不是伪造空字符串，更不会自动重放当时的写文件或终端命令。',['S01']);

page('restart','11 · 关掉程序之后','跨进程恢复会话后，\n引用怎样找回本地正文？','会话快照里的引用元信息，与本机 ResultStore 目录按身份对齐。',svg('会话JSON只存配对历史与引用元信息，正文在结果目录；新进程联接二者但不重放工具',
file(0,0,429,290,'会话快照 JSON',['调用与短引用配对','ResultStore 目录身份','reference / source / sha256'])+
file(523,0,429,290,'本机结果存储目录',['0600 私有正文文件','按工作区与会话隔离','不含旧审批或进程句柄'])+
path('M214 321V380H476V432','green',true)+path('M737 321V380H476','green')+
t(251,497,'重启后的新 CLI 进程',42,C.green,700)+t(88,559,'校验快照 → 检查当前权限 → 校验 SHA-256 → 分页回读',31)+
rule(605)+t(0,654,'仅把会话 JSON 拷到另一台机器，并不包含本地结果目录里的正文。',28,C.red,650)),
'重启恢复后，模型可以直接拿历史里的 reference 继续调用 read_tool_result 分页取证，全程零工具重放。',['S01','S04','T01']);

page('failure','12 · 保存失败的事实','工具本身执行成功了，\n但输出太大导致结果落盘失败','必须如实报告“工具已结算、仅结果保存失败”，防止模型重复执行副作用。',svg('工具执行到保存失败的时间线，文件已经改变保留效果，不自动重做',
path('M57 112H910','ink',true)+[[80,'执行工具','green'],[453,'副作用已发生','green'],[862,'结果落盘失败','red']].map(([x,a,c])=>dot(x,112,12,c)+t(x,62,a,29,C[c],700,'middle')).join('')+
file(0,234,372,248,'effect.txt',['磁盘改动已生效','保留真实效果'])+
consoleBox(438,228,514,248,'Harness 返回明确回执',['execution settled','RESULT_CAPACITY','do not re-run'],27)+
rule(535)+t(0,597,'先检查工作区实际文件状态，再决定下一步。',33,C.ink,700)+t(0,650,'记住：结果存不下 ≠ 刚才的工具没跑过。',29,C.muted)),
'当单条输出超过 16 MiB 或总目录配额耗尽时，回执会标明 execution settled 与错误码，绝不静默丢弃或诱导模型重跑命令。',['S01','S02','T03']);

page('terminal','13 · 终端仍在运行时','文件还在增长，\n不能说它已经完整封存','后台日志与已结算结果有不同的读取语义。',svg('前台结束的输出进入封存引用，后台跳过输出仍为未封存路径，没有固定哈希',
t(0,54,'进程已结算',38,C.green,700)+path('M274 41H425','green',true)+t(469,54,'关闭流 → 封存 → 引用',34,C.green,700)+
rect(0,101,952,141,C.greenBg)+ls(24,153,['有固定字节数和 SHA-256。','取消或 drain 超时的回执仍说明输出可能不完整。'],30,C.ink,53)+
rule(302)+t(0,369,'Ctrl-S 转后台',38,C.amber,700)+path('M335 356H489','amber',true)+t(532,369,'仍在写入',34,C.amber,700)+
rect(0,416,952,143,C.amberBg)+ls(24,468,['回执明确标记 unsealed，保留原日志路径。','读取路径需要当前文件权限；不伪造已完成引用。'],30,C.ink,53)+
t(0,642,'人工终端的私密字节，继续不记录、不发给模型。',29,C.ink,650)),
'后台完成通知沿用既有机制。本课没有把活跃进程变成可恢复任务，也没有将人工输入纳入结果存储。',['S02','S05']);

page('practice','14 · 亲手验证','先预测，\n再运行这三个实验','跟练使用生产 CLI 和本地服务，不需要模型密钥。',svg('三道练习：重启回读、权限拒绝、删除正文；命令和预期行为',
consoleBox(0,0,952,230,'在仓库根目录',['pnpm build','pnpm --filter @zero2agent/e2e exec vitest run', '  src/result-references.test.ts'],24)+
[['01','重启后回读','证据仍在，原工具没有再执行。'],['02','增加读取 deny 规则','结果被拒绝，旧审批不继承。'],['03','删除正文文件','明确 RESULT_MISSING，不重跑命令。']].map(([n,a,b],i)=>t(0,278+i*122,n,46,C.red,700)+t(92,275+i*122,a,33,C.ink,650)+t(92,327+i*122,b,28,C.muted)+rule(358+i*122)).join('')+
t(0,654,'下一课：压缩摘要后，还能保住哪些事实？',30,C.green,650)),
'上方后两行是一条命令，完整版本见跟练。核对请求是否只带引用、正文哈希与原工具调用次数；实际验收成绩和真实模型记录另见验收清单。',['T01','T02','D01']);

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
 const cover=`<div class="cover-frame"><header class="page-header"><span>Zero2Agent · 健壮性与上下文</span><span class="page-number">E04-S002</span></header><div class="series-masthead" data-block><h1 class="series-title">从零到一做 <span>Agent</span></h1><p class="series-description" data-prose>亲手实现 Coding Agent · 开源实战课程</p><h2 class="lesson-title">大工具结果按需读取</h2><p class="lesson-promise" data-prose>几十万字日志，只取需要的那一段。</p></div><div class="series-body">${p.body}<p class="explain" data-block data-prose>${esc(p.note)}</p></div><div class="cover-tags"><span>结果引用</span><span>按需读取</span><span>开源课程</span></div></div>`;
 fs.writeFileSync(p.file,`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=1080"><title>${esc(p.title.replaceAll('\n',''))}</title><link rel="stylesheet" href="course.css"></head><body><main class="sheet ${i===0?'cover series-cover':''}" data-page="${number}">${i===0?cover:header+heading+content}</main></body></html>\n`);
}
fs.writeFileSync('pages.json',JSON.stringify({title:'Zero2Agent · E04-S002 大工具结果按需读取',date:'2026-10-11',draft:false,publicationStatus:'unpublished',width:1080,height:1440,maxImages:18,edition:'reading-review-2026-10-17',pages:pages.map((p,i)=>({file:p.file,title:p.title.replaceAll('\n',''),number:i+1,sources:p.sources}))},null,2)+'\n');
