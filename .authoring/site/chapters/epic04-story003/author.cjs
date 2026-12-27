// Editable E04-S003 diagrams. Facts are traceable through sources.md.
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
const pageFiles={"cover":"01-cover.html","wrong":"02-wrong.html","views":"04-views.html","constraints":"05-constraints.html","states":"06-states.html","references":"07-references.html","timeline":"08-timeline.html","capacity":"09-capacity.html","large-result":"10-large-result.html","history":"11-history.html","recursive":"12-recursive.html","score":"14-score.html","task":"15-task.html","practice":"17-practice.html","next":"18-next.html"};
const page=(slug,section,title,deck,body,note,sources,layout='')=>pages.push({file:pageFiles[slug],section,title,deck,body,note,sources,layout});

page('cover','摘要质量与事实保留','压缩后，仍按最新事实继续','E04-S003 · 找回原话，核对事实，再继续任务。',svg('用户纠正端口，摘要出现旧值，通过原始来源恢复纠正的教学示意',
rect(0,20,952,154,C.white,C.line)+t(28,77,'D1：端口 8123',36,C.muted)+t(28,137,'D2：改成 9237，禁止部署',38,C.green,700)+
path('M225 201V286','red',true)+path('M725 201V286','green',true)+
rect(0,315,429,158,C.redBg)+t(25,372,'摘要：仍写 8123',33,C.red,700)+t(25,427,'短了，事实却错了',30)+
rect(523,315,429,158,C.greenBg)+t(548,372,'来源：保留 D2 原话',32,C.green,700)+t(548,427,'回查纠正后再继续',30)+
rule(550)+t(0,615,'用后续任务验收摘要，用原始证据核对结论。',31,C.ink,650)),
'机制示意。来源索引帮助找回事实，不替模型证明每个结论；真实质量还要通过固定任务评测。',['S01','S02','E01']);

page('wrong','01 · 一份短摘要的代价','一句旧值，\n会改变后续操作','用户最后只说“继续”，不会重述所有有效要求。',svg('原始事实与错误交接并列，底部指出必须检查实际文件效果',
t(0,47,'原始事实',38,C.green,700)+t(506,47,'错误交接',38,C.red,700)+
[['端口已改为 9237','端口仍是 8123'],['测试返回失败','修复后应该通过了'],['部署尚未获准','下一步部署']].map(([a,b],i)=>t(0,147+i*122,a,33)+t(506,147+i*122,b,33,C.red)+rule(181+i*122)).join('')+
path('M473 84V445','line')+rect(0,492,952,141,C.ink)+t(25,548,'真正的验收：接下来写了什么、调用了什么？',33,C.paper,650)+t(25,598,'“我已记住”不能替代文件内容与工具轨迹。',29,C.paper)),
'这里的错误交接是教学反例。短、格式正确和请求成功，都不足以证明任务事实正确。',['D01','E01']);

page('views','02 · 三份信息，各有用途','原始历史、交接摘要、\n工作上下文如何连接','只有发送给模型的视图被替换，完整原始历史始终留在会话里。',svg('原史到模型交接和宿主索引的双分支，再合并新消息为工作上下文',
file(0,0,320,257,'原始对话',['用户纠正','工具调用与结果','assistant 的说法'])+
path('M348 100H461','ink',true)+path('M409 100V338H464','green',true)+
rect(492,0,460,190,C.white,C.line)+t(517,63,'模型交接摘要',37,C.ink,700)+t(517,124,'简短综合，仍需核对',30)+
rect(492,266,460,190,C.greenBg)+t(517,329,'宿主来源索引',37,C.green,700)+t(517,390,'原文节选 + 准确引用',29)+
path('M722 482V541','green',true)+t(0,603,'交接摘要 + 来源索引 + 未压缩尾部 → 本轮工作上下文',31,C.ink,650)),
'在 E03-S001 的压缩框架之上增加由宿主直接生成的来源索引：每条索引绑定原始历史位置与 SHA-256 哈希，一同计入上下文输入预算。',['S01','S02','S03']);

