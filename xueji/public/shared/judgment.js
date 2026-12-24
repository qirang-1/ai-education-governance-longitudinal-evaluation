// 自动生成，勿手改。生成器：tools/_build_judgment.py
// 来源：docs/_matrix_extract.json（节点相互作用矩阵与判定逻辑树_20261209.md）＋ data/bank.json
// 服务端计分、模块3呈现、离线模拟、Excel 审计表共用此唯一事实来源。
export const JUDGMENT = {
 "version": "2026-12-11.1",
 "source": "docs/节点相互作用矩阵与判定逻辑树_20261209.md",
 "nodeOrder": [
  "N01",
  "N02",
  "N03",
  "N04",
  "N05",
  "N06",
  "N07",
  "N08",
  "N09",
  "N10",
  "N11",
  "N12",
  "N13",
  "N14"
 ],
 "chains": {
  "gate": [
   "N01",
   "N02"
  ],
  "receive": [
   "N03",
   "N04",
   "N05",
   "N06",
   "N07"
  ],
  "correct": [
   "N08",
   "N09",
   "N10"
  ],
  "apply": [
   "N11",
   "N12",
   "N13",
   "N14"
  ]
 },
 "nodes": {
  "N01": {
   "id": "N01",
   "name": "生理健康",
   "position": "前置门·接收链起点",
   "selfRole": "身体状态决定大脑\"接收通道\"开多大。不适感会占住注意力资源，知识从源头就进不来。",
   "possibleCauses": [
    "睡眠不足/质量差",
    "身体不适或疾病",
    "体能与节律问题",
    "药物或饮食影响"
   ],
   "scorePresentation": {
    "strong": "稳定高分，选项集中在\"精力撑得住\"档",
    "mid": "与作息波动相关；重复施测分数漂移大",
    "weak": "全节点中最先出现的低分之一，且**接收链整体（N03–N07）中位偏低**"
   },
   "behaviorEvidence": {
    "strong": "反应时长正常，无异常 flags",
    "mid": "自述\"有时撑不住\"，尾部题目正确率下降（疲劳效应）",
    "weak": "单题过快 flag（应付式作答）或注意力检查未过"
   },
   "preNote": "无（链首）。N01 的弱基本可判为**真弱**，仅需排除乱答（flags）。",
   "judgePoints": [
    "N01 弱时，其余所有低分节点的结论一律降级为\"疑似受 N01 拖累\"，先干预再复测——对应模块3 priority 中 N01 排最前。干预先**通用定位**（问\"哪里不舒服、什么时候状态最差\"，定位身体部位与时段），再分支：睡眠→固定就寝/起床时间、睡前手机移出卧室；身体不适→就医评估提示（不诊断）；体能节律→课间活动恢复。达标参照＝能说出身体哪个部位、哪个时段状态最差，并对应到分支动作；一周后该时段状态有改善。",
    "N01 的弱基本可判为真弱，仅需排除乱答（flags）。"
   ],
   "missing": [
    "preInfluences（原文：无，链首）"
   ]
  },
  "N02": {
   "id": "N02",
   "name": "心理健康",
   "position": "前置门·与 N01 并行",
   "selfRole": "情绪是否占据注意力带宽。心事占住通道时，知识和 N01 场景一样进不来。",
   "possibleCauses": [
    "人际冲突（同学/师生/亲子）",
    "学业压力与挫败积累",
    "家庭环境",
    "青春期情绪波动",
    "少数为需要专业介入的情绪问题"
   ],
   "scorePresentation": {
    "strong": "稳定",
    "mid": "波动与近期事件相关",
    "weak": "与 N09 同向偏低概率高（回避心态）"
   },
   "behaviorEvidence": {
    "strong": "自述能命名情绪并处理",
    "mid": "\"想起来就烦\"类选项集中",
    "weak": "自述\"一坐下就想躲\""
   },
   "preNote": "无（链首）。同样以真弱为主，区别 N01 看归因词：身体信号→N01，情绪信号→N02；两者可叠加。",
   "judgePoints": [
    "N02 弱＋N09 弱时，N09 的改善建议应先走情绪（\"求助不丢人\"），而不是直接教求助步骤；持续低落提示联系心理老师/医院（卡片第4段口径），不下诊断结论。",
    "同样以真弱为主，区别 N01 看归因词：身体信号→N01，情绪信号→N02；两者可叠加。"
   ],
   "missing": [
    "preInfluences（原文：无，链首）"
   ]
  },
  "N03": {
   "id": "N03",
   "name": "认知思维",
   "position": "接收链锚点：形象思维↔抽象思维·形象库＋概念库",
   "selfRole": "能否把\"图/例子\"和\"文字/定义\"互相翻译。新内容必须挂到熟悉的形象与概念上才进得来——这是**可理解性**的地基。具体内容挂**固定、边界清晰**的形象；抽象内容（抽象函数 f(x)、集合、向量，反直觉定义如\"空集是任何集合的子集\"，字面无画面的术语）挂**浮动、边界模糊、可替换**的形象。理解与表达离不开形象，抽象思维的分水岭是**不强制具象**：类比失效时能换一个或直接按定义操作，而不是硬钉一个固定画面卡死。",
   "possibleCauses": [
    "具象经验/阅读量不足",
    "旧概念有洞",
    "习惯死记字面",
    "教学呈现偏抽象",
    "给抽象内容硬配固定画面（强制具象）"
   ],
   "scorePresentation": {
    "strong": "图文互换类题稳定高分",
    "mid": "熟悉领域能翻译，陌生术语就停在字面",
    "weak": "\"换个说法就接不上\"类选项集中；给抽象词硬配固定画面、画面套不上就停住（强制具象），或无形象也无概念连接、只背字面/符号（无挂接）；接收链普遍偏弱且 N03 是全链最低"
   },
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "三态判据——**强**：形象浮动可替换、服务于概念，类比失效能换/弃或直接按定义操作；**弱·强制具象**：硬配固定清晰画面，画面套不上就停住；**弱·无挂接**：无形象也无概念连接，只背字面/符号。浮动形象常是前语言的\"感觉\"，学生未必描述得出：判据看\"类比失效时能否换/弃、能否按定义操作\"，**不要求\"说出那个形象\"**。中学段留发展余地：正常依赖浮动形象不扣分，奖励\"不强制具象\"的出现。N03 孤弱（N01/N02 不弱、N04/N05 未到全崩）→真弱，训练落在\"日常图文互译＋为抽象内容生成浮动类比＋按定义直接操作\"。"
   ],
   "missing": []
  },
  "N04": {
   "id": "N04",
   "name": "意识留痕",
   "position": "接收链：痕迹保持",
   "selfRole": "认知思维处理过的信息有没有**被意识关注**、主动回味，留下可找回的痕迹。决定知识是左耳进右耳出，还是形成印象。",
   "possibleCauses": [
    "意识在线时间短",
    "缺回味习惯",
    "被动输入无输出动作",
    "少数为注意力本身问题（提示专项训练/就医，不诊断）"
   ],
   "scorePresentation": {
    "strong": "\"读完能说出讲了什么\"稳定",
    "mid": "短句留得住、长段丢尾；熟悉材料好、陌生材料差",
    "weak": "\"听了这句忘上句\"集中；与 N05 同弱常见"
   },
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "N04 与 N05 的分工——N04 管\"认知思维处理过的信息有没有被意识关注、留下可找回的痕迹\"，N05 管\"正在处理时注意力怎么分\"。顺序是 **N04→N05**：只有意识在线（N04），N05 才有行动目标。N04 关注 N03 分过来的全量信息，极耗脑力；N05 把大部分注意力从非关键词上抽走以降消耗、加快后续处理——哪怕非关键词，意识留痕也在工作，只是注意力被调走大部分。N04 弱＋N05 强：留痕习惯问题（练\"读一句回一句\"）；N04 弱＋N05 弱：**先修 N04**（意识在线是分配的前提），N05 按连带观察。支持动作可逐步增加心算难度（中间结果全程保持在意识里），主练 N04 痕迹保持。"
   ],
   "missing": []
  },
  "N05": {
   "id": "N05",
   "name": "关键字词分析",
   "position": "接收端·注意力分配（★重点口径）",
   "selfRole": "在意识保持的前提下，**接收时**按关键字词（\"不/至少/虽然但是\"等）调节对不同词的反应与**注意力分配**，顺着词把**理解逻辑**走通——连接旧知识是为了**理解**。决定\"哪些词需要重点反复回味、哪些是用来应对新内容的\"。",
   "possibleCauses": [
    "词性/语法基础未建立",
    "无\"重点词\"意识",
    "注意力分配能力本身弱",
    "被无关词带偏后回不来"
   ],
   "scorePresentation": {
    "strong": "关键词识别题稳定；自述\"越听越昏\"不存在",
    "mid": "短句抓得住、长句/快语速掉链；语文尚可、术语密集学科差",
    "weak": "\"被无关词带偏、跟不上老师节奏\"集中；接收链中 N05 为最低点"
   },
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "**真弱 vs 拖累**：N05 弱＋（N03≥50 且 N04≥50 且 N01/N02≥50）→真弱，训练从语文基础词性开始，专项练\"哪些是关键字词、不同类型该什么反应\"。任一前置 <50 →按前置优先。",
    "孩子的困扰发生在**听/读过程中**（越听越昏、跟不上老师）→ N05；",
    "困扰发生在**面对题目要作答时**（反复读题没思路、知识点调派不开）→ N11；",
    "两者都低：按场景拆题——\"听课场景\"题分归 N05，\"答题场景\"题分归 N11，分别下结论，禁止合并成一句\"关键词能力差\"。"
   ],
   "missing": []
  },
  "N06": {
   "id": "N06",
   "name": "复述",
   "position": "接收链：加工环节（★细分：机械 / 精细）",
   "selfRole": "把重点内容重新组织的加工环节，含两种分工：**机械复述**（完整不差地还原原文/定义，痕迹→可输出文本的保真度）与**精细复述**（用自己的话讲清每个字词的含义与作用，字面→意义的转换深度）。两者互为脚手架，形成螺旋：N05 筛出关键词→据此组织理解（精细复述，但可能不全面）→凭理解尝试还原原文（机械复述）→还原不出的地方正是没理解/没链接的缺口→回头补精细复述。精细复述帮助 N05 分配注意力、与旧框架建立链接方便记忆；机械复述暴露理解缺口反哺精细复述，使理解更全面、记忆更深刻、更易被响应。（螺旋为同节点细分互促，**不入相互作用矩阵边**；\"精细帮 N05 分配注意力\"只作训练机制描述，不做归因边。）",
   "possibleCauses": [
    "只练一种复述（只背不解或只解不背）",
    "精细复述不全面就停止而未用机械复述回味找缺口",
    "痕迹浅没留住原材料（N04）",
    "概念翻译弱讲不清字词含义（N03）",
    "没圈住该展开的词（N05）"
   ],
   "scorePresentation": "",
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "**细分判定规则**：题库对 N06 两态分设题时（管理端可按子标签拆），必须分开出分、分开走上面的两条路径；只合并按一个 N06 分时，结论里要注明\"未区分机械/精细，建议补题\"。"
   ],
   "missing": [
    "scorePresentation（顶层无合计三档表，原文按两态分别给出）",
    "postInfluences[*].scoreEffect（原文 6a/6b 对后置仅给机制与强度）"
   ]
  },
  "N07": {
   "id": "N07",
   "name": "思维导图",
   "position": "接收链终点：有序存放",
   "selfRole": "把加工后的内容压缩成可解压、按规律有序存放的结构（一个词记一章），决定调用速度。",
   "possibleCauses": [
    "没做结构整理",
    "关系词缺失",
    "只有教材目录没自己的网",
    "注意力没按重点词分配（N05）",
    "内容没经复述加工（N06），导致没有可存放的成品"
   ],
   "scorePresentation": {
    "strong": "\"顺框架能默背、能说出节点间关系\"",
    "mid": "单章串得起来、跨章连线弱",
    "weak": "\"知识是散的、答题卡壳、复习串不成线\""
   },
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "N07 是\"接收→应用\"的闸门。校正链（N08–N10）的素材也来自有序结构；N07 弱时应用链的低分默认先看它，再看 N11。"
   ],
   "missing": [
    "preInfluences[N06].scoreEffect（N06 对 N07 的后置描述未给得分呈现原句）"
   ]
  },
  "N08": {
   "id": "N08",
   "name": "反馈机制",
   "position": "校正链入口",
   "selfRole": "主动用考试/做题发现接收环节哪里没做到位，回到问题点修复——对要对得清楚，错要错得明白。",
   "possibleCauses": [
    "只对答案不看原因",
    "无并排对比习惯",
    "把错归于\"粗心\""
   ],
   "scorePresentation": {
    "strong": "能定位自己错在哪一步、归到哪个环节",
    "mid": "知道错了、说不清差在哪一步",
    "weak": "\"同样的错反复犯、错了也不知道为啥\""
   },
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "接收链≥50 而 N08 弱 → 真弱，练\"错题两栏并排（正确想法/当时想法）\"。N08 弱＋接收链大面积弱 → 先接收后反馈——反馈技能对着空仓库无效。",
    "N08 的\"弱\"更多出现在**接收正常但从不复盘**的孩子身上。"
   ],
   "missing": [
    "preInfluences[N01–N07 整体].strength",
    "preInfluences[N01–N07 整体].scoreEffect"
   ]
  },
  "N09": {
   "id": "N09",
   "name": "求知获知",
   "position": "校正链：外部补流",
   "selfRole": "经反馈机制（N08）定位到具体问题、并尝试自行修复仍无法解决时，主动找到**对的**帮助（书/老师/同学/工具），让自己继续往下走。前提是\"自己解决不了\"——能自查自修的不必求助；正确求助是学习能力的一部分。",
   "possibleCauses": [
    "不知道渠道",
    "不好意思开口（情绪占用，N02）",
    "没识别自己需要什么帮助（反馈定位缺失，N08）",
    "曾求助被否定"
   ],
   "scorePresentation": {
    "strong": "能说出\"我需要哪类帮助\"并找对人",
    "mid": "会问但问不出具体问题（\"这题不会\"式求助）",
    "weak": "\"一道题干耗半节课\""
   },
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "N09 是校正链中唯一\"对外\"的环节。弱要区分\"定位不出（N08 弱，先修反馈）\"与\"定位得出但不敢/不会问（N09 真弱）\"。弱且 N02 强→练求助句式与渠道清单；弱且 N02 弱→先情绪后技能。"
   ],
   "missing": [
    "preInfluences[N04/N05].strength",
    "preInfluences[N04/N05].scoreEffect"
   ]
  },
  "N10": {
   "id": "N10",
   "name": "对比分析",
   "position": "校正链：多视角核对",
   "selfRole": "不断发掘其他角度理解和核对（作者/读者/主人公/大时代视角、图文互换），发现漏掉的、想偏的。",
   "possibleCauses": [
    "只练过一种解法表征",
    "无视角清单",
    "缺\"出题人意识\""
   ],
   "scorePresentation": {
    "strong": "能预判改描述留陷阱，主动换角度自查",
    "mid": "提示下能换角度，自发不会",
    "weak": "\"考完才拍腿原来要这样\""
   },
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "N10 孤弱→给它\"视角清单\"（问老师/收集\"从XX视角看\"句式）；与 N03 同弱→先修 N03。"
   ],
   "missing": []
  },
  "N11": {
   "id": "N11",
   "name": "读题提炼",
   "position": "输出端起点（★重点口径）",
   "selfRole": "面对题目/任务，识别信息后构建**\"怎么应对\"的逻辑**——分清已知条件、作答目标，把**知识点**组织分配出来（连接旧知识是为了**应对**，不是为了理解）。它分配的是**知识点**，不是注意力。",
   "possibleCauses": [
    "没做过\"字词作用\"分析",
    "动笔前不搭应对链",
    "旧知识连接对象选错（术语对应不上章节）"
   ],
   "scorePresentation": {
    "strong": "圈条件/目标/限制稳定准；\"先搭应对链\"有痕迹",
    "mid": "熟悉题型能拆，陌生表述读三遍没思路",
    "weak": "\"反复读题没有思路、懂了但写不出、知识点调派不开\""
   },
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "**真弱判定**：N07/N03/N10/N01/N02 均 ≥50 而 N11<50 →真弱，练\"逐字析字词作用→对照答案看字词链接到哪个知识点→动笔前搭'条件→调哪些知识点→先答什么'\"。"
   ],
   "missing": []
  },
  "N12": {
   "id": "N12",
   "name": "陈列匹配",
   "position": "应用链：四层判断树（★细分四层）",
   "selfRole": "在还没形成很好的答题应对时，靠固定判断流程快速找解法。四层递进：**L1 直接匹配 → L2 深度匹配 → L3 条件转化 → L4 转化前置**。整体前置：N11（≥50 才有干净的输入）；各层另有专属依赖。",
   "possibleCauses": [],
   "scorePresentation": "",
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "题库若给 N12 分设四层题，必须分层出分并按上表逐层归因；只有一个 N12 总分时，结论标注\"未分层，建议按条件—模型配对卡先测 L1/L2\"。",
    "整体良好标准（哪怕状态不佳也能靠流程解出来）意味着 N12 训练目标是\"流程自动化\"，与状态类节点（N01/N02/N05）弱相关——N12 在疲劳/情绪差时仍稳，说明流程已自动化。考试端（应用链 N11–N14）整体判定见判定树第 4 关：先 N11 排除 N07/N03，再 N12 分层回溯，N13 查思路拖累，N14 查纯练习方式。"
   ],
   "missing": [
    "possibleCauses（原文未单列，依赖与弱呈现见四层细分）",
    "scorePresentation（原文无合计三档表，按四层弱呈现给出）",
    "postInfluences[*].scoreEffect",
    "subnodes.L1.dependencies[N11].strength",
    "subnodes.L2.dependencies[N06 精细复述].mechanism"
   ]
  },
  "N13": {
   "id": "N13",
   "name": "合理输出",
   "position": "应用链：完整表达",
   "selfRole": "把想好的应对按步骤完整表达——别人看得懂，也方便自己检查。想得到还要写得出。",
   "possibleCauses": [
    "习惯性跳步（认为\"这步不用写\"）",
    "思路本身没理清",
    "无自检动作"
   ],
   "scorePresentation": {
    "strong": "\"因为啥→所以啥\"完整，可复述给他人",
    "mid": "会做的题丢步骤分，简单题全对",
    "weak": "丢三落四、答案正确过程空白"
   },
   "behaviorEvidence": "",
   "preNote": "",
   "judgePoints": [
    "**鉴别**（题库有跳步情境题时）：N13 弱＋N11/N12 强→输出习惯问题，练\"讲给家长听＋合上答案检查步骤可复现性\"；N13 弱＋N11/N12 弱→**思路拖累**，先修 N11/N12，直接练书写规范无效。"
   ],
   "missing": [
    "preInfluences[N12].scoreEffect",
    "postInfluences[*].scoreEffect"
   ]
  },
  "N14": {
   "id": "N14",
   "name": "劳动致知",
   "position": "应用链终点：实践校验",
   "selfRole": "拒绝只在大脑里理解，亲手重做、换题复现——实践出真知；是全链的**验收环**。",
   "possibleCauses": [
    "只读答案不动笔",
    "记住了原题样子而非方法",
    "无\"合上答案复现\"习惯"
   ],
   "scorePresentation": {
    "strong": "合上书完整重做对、新同类题可复现",
    "mid": "重做会、换题半对",
    "weak": "\"听讲觉得懂、重做不顺畅、换个样子就懵\""
   },
   "behaviorEvidence": "",
   "preNote": "**全链汇入**。N14 弱几乎总伴随至少一个应用链前环偏弱；若 N11–N13 全强而 N14 弱→是**纯练习方式**问题（只看不做），直接练\"合上答案回到原题＋同类新题复现\"。",
   "judgePoints": [
    "N14 弱几乎总伴随至少一个应用链前环偏弱；若 N11–N13 全强而 N14 弱→是纯练习方式问题（只看不做），直接练\"合上答案回到原题＋同类新题复现\"。"
   ],
   "missing": [
    "preInfluences[N13].mechanism",
    "preInfluences[N12].scoreEffect",
    "preInfluences[N06 精细].scoreEffect",
    "postInfluences[0].strength（原文未给回路强度词）"
   ]
  }
 },
 "subnodes": {
  "N03": [
   {
    "id": "形象库",
    "node": "N03",
    "name": "形象库",
    "key": "N03.形象库",
    "definition": "把新内容挂到具体的例子、画面、生活现象上——先有形象，抽象说法才有落点。抽象内容的形象是浮动、边界模糊、可替换的（一团“结构感”、一个随时能换的松散类比），同样合法入库。",
    "selfRole": "把新内容挂到具体的例子、画面、生活现象上——先有形象，抽象说法才有落点。抽象内容的形象是浮动、边界模糊、可替换的（一团“结构感”、一个随时能换的松散类比），同样合法入库。",
    "good": "学一个新说法时，能自己举出一个具体例子或画出一张图，而不是只记住字面。举不出固定例子时，能给出一个松散类比或“感觉像什么”，也算挂上了。",
    "action": "每学一个新概念，先写一句“它像什么”，配一个自己的例子或一张简图，再抄定义。",
    "why": "新内容要挂在熟悉的形象上才进得来；没有形象，抽象说法就停在字面。",
    "items": [
     "J-A-23",
     "S-A-23"
    ],
    "missingItems": [],
    "upstream": [],
    "post": [],
    "weakPresentation": "",
    "possibleCauses": [],
    "order": 0
   },
   {
    "id": "概念库",
    "node": "N03",
    "name": "概念库",
    "key": "N03.概念库",
    "definition": "把几道例题的共同规律用一句话或一个式子概括出来，并能用新案例检验；也能直接按定义与规则操作抽象对象（如抽象函数f(x)、集合），接受反直觉定义（如空集是任何集合的子集）并据其推理，不强行配固定画面。",
    "selfRole": "把几道例题的共同规律用一句话或一个式子概括出来，并能用新案例检验；也能直接按定义与规则操作抽象对象（如抽象函数f(x)、集合），接受反直觉定义（如空集是任何集合的子集）并据其推理，不强行配固定画面。",
    "good": "能从几个具体案例抽出一条一般规律并拿新案例验证；面对没有直观图景的抽象对象，能按定义直接操作，类比失效时能换或弃。",
    "action": "做完同类题后写一句“这几题共同的地方是……”，再找一道新题验证这句话对不对。",
    "why": "概念库负责“归类”；规律概括不出来，题目就只能一道道孤立地记。",
    "items": [
     "J-B-23",
     "S-B-23",
     "Q043"
    ],
    "missingItems": [],
    "upstream": [],
    "post": [],
    "weakPresentation": "",
    "possibleCauses": [],
    "order": 1
   }
  ],
  "N06": [
   {
    "id": "6a",
    "node": "N06",
    "name": "机械复述",
    "key": "N06.6a",
    "definition": "能完整不差地背出原文/定义——痕迹到可输出文本的保真度。",
    "selfRole": "痕迹→可输出文本的保真度；是记忆强度的表层指标。凭精细复述的理解尝试还原原文/原对话来回味——还原不出的地方正是没理解/没链接的缺口，反哺精细复述使其更全面。",
    "good": "合上书能把一个定义或公式完整写出/默述出来，不漏关键部分。",
    "action": "合书默述一遍→开书补漏→再合书讲一遍，每天 3 句，连续两周。",
    "why": "复述的原材料就是痕迹；机械复述差而注意力尚可，多半是输出练习量不够。机械复述不只是背诵：凭理解尝试还原原文，还原不出的地方正是没理解、没链接的缺口，回头补精细复述，理解更全面、记忆更深刻。",
    "items": [
     "J-A-05改",
     "Q028"
    ],
    "missingItems": [],
    "upstream": [
     "N04",
     "N05"
    ],
    "post": [
     "N07",
     "N12"
    ],
    "weakPresentation": "背诵/还原类选项差；**弱＋N04 弱**=原材料没留住；**弱＋N04/N05 中上**=输出训练量不足，练\"合书讲3句再补漏\"。",
    "possibleCauses": [
     "练习量不足",
     "痕迹浅没留住原材料（N04）",
     "无分块策略"
    ],
    "order": 0
   },
   {
    "id": "6b",
    "node": "N06",
    "name": "精细复述",
    "key": "N06.6b",
    "definition": "能讲清每个字词的含义与作用——记住的是字面还是意思的分水岭。第一次精细复述可能不全面，需借机械复述回味补全。",
    "selfRole": "字面→意义的转换深度；\"记住的是字面还是意思\"的分水岭。第一次精细复述可能不全面，需借机械复述回味补全；精细复述帮助 N05 分配注意力、与旧框架建立链接方便记忆。",
    "good": "被问“为什么是这个结论”时，能从定义出发解释关键字词，而不是只报结论。",
    "action": "挑一个核心概念，逐字词解释含义与作用，讲给同学听，卡住的地方回书里查。",
    "why": "精细复述弱要先看 N03：概念翻译弱是被拖累；N03 不弱才是“背了没解”的习惯问题。",
    "items": [
     "S-A-05改",
     "Q099改",
     "S-B-13"
    ],
    "missingItems": [],
    "upstream": [
     "N03",
     "N05"
    ],
    "post": [
     "N07",
     "N10",
     "N11"
    ],
    "weakPresentation": "**弱＋N03 弱**→被拖（先修 N03）；**弱＋N03 强**→真弱，是\"背了没解\"的习惯问题；典型现象题＝\"考试在正确答案和诱导答案间犹豫\"。",
    "possibleCauses": [
     "概念翻译能力弱（N03）",
     "没圈住该展开的词（N05）",
     "只背不解"
    ],
    "order": 1
   }
  ],
  "N12": [
   {
    "id": "L1",
    "node": "N12",
    "name": "直接匹配",
    "key": "N12.L1",
    "definition": "平行框架里能否直接答——见过的题型能不能一眼配上模型。",
    "selfRole": "平行框架里能否直接答——见过的题型能不能一眼配上模型。",
    "good": "看到熟悉题型，能说出它考哪个知识点、从哪一步入手。",
    "action": "做“题型—模型”配对卡：正面写题面特征，背面写对应模型与第一步，每天 5 张。",
    "why": "L1 弱先查 N07：调不出（存放索引乱）会冒充配不上，练匹配技巧无效。",
    "items": [
     "S-B-07",
     "S-A-07"
    ],
    "missingItems": [],
    "upstream": [
     "N07",
     "N06"
    ],
    "post": [],
    "weakPresentation": "见过的题型也配不上→L1 层失败，优先查 N07；**L1 弱＋N07 弱**＝存取得问题，不是匹配技巧问题。",
    "possibleCauses": [],
    "order": 0
   },
   {
    "id": "L2",
    "node": "N12",
    "name": "深度匹配",
    "key": "N12.L2",
    "definition": "把术语的详细理解拆开看能否答——题面换一层说法还认不认得。",
    "selfRole": "把术语的详细理解拆开看能否答——题面换一层说法还认不认得。",
    "good": "题目换个说法或改写一层，仍能指出考的是同一个模型，并说明选项为什么对/错。",
    "action": "把一道会的题改写成三种说法（换词、换图、换情境），每种都重做一遍。",
    "why": "L2 弱要看 N03 与精细复述：语义地基不牢，换说法就断。",
    "items": [
     "J-B-07"
    ],
    "missingItems": [],
    "upstream": [
     "N03",
     "N06"
    ],
    "post": [],
    "weakPresentation": "题面改写一层就配不上；**L2 弱＋N03/N06精细 弱**→语义地基问题；L2 弱而上两者强→缺\"拆术语\"流程训练。",
    "possibleCauses": [],
    "order": 1
   },
   {
    "id": "L3",
    "node": "N12",
    "name": "条件转化",
    "key": "N12.L3",
    "definition": "条件不能直接配时做等价转化——先推出新条件或搭一条新通道。",
    "selfRole": "条件不能直接配时做等价转化——先推出新条件或搭一条新通道。",
    "good": "条件不够直接时，能先推出一个新条件、画辅助线或换一个叙述角度，而不是停在原地。",
    "action": "遇到卡住的题，先写“我还能先确定什么”，做一步等价转化再看能不能解。",
    "why": "L3 弱先修 N10：视角与表征互换能力不够，转化就没有抓手。",
    "items": [
     "AI-初-N12-01",
     "AI-初-N12-02",
     "Q059"
    ],
    "missingItems": [],
    "upstream": [
     "N10",
     "N03"
    ],
    "post": [],
    "weakPresentation": "需要变形的题全放弃；**L3 弱＋N10 弱**→先修 N10。",
    "possibleCauses": [],
    "order": 2
   },
   {
    "id": "L4",
    "node": "N12",
    "name": "转化前置",
    "key": "N12.L4",
    "definition": "转化需要的知识本身缺失，先补前置知识——知道缺什么、知道去哪补。",
    "selfRole": "转化需要的知识本身缺失，先补前置知识——知道缺什么、知道去哪补。",
    "good": "遇到没见过的题，能判断它考哪一块、缺哪些条件，并知道找谁/去哪补。",
    "action": "卡住时写两栏：“我缺的是哪一块知识”“今天找谁或哪份资料补”，当天补完。",
    "why": "L4 弱要看 N09：不是流程不会走，是补漏渠道断了。",
    "items": [
     "AI-初-N12-03"
    ],
    "missingItems": [],
    "upstream": [
     "N09",
     "N08"
    ],
    "post": [],
    "weakPresentation": "卡在\"不知道缺什么/不知道怎么补\"；**L4 弱＋N09 弱**→是补漏渠道断了，不是流程不会走。",
    "possibleCauses": [],
    "order": 3
   }
  ]
 },
 "edges": [
  {
   "from": "N01",
   "to": "N03",
   "kind": "post",
   "via": "",
   "strength": "高（带宽性）",
   "level": 3,
   "mechanism": "通道没开全，后面每一环拿到的原料都缺",
   "scoreEffect": "接收链普遍落在\"中\"，很少出现单点孤弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N03–N07 全体\", \"strength\": \"高（带宽性）\", \"mechanism\": \"通道没开全，后面每一环拿到的原料都缺\", \"scoreEffect\": \"接收链普遍落在\\\"中\\\"，很少出现单点孤弱\"}"
  },
  {
   "from": "N01",
   "to": "N04",
   "kind": "post",
   "via": "",
   "strength": "高（带宽性）",
   "level": 3,
   "mechanism": "困倦直接吃掉\"意识在线时长\"和注意力分配能力",
   "scoreEffect": "接收链普遍落在\"中\"，很少出现单点孤弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N03–N07 全体\", \"strength\": \"高（带宽性）\", \"mechanism\": \"通道没开全，后面每一环拿到的原料都缺\", \"scoreEffect\": \"接收链普遍落在\\\"中\\\"，很少出现单点孤弱\"}"
  },
  {
   "from": "N01",
   "to": "N05",
   "kind": "post",
   "via": "",
   "strength": "高（带宽性）",
   "level": 3,
   "mechanism": "困倦直接吃掉\"意识在线时长\"和注意力分配能力",
   "scoreEffect": "接收链普遍落在\"中\"，很少出现单点孤弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N03–N07 全体\", \"strength\": \"高（带宽性）\", \"mechanism\": \"通道没开全，后面每一环拿到的原料都缺\", \"scoreEffect\": \"接收链普遍落在\\\"中\\\"，很少出现单点孤弱\"}"
  },
  {
   "from": "N01",
   "to": "N06",
   "kind": "post",
   "via": "",
   "strength": "高（带宽性）",
   "level": 3,
   "mechanism": "通道没开全，后面每一环拿到的原料都缺",
   "scoreEffect": "接收链普遍落在\"中\"，很少出现单点孤弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N03–N07 全体\", \"strength\": \"高（带宽性）\", \"mechanism\": \"通道没开全，后面每一环拿到的原料都缺\", \"scoreEffect\": \"接收链普遍落在\\\"中\\\"，很少出现单点孤弱\"}"
  },
  {
   "from": "N01",
   "to": "N07",
   "kind": "post",
   "via": "",
   "strength": "高（带宽性）",
   "level": 3,
   "mechanism": "通道没开全，后面每一环拿到的原料都缺",
   "scoreEffect": "接收链普遍落在\"中\"，很少出现单点孤弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N03–N07 全体\", \"strength\": \"高（带宽性）\", \"mechanism\": \"通道没开全，后面每一环拿到的原料都缺\", \"scoreEffect\": \"接收链普遍落在\\\"中\\\"，很少出现单点孤弱\"}"
  },
  {
   "from": "N01",
   "to": "N11",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "经接收链二阶传导＋考试现场状态",
   "scoreEffect": "应用链分数被整体压低 1 档左右",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N11–N14\", \"strength\": \"中\", \"mechanism\": \"经接收链二阶传导＋考试现场状态\", \"scoreEffect\": \"应用链分数被整体压低 1 档左右\"}"
  },
  {
   "from": "N01",
   "to": "N12",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "经接收链二阶传导＋考试现场状态",
   "scoreEffect": "应用链分数被整体压低 1 档左右",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N11–N14\", \"strength\": \"中\", \"mechanism\": \"经接收链二阶传导＋考试现场状态\", \"scoreEffect\": \"应用链分数被整体压低 1 档左右\"}"
  },
  {
   "from": "N01",
   "to": "N13",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "经接收链二阶传导＋考试现场状态",
   "scoreEffect": "应用链分数被整体压低 1 档左右",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N11–N14\", \"strength\": \"中\", \"mechanism\": \"经接收链二阶传导＋考试现场状态\", \"scoreEffect\": \"应用链分数被整体压低 1 档左右\"}"
  },
  {
   "from": "N01",
   "to": "N14",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "经接收链二阶传导＋考试现场状态",
   "scoreEffect": "应用链分数被整体压低 1 档左右",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N11–N14\", \"strength\": \"中\", \"mechanism\": \"经接收链二阶传导＋考试现场状态\", \"scoreEffect\": \"应用链分数被整体压低 1 档左右\"}"
  },
  {
   "from": "N02",
   "to": "N03",
   "kind": "post",
   "via": "",
   "strength": "高（带宽性，同 N01）",
   "level": 3,
   "mechanism": "注意力被心事占用",
   "scoreEffect": "接收链整体中位偏低",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N03–N07\", \"strength\": \"高（带宽性，同 N01）\", \"mechanism\": \"注意力被心事占用\", \"scoreEffect\": \"接收链整体中位偏低\"}"
  },
  {
   "from": "N02",
   "to": "N04",
   "kind": "post",
   "via": "",
   "strength": "高（带宽性，同 N01）",
   "level": 3,
   "mechanism": "反刍思维挤掉\"主动回味\"",
   "scoreEffect": "接收链整体中位偏低",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N03–N07\", \"strength\": \"高（带宽性，同 N01）\", \"mechanism\": \"注意力被心事占用\", \"scoreEffect\": \"接收链整体中位偏低\"}"
  },
  {
   "from": "N02",
   "to": "N05",
   "kind": "post",
   "via": "",
   "strength": "高（带宽性，同 N01）",
   "level": 3,
   "mechanism": "注意力被心事占用",
   "scoreEffect": "接收链整体中位偏低",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N03–N07\", \"strength\": \"高（带宽性，同 N01）\", \"mechanism\": \"注意力被心事占用\", \"scoreEffect\": \"接收链整体中位偏低\"}"
  },
  {
   "from": "N02",
   "to": "N06",
   "kind": "post",
   "via": "",
   "strength": "高（带宽性，同 N01）",
   "level": 3,
   "mechanism": "注意力被心事占用",
   "scoreEffect": "接收链整体中位偏低",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N03–N07\", \"strength\": \"高（带宽性，同 N01）\", \"mechanism\": \"注意力被心事占用\", \"scoreEffect\": \"接收链整体中位偏低\"}"
  },
  {
   "from": "N02",
   "to": "N07",
   "kind": "post",
   "via": "",
   "strength": "高（带宽性，同 N01）",
   "level": 3,
   "mechanism": "注意力被心事占用",
   "scoreEffect": "接收链整体中位偏低",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N03–N07\", \"strength\": \"高（带宽性，同 N01）\", \"mechanism\": \"注意力被心事占用\", \"scoreEffect\": \"接收链整体中位偏低\"}"
  },
  {
   "from": "N02",
   "to": "N09",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "求助羞耻/低自我效能",
   "scoreEffect": "**N02 弱＋N09 弱**是典型组合：不是不知道能问，是不好意思问",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N09\", \"strength\": \"中\", \"mechanism\": \"求助羞耻/低自我效能\", \"scoreEffect\": \"**N02 弱＋N09 弱**是典型组合：不是不知道能问，是不好意思问\"}"
  },
  {
   "from": "N02",
   "to": "N11",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "考试焦虑干扰读题与表达",
   "scoreEffect": "应用链在\"考试场景\"题上掉分、平时场景题尚可",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N11/N13\", \"strength\": \"中\", \"mechanism\": \"考试焦虑干扰读题与表达\", \"scoreEffect\": \"应用链在\\\"考试场景\\\"题上掉分、平时场景题尚可\"}"
  },
  {
   "from": "N02",
   "to": "N13",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "考试焦虑干扰读题与表达",
   "scoreEffect": "应用链在\"考试场景\"题上掉分、平时场景题尚可",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N11/N13\", \"strength\": \"中\", \"mechanism\": \"考试焦虑干扰读题与表达\", \"scoreEffect\": \"应用链在\\\"考试场景\\\"题上掉分、平时场景题尚可\"}"
  },
  {
   "from": "N03",
   "to": "N04",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "听不懂的内容没法\"回味\"",
   "scoreEffect": "N03 弱＋N04 中/弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N04\", \"strength\": \"中\", \"mechanism\": \"听不懂的内容没法\\\"回味\\\"\", \"scoreEffect\": \"N03 弱＋N04 中/弱\"}"
  },
  {
   "from": "N03",
   "to": "N05",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "词义都不牢，判断不了哪个词重要",
   "scoreEffect": "N05 被拖低，但**不会反过来**：N05 弱不必然拖 N03",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N05\", \"strength\": \"中\", \"mechanism\": \"词义都不牢，判断不了哪个词重要\", \"scoreEffect\": \"N05 被拖低，但**不会反过来**：N05 弱不必然拖 N03\"}"
  },
  {
   "from": "N03",
   "to": "N06",
   "kind": "post",
   "via": "N06.6a",
   "strength": "高",
   "level": 3,
   "mechanism": "精细复述=讲清字词含义，依赖翻译能力",
   "scoreEffect": "机械复述尚可、精细复述差",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N06（精细）\", \"strength\": \"高\", \"mechanism\": \"精细复述=讲清字词含义，依赖翻译能力\", \"scoreEffect\": \"机械复述尚可、精细复述差\"}"
  },
  {
   "from": "N03",
   "to": "N07",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "关系认知弱→网连不起来",
   "scoreEffect": "有散点、缺关系连线",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N07\", \"strength\": \"中\", \"mechanism\": \"关系认知弱→网连不起来\", \"scoreEffect\": \"有散点、缺关系连线\"}"
  },
  {
   "from": "N03",
   "to": "N10",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "视角互换本质是表征互换（图文/角色）",
   "scoreEffect": "换角度题掉分",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N10\", \"strength\": \"中\", \"mechanism\": \"视角互换本质是表征互换（图文/角色）\", \"scoreEffect\": \"换角度题掉分\"}"
  },
  {
   "from": "N03",
   "to": "N11",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "旧概念是\"应对逻辑\"的连接对象；术语对应不上章节",
   "scoreEffect": "N11 弱且 N03 弱→是\"连不上\"，不是\"不懂读题\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N11\", \"strength\": \"中\", \"mechanism\": \"旧概念是\\\"应对逻辑\\\"的连接对象；术语对应不上章节\", \"scoreEffect\": \"N11 弱且 N03 弱→是\\\"连不上\\\"，不是\\\"不懂读题\\\"\"}"
  },
  {
   "from": "N01",
   "to": "N03",
   "kind": "pre",
   "via": "",
   "strength": "高（带宽性）",
   "level": 3,
   "mechanism": "通道没开，积累形象/概念的机会本身就少",
   "scoreEffect": "接收链普遍落在\"中\"，很少出现单点孤弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N01/N02\", \"strength\": \"高（带宽性）\", \"mechanism\": \"通道没开，积累形象/概念的机会本身就少\", \"upstreamScore\": \"N01 或 N02 <50\", \"distinction\": \"前置弱→先修通道再复测，N03 暂不定真弱\", \"scoreEffect\": \"接收链普遍落在\\\"中\\\"，很少出现单点孤弱\"}"
  },
  {
   "from": "N02",
   "to": "N03",
   "kind": "pre",
   "via": "",
   "strength": "高（带宽性）",
   "level": 3,
   "mechanism": "通道没开，积累形象/概念的机会本身就少",
   "scoreEffect": "接收链普遍落在\"中\"，很少出现单点孤弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N01/N02\", \"strength\": \"高（带宽性）\", \"mechanism\": \"通道没开，积累形象/概念的机会本身就少\", \"upstreamScore\": \"N01 或 N02 <50\", \"distinction\": \"前置弱→先修通道再复测，N03 暂不定真弱\", \"scoreEffect\": \"接收链普遍落在\\\"中\\\"，很少出现单点孤弱\"}"
  },
  {
   "from": "N04",
   "to": "N05",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "没痕迹可分配注意力——N05 的原料是 N04 留下的内容",
   "scoreEffect": "N04 弱＋N05 中/弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N05\", \"strength\": \"中\", \"mechanism\": \"没痕迹可分配注意力——N05 的原料是 N04 留下的内容\", \"scoreEffect\": \"N04 弱＋N05 中/弱\"}"
  },
  {
   "from": "N04",
   "to": "N06",
   "kind": "post",
   "via": "N06.6a",
   "strength": "高",
   "level": 3,
   "mechanism": "复述的原材料就是痕迹；无痕迹只能瞎编或照念",
   "scoreEffect": "N06 机械复述差而 N05 可接受",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N06\", \"strength\": \"高\", \"mechanism\": \"复述的原材料就是痕迹；无痕迹只能瞎编或照念\", \"scoreEffect\": \"N06 机械复述差而 N05 可接受\"}"
  },
  {
   "from": "N04",
   "to": "N07",
   "kind": "post",
   "via": "",
   "strength": "中-高",
   "level": 2,
   "mechanism": "无米下锅，谈不上有序存放",
   "scoreEffect": "N07 弱但输入量题正常",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N07\", \"strength\": \"中-高\", \"mechanism\": \"无米下锅，谈不上有序存放\", \"scoreEffect\": \"N07 弱但输入量题正常\"}"
  },
  {
   "from": "N04",
   "to": "N08",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "回忆不起当时思路，错题复盘无从谈起",
   "scoreEffect": "\"错了不知道为什么错\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N08\", \"strength\": \"中\", \"mechanism\": \"回忆不起当时思路，错题复盘无从谈起\", \"scoreEffect\": \"\\\"错了不知道为什么错\\\"\"}"
  },
  {
   "from": "N01",
   "to": "N04",
   "kind": "pre",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "困倦直接砍意识在线时长",
   "scoreEffect": "N04、N05 同弱，与 N01 同向",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N01\", \"strength\": \"高\", \"mechanism\": \"困倦直接砍意识在线时长\", \"upstreamScore\": \"N01<50 且 N04<50\", \"distinction\": \"先修 N01\", \"scoreEffect\": \"N04、N05 同弱，与 N01 同向\"}"
  },
  {
   "from": "N02",
   "to": "N04",
   "kind": "pre",
   "via": "",
   "strength": "中-高",
   "level": 2,
   "mechanism": "心事挤占意识",
   "scoreEffect": "N04 弱且自述\"想着别的事\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N02\", \"strength\": \"中-高\", \"mechanism\": \"心事挤占意识\", \"upstreamScore\": \"N02<50\", \"distinction\": \"先修 N02\", \"scoreEffect\": \"N04 弱且自述\\\"想着别的事\\\"\"}"
  },
  {
   "from": "N03",
   "to": "N04",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "听不懂的东西无从回味",
   "scoreEffect": "N03 弱＋N04 中/弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N03\", \"strength\": \"中\", \"mechanism\": \"听不懂的东西无从回味\", \"upstreamScore\": \"N03<50\", \"distinction\": \"\\\"留不住\\\"实为\\\"没懂\\\"\", \"scoreEffect\": \"N03 弱＋N04 中/弱\"}"
  },
  {
   "from": "N05",
   "to": "N06",
   "kind": "post",
   "via": "N06.6a",
   "strength": "高",
   "level": 3,
   "mechanism": "没圈出重点→复述没有对象，只能全文硬背或漏重点",
   "scoreEffect": "机械/精细两态同时偏差",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N06\", \"strength\": \"高\", \"mechanism\": \"没圈出重点→复述没有对象，只能全文硬背或漏重点\", \"scoreEffect\": \"机械/精细两态同时偏差\"}"
  },
  {
   "from": "N05",
   "to": "N07",
   "kind": "post",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "压缩点选错，导图从根上歪",
   "scoreEffect": "N07 弱且\"抓主干\"类选项差",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N07\", \"strength\": \"高\", \"mechanism\": \"压缩点选错，导图从根上歪\", \"scoreEffect\": \"N07 弱且\\\"抓主干\\\"类选项差\"}"
  },
  {
   "from": "N05",
   "to": "N08",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "听课期没抓对重点，错题归因也归错环节",
   "scoreEffect": "归因题偏差",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N08\", \"strength\": \"中\", \"mechanism\": \"听课期没抓对重点，错题归因也归错环节\", \"scoreEffect\": \"归因题偏差\"}"
  },
  {
   "from": "N05",
   "to": "N11",
   "kind": "post",
   "via": "",
   "strength": "低",
   "level": 1,
   "mechanism": "接收端敏感度只有部分迁移；N11 构建的是应对逻辑、分配的是知识点",
   "scoreEffect": "**N05 弱而 N11 中/强是合法的**（听课差但会做题）；反之 N11 弱不能拿 N05 背锅",
   "note": "",
   "forbidden": true,
   "raw": "{\"to\": \"N11\", \"strength\": \"低\", \"mechanism\": \"接收端敏感度只有部分迁移；N11 构建的是应对逻辑、分配的是知识点\", \"scoreEffect\": \"**N05 弱而 N11 中/强是合法的**（听课差但会做题）；反之 N11 弱不能拿 N05 背锅\"}"
  },
  {
   "from": "N05",
   "to": "N12",
   "kind": "post",
   "via": "",
   "strength": "低",
   "level": 1,
   "mechanism": "多为经 N06/N07/N11 的二阶传导",
   "scoreEffect": "应用链同向但幅度衰减",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N12–N14\", \"strength\": \"低\", \"mechanism\": \"多为经 N06/N07/N11 的二阶传导\", \"scoreEffect\": \"应用链同向但幅度衰减\"}"
  },
  {
   "from": "N05",
   "to": "N13",
   "kind": "post",
   "via": "",
   "strength": "低",
   "level": 1,
   "mechanism": "多为经 N06/N07/N11 的二阶传导",
   "scoreEffect": "应用链同向但幅度衰减",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N12–N14\", \"strength\": \"低\", \"mechanism\": \"多为经 N06/N07/N11 的二阶传导\", \"scoreEffect\": \"应用链同向但幅度衰减\"}"
  },
  {
   "from": "N05",
   "to": "N14",
   "kind": "post",
   "via": "",
   "strength": "低",
   "level": 1,
   "mechanism": "多为经 N06/N07/N11 的二阶传导",
   "scoreEffect": "应用链同向但幅度衰减",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N12–N14\", \"strength\": \"低\", \"mechanism\": \"多为经 N06/N07/N11 的二阶传导\", \"scoreEffect\": \"应用链同向但幅度衰减\"}"
  },
  {
   "from": "N01",
   "to": "N05",
   "kind": "pre",
   "via": "",
   "strength": "高（带宽性）",
   "level": 3,
   "mechanism": "注意力资源被占用，谈不上分配",
   "scoreEffect": "接收链普遍落在\"中\"，很少出现单点孤弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N01/N02\", \"strength\": \"高（带宽性）\", \"mechanism\": \"注意力资源被占用，谈不上分配\", \"upstreamScore\": \"N01/N02<50\", \"distinction\": \"通道先修\", \"scoreEffect\": \"接收链普遍落在\\\"中\\\"，很少出现单点孤弱\"}"
  },
  {
   "from": "N02",
   "to": "N05",
   "kind": "pre",
   "via": "",
   "strength": "高（带宽性）",
   "level": 3,
   "mechanism": "注意力资源被占用，谈不上分配",
   "scoreEffect": "接收链普遍落在\"中\"，很少出现单点孤弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N01/N02\", \"strength\": \"高（带宽性）\", \"mechanism\": \"注意力资源被占用，谈不上分配\", \"upstreamScore\": \"N01/N02<50\", \"distinction\": \"通道先修\", \"scoreEffect\": \"接收链普遍落在\\\"中\\\"，很少出现单点孤弱\"}"
  },
  {
   "from": "N03",
   "to": "N05",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "不认识词义→无法判断词轻重",
   "scoreEffect": "N05 被拖低，但**不会反过来**：N05 弱不必然拖 N03",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N03\", \"strength\": \"中\", \"mechanism\": \"不认识词义→无法判断词轻重\", \"upstreamScore\": \"N03<50\", \"distinction\": \"\\\"抓不住重点\\\"实为\\\"词都没懂\\\"\", \"scoreEffect\": \"N05 被拖低，但**不会反过来**：N05 弱不必然拖 N03\"}"
  },
  {
   "from": "N04",
   "to": "N05",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "意识不在线，N05 没有行动目标",
   "scoreEffect": "N04 弱＋N05 中/弱",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N04\", \"strength\": \"中\", \"mechanism\": \"意识不在线，N05 没有行动目标\", \"upstreamScore\": \"N04<50\", \"distinction\": \"先修 N04（意识在线是 N05 行动目标的前提），N05 按连带观察\", \"scoreEffect\": \"N04 弱＋N05 中/弱\"}"
  },
  {
   "from": "N06",
   "to": "N07",
   "kind": "post",
   "via": "N06.6a",
   "strength": "高",
   "level": 3,
   "mechanism": "默背断线",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N07\", \"strength\": \"高\", \"mechanism\": \"默背断线\", \"scoreEffect\": \"\", \"via\": \"6a\"}"
  },
  {
   "from": "N06",
   "to": "N12",
   "kind": "post",
   "via": "N06.6a",
   "strength": "中",
   "level": 2,
   "mechanism": "直接匹配层缺料（模型表述记不全）",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N12\", \"strength\": \"中\", \"mechanism\": \"直接匹配层缺料（模型表述记不全）\", \"scoreEffect\": \"\", \"via\": \"6a\"}"
  },
  {
   "from": "N06",
   "to": "N07",
   "kind": "post",
   "via": "N06.6b",
   "strength": "高",
   "level": 3,
   "mechanism": "\"按规律压缩\"没抓手",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N07\", \"strength\": \"高\", \"mechanism\": \"\\\"按规律压缩\\\"没抓手\", \"scoreEffect\": \"\", \"via\": \"6b\"}"
  },
  {
   "from": "N06",
   "to": "N10",
   "kind": "post",
   "via": "N06.6b",
   "strength": "中",
   "level": 2,
   "mechanism": "换角度核对缺语义基础",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N10\", \"strength\": \"中\", \"mechanism\": \"换角度核对缺语义基础\", \"scoreEffect\": \"\", \"via\": \"6b\"}"
  },
  {
   "from": "N06",
   "to": "N11",
   "kind": "post",
   "via": "N06.6b",
   "strength": "中",
   "level": 2,
   "mechanism": "术语→章节映射浮于字面",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N11\", \"strength\": \"中\", \"mechanism\": \"术语→章节映射浮于字面\", \"scoreEffect\": \"\", \"via\": \"6b\"}"
  },
  {
   "from": "N04",
   "to": "N06",
   "kind": "pre",
   "via": "N06.6a",
   "strength": "高",
   "level": 3,
   "mechanism": "复述的原材料就是痕迹；无痕迹只能瞎编或照念",
   "scoreEffect": "N06 机械复述差而 N05 可接受",
   "note": "6a 可能原因：N04 痕迹浅",
   "forbidden": false,
   "raw": "{\"from\": \"N04\", \"strength\": \"高\", \"mechanism\": \"复述的原材料就是痕迹；无痕迹只能瞎编或照念\", \"scoreEffect\": \"N06 机械复述差而 N05 可接受\", \"note\": \"6a 可能原因：N04 痕迹浅\"}"
  },
  {
   "from": "N05",
   "to": "N06",
   "kind": "pre",
   "via": "N06.6a",
   "strength": "高",
   "level": 3,
   "mechanism": "没圈出重点→复述没有对象，只能全文硬背或漏重点",
   "scoreEffect": "机械/精细两态同时偏差",
   "note": "6b 可能原因：N05 没圈住该展开的词",
   "forbidden": false,
   "raw": "{\"from\": \"N05\", \"strength\": \"高\", \"mechanism\": \"没圈出重点→复述没有对象，只能全文硬背或漏重点\", \"scoreEffect\": \"机械/精细两态同时偏差\", \"note\": \"6b 可能原因：N05 没圈住该展开的词\"}"
  },
  {
   "from": "N03",
   "to": "N06",
   "kind": "pre",
   "via": "N06.6a",
   "strength": "高",
   "level": 3,
   "mechanism": "精细复述=讲清字词含义，依赖翻译能力",
   "scoreEffect": "机械复述尚可、精细复述差",
   "note": "6b 可能原因：N03 翻译能力弱",
   "forbidden": false,
   "raw": "{\"from\": \"N03\", \"strength\": \"高\", \"mechanism\": \"精细复述=讲清字词含义，依赖翻译能力\", \"scoreEffect\": \"机械复述尚可、精细复述差\", \"target\": \"N06（精细）\", \"note\": \"6b 可能原因：N03 翻译能力弱\"}"
  },
  {
   "from": "N07",
   "to": "N11",
   "kind": "post",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "应对逻辑要**分配知识点**，知识点库 indexed 与否直接决定调派速度",
   "scoreEffect": "**N07 弱＋N11 弱**：像\"读不懂题\"，实为调不出——典型误诊组合",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N11\", \"strength\": \"高\", \"mechanism\": \"应对逻辑要**分配知识点**，知识点库 indexed 与否直接决定调派速度\", \"scoreEffect\": \"**N07 弱＋N11 弱**：像\\\"读不懂题\\\"，实为调不出——典型误诊组合\"}"
  },
  {
   "from": "N07",
   "to": "N12",
   "kind": "post",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "模型库的检索依赖存放结构",
   "scoreEffect": "四层匹配在直接匹配层就大面积失败",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N12\", \"strength\": \"高\", \"mechanism\": \"模型库的检索依赖存放结构\", \"scoreEffect\": \"四层匹配在直接匹配层就大面积失败\"}"
  },
  {
   "from": "N07",
   "to": "N13",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "步骤组织缺骨架",
   "scoreEffect": "表达顺序乱",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N13\", \"strength\": \"中\", \"mechanism\": \"步骤组织缺骨架\", \"scoreEffect\": \"表达顺序乱\"}"
  },
  {
   "from": "N07",
   "to": "N14",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "迁移需要跨章连边",
   "scoreEffect": "换个样子就懵",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N14\", \"strength\": \"中\", \"mechanism\": \"迁移需要跨章连边\", \"scoreEffect\": \"换个样子就懵\"}"
  },
  {
   "from": "N05",
   "to": "N07",
   "kind": "pre",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "重点没圈对→压缩点选错",
   "scoreEffect": "N07 弱且\"抓主干\"类选项差",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N05\", \"strength\": \"高\", \"mechanism\": \"重点没圈对→压缩点选错\", \"upstreamScore\": \"N05<50\", \"distinction\": \"先修 N05，否则整理的\\\"网\\\"本身是歪的\", \"scoreEffect\": \"N07 弱且\\\"抓主干\\\"类选项差\"}"
  },
  {
   "from": "N06",
   "to": "N07",
   "kind": "pre",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "没经复述加工的内容不适合存",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N06\", \"strength\": \"高\", \"mechanism\": \"没经复述加工的内容不适合存\", \"upstreamScore\": \"N06<50\", \"distinction\": \"先修 N06\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N03",
   "to": "N07",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "关系认知弱",
   "scoreEffect": "有散点、缺关系连线",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N03\", \"strength\": \"中\", \"mechanism\": \"关系认知弱\", \"upstreamScore\": \"N03<50\", \"distinction\": \"连线上不出关系词\", \"scoreEffect\": \"有散点、缺关系连线\"}"
  },
  {
   "from": "N04",
   "to": "N07",
   "kind": "pre",
   "via": "",
   "strength": "中-高",
   "level": 2,
   "mechanism": "无痕迹→无米下锅",
   "scoreEffect": "N07 弱但输入量题正常",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N04\", \"strength\": \"中-高\", \"mechanism\": \"无痕迹→无米下锅\", \"upstreamScore\": \"N04<50\", \"distinction\": \"链条顺序问题\", \"scoreEffect\": \"N07 弱但输入量题正常\"}"
  },
  {
   "from": "N08",
   "to": "N09",
   "kind": "post",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "先发现问题才谈求助",
   "scoreEffect": "N08 弱→N09 表现\"不知道自己需要什么帮助\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N09\", \"strength\": \"高\", \"mechanism\": \"先发现问题才谈求助\", \"scoreEffect\": \"N08 弱→N09 表现\\\"不知道自己需要什么帮助\\\"\"}"
  },
  {
   "from": "N08",
   "to": "N10",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "核对差异以发现错误为前提",
   "scoreEffect": "换角度题也照原错做",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N10\", \"strength\": \"中\", \"mechanism\": \"核对差异以发现错误为前提\", \"scoreEffect\": \"换角度题也照原错做\"}"
  },
  {
   "from": "N08",
   "to": "N12",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "历史错配不回流成经验，流程永远停在硬套",
   "scoreEffect": "反复套错同一模型",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N12\", \"strength\": \"中\", \"mechanism\": \"历史错配不回流成经验，流程永远停在硬套\", \"scoreEffect\": \"反复套错同一模型\"}"
  },
  {
   "from": "N08",
   "to": "N13",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "写完不自检",
   "scoreEffect": "步骤分反复丢",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N13\", \"strength\": \"中\", \"mechanism\": \"写完不自检\", \"scoreEffect\": \"步骤分反复丢\"}"
  },
  {
   "from": "N08",
   "to": "N14",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "重做时验证不了掌握状态",
   "scoreEffect": "\"重做还是错\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N14\", \"strength\": \"中\", \"mechanism\": \"重做时验证不了掌握状态\", \"scoreEffect\": \"\\\"重做还是错\\\"\"}"
  },
  {
   "from": "N04",
   "to": "N08",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "回忆不起当时思路就无从对比",
   "scoreEffect": "\"错了不知道为什么错\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N04\", \"strength\": \"中\", \"mechanism\": \"回忆不起当时思路就无从对比\", \"upstreamScore\": \"N04<50\", \"distinction\": \"拖累\", \"scoreEffect\": \"\\\"错了不知道为什么错\\\"\"}"
  },
  {
   "from": "N01",
   "to": "N08",
   "kind": "pre",
   "via": "",
   "strength": "",
   "level": 0,
   "mechanism": "反馈的对象是接收产物，接收全链中/弱时，N08 低分有一半是\"没东西可反馈\"",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N01–N07 整体\", \"strength\": \"\", \"mechanism\": \"反馈的对象是接收产物，接收全链中/弱时，N08 低分有一半是\\\"没东西可反馈\\\"\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N09",
   "to": "N10",
   "kind": "post",
   "via": "",
   "strength": "低-中（弥散）",
   "level": 1,
   "mechanism": "卡点没补，后续以缺口状态运转",
   "scoreEffect": "应用链\"该会却不对\"的散点；N12 转化前置层缺料",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N10–N14\", \"strength\": \"低-中（弥散）\", \"mechanism\": \"卡点没补，后续以缺口状态运转\", \"scoreEffect\": \"应用链\\\"该会却不对\\\"的散点；N12 转化前置层缺料\"}"
  },
  {
   "from": "N09",
   "to": "N11",
   "kind": "post",
   "via": "",
   "strength": "低-中（弥散）",
   "level": 1,
   "mechanism": "卡点没补，后续以缺口状态运转",
   "scoreEffect": "应用链\"该会却不对\"的散点；N12 转化前置层缺料",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N10–N14\", \"strength\": \"低-中（弥散）\", \"mechanism\": \"卡点没补，后续以缺口状态运转\", \"scoreEffect\": \"应用链\\\"该会却不对\\\"的散点；N12 转化前置层缺料\"}"
  },
  {
   "from": "N09",
   "to": "N12",
   "kind": "post",
   "via": "",
   "strength": "低-中（弥散）",
   "level": 1,
   "mechanism": "卡点没补，后续以缺口状态运转",
   "scoreEffect": "应用链\"该会却不对\"的散点；N12 转化前置层缺料",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N10–N14\", \"strength\": \"低-中（弥散）\", \"mechanism\": \"卡点没补，后续以缺口状态运转\", \"scoreEffect\": \"应用链\\\"该会却不对\\\"的散点；N12 转化前置层缺料\"}"
  },
  {
   "from": "N09",
   "to": "N13",
   "kind": "post",
   "via": "",
   "strength": "低-中（弥散）",
   "level": 1,
   "mechanism": "卡点没补，后续以缺口状态运转",
   "scoreEffect": "应用链\"该会却不对\"的散点；N12 转化前置层缺料",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N10–N14\", \"strength\": \"低-中（弥散）\", \"mechanism\": \"卡点没补，后续以缺口状态运转\", \"scoreEffect\": \"应用链\\\"该会却不对\\\"的散点；N12 转化前置层缺料\"}"
  },
  {
   "from": "N09",
   "to": "N14",
   "kind": "post",
   "via": "",
   "strength": "低-中（弥散）",
   "level": 1,
   "mechanism": "卡点没补，后续以缺口状态运转",
   "scoreEffect": "应用链\"该会却不对\"的散点；N12 转化前置层缺料",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N10–N14\", \"strength\": \"低-中（弥散）\", \"mechanism\": \"卡点没补，后续以缺口状态运转\", \"scoreEffect\": \"应用链\\\"该会却不对\\\"的散点；N12 转化前置层缺料\"}"
  },
  {
   "from": "N09",
   "to": "N07",
   "kind": "post",
   "via": "",
   "strength": "低",
   "level": 1,
   "mechanism": "本该通过求助补上的旧概念一直空着",
   "scoreEffect": "跨学期旧知识点持续洞状失分",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N07/N03（回路）\", \"strength\": \"低\", \"mechanism\": \"本该通过求助补上的旧概念一直空着\", \"scoreEffect\": \"跨学期旧知识点持续洞状失分\"}"
  },
  {
   "from": "N09",
   "to": "N03",
   "kind": "post",
   "via": "",
   "strength": "低",
   "level": 1,
   "mechanism": "本该通过求助补上的旧概念一直空着",
   "scoreEffect": "跨学期旧知识点持续洞状失分",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N07/N03（回路）\", \"strength\": \"低\", \"mechanism\": \"本该通过求助补上的旧概念一直空着\", \"scoreEffect\": \"跨学期旧知识点持续洞状失分\"}"
  },
  {
   "from": "N08",
   "to": "N09",
   "kind": "pre",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "没定位问题→求助无靶点",
   "scoreEffect": "N08 弱→N09 表现\"不知道自己需要什么帮助\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N08\", \"strength\": \"高\", \"mechanism\": \"没定位问题→求助无靶点\", \"upstreamScore\": \"N08<50\", \"distinction\": \"拖累\", \"scoreEffect\": \"N08 弱→N09 表现\\\"不知道自己需要什么帮助\\\"\"}"
  },
  {
   "from": "N02",
   "to": "N09",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "求助羞耻",
   "scoreEffect": "**N02 弱＋N09 弱**是典型组合：不是不知道能问，是不好意思问",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N02\", \"strength\": \"中\", \"mechanism\": \"求助羞耻\", \"upstreamScore\": \"N02<50\", \"distinction\": \"N02<50 时优先处理情绪\", \"scoreEffect\": \"**N02 弱＋N09 弱**是典型组合：不是不知道能问，是不好意思问\"}"
  },
  {
   "from": "N04",
   "to": "N09",
   "kind": "pre",
   "via": "",
   "strength": "",
   "level": 0,
   "mechanism": "说不清卡点常因没抓住重点",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N04/N05\", \"strength\": \"\", \"mechanism\": \"说不清卡点常因没抓住重点\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N05",
   "to": "N09",
   "kind": "pre",
   "via": "",
   "strength": "",
   "level": 0,
   "mechanism": "说不清卡点常因没抓住重点",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N04/N05\", \"strength\": \"\", \"mechanism\": \"说不清卡点常因没抓住重点\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N10",
   "to": "N11",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "读题=在不同读法之间对比选优",
   "scoreEffect": "单一读法读到黑",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N11\", \"strength\": \"中\", \"mechanism\": \"读题=在不同读法之间对比选优\", \"scoreEffect\": \"单一读法读到黑\"}"
  },
  {
   "from": "N10",
   "to": "N12",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "条件转化层直接依赖换角度能力",
   "scoreEffect": "卡在 L3 转化层",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N12\", \"strength\": \"中\", \"mechanism\": \"条件转化层直接依赖换角度能力\", \"scoreEffect\": \"卡在 L3 转化层\"}"
  },
  {
   "from": "N10",
   "to": "N13",
   "kind": "post",
   "via": "",
   "strength": "低-中",
   "level": 1,
   "mechanism": "输出后自检",
   "scoreEffect": "检查环节缺失",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N13\", \"strength\": \"低-中\", \"mechanism\": \"输出后自检\", \"scoreEffect\": \"检查环节缺失\"}"
  },
  {
   "from": "N03",
   "to": "N10",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "表征互换是视角互换的地基",
   "scoreEffect": "换角度题掉分",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N03\", \"strength\": \"中\", \"mechanism\": \"表征互换是视角互换的地基\", \"upstreamScore\": \"N03<50\", \"distinction\": \"拖累\", \"scoreEffect\": \"换角度题掉分\"}"
  },
  {
   "from": "N08",
   "to": "N10",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "先发现错才核对",
   "scoreEffect": "换角度题也照原错做",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N08\", \"strength\": \"中\", \"mechanism\": \"先发现错才核对\", \"upstreamScore\": \"N08<50\", \"distinction\": \"拖累\", \"scoreEffect\": \"换角度题也照原错做\"}"
  },
  {
   "from": "N06",
   "to": "N10",
   "kind": "pre",
   "via": "N06.6b",
   "strength": "中",
   "level": 2,
   "mechanism": "语义基础",
   "scoreEffect": "换角度核对缺语义基础",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N06 精细\", \"strength\": \"中\", \"mechanism\": \"语义基础\", \"scoreEffect\": \"换角度核对缺语义基础\"}"
  },
  {
   "from": "N11",
   "to": "N12",
   "kind": "post",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "条件/目标提取错→四层匹配起点就错",
   "scoreEffect": "各层连锁失败，尤其 L1/L3",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N12\", \"strength\": \"高\", \"mechanism\": \"条件/目标提取错→四层匹配起点就错\", \"scoreEffect\": \"各层连锁失败，尤其 L1/L3\"}"
  },
  {
   "from": "N11",
   "to": "N13",
   "kind": "post",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "应对链没搭→写不出完整步骤",
   "scoreEffect": "跳步、\"丢三落四\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N13\", \"strength\": \"高\", \"mechanism\": \"应对链没搭→写不出完整步骤\", \"scoreEffect\": \"跳步、\\\"丢三落四\\\"\"}"
  },
  {
   "from": "N11",
   "to": "N14",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "复现对象不明确",
   "scoreEffect": "重做时步骤断续",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N14\", \"strength\": \"中\", \"mechanism\": \"复现对象不明确\", \"scoreEffect\": \"重做时步骤断续\"}"
  },
  {
   "from": "N07",
   "to": "N11",
   "kind": "pre",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "应对要分配知识点；库里没索引→\"调派不开\"看似读题问题",
   "scoreEffect": "**N07 弱＋N11 弱**：像\"读不懂题\"，实为调不出——典型误诊组合",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N07\", \"strength\": \"高\", \"mechanism\": \"应对要分配知识点；库里没索引→\\\"调派不开\\\"看似读题问题\", \"upstreamScore\": \"N07<50\", \"distinction\": \"**N07 弱＋N11 弱**先修 N07，复测 N11；单修读题技巧无效\", \"scoreEffect\": \"**N07 弱＋N11 弱**：像\\\"读不懂题\\\"，实为调不出——典型误诊组合\"}"
  },
  {
   "from": "N03",
   "to": "N11",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "旧概念是连接对象；概念空心→连不上章节",
   "scoreEffect": "N11 弱且 N03 弱→是\"连不上\"，不是\"不懂读题\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N03\", \"strength\": \"中\", \"mechanism\": \"旧概念是连接对象；概念空心→连不上章节\", \"upstreamScore\": \"N03<50\", \"distinction\": \"术语类题掉分明显\", \"scoreEffect\": \"N11 弱且 N03 弱→是\\\"连不上\\\"，不是\\\"不懂读题\\\"\"}"
  },
  {
   "from": "N10",
   "to": "N11",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "多读法对比能力",
   "scoreEffect": "单一读法读到黑",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N10\", \"strength\": \"中\", \"mechanism\": \"多读法对比能力\", \"upstreamScore\": \"N10<50\", \"distinction\": \"一条读法读到黑\", \"scoreEffect\": \"单一读法读到黑\"}"
  },
  {
   "from": "N05",
   "to": "N11",
   "kind": "pre",
   "via": "",
   "strength": "低",
   "level": 1,
   "mechanism": "只部分迁移——接收端敏感度≠输出端组织力",
   "scoreEffect": "**N05 弱而 N11 中/强是合法的**（听课差但会做题）；反之 N11 弱不能拿 N05 背锅",
   "note": "",
   "forbidden": true,
   "raw": "{\"from\": \"N05\", \"strength\": \"低\", \"mechanism\": \"只部分迁移——接收端敏感度≠输出端组织力\", \"upstreamScore\": \"N05<50\", \"distinction\": \"**N05 强＋N11 弱合法**（听得懂课不会做题）；N05 弱＋N11 强也合法（会做题但听课抓不住重点）。禁止用 N05 解释 N11\", \"scoreEffect\": \"**N05 弱而 N11 中/强是合法的**（听课差但会做题）；反之 N11 弱不能拿 N05 背锅\"}"
  },
  {
   "from": "N01",
   "to": "N11",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "带宽性＋考试焦虑场景衰减",
   "scoreEffect": "应用链分数被整体压低 1 档左右",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N01/N02\", \"strength\": \"中\", \"mechanism\": \"带宽性＋考试焦虑场景衰减\", \"upstreamScore\": \"<50\", \"distinction\": \"先修门\", \"scoreEffect\": \"应用链分数被整体压低 1 档左右\"}"
  },
  {
   "from": "N02",
   "to": "N11",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "带宽性＋考试焦虑场景衰减",
   "scoreEffect": "应用链分数被整体压低 1 档左右",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N01/N02\", \"strength\": \"中\", \"mechanism\": \"带宽性＋考试焦虑场景衰减\", \"upstreamScore\": \"<50\", \"distinction\": \"先修门\", \"scoreEffect\": \"应用链分数被整体压低 1 档左右\"}"
  },
  {
   "from": "N12",
   "to": "N13",
   "kind": "post",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "没路径可写",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N13\", \"strength\": \"高\", \"mechanism\": \"没路径可写\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N12",
   "to": "N14",
   "kind": "post",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "无从复现",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N14\", \"strength\": \"高\", \"mechanism\": \"无从复现\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N11",
   "to": "N12",
   "kind": "pre",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "整体前置：N11（≥50 才有干净的输入）；各层另有专属依赖",
   "scoreEffect": "各层连锁失败，尤其 L1/L3",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N11\", \"strength\": \"高\", \"mechanism\": \"整体前置：N11（≥50 才有干净的输入）；各层另有专属依赖\", \"upstreamScore\": \"N11≥50\", \"scoreEffect\": \"各层连锁失败，尤其 L1/L3\"}"
  },
  {
   "from": "N13",
   "to": "N14",
   "kind": "post",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "表达不完整则重做时校验不了每一步掌握情况",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N14\", \"strength\": \"中\", \"mechanism\": \"表达不完整则重做时校验不了每一步掌握情况\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N13",
   "to": "N08",
   "kind": "post",
   "via": "",
   "strength": "低",
   "level": 1,
   "mechanism": "过程写不出则错题反馈缺介质",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"to\": \"N08\", \"strength\": \"低\", \"mechanism\": \"过程写不出则错题反馈缺介质\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N11",
   "to": "N13",
   "kind": "pre",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "应对链没搭好→写不出来，跳步处往往正是思路断点",
   "scoreEffect": "跳步、\"丢三落四\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N11\", \"strength\": \"高\", \"mechanism\": \"应对链没搭好→写不出来，跳步处往往正是思路断点\", \"scoreEffect\": \"跳步、\\\"丢三落四\\\"\"}"
  },
  {
   "from": "N12",
   "to": "N13",
   "kind": "pre",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "路径没选出，写的自然是碎片",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N12\", \"strength\": \"高\", \"mechanism\": \"路径没选出，写的自然是碎片\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N08",
   "to": "N13",
   "kind": "pre",
   "via": "",
   "strength": "低",
   "level": 1,
   "mechanism": "无自检回路",
   "scoreEffect": "步骤分反复丢",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N08\", \"strength\": \"低\", \"mechanism\": \"无自检回路\", \"scoreEffect\": \"步骤分反复丢\"}"
  },
  {
   "from": "N14",
   "to": "N08",
   "kind": "post",
   "via": "",
   "strength": "",
   "level": 0,
   "mechanism": "没做过→没有反馈可依据",
   "scoreEffect": "",
   "note": "原文：无链上节点；另影响真实成绩与整个学习闭环",
   "forbidden": false,
   "raw": "{\"to\": \"N08（下一轮反馈的素材质量，回路）\", \"strength\": \"\", \"mechanism\": \"没做过→没有反馈可依据\", \"scoreEffect\": \"\", \"note\": \"原文：无链上节点；另影响真实成绩与整个学习闭环\"}"
  },
  {
   "from": "N12",
   "to": "N14",
   "kind": "pre",
   "via": "",
   "strength": "高",
   "level": 3,
   "mechanism": "方法没流程化就迁移不了",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N12\", \"strength\": \"高\", \"mechanism\": \"方法没流程化就迁移不了\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N13",
   "to": "N14",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N13\", \"strength\": \"中\", \"mechanism\": \"\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N07",
   "to": "N14",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "跨章连边是迁移的轨道",
   "scoreEffect": "换个样子就懵",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N07\", \"strength\": \"中\", \"mechanism\": \"跨章连边是迁移的轨道\", \"scoreEffect\": \"换个样子就懵\"}"
  },
  {
   "from": "N08",
   "to": "N14",
   "kind": "pre",
   "via": "",
   "strength": "中",
   "level": 2,
   "mechanism": "掌握状态验证不了",
   "scoreEffect": "\"重做还是错\"",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N08\", \"strength\": \"中\", \"mechanism\": \"掌握状态验证不了\", \"scoreEffect\": \"\\\"重做还是错\\\"\"}"
  },
  {
   "from": "N06",
   "to": "N14",
   "kind": "pre",
   "via": "N06.6b",
   "strength": "中",
   "level": 2,
   "mechanism": "\"懂意思\"才能变形",
   "scoreEffect": "",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N06 精细\", \"strength\": \"中\", \"mechanism\": \"\\\"懂意思\\\"才能变形\", \"scoreEffect\": \"\"}"
  },
  {
   "from": "N07",
   "to": "N12",
   "kind": "pre",
   "via": "N12.L1",
   "strength": "高",
   "level": 3,
   "mechanism": "存放索引",
   "scoreEffect": "见过的题型也配不上→L1 层失败，优先查 N07；**L1 弱＋N07 弱**＝存取得问题，不是匹配技巧问题。",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N07\", \"strength\": \"高\", \"mechanism\": \"存放索引\"}"
  },
  {
   "from": "N06",
   "to": "N12",
   "kind": "pre",
   "via": "N12.L1|N06.6a",
   "strength": "中",
   "level": 2,
   "mechanism": "模型原文记得住",
   "scoreEffect": "见过的题型也配不上→L1 层失败，优先查 N07；**L1 弱＋N07 弱**＝存取得问题，不是匹配技巧问题。",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N06 机械复述\", \"strength\": \"中\", \"mechanism\": \"模型原文记得住\"}"
  },
  {
   "from": "N11",
   "to": "N12",
   "kind": "pre",
   "via": "N12.L1",
   "strength": "",
   "level": 0,
   "mechanism": "提取条件",
   "scoreEffect": "见过的题型也配不上→L1 层失败，优先查 N07；**L1 弱＋N07 弱**＝存取得问题，不是匹配技巧问题。",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N11\", \"strength\": \"\", \"mechanism\": \"提取条件\"}"
  },
  {
   "from": "N03",
   "to": "N12",
   "kind": "pre",
   "via": "N12.L2",
   "strength": "高",
   "level": 3,
   "mechanism": "概念翻译",
   "scoreEffect": "题面改写一层就配不上；**L2 弱＋N03/N06精细 弱**→语义地基问题；L2 弱而上两者强→缺\"拆术语\"流程训练。",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N03\", \"strength\": \"高\", \"mechanism\": \"概念翻译\"}"
  },
  {
   "from": "N06",
   "to": "N12",
   "kind": "pre",
   "via": "N12.L2|N06.6b",
   "strength": "高",
   "level": 3,
   "mechanism": "",
   "scoreEffect": "题面改写一层就配不上；**L2 弱＋N03/N06精细 弱**→语义地基问题；L2 弱而上两者强→缺\"拆术语\"流程训练。",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N06 精细复述\", \"strength\": \"高\", \"mechanism\": \"\"}"
  },
  {
   "from": "N10",
   "to": "N12",
   "kind": "pre",
   "via": "N12.L3",
   "strength": "高",
   "level": 3,
   "mechanism": "视角/表征互换",
   "scoreEffect": "需要变形的题全放弃；**L3 弱＋N10 弱**→先修 N10。",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N10\", \"strength\": \"高\", \"mechanism\": \"视角/表征互换\"}"
  },
  {
   "from": "N03",
   "to": "N12",
   "kind": "pre",
   "via": "N12.L3",
   "strength": "中",
   "level": 2,
   "mechanism": "图文互换",
   "scoreEffect": "需要变形的题全放弃；**L3 弱＋N10 弱**→先修 N10。",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N03\", \"strength\": \"中\", \"mechanism\": \"图文互换\"}"
  },
  {
   "from": "N09",
   "to": "N12",
   "kind": "pre",
   "via": "N12.L4",
   "strength": "高",
   "level": 3,
   "mechanism": "求助/获知（补漏通道）",
   "scoreEffect": "卡在\"不知道缺什么/不知道怎么补\"；**L4 弱＋N09 弱**→是补漏渠道断了，不是流程不会走。",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N09\", \"strength\": \"高\", \"mechanism\": \"求助/获知（补漏通道）\"}"
  },
  {
   "from": "N08",
   "to": "N12",
   "kind": "pre",
   "via": "N12.L4",
   "strength": "中",
   "level": 2,
   "mechanism": "反馈（识别缺什么）",
   "scoreEffect": "卡在\"不知道缺什么/不知道怎么补\"；**L4 弱＋N09 弱**→是补漏渠道断了，不是流程不会走。",
   "note": "",
   "forbidden": false,
   "raw": "{\"from\": \"N08\", \"strength\": \"中\", \"mechanism\": \"反馈（识别缺什么）\"}"
  }
 ],
 "combos": [
  {
   "id": "C01",
   "pattern": "带宽压制，先别谈方法",
   "signature": "N01<50 且全链接收中/弱",
   "first": "N01",
   "reason": "",
   "pred": {
    "all": [
     [
      "N01",
      "<",
      50
     ]
    ],
    "recvAllBelow": 75
   },
   "text": "先别急着谈方法：身体状态没撑住时，后面每一环拿到的原料都不够。先把作息稳下来，两周后再看方法类建议。",
   "action": "固定起床与入睡时间，连续两周；每天记录“今天最困的时段”。"
  },
  {
   "id": "C02",
   "pattern": "求助羞耻型卡顿",
   "signature": "N02<50 且 N09<50",
   "first": "N02（情绪）→N09",
   "reason": "",
   "pred": {
    "all": [
     [
      "N02",
      "<",
      50
     ],
     [
      "N09",
      "<",
      50
     ]
    ]
   },
   "text": "不敢问，卡住的地方就一直卡着。这里先处理“开口难”，再练求助的方法。",
   "action": "写三句固定求助句式，本周向老师或同学开口一次，事后记下对方的回答。"
  },
  {
   "id": "C03",
   "pattern": "表征地基缺失的连锁",
   "signature": "N03<50 且 N06精细<50 且 N11 中",
   "first": "N03",
   "reason": "",
   "pred": {
    "all": [
     [
      "N03",
      "<",
      50
     ],
     [
      "N06.6b",
      "<",
      50
     ],
     [
      "N11",
      ">=",
      50
     ]
    ]
   },
   "text": "概念翻译这一环没打通，复述就停在字面，答题时也就只能认原题。先补概念地基。",
   "action": "每天挑一个术语，用自己的话＋一个例子解释，讲给同学听。"
  },
  {
   "id": "C04",
   "pattern": "留不住而非抓不住",
   "signature": "N04<50 且 N05 中",
   "first": "N04",
   "reason": "",
   "pred": {
    "all": [
     [
      "N04",
      "<",
      50
     ],
     [
      "N05",
      ">=",
      50
     ]
    ]
   },
   "text": "不是抓不住重点，是抓住了留不住。先练“读一句回一句”的留痕习惯。",
   "action": "每读完一段，合上书用一句话复述要点，再对照原文补漏。"
  },
  {
   "id": "C05",
   "pattern": "听课差但会做题（合法组合）",
   "signature": "N05<50 且 N11 中/强",
   "first": "N05（接收端口径）",
   "reason": "",
   "pred": {
    "all": [
     [
      "N05",
      "<",
      50
     ],
     [
      "N11",
      ">=",
      50
     ]
    ]
   },
   "text": "听课/阅读时抓不住关键词，但面对题目能拆——这是合法的组合，问题在接收端，不在答题能力。",
   "action": "听课时圈出“不/至少/虽然但是”这类词，课后用一句话说明它改变了什么。"
  },
  {
   "id": "C06",
   "pattern": "会听课但不会做题（合法组合，禁混）",
   "signature": "N05 中/强 且 N11<50",
   "first": "N11（输出端口径）",
   "reason": "",
   "pred": {
    "all": [
     [
      "N05",
      ">=",
      50
     ],
     [
      "N11",
      "<",
      50
     ],
     [
      "N07",
      ">=",
      50
     ],
     [
      "N07@ded",
      ">=",
      50
     ]
    ]
   },
   "text": "听得懂课但不会做题——这是输出端的问题：要构建的是“怎么应对”的逻辑，分配的是知识点。",
   "action": "动笔前先写三行：已知条件、作答目标、要用哪几个知识点。"
  },
  {
   "id": "C07",
   "pattern": "\"调不出\"冒充\"读不懂\"",
   "signature": "N07<50 且 N11<50",
   "first": "N07",
   "reason": "",
   "pred": {
    "any": [
     [
      [
       "N07",
       "<",
       50
      ],
      [
       "N11",
       "<",
       50
      ]
     ],
     [
      [
       "N07@ded",
       "<",
       50
      ],
      [
       "N11",
       "<",
       50
      ]
     ]
    ]
   },
   "text": "看起来像“读不懂题”，其实是调不出。先修存放与索引，再谈读题技巧。",
   "action": "每天把当天内容画成一张小导图，标出“这一条对应哪类题”。"
  },
  {
   "id": "C08",
   "pattern": "痕迹浅带崩背诵",
   "signature": "N06机械<50 且 N04 中",
   "first": "N04→N06",
   "reason": "",
   "pred": {
    "all": [
     [
      "N06.6a",
      "<",
      50
     ],
     [
      "N04",
      "<",
      75
     ]
    ]
   },
   "text": "背不下来是因为原材料没留住，不是背诵方法差。先补留痕，再练合书复述。",
   "action": "先做“读一句回一句”，再合书讲 3 句、开书补漏。"
  },
  {
   "id": "C09",
   "pattern": "复盘技能空白",
   "signature": "N08<50 且接收链全强",
   "first": "N08",
   "reason": "",
   "pred": {
    "all": [
     [
      "N08",
      "<",
      50
     ]
    ],
    "receiveAllAtLeast": 75
   },
   "text": "接收环节都稳，缺的是复盘这一步。错题不做归因，同样的坑会反复踩。",
   "action": "错题两栏：左栏“错在哪一步”，右栏“下次先做什么”，每周回看一次。"
  },
  {
   "id": "C10",
   "pattern": "转化视角弱",
   "signature": "N12 仅 L3<50 且 N10<50",
   "first": "N10",
   "reason": "",
   "pred": {
    "all": [
     [
      "N12.L3",
      "<",
      50
     ],
     [
      "N10",
      "<",
      50
     ]
    ]
   },
   "text": "需要变形的题全放弃，是视角互换不够，不是不会转化流程。",
   "action": "同一道题用两种表征各做一遍（式子↔图、文字↔表格）。"
  },
  {
   "id": "C11",
   "pattern": "补漏通道断裂",
   "signature": "N12 仅 L4<50 且 N09<50",
   "first": "N09",
   "reason": "",
   "pred": {
    "all": [
     [
      "N12.L4",
      "<",
      50
     ],
     [
      "N09",
      "<",
      50
     ]
    ]
   },
   "text": "卡在“不知道缺什么、去哪补”，是补漏渠道断了。先把求助通道接上。",
   "action": "列出三个可问的人/资料，卡住当天就用掉一个，并记下补了什么。"
  },
  {
   "id": "C12",
   "pattern": "输出习惯跳步",
   "signature": "N13<50 且 N11/N12 全强",
   "first": "N13（讲题法）",
   "reason": "",
   "pred": {
    "all": [
     [
      "N13",
      "<",
      50
     ],
     [
      "N11",
      ">=",
      75
     ],
     [
      "N12",
      ">=",
      75
     ]
    ]
   },
   "text": "思路是通的，输出习惯跳步。练讲题与合卷自检，把步骤写全。",
   "action": "每道大题写完先自检三问：条件用全了吗、每步有依据吗、结论回答了问题吗。"
  },
  {
   "id": "C13",
   "pattern": "只看不做",
   "signature": "N11–N13 全强 且 N14<50",
   "first": "N14（重做+新题）",
   "reason": "",
   "pred": {
    "all": [
     [
      "N14",
      "<",
      50
     ],
     [
      "N11",
      ">=",
      75
     ],
     [
      "N12",
      ">=",
      75
     ],
     [
      "N13",
      ">=",
      75
     ]
    ]
   },
   "text": "前面都稳，问题在“只看不做”。练重做与新题复现。",
   "action": "看过的例题隔天重做一遍，再做一道同型新题，限时完成。"
  },
  {
   "id": "C14",
   "pattern": "存不出→用不出的总闸门",
   "signature": "应用链全弱 且 N07 全链最低",
   "first": "N07",
   "reason": "",
   "pred": {
    "all": [
     [
      "N11",
      "<",
      50
     ],
     [
      "N12",
      "<",
      50
     ],
     [
      "N13",
      "<",
      50
     ],
     [
      "N14",
      "<",
      50
     ]
    ],
    "lowestIs": "N07"
   },
   "text": "整条应用链都弱，而导图是全链最低点——总闸门在“存不出”，先修它。",
   "action": "每天一张小导图＋一次合书回忆，两周后复测应用链。"
  }
 ],
 "tree": [
  {
   "gate": 0,
   "name": "作答信号（轻量提示，不降级）",
   "rule": "flags 非空时只在报告顶部显示一行提示，所有节点照常判定、照常出结论。",
   "policy": "hint-only",
   "text": "这次作答有几个过程信号（比如个别题作答很快）。下面的分析照常给出，你可以对照自己的真实状态取用。"
  },
  {
   "gate": 1,
   "name": "前置门优先",
   "rule": "N01<50 或 N02<50 → 本轮最高优先为该节点；其余低分节点标「疑似被通道拖累」，但仍可查看单节点分析。",
   "policy": "priority+downgrade-with-backlink",
   "backToSingle": true,
   "text": "身体/情绪状态会占住接收通道，后面的低分有一部分可能是被它拖累的。先调整 1–2 周再复测更准。想单独看某个环节自己的说明，可以回到「单节点」。"
  },
  {
   "gate": 2,
   "name": "接收链扫描",
   "rule": "N03→N04→N05→N06→N07 找第一个 <50 的节点 F；F 大概率真弱，其后低分先按连带处理。",
   "policy": "first-weak",
   "chain": "receive",
   "branches": {
    "N03": "归因 N03（图文/概念互译）；N04–N07、N10、N11 的低分标连带。",
    "N04": "归因 N04（留痕）；N05/N06/N07 低分标连带。",
    "N05": "归因 N05——接收端：注意力分配＋理解逻辑（禁用输出端措辞）；N06/N07 连带。",
    "N06": "展开 6a/6b：仅机械弱→痕迹/训练量；仅精细弱→回查 N03，N03≥50 才判精细真弱；双弱→按 N04→N05 顺序补。",
    "N07": "归因 N07（导图/索引）；应用链 N11–N14 低分先标「取不出拖累」。"
   }
  },
  {
   "gate": 3,
   "name": "校正链扫描",
   "rule": "接收链全 ≥50 时才进入。",
   "policy": "conditional",
   "chain": "correct",
   "branches": {
    "N08": "真弱，练错题两栏；N12/N13/N14 低分部分连带。",
    "N09": "查 N02：N02<50→情绪优先（求助羞耻）；N02≥50→技能：求助句式＋渠道清单。",
    "N10": "查 N03：N03≥50→视角清单训练；否则回第2关按 N03 归因。"
   }
  },
  {
   "gate": 4,
   "name": "应用链扫描",
   "rule": "N11→N12→N13→N14 找第一个 <50 的节点 G。",
   "policy": "first-weak",
   "chain": "apply",
   "branches": {
    "N11": "先跑两个排除：① N07 合成分<50 **或 N07 专属题分<50**→改判 N07（调不出冒充读不懂；专属题＝J-A-29/S-A-29/J-A-29改，合成分被 22 道跨节点低权重题稀释，必须双口径核对）；② N03<50→概念连接问题，双轨。都不是→N11 真弱（输出端：应对逻辑＋分配知识点，禁用接收端措辞）。",
    "N12": "展开 L1–L4：L1→N07/6a；L2→N03/6b；L3→N10；L4→N09/N08。未覆盖的层标注「本卷未测」。",
    "N13": "查 N11/N12：任一<50→思路拖累，先修思路；全≥50→输出习惯，练讲题＋合卷自检。",
    "N14": "查 N12/N13：全≥50→纯练习方式（只看不做）；否则按更早者归因。"
   }
  },
  {
   "gate": 5,
   "name": "验伪四态",
   "rule": "对每个已归因节点执行真弱/拖累/连带/伪高判定。",
   "policy": "verify",
   "states": {
    "trueWeak": "自身<50 且全部高影响前置≥50 → 真弱，可直接针对性训练。",
    "dragged": "自身<50 且存在高影响前置<50 → 拖累，干预排序按前置优先，本节点只给观察级建议。",
    "collateral": "自身 50–74 且有前置<50 → 连带，不单独出结论，作为前置的后置影响呈现。",
    "falseHigh": "自身≥75 但前置门<50 → 伪高，通道恢复后可能回落，两周后复测（前置门节点自身不标伪高）。"
   }
  },
  {
   "gate": 6,
   "name": "细分补位（核心细分必须分开）",
   "rule": "即使 14 个节点合成分全部≥50，只要 N03/N06/N12 任一细分层<50，仍进入归因，不得输出「没有明显低分节点」。",
   "policy": "sub-fallback",
   "branches": {
    "trueWeak": "细分层<50 且其上游全≥50 → 这一层自己的分工没做到，同板块另一层可依赖，直接给该层动作与达标参照。",
    "dragged": "细分层<50 且上游有<50 → 先修上游，本层只给观察级建议。",
    "uncovered": "本卷未测到的层（如 N12 L4）显式标注「本卷未测」，不降级其他层，也不参与判定。"
   },
   "note": "细分只取该节点专属题（nodeWeights[nid]≥0.4）等权平均，跨节点低权重题不参与，避免被稀释。"
  }
 ],
 "divergence": {
  "thresholds": {
   "T1": {
    "name": "相对背离",
    "rmd": 0.5,
    "absD": 20,
    "desc": "RMD=|A−B|/((A+B)/2)>0.5 且 |D|≥20 → 判背离，D=A−B 同时输出。"
   },
   "T2": {
    "name": "维度虚高",
    "dimAtLeast": 70,
    "mainRoute": 0.2,
    "nodeBelow": 50,
    "desc": "维度分≥70，但存在主贡献节点（route≥0.20）<50 → 被相关节点掩盖/单点弱。"
   },
   "T3": {
    "name": "维度虚低",
    "dimBelow": 50,
    "mainRoute": 0.2,
    "allAtLeast": 70,
    "desc": "维度分<50，但全部主贡献节点≥70 → 通用题自评偏保守或场景差异。"
   }
  },
  "verify": {
   "nodeVsDimension": "维度分：通用题（general）按 dim 聚合得分率 ×100（保留 1 位），只作底层对照，**不改节点分**",
   "weakStatusMeaning": "弱 = 常态性失效，是归因候选（真弱）或被拖累对象（伪弱），必须过第 5 节的逻辑树区分。",
   "midStatusMeaning": "中 = 不稳定，条件好时能用、负荷高时掉链子——它能把**前置的隐性弱点放大**，也能被**前置弱点**解释掉一部分；",
   "trueWeak": "真弱 := 自身<50 且 其全部\"高影响前置\"≥50 且 flags 干净。",
   "dragged": "拖累 := 自身<50 且 存在高影响前置<50。→ 干预排序按前置优先，本节点仅给\"观察\"级建议。",
   "collateral": "连带 := 自身 50–74 且 有前置<50。→ 不单独出结论，在综合分析里作为前置节点的后置影响呈现。",
   "falseHigh": "伪高 := 自身≥75 但前置门<50。→ 罕见；提示\"通道恢复后可能回落，两周后复测\"。",
   "gateDowngrade": "N01 弱时，其余所有低分节点的结论一律降级为\"疑似受 N01 拖累\"，先干预再复测——对应模块3 priority 中 N01 排最前。干预先**通用定位**（问\"哪里不舒服、什么时候状态最差\"，定位身体部位与时段），再分支：睡眠→固定就寝/起床时间、睡前手机移出卧室；身体不适→就医评估提示（不诊断）；体能节律→课间活动恢复。达标参照＝能说出身体哪个部位、哪个时段状态最差，并对应到分支动作；一周后该时段状态有改善。",
   "N05_N11_coreCaliber": "**N05＝接收端**——听/读时按关键字词调节对不同词的反应与**注意力分配**，构建**理解逻辑**（连接旧知识来\"理解\"）；**N11＝输出端**——面对题目/任务识别信息后构建**应对逻辑**，分配的是**知识点**而不是注意力（连接旧知识来\"应对\"）。两者都要碰\"词\"和\"旧知识\"，但发生的场景、分配的资源、构建的逻辑完全不同。",
   "N05_N11_legitimateCombos": [
    "**N05 弱而 N11 中/强是合法的**（听课差但会做题）；反之 N11 弱不能拿 N05 背锅",
    "**N05 强＋N11 弱合法**（听得懂课不会做题）；N05 弱＋N11 强也合法（会做题但听课抓不住重点）。禁止用 N05 解释 N11"
   ],
   "N05_N11_disambiguation": [
    "孩子的困扰发生在**听/读过程中**（越听越昏、跟不上老师）→ N05；",
    "困扰发生在**面对题目要作答时**（反复读题没思路、知识点调派不开）→ N11；",
    "两者都低：按场景拆题——\"听课场景\"题分归 N05，\"答题场景\"题分归 N11，分别下结论，禁止合并成一句\"关键词能力差\"。"
   ],
   "N07_N11_misdiagnosis": "**N07 弱＋N11 弱**：像\"读不懂题\"，实为调不出——典型误诊组合；先修 N07，复测 N11；单修读题技巧无效",
   "N02_N09_combo": "**N02 弱＋N09 弱**是典型组合：不是不知道能问，是不好意思问；N09 的改善建议应先走情绪（\"求助不丢人\"），而不是直接教求助步骤",
   "N03_N05_noReverse": "N05 被拖低，但**不会反过来**：N05 弱不必然拖 N03",
   "N04_N05_division": "N04 管\"认知思维处理过的信息有没有被意识关注、留下可找回的痕迹\"，N05 管\"正在处理时注意力怎么分\"。顺序是 **N04→N05**：只有意识在线（N04），N05 才有行动目标。N04 关注 N03 分过来的全量信息，极耗脑力；N05 把大部分注意力从非关键词上抽走以降消耗、加快后续处理——哪怕非关键词，意识留痕也在工作，只是注意力被调走大部分。N04 弱＋N05 强：留痕习惯问题（练\"读一句回一句\"）；N04 弱＋N05 弱：**先修 N04**（意识在线是分配的前提），N05 按连带观察。支持动作可逐步增加心算难度（中间结果全程保持在意识里），主练 N04 痕迹保持。",
   "N13_thoughtDrag": "N13 弱＋N11/N12 强→输出习惯问题，练\"讲给家长听＋合上答案检查步骤可复现性\"；N13 弱＋N11/N12 弱→**思路拖累**，先修 N11/N12，直接练书写规范无效。",
   "N14_practiceOnly": "若 N11–N13 全强而 N14 弱→是**纯练习方式**问题（只看不做），直接练\"合上答案回到原题＋同类新题复现\"。",
   "N12_processAutomation": "整体良好标准（哪怕状态不佳也能靠流程解出来）意味着 N12 训练目标是\"流程自动化\"，与状态类节点（N01/N02/N05）弱相关——N12 在疲劳/情绪差时仍稳，说明流程已自动化。",
   "N06_unsplitProtection": "只合并按一个 N06 分时，结论里要注明\"未区分机械/精细，建议补题\"。",
   "N12_unsplitProtection": "只有一个 N12 总分时，结论标注\"未分层，建议按条件—模型配对卡先测 L1/L2\"。",
   "insufficientDataProtection": "count<3 节点维持\"仅参考\"，且不得作为 pre/post 参与他人归因（现状允许，建议修正）。"
  },
  "caliber": "⚠ 核心口径（全篇不可混）：**N05＝接收端**——听/读时按关键字词调节对不同词的反应与**注意力分配**，构建**理解逻辑**（连接旧知识来\"理解\"）；**N11＝输出端**——面对题目/任务识别信息后构建**应对逻辑**，分配的是**知识点**而不是注意力（连接旧知识来\"应对\"）。两者都要碰\"词\"和\"旧知识\"，但发生的场景、分配的资源、构建的逻辑完全不同。",
  "forbiddenPairs": [
   [
    "N05",
    "N11"
   ]
  ],
  "routeMinWeight": 0.2,
  "note": "A_d 由现象题 nodeWeights×dimWeights 路由推算；B_d 为通用题实测维度分（反向通用题已按 1−norm 校正）。本卷通用题每维 3–7 题（专注力最少，仅 3 题），B_d 抽样误差较大，背离结论按“线索”而非“定论”呈现。"
 },
 "fallback": {
  "source": "解释说明V320261206.xlsx / nodes_v3.md",
  "checks": [
   {
    "node": "N01",
    "ask": "连续一周固定作息后，白天最困的时段有没有变短？",
    "failSignal": "作息稳了仍全天困倦",
    "direction": "先排查身体原因（睡眠呼吸、贫血、甲状腺等），建议就医评估"
   },
   {
    "node": "N02",
    "ask": "遇到不会的题，心里是“先放着”还是“不敢问/怕被笑”？",
    "failSignal": "情绪性回避而非技能缺失",
    "direction": "先处理开口难，必要时与心理老师沟通"
   },
   {
    "node": "N03",
    "ask": "把一个新术语用自己的话＋一个例子讲出来，能不能讲通？例子套不上时，能换一个或直接按定义操作吗？",
    "failSignal": "只会背字面、举不出例子；给抽象内容硬配固定画面，套不上就停住",
    "direction": "日常图文互译＋为抽象内容生成浮动类比＋按定义直接操作"
   },
   {
    "node": "N04",
    "ask": "读完一段合上书，能不能用一句话复述要点？",
    "failSignal": "当时懂、过后空",
    "direction": "练“读一句回一句”的留痕习惯；逐步增加心算难度（两位数加减→三步混合运算），中间结果全程保持在意识里"
   },
   {
    "node": "N05",
    "ask": "听课时能不能圈出改变句意的关键词（不/至少/虽然但是）？",
    "failSignal": "被无关词带偏、跟不上节奏",
    "direction": "接收端注意力分配训练，不是答题技巧"
   },
   {
    "node": "N06",
    "ask": "合书能完整背出定义吗？能逐字词解释含义吗？",
    "failSignal": "两问只过其一",
    "direction": "分别按机械/精细两条路补，见细分"
   },
   {
    "node": "N07",
    "ask": "能不能把当天内容画成一张小导图并说出每条对应哪类题？",
    "failSignal": "画得出但说不清对应",
    "direction": "练索引：每条挂一个题型标签"
   },
   {
    "node": "N08",
    "ask": "错题有没有写“错在哪一步＋下次先做什么”？",
    "failSignal": "只抄正确答案",
    "direction": "错题两栏法，每周回看"
   },
   {
    "node": "N09",
    "ask": "卡住时知不知道找谁、怎么开口？",
    "failSignal": "知道该问但开不了口",
    "direction": "先查 N02 情绪，再给句式与渠道"
   },
   {
    "node": "N10",
    "ask": "同一道题能不能换一种表征再做一遍？",
    "failSignal": "只会一种角度",
    "direction": "视角清单：式子↔图、文字↔表格"
   },
   {
    "node": "N11",
    "ask": "动笔前会不会先写已知条件、作答目标、要用哪几个知识点？",
    "failSignal": "读完题直接算",
    "direction": "输出端应对链训练，分配知识点"
   },
   {
    "node": "N12",
    "ask": "见过的题型能配上模型吗？换层说法还认得吗？",
    "failSignal": "分层失败点不同",
    "direction": "按 L1–L4 定位，见细分"
   },
   {
    "node": "N13",
    "ask": "写完大题会不会自检“条件用全/每步有据/结论答题”？",
    "failSignal": "思路对但跳步丢分",
    "direction": "讲题法＋合卷三问自检"
   },
   {
    "node": "N14",
    "ask": "看过的例题隔天会不会重做、再做同型新题？",
    "failSignal": "只看不做",
    "direction": "重做＋新题复现，限时完成"
   }
  ],
  "probes": [
   {
    "id": "P1",
    "name": "当场复述探针",
    "ask": "现在合上书，用一句话讲刚才学的一个要点。",
    "pass": "能讲出要点",
    "fail": "讲不出或只报标题",
    "points": [
     "N04",
     "N06"
    ]
   },
   {
    "id": "P2",
    "name": "换说法探针",
    "ask": "把这道题换个说法再读一遍，还认得它考什么吗？",
    "pass": "仍能指出模型",
    "fail": "换说法就断",
    "points": [
     "N03",
     "N12.L2"
    ]
   },
   {
    "id": "P3",
    "name": "应对链探针",
    "ask": "动笔前先说：已知什么、要求什么、准备用哪几个知识点。",
    "pass": "三项说得全",
    "fail": "说不出要用哪些知识点",
    "points": [
     "N11",
     "N07"
    ]
   }
  ],
  "scenes": [
   {
    "id": "S1",
    "name": "上课听不懂",
    "chain": [
     "N01",
     "N03",
     "N05"
    ],
    "hint": "先分清是困（N01）、翻译不了（N03）还是抓不住词（N05）。"
   },
   {
    "id": "S2",
    "name": "听懂了记不住",
    "chain": [
     "N04",
     "N06"
    ],
    "hint": "留痕与复述两条路，先做合书回忆。"
   },
   {
    "id": "S3",
    "name": "记住了调不出",
    "chain": [
     "N07"
    ],
    "hint": "索引问题，画导图并挂题型标签。"
   },
   {
    "id": "S4",
    "name": "读题没思路",
    "chain": [
     "N07",
     "N11"
    ],
    "hint": "先排除“调不出”，再练应对链。"
   },
   {
    "id": "S5",
    "name": "会做但变形就废",
    "chain": [
     "N12",
     "N10"
    ],
    "hint": "按 L1–L4 定位，L3 弱先修视角互换。"
   },
   {
    "id": "S6",
    "name": "思路对却丢分",
    "chain": [
     "N13",
     "N14"
    ],
    "hint": "输出习惯与练习方式，讲题＋重做。"
   }
  ],
  "rawAvailable": true,
  "rawPath": "nodes_v3.md（源自《解释说明V3》2026-12-06，原始文档未随仓库发布）"
 },
 "flagsPolicy": {
  "unanswered": {
   "label": "有题目没作答",
   "policy": "hint",
   "text": "有几道题没作答，相关环节的证据会少一些。"
  },
  "tooFast": {
   "label": "个别题作答过快",
   "policy": "hint",
   "text": "有几道题作答很快，可能没细看。"
  },
  "straight": {
   "label": "连续同一选项",
   "policy": "hint",
   "text": "有一段连续选了同一个选项。"
  },
  "pattern": {
   "label": "选项呈规律",
   "policy": "hint",
   "text": "选项出现了重复规律。"
  },
  "position": {
   "label": "位置偏好",
   "policy": "hint",
   "text": "选项位置比较集中。"
  },
  "attentionFail": {
   "label": "注意力检查未通过",
   "policy": "hint",
   "text": "注意力检查题没对上，这次结果可以当参考。"
  },
  "attentionReview": {
   "label": "注意力检查需复核",
   "policy": "hint",
   "text": "注意力检查题有一处偏差。"
  },
  "shortTotal": {
   "label": "总用时偏短",
   "policy": "hint",
   "text": "整体用时偏短，部分自述可能偏快。"
  },
  "globalRule": "本轮全部 flags 只做提示，不降级任何节点结论、不出“题量不足”。"
 },
 "scoring": {
  "nodeScore": "该节点下**现象题（phenomenon）**按 nodeWeights 加权平均：Σ(题权重×选项归一分)÷Σ(题权重)×100（保留 1 位）；`count<3` 时标「题量不足」，只作参考、不参与结论",
  "nodeDedicated": "该节点专属题（nodeWeights≥0.4）选项归一分**等权平均**×100；取证列，识别跨节点低权重题稀释；N07→N11 改判用「合成分<50 或 专属分<50」任一成立",
  "dimensionScore": "通用题（general）按 dim 聚合得分率 ×100（保留 1 位），只作底层对照，**不改节点分**",
  "strong_green": "score ≥ 75，「比较稳」",
  "mid_amber": "50 ≤ score < 75，「有点波动」",
  "weak_red": "score < 50，「先留意」；50 是模块3 pre/post 归因的分界线",
  "na": "score = null（未作答/未覆盖），「证据不足」",
  "dataQualityFlags": "q.flags：注意力检查未通过 / 单题过快 / 直线作答等 → 判定树第 0 关处理",
  "statusInterpretation": {
   "strong": "强 = 该环节在多数场景下可依赖，低分节点不归因于它；",
   "mid": "中 = 不稳定，条件好时能用、负荷高时掉链子——它能把**前置的隐性弱点放大**，也能被**前置弱点**解释掉一部分；",
   "weak": "弱 = 常态性失效，是归因候选（真弱）或被拖累对象（伪弱），必须过第 5 节的逻辑树区分。"
  },
  "chainOverview": "前置门（并行）      接收链                        校正链            应用链\nN01 生理 ──┐\n           ├─高─→ N03 认知 ─中→ N04 留痕 ─中→ N05 关键字词 ─高→ N06 复述 ─高→ N07 导图 ──┐\nN02 心理 ──┘         │（N01/N02 对 N03–N14 全链为带宽性影响：中→高）                      │\n                     └──────────────中──────────────┐                                     │\n校正环回边：N08←N07(中) N09←N08(高) N10←N08(中)；N08/N10→N12(中)；N09→全链修复效率(低-中) │\n应用链：N07 ─高─→ N11 读题提炼 ─高─→ N12 陈列匹配 ─高─→ N13 合理输出 ─中─→ N14 劳动致知   │\n交叉：N03 ─中─→ N11（旧概念是\"应对逻辑\"的连接对象）；N05 ─低─→ N11（接收敏感度可部分迁移，性质不同）",
  "coreCaliber_N05_N11": "⚠ 核心口径（全篇不可混）：**N05＝接收端**——听/读时按关键字词调节对不同词的反应与**注意力分配**，构建**理解逻辑**（连接旧知识来\"理解\"）；**N11＝输出端**——面对题目/任务识别信息后构建**应对逻辑**，分配的是**知识点**而不是注意力（连接旧知识来\"应对\"）。两者都要碰\"词\"和\"旧知识\"，但发生的场景、分配的资源、构建的逻辑完全不同。"
 },
 "statusBands": {
  "strong": 75,
  "mid": 50
 },
 "itemCount": 110
};
export default JUDGMENT;
