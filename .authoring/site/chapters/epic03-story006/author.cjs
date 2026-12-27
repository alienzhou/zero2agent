// E03-S006 editable diagrams. Generated through pnpm site:build; no external assets.
const fs = require('node:fs');
const C = {ink:'#202622',paper:'#F4F1EA',muted:'#596057',line:'#C9CDC2',white:'#FFFEF9',soft:'#E7EADF',green:'#28614D',greenBg:'#E0EBDF',red:'#B53830',redBg:'#F2DED7',amber:'#896016',amberBg:'#F0E5C9'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const t=(x,y,s,size=34,color=C.ink,weight=400,anchor='start',mono=false)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" ${mono?'class="mono"':''}>${esc(s)}</text>`;
const ls=(x,y,ss,size=34,color=C.ink,weight=400,anchor='start',gap=50,mono=false)=>ss.map((s,i)=>t(x,y+i*gap,s,size,color,weight,anchor,mono)).join('');
const box=(x,y,w,h,fill=C.white,stroke=C.line,r=12,dash='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const line=(d,color=C.ink,arrow=false,dash='')=>`<path d="${d}" class="edge" stroke="${color}" ${arrow?`marker-end="url(#${Object.keys(C).find(k=>C[k]===color)||'ink'})"`:''} ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const dot=(x,y,r=10,color=C.red)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const ring=(x,y,r=34,fill=C.paper,stroke=C.ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
const chip=(x,y,w,s,tone='green')=>box(x,y,w,50,C[tone+'Bg'],C[tone],25)+t(x+w/2,y+35,s,28,C[tone],650,'middle');
const num=(x,y,n)=>ring(x,y,24,C.ink,C.ink)+t(x,y+10,n,28,C.paper,700,'middle');
const smallTerminal=(x,y,w,h,content,status='')=>box(x,y,w,h,C.ink,C.ink,12)+dot(x+22,y+22,4,C.red)+dot(x+38,y+22,4,C.amber)+dot(x+54,y+22,4,C.green)+ls(x+24,y+68,content,29,C.paper,400,'start',47,true)+(status?t(x+24,y+h-25,status,26,'#BAC8B8'): '');
const doc=(x,y,w=90,h=118,tone='ink')=>`<path d="M${x} ${y}h${w-22}l22 22v${h-22}h-${w}Z M${x+w-22} ${y}v22h22" fill="${C.white}" stroke="${C[tone]}" stroke-width="3"/>`+line(`M${x+18} ${y+h*.40}h${w-36}M${x+18} ${y+h*.58}h${w-36}M${x+18} ${y+h*.76}h${w-48}`,C[tone]);
const svg=(label,body,h=790)=>`<svg class="diagram" viewBox="0 0 952 ${h}" width="952" height="${h}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title><defs>${Object.entries(C).map(([k,v])=>`<marker id="${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${v}"/></marker>`).join('')}</defs>${body}</svg>`;
const pages=[];
const page=(file,section,title,deck,body,note,sources,extra='')=>pages.push({file,section,title,deck,body,note,sources,extra});

page('01-cover.html','文件 Checkpoint 与回退','改错了，\n怎样安全退回？','E03-S006 · 让文件回退可控、存储有界',svg('一次文件编辑保存旧版本和新版本的去重内容块，用户预览检查后恢复旧文件',
smallTerminal(0,15,952,160,['Agent › theme=light → theme=dark','你 › 查看差异，再确认回退'])+
[[24,'旧文件','A · B · C'],[508,'新文件','A · D · C']].map(([x,a,b])=>box(x,263,420,184,C.white,C.line)+t(x+26,317,a,36,C.ink,700)+t(x+26,387,b,37,C.green,650)).join('')+
line('M236 469V533H476V583',C.green,true)+line('M718 469V533H476',C.green)+
box(123,606,706,140,C.greenBg,C.green)+t(476,664,'只保存 A、B、C、D 四个去重内容块',38,C.green,700,'middle')+t(476,718,'预览差异 → 检查三方冲突 → 确认回退',32,C.ink,550,'middle')),
'教学示意：实际内容块按滚动哈希分界。只保护受控文件工具（write_file / replace_in_file / delete），任意 shell 命令与外部副作用不在自动回退范围内。',['S01','S02'],'cover');

page('02-boundary.html','先划清恢复范围','文件退回去了，\n其他状态怎样处理？','文件、会话与日志通过调用 ID 关联；但进程与外部请求不会跟着时光倒流。',svg('文件清单保存前后版本，会话保留工具调用回执并追加恢复事实，日志只记录元信息，命令进程与外部请求不被回退',
[[66,'文件 Checkpoint','保存 before / after，只恢复受控文件','green'],[230,'会话与工具回执','保留原史，追加回退事实并提示重读文件','ink'],[394,'运行日志','按调用 ID 关联元信息，不存文件正文','ink'],[558,'命令、人工终端与外部服务','不捕获任意 shell，也不撤销外部请求','red']].map(([y,a,b,c],i)=>num(27,y,i+1)+t(84,y+10,a,37,C[c],700)+t(84,y+75,b,30,C.muted)+line(`M84 ${y+118}H952`,C.line)).join('')+
t(0,756,'按每一次受控文件工具调用做精细记录，而不是整仓时间旅行。',31,C.green,650)),
'三类记录通过 operationId / toolCallId 串联。回退文件不会抹掉历史对话，反而会在当前会话追加一条恢复记录，提醒模型重新读取文件。',['D01','S01','S03','T03']);

page('03-options.html','比较存储方案','空间小、保存快、恢复稳，\n往往需要权衡取舍','先看高频局部修改的工作负载，再选定底层存储结构。',svg('整仓副本、隐藏Git、文本补丁和分块内容寻址四种设计对比',
[[67,'整仓完整副本','无关文件也重复复制；体积随仓库线性膨胀。'],[236,'隐藏影子 Git 仓库','对象模型成熟；但每次需扫描工作树与维护索引。'],[405,'仅存链式文本补丁','单次改动紧凑；但恢复强依赖基础版本与补丁链完整。'],[574,'按路径分块 CAS','只读本次触碰的文件；未改内容块跨版本复用。']].map(([y,a,b],i)=>num(28,y,i+1)+t(85,y+12,a,37,i===3?C.green:C.ink,700)+t(85,y+75,b,29,C.muted)+line(`M85 ${y+125}H952`,C.line)).join('')),
'CAS（Content-Addressable Storage）即按内容哈希寻址存储。本课不依赖外部 Git 命令，而是用自包含的分块 CAS 直接捕获受控路径。',['R01','R02','D01']);

page('04-boundary-hook.html','Core 与宿主的连接','展示通知可以丢，\n写入前的保护必须同步等待','把 Checkpoint 接成阻塞式控制接口，而不是旁路日志回调。',svg('模型调用先权限审批，再等待before存储，然后执行工具，最后记录实际after；失败分支阻止写入',
[[20,'1 权限审批通过','被拒绝的调用零副作用，无需捕获'],[210,'2 同步保存 before','旧版本字节与清单落盘成功后才放行'],[400,'3 执行真实文件工具','即使中途报错，磁盘也可能已发生部分改动'],[590,'4 同步保存实际 after','重读磁盘真实字节入库，不盲信工具返回文本']].map(([y,a,b],i)=>box(150,y,802,137,i===1?C.greenBg:C.white,i===1?C.green:C.line)+t(178,y+53,a,36,C.ink,700)+t(178,y+106,b,29,C.muted)+(i<3?line(`M80 ${y+65}V${y+215}`,C.green,true):'')+num(80,y+40,i+1)).join('')),
'FileMutationHandler 在执行前被 await 等待：若 before 捕获失败，会立即阻止本次文件写入并转为配对错误回执。',['S01','T01']);

page('05-scope.html','只触碰相关路径','只改一个文件，\n就不必扫描整个仓库','可信的文件工具在调用前就能精确声明目标路径集合。',svg('write_file replace_in_file delete输入声明路径映射同一存储入口，terminal没有自动路径映射',
[[91,'write_file','path'],[227,'replace_in_file','path'],[363,'delete','paths[]']].map(([y,a,b])=>t(0,y,a,33,C.ink,650,'start',true)+line(`M350 ${y-10}H480`,C.green,true)+chip(520,y-40,360,b)).join('')+
line('M0 457H952',C.line)+t(0,529,'terminal / 人工交互终端',38,C.amber,700)+ls(0,599,['任意 Shell 命令可能改写任意路径，甚至调用外部网络服务。','解析命令字符串猜测受影响文件既不可靠也容易漏捕。','需要可回退保障的文件修改，应优先走上面三个专用工具。'],30,C.muted,400,'start',67)),
'只读工具和被权限门拒绝的调用不产生 Checkpoint。未来接入新写工具时，只需在元数据中声明目标路径即可复用同一套保护。',['S01','R03']);

page('06-chunks.html','内容定义分块','在文件开头插入一行，\n后面的数据块为什么还能复用？','按固定字节偏移切块会因头部插入导致后续块全部错位；按内容特征切块则会自动重新对齐。',svg('原文件A B C D和插入后X A尾部 B C D的分块示意，内容边界重新对齐后B C D可复用',
t(0,62,'原文件',38,C.ink,700)+[[0,'A'],[244,'B'],[488,'C'],[732,'D']].map(([x,s])=>box(x,106,220,105,C.greenBg,C.green)+t(x+110,172,s,44,C.green,700,'middle')).join('')+
t(0,330,'在开头插入一行后',38,C.ink,700)+box(0,375,220,105,C.redBg,C.red)+t(110,441,'A′',44,C.red,700,'middle')+[[244,'B'],[488,'C'],[732,'D']].map(([x,s])=>box(x,375,220,105,C.greenBg,C.green)+t(x+110,441,s,44,C.green,700,'middle')).join('')+
[[354],[598],[842]].map(([x])=>line(`M${x} 228V357`,C.green,true,'7 8')).join('')+
box(0,592,952,165,C.soft,C.line)+t(28,652,'切块边界由局部字节指纹决定，受影响区域之后很快重新对齐。',33,C.ink,650)+t(28,715,'多次局部编辑同一个大文件时，未改动的内容块可直接复用。',30,C.muted)),
'这就是 CDC（Content-Defined Chunking，内容定义分块）的核心优势：局部修改只新增局部变化块。',['S02','T02']);

page('07-algorithm.html','分块算法','先用滚动哈希定边界，\n再用 SHA-256 算内容地址','本课采用带最小/最大块长约束的 Gear 滚动哈希算法。',svg('数据字节经过滚动哈希，最小16KiB掩码命中或者最大256KiB时切块，随后SHA256压缩去重',
box(0,20,952,112,C.white,C.ink)+t(32,87,'rolling = (rolling << 1) + gear[byte]',30,C.ink,650,'start',true)+
line('M476 152V215',C.green,true)+box(0,236,952,167,C.greenBg,C.green)+t(30,299,'块长满 16 KiB 后，一旦滚动哈希低 16 位全为 0 即切块',33,C.green,650)+t(30,363,'若一直未命中，满 256 KiB 强制切块（文件末尾最后一块可更小）',31,C.ink)+
line('M476 424V487',C.green,true)+[[0,'SHA-256 寻址'],[329,'deflate 压缩'],[658,'仅落盘新块']].map(([x,s])=>box(x,512,294,95,C.white,C.line)+t(x+147,573,s,31,C.ink,650,'middle')).join('')+
ls(0,697,['Gear 滚动哈希只负责找切分点，SHA-256 负责寻址与校验。','读取解压时同样限制 256 KiB 上限，防止恶意压缩包。'],29,C.muted,400,'start',60)),
'16 位掩码对应的期望步长是 64 KiB 量级（叠加上 16 KiB 最小块长后，随机数据的平均块长约为 80 KiB）。',['S02']);

page('08-manifest.html','恢复所需的数据','光有一池子内容块，\n还不足以还原一个文件','Manifest 清单负责记录块顺序、文件是否存在、字节总长与读写权限位。',svg('manifest记录id状态路径beforeafter，文件版本记录有序块完整sha长度mode，块池去重',
smallTerminal(0,10,952,304,['record: UUID / sequence / state','toolCallId / operationId / sessionId','path: src/config.ts','before: { hash, size, mode, chunks }','after:  { hash, size, mode, chunks }'])+
line('M476 334V397',C.green,true)+[[0,'A'],[329,'B'],[658,'C']].map(([x,s])=>doc(x+96,428,94,114,'green')+t(x+144,602,`块 ${s}`,34,C.green,700,'middle')).join('')+
box(0,672,952,104,C.amberBg,C.amber)+t(29,716,'before: null 表示原本不存在；size: 0 表示原本是空文件。',30,C.amber,650)+t(29,757,'区分两者后，回退“新建文件”才会删除它，而不是留下空文件。',28,C.muted)),
'本课只记录普通文件的字节内容与 rwx 权限位（mode）；软链接与硬链接会被明确拒绝。',['S02','T02']);

page('09-bounds.html','容量与清理','既有分块去重，\n也有硬性的存储上限','绝不让快照目录无限膨胀，也不在超限时静默跳过保护。',svg('本课五种预算为单文件32MiB单操作64MiB最多128路径最多50条30天存储256MiB，对已完成记录回收不再引用的块',
[[68,'单文件上限','32 MiB'],[208,'单次工具调用','64 MiB / 128 个路径'],[348,'已完成记录保留','最近 50 条 / 30 天'],[488,'单工作区总存储','256 MiB / 16,384 个块']].map(([y,a,b])=>t(0,y,a,36,C.ink,700)+t(430,y,b,33,C.green,650)+line(`M0 ${y+49}H952`,C.line)).join('')+
box(0,610,952,160,C.redBg,C.red)+t(29,669,'清理后容量仍不足 → 拒绝执行本次写入',35,C.red,700)+t(29,730,'而且未结算（pending）记录受特别保护，绝不会被自动清理误删。',31,C.ink)),
'每次捕获前会自动按保留策略修剪旧记录，也可随时执行 /checkpoint-prune 手动清理。',['S02','T02']);

page('10-gc.html','回收的正确顺序','删掉过期清单之后，\n怎么知道哪些块可以安全删？','不同记录、甚至不同文件都可能引用同一个内容块，必须按引用计数回收。',svg('两条记录共享块B，删除第一条后只能回收A，B仍被第二条使用，先同步引用删除再删除块',
box(0,50,395,110,C.redBg,C.red)+t(198,120,'过期记录 1：A · B',34,C.red,700,'middle')+box(557,50,395,110,C.greenBg,C.green)+t(754,120,'保留记录 2：B · C',34,C.green,700,'middle')+
line('M190 180V276H123V349',C.red,true)+line('M250 180V250H476V349',C.red,true)+line('M680 180V250H476',C.green)+line('M780 180V280H829V349',C.green,true)+
[[0,'A','零引用 → 删除','red'],[353,'B','仍被引用 → 保留','green'],[706,'C','仍被引用 → 保留','green']].map(([x,a,b,c])=>box(x,371,246,175,C[c+'Bg'],C[c])+t(x+123,438,a,43,C[c],700,'middle')+t(x+123,502,b,30,C.ink,550,'middle')).join('')+
ls(0,663,['顺序：先删过期清单并同步目录 → 扫描存活引用 → 只删孤儿块。','若颠倒顺序先删块，中途断电会让存活清单指向缺失的块。'],29,C.muted,400,'start',62)),
'遇到损坏的清单文件时，垃圾回收会立即中止报错，防止因为漏算引用而误删仍在使用的有效块。',['S02']);

page('11-pending.html','写入中断','只有 before、缺少 after，\n决不能推断文件没变','before 发布后工具就已经动手；若中途崩溃，该记录会停在 pending 状态。',svg('持久化before后工具发生副作用，再保存after；崩溃可发生在任意两者之间，pending只能说明结果未知',
[[28,'1. before 已发布落盘','记录状态：pending'],[265,'2. 工具开始改写磁盘','中途遭遇 SIGKILL / 断电'],[502,'3. after 未能发布','磁盘文件可能已改完，也可能只写了一半']].map(([y,a,b],i)=>box(0,y,952,149,i===1?C.amberBg:i===2?C.redBg:C.greenBg,i===1?C.amber:i===2?C.red:C.green)+t(29,y+62,a,38,C.ink,700)+t(29,y+117,b,30,i===1?C.amber:i===2?C.red:C.green,600,'start',true)+(i<2?line(`M476 ${y+167}V${y+214}`,C.ink,true):'')).join('')+
t(0,751,'处理方式：用 /recover 对比 before 与当前文件，确认恢复旧版。',30,C.red,650)),
'存在未结算的 pending 记录时，系统会暂停新的受控写入，直到你核对原进程已退出并显式完成 /recover。',['S02','T02']);

page('12-conflict.html','三方比较','如果工具改完后你又手动改过，\n一键回退必须先停下来','before 是要退回的目标；after 是允许直接覆盖的预期基线；live 是此刻的磁盘文件。',svg('before旧版本after工具结果live当前文件三个版本比较，live等于after则可回退，不等则冲突',
[[0,'before','theme=light'],[330,'after','theme=dark'],[660,'live','theme=human']].map(([x,a,b])=>box(x,30,292,167,x===2?C.redBg:C.white,x===2?C.red:C.line)+t(x+25,85,a,35,C.ink,700,'start',true)+t(x+25,151,b,25,C.ink,550,'start',true)).join('')+
line('M476 222V314H806V222',C.red)+t(646,374,'after ≠ live（检测到外部改动）',36,C.red,700,'middle',true)+
box(0,459,952,154,C.redBg,C.red)+t(29,523,'拒绝回退，保护你后来的手动修改',40,C.red,700)+t(29,579,'预检阶段比对全部目标路径；按下确认执行前还会再重算一次哈希。',30,C.ink)+
t(0,727,'确认令牌绑定清单与当前文件哈希；文件一旦变化，旧令牌立即失效。',29,C.muted)),
'为什么不做 --force 强制覆盖？因为一旦覆盖了用户未提交的手工改动，那份代码就连 Checkpoint 也没存过。',['S02','T02']);

page('13-restore.html','回退也会失败','先持久化恢复意图，\n再逐个替换目标文件','跨多个文件的 delete / 回退不是操作系统级原子事务，必须支持断点续恢复。',svg('恢复意图记录from/to，文件A完成文件B未完成；重启后检查live若已为目标跳过若仍为from继续否则冲突',
box(0,10,952,127,C.greenBg,C.green)+t(29,65,'第一步：先落盘恢复意图（记录每个文件的 from / to）',34,C.green,700)+t(29,112,'回退操作自身也会生成新的 UUID，支持再次 /undo 重做。',28,C.ink)+
line('M476 157V218',C.green,true)+box(0,239,420,147)+t(25,299,'文件 A · 已替换完成',34,C.green,700)+t(25,353,'live == to',30,C.muted,500,'start',true)+box(532,239,420,147,C.amberBg,C.amber)+t(557,299,'文件 B · 中途崩溃',34,C.amber,700)+t(557,353,'live == from',30,C.muted,500,'start',true)+
[[495,'live == to','已达目标状态，直接跳过'],[600,'live == from','重新校验通过后继续替换'],[705,'live 为第三种状态','发生新冲突，立即停止并报错']].map(([y,a,b],i)=>t(0,y,a,32,C.ink,650,'start',true)+line(`M365 ${y-10}H435`,i===2?C.red:C.green,true)+t(474,y,b,32,i===2?C.red:C.green,650)).join('')),
'单文件替换使用同目录临时文件 + fsync + rename 原子替换；多文件恢复若中途中断，重启后按上面三条规则安全收尾。',['S02','T02']);

page('14-paths.html','边界与数据保护','用来救命的备份数据，\n本身也必须严加保护','Checkpoint 存储了真实文件正文，因此安全边界比只存元信息的运行日志更严。',svg('工作区普通文件可记录，软硬链接元数据依赖凭据路径排除，存储目录700文件600，哈希校验不等于加密',
[[79,'严守工作区边界','逐层解析祖先 realpath，越界立即拒绝'],[250,'拒绝特殊文件类型','软链接 / 硬链接 / 设备与管道文件一律拒绝'],[421,'排除敏感与巨量目录','.git / node_modules / .env* / *.pem / *.key'],[592,'本地私有权限控制','存储目录 0700 · 清单与数据块文件 0600']].map(([y,a,b],i)=>num(28,y,i+1)+t(85,y+10,a,37,C.ink,700)+t(85,y+75,b,30,i===2?C.red:C.muted)+line(`M85 ${y+121}H952`,C.line)).join('')),
'注意：内容块在本地只做 deflate 压缩与 SHA-256 校验，并未加密；在敏感环境中可通过 --no-checkpoints 关闭落盘。',['S02','D01']);

page('15-tui.html','完整的交互路径','先看清逐行 Diff 差异，\n再按 y 确认回退','TUI 内置专用 Checkpoint 浏览器，全程独占焦点且保留底部聊天草稿。',svg('Checkpoint列表Enter到差异r到确认预览y执行nEnterEsc取消，草稿保持且粘贴不能确认',
smallTerminal(0,5,952,185,['/checkpoints','› write_file · settings.txt'],'Enter 查看差异 · Esc 返回')+
line('M476 195V235',C.green,true)+smallTerminal(0,256,952,173,['--- settings.txt  +++ settings.txt','-theme=light     +theme=dark'],'按 r 生成回退预览 · PgUp/PgDn 翻阅')+
line('M476 449V489',C.green,true)+smallTerminal(0,510,952,173,['确认文件回退 · 已通过三方冲突预检','按 y 确认回退 · 按 n / Enter / Esc 取消'],'操作完成后自动返回并归还草稿')+
t(0,760,'防误触：弹层内粘贴整段文本不会触发 y 确认，也不会漏进聊天框。',30,C.green,650)),
'真实 PTY 验收覆盖了列表浏览、Diff 翻页、冲突拦截、默认取消、粘贴防误触与窄窗口重排。',['S03','T03']);

page('16-cli.html','无密钥也能恢复','把非交互回退拆成：\n先预览拿令牌、再带令牌确认','TUI、--plain 与单次 CLI 共用同一个底层 Checkpoint 存储与校验器。',svg('CLI列表差异预览确认与统计五种调用路径不需要模型服务',
[[58,'--checkpoints','列出当前工作区的所有 Checkpoint 记录'],[200,'--checkpoint <UUID>','查看该记录保存的 before / after 文本差异'],[342,'--undo <UUID>','检查三方冲突，打印回退计划与确认令牌 HASH'],[484,'--undo <UUID> --confirm <HASH>','核对令牌与当前磁盘文件一致后，执行回退'],[626,'--checkpoint-stats','查看逻辑总字节、去重压缩后体积与磁盘分配量']].map(([y,a,b])=>t(0,y,a,30,C.ink,700,'start',true)+t(0,y+60,b,30,C.muted)+line(`M0 ${y+102}H952`,C.line)).join('')),
'--recover <UUID> 用于处理崩溃留下的 pending 记录；所有恢复命令均在本地直接完成，无需配置模型 API Key。',['S03','T03']);

page('17-benchmark.html','用数据检验取舍','存储占用降了一个数量级，\n同时诚实记录校验开销','基准场景：4 MiB 高熵文件，连续执行 20 次头部插入修改。',svg('三个柱形条显示全量文件副本160MiB整文件压缩CAS84MiB分块CAS约5.7MiB，保存耗时不做同保证横比',
[[103,'每次存整文件副本',790,'160.0 MiB'],[303,'整文件压缩 CAS',414,'84.0 MiB'],[503,'本课：内容分块 CAS',29,'约 5.7 MiB']].map(([y,a,w,b],i)=>t(0,y,a,34,C.ink,700)+box(0,y+30,w,51,i===2?C.green:C.soft,i===2?C.green:C.line,0)+t(950,y+70,b,30,i===2?C.green:C.muted,650,'end')).join('')+
ls(0,695,['本机单次分块捕获 + fsync 落盘中位耗时约 0.16 秒。','前两项基线不含同等 fsync 保证，因此只比空间复用。'],28,C.muted,400,'start',55)),
'为什么整文件 CAS 要 84 MiB 而分块 CAS 只要 5.7 MiB？因为头部插入 1 行就会改变整文件哈希，却只改变第一个分块！',['B01']);

page('18-practice.html','跟练与下一阶段','亲手改一次、退一次、再重做一次，\n最后用手动编辑触发冲突保护','无需 API Key；用真实文件闭环为 Epic 3（从循环到产品）画上句号。',
'<div class="terminal" data-block><p class="mini">构建后在仓库根目录运行 · 临时目录自动清理</p><pre>node scripts/e03-s006-checkpoint-demo.mjs\nnode scripts/e03-s006-checkpoint-demo.mjs --tui</pre></div>'+svg('练习步骤是执行修改观察差异回退再撤销回退最后用手工修改制造冲突',
[[65,'实验 A · 捕获真实写入','把 settings.txt 从 light 改为 dark，核对落盘字节与块清单。'],[212,'实验 B · 预览、回退与重做','校验确认令牌恢复 light；再对回退记录执行 /undo 重做回 dark。'],[359,'实验 C · 手工编辑触发三方冲突','手动改成 human 后尝试用旧令牌回退，验证冲突拦截生效。']].map(([y,a,b],i)=>num(28,y,i+1)+t(84,y+11,a,35,C.ink,700)+t(84,y+72,b,29,C.muted)).join('')+t(0,537,'固定复现 Tag：E03-S006-file-checkpoints-18p',30,C.green,650),578),
'到这里，Epic 3 六节课已完整串起：多轮压缩、权限门、TUI、会话持久化、运行日志与文件回退。下一阶段进入 Epic 4：失败恢复与长任务可靠性。',['D02','T03','D01','D03']);

if(pages.length > 18) throw new Error('Single image post allows at most 18 pages, including cover');
for(const [i,p] of pages.entries()){
 const number=String(i+1).padStart(2,'0');
 const header=`<header class="page-header"><span>Zero2Agent · ${p.section}</span><span class="page-number">${number}</span></header>`;
 const heading=`<div class="heading" data-block><h1>${esc(p.title).replaceAll('\n','<br>')}</h1><p class="deck" data-prose>${esc(p.deck)}</p></div>`;
 const content=`<div class="content">${p.body}${p.note?`<p class="explain" data-block data-prose>${esc(p.note)}</p>`:''}</div>`;
 const inner=i===0?`<div class="cover-frame"><header class="page-header"><span>Zero2Agent · 从循环到产品</span><span class="page-number">E03-S006</span></header><div class="series-masthead" data-block><h1 class="series-title">从零到一做 <span>Agent</span></h1><p class="series-description" data-prose>亲手实现 Coding Agent · 开源实战课程</p><h2 class="lesson-title">${esc(p.section)}</h2><p class="lesson-promise" data-prose>改错可退回，存储有上限</p></div><div class="series-body">${p.body}<p class="explain" data-block data-prose>${esc(p.note)}</p></div><div class="cover-tags"><span>工程实战</span><span>交互设计</span><span>开源课程</span></div></div>`:header+heading+content;
 fs.writeFileSync(p.file,`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=1080"><title>${esc(p.title.replaceAll('\n',''))}</title><link rel="stylesheet" href="course.css"></head><body><main class="sheet ${p.extra}${i===0?' series-cover':''}" data-page="${number}">${inner}</main></body></html>\n`);
}
fs.writeFileSync('pages.json',JSON.stringify({title:'Zero2Agent · E03-S006 文件 Checkpoint 与回退',date:'2026-10-08',draft:false,publicationStatus:'unpublished',width:1080,height:1440,maxImages:18,edition:'v2-18-pages',pages:pages.map((p,i)=>({file:p.file,title:p.title.replaceAll('\n',''),number:i+1,sources:p.sources}))},null,2)+'\n');