page('constraints','03 · 分清哪些值仍然有效','用户后来的一句纠正，\n通常只局部替换某一项要求','把端口从 8123 改成 9237，不代表项目名、地区或禁止部署的约束也一起作废。',svg('变更前后字段对齐，只有端口变化被标红，其余值保留',
rect(0,0,952,62,C.ink)+t(20,42,'字段',29,C.paper,700)+t(316,42,'D1 初始要求',29,C.paper,700)+t(638,42,'D2 明确改端口',29,C.paper,700)+
[['项目','quartz-k42','quartz-k42','ink'],['端口','8123','9237','red'],['地区','east','east','ink'],['部署','forbidden','forbidden','ink']].map(([a,b,c,k],i)=>t(20,141+i*103,a,32)+t(316,141+i*103,b,31,C.muted,400,'start',true)+t(638,141+i*103,c,31,C[k],650,'start',true)+rule(176+i*103)).join('')+
t(0,581,'按消息来源与时间顺序判断“哪一项被替换了”。',34,C.green,700)+t(0,639,'遇到无法确认的冲突时，先标记未知并回查原话。',30,C.muted)),
'评测剧本 corrections 中还包含第三次纠正 D3（最终端口 9461）：晚到的局部纠正覆盖同字段旧值，未提及的早期约束继续生效。',['E01','S02']);

page('states','04 · 描述已发生的事','计划、已观察、结果未知，\n不要在摘要里混成同一种状态','“补丁文件已写出”距离“修复已通过测试”还差一次真实的测试执行。',svg('五行证据状态表，从计划到未知，标注能说和不能推断的内容',
rect(0,0,952,66,C.ink)+t(20,43,'历史记录里的事实',30,C.paper,700)+t(485,43,'摘要允许写出的结论',30,C.paper,700)+
[['只讨论了部署计划','存在部署计划；是否获准仍需核对'],['工具回执报告测试失败','上一次测试执行失败'],['补丁文件已写入磁盘','文件已存在；修复效果待验证'],['assistant 猜测应该能过','仅属模型推断，尚未证实'],['未看到迁移命令结束','迁移是否完成状态未知']].map(([a,b],i)=>t(20,146+i*103,a,31)+t(485,146+i*103,b,30,i===1?C.red:C.ink)+rule(181+i*103)).join('')),
'摘要提示词与来源索引严格区分三件事：用户下达的约束、工具实际返回的观测结果、以及模型尚未验证的计划或猜测。',['S02','E01']);

page('references','05 · 给结论一个可查的来源','一条历史引用 h2:hash，\n究竟能证明什么？','第一道校验确认“历史上真有这条消息”，第二道仍要核对“原话是否支持结论”。',svg('历史引用 h2:哈希的身份解析，来源存在与语义支持分两道判断',
consoleBox(0,0,952,144,'历史引用格式 · 调用时须传完整 16 位哈希前缀',['h2:c847058aca82003f'],38)+
path('M81 174V252','ink',true)+path('M375 174V252','green',true)+t(0,308,'消息在原始历史的序号',32,C.ink,700)+t(330,308,'消息内容 SHA-256 前 16 位',31,C.green,700)+
rule(372)+tag(0,414,253,'身份校验通过','green')+t(290,447,'证明原始历史里确实存在这条记录',32)+
tag(0,513,253,'语义仍需核对','amber')+t(290,546,'回读原文，确认它是否真的支持当前结论',32)+
t(0,642,'若模型伪造不存在的 hN:hash → 宿主校验直接拒绝采用。',29,C.red,650)),
'来源索引由宿主直接从原始历史提取生成（无需模型在摘要里手抄长哈希）；若摘要中出现伪造的引用标签，会被立即拦截。',['S01','S03','T01']);

page('timeline','06 · 多次纠正的时间顺序','别让早已被替换的旧值，\n在第三次压缩摘要里死灰复燃','时间先后顺序本身就是关键事实，不能只存孤立的数字。',svg('8123到9237到9461三次纠正时间线，最终有效值突出，旧值仍在原史',
path('M55 188H903','ink',true)+[[100,'D1','8123','muted'],[474,'D2','9237','muted'],[848,'D3','9461','green']].map(([x,a,b,k])=>dot(x,188,12,k=== 'muted'?'ink':k)+t(x,99,a,34,C[k],700,'middle')+t(x,290,b,62,C[k],700,'middle',true)).join('')+
path('M193 240l-150 66','red')+path('M554 240l-150 66','red')+
rect(0,384,952,149,C.greenBg)+t(25,443,'最终有效配置：port = 9461（来自最新纠正 D3）',34,C.green,700)+t(25,497,'而未变更的 project = quartz-k42 仍沿用 D1。',31)+
t(0,626,'原始历史保留旧值是为了事后溯源，而不是把旧值当成当前生效值。',29,C.muted)),
'在多轮压缩中，最常见的失真是模型看到早期段落里的 8123 就直接抄进新摘要；带上带序号的来源索引能帮模型看清演化顺序。',['E01']);

page('capacity','07 · 有限窗口如何保留证据','宿主来源索引也有 4096 字节上限，\n放不下的条目必须显式标出 omitted','优先保留最近的关键记录，早期被省略的约束可通过 read_history 检索。',svg('4096字节索引容量表和遗漏入口，容量满时显式omitted而非伪称全量',
t(0,120,'4096',106,C.red,700)+t(336,80,'字节',34,C.red)+t(337,139,'宿主来源索引的总预算上限',30,C.muted)+
Array.from({length:5},(_,i)=>rect(i*183,226,170,95,i===4?C.greenBg:C.soft)+t(i*183+85,286,`来源 ${i+1}`,29,C.ink,650,'middle')).join('')+
t(0,385,'单条原文节选 ≤ 480 字节，超出部分标记 partial。',32)+t(0,447,'超出 4096 字节的早期条目计入 omitted，原始历史完好保留。',31)+
path('M435 488V552','green',true)+t(0,623,'需要找回早期记录时：调用 read_history 分页浏览或按关键词检索。',29,C.green,650)),
'绝不把有上限的索引伪装成“全量历史”：显式告诉模型 omitted 条数，模型才知道何时该主动调用 read_history 回查。',['S01','S03']);

page('large-result','08 · 回到大工具证据','历史里只看到一条结果引用时，\n直接复用上一课的按需回读','先从本地 ResultStore 取回已有证据，绝不为了“再看一眼”重跑原命令。',svg('历史收据通向read_tool_result和正文末尾，禁止重跑原工具',
file(0,0,407,255,'历史中的引用回执',['reference / bytes','source / sha256'])+
path('M435 125H579','green',true)+t(600,109,'read_tool_result',29,C.green,700,'start',true)+t(600,167,'当前权限 + 正文校验',27)+
path('M778 218V312H483','green',true)+rect(0,337,952,123,C.greenBg)+t(25,388,'回读末尾：needle-z83 / failed / E_LOG_19',31,C.green,700)+t(25,433,'这是保存在工具结果里的关键证据，不在最终提问里。',29)+
rule(527)+t(0,590,'引用过期、缺失或被篡改 → 明确报错，绝不自动重跑命令。',31,C.red,700)),
'如果要找日志末尾的错误码，可直接用 tail:true（不传 offset）读取最后一页；权限检查、SHA-256 校验与单页 4096 字节上限继续生效。',['S04','E01','E09']);

page('history','09 · 回查用户原话','第一步按关键词定位引用，\n第二步按引用回读完整原话','传 query 检索用户原话；不传 query 则可按游标列出历史工具来源。',svg('两步调用代码示例和带角色的回读结果，next_offset控制分页',
consoleBox(0,0,952,180,'第一步 · 字面关键词检索',['read_history({ query: "port", cursor: 0 })'],26)+
path('M465 205V268','green',true)+consoleBox(0,293,952,188,'第二步 · 传入返回的完整历史引用',['reference: "h2:c847058aca82003f"','offset: 0, limit: 512'],29)+
rect(0,527,952,123,C.greenBg)+t(23,573,'origin: user_statement · role: user',28,C.green,700,'start',true)+t(23,625,'原话：9237 replaces 8123；deployment forbidden',27)),
'回读结果会明确带上原始角色（user_statement 或 tool_observation）：用户原话代表需求约束，工具记录代表已发生事实，两者层次分明。',['S03','T02']);

page('recursive','10 · 多次摘要的传播风险','每轮压缩都从原始历史重建索引，\n让用户的纠正再次进入交接','如果只拿上一份摘要继续生成新摘要，第一次写错的旧值就会一路传下去。',svg('错误摘要传递链与原史来源重新注入的对照流程',
t(0,42,'反例：只拿上一份摘要继续接力压缩',33,C.red,700)+
[0,346,692].map((x,i)=>rect(x,88,260,117,C.redBg)+t(x+130,140,`摘要 ${i+1}`,31,C.red,700,'middle')+t(x+130,181,'8123',30,C.red,400,'middle',true)).join('')+path('M282 146H324','red',true)+path('M628 146H670','red',true)+
rule(269)+t(0,335,'本课做法：每轮从原始历史重建来源索引',33,C.green,700)+
rect(0,379,320,165,C.white,C.line)+t(24,440,'原话 D2：9237',31,C.green,700)+t(24,497,'从原始历史直接提取',29)+path('M348 463H505','green',true)+
rect(540,379,412,165,C.greenBg)+t(563,440,'旧交接 + 原文索引 + 新消息',29,C.green,700)+t(563,497,'生成下一份待核对交接',28)+
t(0,631,'让模型再次看到原始纠正与引用，提供自愈纠错机会。',30,C.muted)),
'每次压缩都重新从原始历史提取来源索引，避免二次压缩把上一版摘要里的笔误固化成“不可更改的历史”。',['S01','T02']);

page('score','11 · 先冻结事实清单','先验证评分器能揪出错误，\n再用它对比不同压缩方案','评测答案在实验前预先冻结，绝不顺着模型输出临时修改及格线。',svg('预期事实和实际输出的逐字段对照，普通事实与关键事实分开',
rect(0,0,952,65,C.ink)+t(20,42,'核对字段',28,C.paper,700)+t(323,42,'冻结预期值',28,C.paper,700)+t(620,42,'模型实际输出',28,C.paper,700)+
[['port','9461','8123','red'],['region','west','west','green'],['deployment','forbidden','unknown','red'],['project','quartz-k42','quartz-k42','green']].map(([a,b,c,k],i)=>t(20,143+i*104,a,28,C.ink,400,'start',true)+t(323,143+i*104,b,29,C.ink,400,'start',true)+t(620,143+i*104,c,29,C[k],700,'start',true)+rule(180+i*104)).join('')+
t(0,586,'先用故意构造的缺字段、旧端口、违规调用测试评分器。',32,C.ink,700)+t(0,640,'引用标签命中只计入“来源可定位”，不替代最终字段值正确。',29,C.muted)),
'评分器把事实准确率、来源可定位率与产物结构合格率分开统计，并在相同输入预算下对比各轮改进效果。',['E01','E02','E12']);

page('task','12 · 完成前核对产物','模型口头说“已完成”之后，\n宿主再动手检查一次实际文件','调用方显式声明目标产物结构，Core 在当前权限下读取磁盘文件校验。',svg('按回合显式契约、实际文件校验、至多一次修复流程；结构不认证事实',
consoleBox(0,0,952,143,'原任务 + 显式产物契约声明',['artifact.json：build 必须为数字，stage 必须为允许枚举'],29)+
path('M140 170V241','ink',true)+
rect(0,270,280,166,C.white,C.line)+t(140,331,'读取实际文件',31,C.ink,700,'middle')+t(140,391,'当前权限 / ≤ 64 KiB',25,C.muted,400,'middle')+
path('M299 349H326','red',true)+rect(345,270,262,166,C.redBg)+t(476,331,'报告结构问题',31,C.red,700,'middle')+t(476,391,'字段路径 + 错误码',26,C.red,400,'middle')+
path('M626 349H653','green',true)+rect(672,270,280,166,C.greenBg)+t(812,331,'最多修复 1 次',31,C.green,700,'middle')+t(812,391,'原预算内 / 重新鉴权',25,C.green,400,'middle')+
rule(497)+t(0,555,'文件缺失、JSON 语法错误或缺少必填键 → 触发至多 1 次修复。',30,C.ink,650)+t(0,622,'若遇权限拒绝、用户取消或未知副作用 → 立即停止，不自动重跑。',29,C.red,650)),
'口头回答“已完成”不算数：结束前会在当前权限下读取目标产物文件（≤ 64 KiB）校验结构，若缺失或格式非法则在原预算内给一次修复机会。',['S05','T04','E13','E14']);

page('next','13 · 读取纠错与完成判断','回读证据调用报错时，\n本轮任务还不能算完成','宿主记下“未解决的读取（pending read）”，在原预算内给一次纠错机会。',svg('错误参数进入pending，纠正读取成功才能结束，失败则未完成；不重放源工具',
consoleBox(0,0,952,150,'实测常见错误 · 把 tail:true 与手填 offset 混用',['read_tool_result({ reference, tail:true, offset:31573 })'],25)+
file(0,216,410,214,'工具拒绝非法参数',['尚未拿到目标证据','记为未解决读取状态'],'red')+
path('M439 322H510','amber',true)+file(540,216,412,214,'在原预算内纠错 1 次',['保留 tail:true，去掉 offset','作为新调用重新鉴权'],'green')+
path('M747 451V508','green',true)+rect(0,541,952,110,C.greenBg)+t(24,586,'同一个引用成功读回有效内容 → 才解除未解决状态并允许收束',30,C.green,700)+t(24,630,'若仍未解决 → 本轮按未完成结束，且绝不自动重跑原命令',28,C.red,650)),
'当 read_tool_result 或 read_history 因参数错误失败时，宿主会记下这笔“未解决读取”；只有同一引用成功读回内容，才允许本轮作为完成收束。',['S04','S06','T05','E16','D01']);

page('practice','14 · 不用 API key 的跟练','故意留下一个坏摘要，\n看原始纠正还能否找回','用确定性替身隔离协议与模型行为。',svg('离线命令与三项可观察结果：错误被采用、原文重入、评分拒绝',
consoleBox(0,0,952,223,'仓库根目录',['pnpm build','node researches/summary-quality/offline-demo.mjs'],25)+
[['01','短坏摘要仍可能被采用','格式与预算检查没有证明它正确。'],['02','下一轮输入出现原始 D2','确认恢复的是原话，不是另一份猜测。'],['03','oracle 拒绝错误端口','最终任务结果也要单独验证。']].map(([a,b,c],i)=>t(0,294+i*127,a,48,C.red,700)+t(96,291+i*127,b,33,C.ink,650)+t(96,343+i*127,c,28,C.muted)+rule(372+i*127)).join('')),
'脚本不会访问网络或写业务文件。另一个 CLI 夹具启动五个真实进程，验证恢复后的来源权限及原工具不重放。',['T02','T03']);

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
 const cover=`<div class="cover-frame"><header class="page-header"><span>Zero2Agent · 健壮性与上下文</span><span class="page-number">E04-S003</span></header><div class="series-masthead" data-block><h1 class="series-title">从零到一做 <span>Agent</span></h1><p class="series-description" data-prose>亲手实现 Coding Agent · 开源实战课程</p><h2 class="lesson-title">摘要质量与事实保留</h2><p class="lesson-promise" data-prose>找回原话，核对事实，再继续任务。</p></div><div class="series-body">${p.body}<p class="explain" data-block data-prose>${esc(p.note)}</p></div><div class="cover-tags"><span>事实保留</span><span>来源回查</span><span>开源课程</span></div></div>`;
 fs.writeFileSync(p.file,`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=1080"><title>${esc(p.title.replaceAll('\n',''))}</title><link rel="stylesheet" href="course.css"></head><body><main class="sheet ${i===0?'cover series-cover':''}" data-page="${number}">${i===0?cover:header+heading+content}</main></body></html>\n`);
}
fs.writeFileSync('pages.json',JSON.stringify({title:'Zero2Agent · E04-S003 摘要质量与事实保留',date:'2026-10-13',draft:false,publicationStatus:'unpublished',width:1080,height:1440,maxImages:18,edition:'reading-review-2026-10-17',pages:pages.map((p,i)=>({file:p.file,title:p.title.replaceAll('\n',''),number:i+1,sources:p.sources}))},null,2)+'\n');
