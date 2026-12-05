/* 脚本/题库/英语-语法选择.js
   难度 1、2、3
   知识点：主谓一致、现在完成时、非谓语动词、固定句型、时态与延续性动词、
		  形容词辨析、情态动词、定语从句、状语从句、宾语从句、情景交际、
		  介词搭配、动词辨析、冠词、代词、比较级、被动语态、词汇辨析、
		  名词性从句、虚拟语气、倒装句
*/
(function(全局){
'use strict';
var 注册 = 全局.题目注册;

/* ==========================================
   难度 1：学业水平合格考
========================================== */
注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'主谓一致', 分值:5,
  题目:[
	{ 题干:'My brother ____ to school by bike every day.',
	  选项:['go','goes','going','gone'], 正确项:1,
	  提示:'提示：句中有 every day，用一般现在时；主语 my brother 是第三人称单数。',
	  解析:'主语为第三人称单数，一般现在时动词加 -es，故选 goes。' },
	{ 题干:'Neither Tom nor his parents ____ at home now.',
	  选项:['is','are','was','has'], 正确项:1,
	  提示:'提示：neither...nor... 连接主语时，谓语动词遵循"就近原则"。',
	  解析:'靠近谓语的是 parents（复数），故用 are。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'现在完成时', 分值:5,
  题目:[
	{ 题干:'I ____ in this city since 2010.',
	  选项:['live','lived','have lived','am living'], 正确项:2,
	  提示:'提示：since + 时间点常与现在完成时连用。',
	  解析:'since 2010 表示从过去持续到现在，用 have lived。' },
	{ 题干:'They ____ already ____ the work.',
	  选项:['have, finished','has, finished','have, finish','has, finish'], 正确项:0,
	  提示:'提示：already 常与现在完成时连用，主语 They 是复数。',
	  解析:'主语复数用 have，故用 have already finished。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'非谓语动词', 分值:5,
  题目:[
	{ 题干:'The book ____ by Mo Yan is very popular among young people.',
	  选项:['writing','written','wrote','writes'], 正确项:1,
	  提示:'提示：book 与 write 是被动关系，作定语用过去分词。',
	  解析:'book 与 write 为被动关系，作后置定语需用过去分词 written。' },
	{ 题干:'I heard someone ____ in the next room just now.',
	  选项:['sing','sang','to sing','sung'], 正确项:0,
	  提示:'提示：hear sb. do sth. 表示"听到某人做了某事"（强调全过程）。',
	  解析:'hear sb. do sth.，用动词原形 sing。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'固定句型', 分值:5,
  题目:[
	{ 题干:'It is important ____ English well if you want a good job.',
	  选项:['learn','learning','to learn','learned'], 正确项:2,
	  提示:'提示：It is + adj. + to do sth. 是常见句型。',
	  解析:'It is + adj. + to do sth.，真正主语是动词不定式 to learn。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'时态与延续性动词', 分值:5,
  题目:[
	{ 题干:'— How long have you ____ the bike?  — For two years.',
	  选项:['bought','had','buy','buying'], 正确项:1,
	  提示:'提示：How long 提问一段时间，要用延续性动词。',
	  解析:'buy 为瞬间动词，应换成延续性动词 have 的过去分词 had。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'形容词辨析', 分值:5,
  题目:[
	{ 题干:'— Let\'s go out for a walk. — Great! The weather is ____ today.',
	  选项:['terrible','wonderful','awful','bad'], 正确项:1,
	  提示:'提示：由答语 Great! 可知说话人对天气持肯定态度。',
	  解析:'Great! 说明天气很好，故用 wonderful。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'情态动词', 分值:5,
  题目:[
	{ 题干:'You ____ finish it today. There is no hurry.',
	  选项:['mustn\'t','needn\'t','can\'t','shouldn\'t'], 正确项:1,
	  提示:'提示：There is no hurry 表示"不必着急"。',
	  解析:'表示"不必"用 needn\'t。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'定语从句', 分值:5,
  题目:[
	{ 题干:'The man ____ is standing under the tree is our new teacher.',
	  选项:['who','which','whom','what'], 正确项:0,
	  提示:'提示：先行词 the man 指人，在从句中作主语。',
	  解析:'先行词指人，关系词作主语，故用 who。' },
	{ 题干:'This is the factory ____ my father worked ten years ago.',
	  选项:['which','that','where','when'], 正确项:2,
	  提示:'提示：先行词是地点，从句缺地点状语。',
	  解析:'先行词为地点，从句缺状语，故用 where。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'状语从句', 分值:5,
  题目:[
	{ 题干:'____ it was raining heavily, they went on working in the field.',
	  选项:['Although','Because','If','So'], 正确项:0,
	  提示:'提示：前后分句之间是让步关系。',
	  解析:'前后为让步关系，用 Although 引导，意为"尽管"。' },
	{ 题干:'I will call you ____ I arrive in Beijing.',
	  选项:['as soon as','as long as','so that','even if'], 正确项:0,
	  提示:'提示：表示"一……就……"。',
	  解析:'as soon as 表示"一……就……"，符合句意。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'宾语从句', 分值:5,
  题目:[
	{ 题干:'Could you tell me ____?',
	  选项:['where is the post office','where the post office is','where the post office was','where was the post office'], 正确项:1,
	  提示:'提示：宾语从句要用陈述语序。',
	  解析:'宾语从句用陈述语序 where the post office is。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'情景交际', 分值:5,
  题目:[
	{ 题干:'— I\'m sorry I\'m late. I missed the bus.  — ____',
	  选项:['Never mind.','You\'re welcome.','That\'s right.','All right.'], 正确项:0,
	  提示:'提示：对方在道歉，答语应表示"没关系"。',
	  解析:'对方在道歉，Never mind 意为"没关系"。' },
	{ 题干:'— Would you like some coffee?  — ____',
	  选项:['Yes, please.','Yes, I would.','No, I wouldn\'t.','Here you are.'], 正确项:0,
	  提示:'提示：Would you like...? 的肯定答语常用 Yes, please.。',
	  解析:'Would you like...? 的肯定答语是 Yes, please.。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'介词搭配', 分值:5,
  题目:[
	{ 题干:'Our teacher is very strict ____ us but also very kind to us.',
	  选项:['with','in','at','on'], 正确项:0,
	  提示:'提示：be strict with sb. 表示"对某人严格"。',
	  解析:'be strict with sb. 为固定搭配。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'动词辨析', 分值:5,
  题目:[
	{ 题干:'— How much did you ____ for this dictionary?  — About fifty yuan.',
	  选项:['cost','take','spend','pay'], 正确项:3,
	  提示:'提示：主语是人，且结构为 pay money for sth.。',
	  解析:'主语是人，pay for sth. 符合题意。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'冠词', 分值:5,
  题目:[
	{ 题干:'He is ____ honest boy and he is popular among his classmates.',
	  选项:['a','an','the','/'], 正确项:1,
	  提示:'提示：honest 的 h 不发音，开头是元音音素。',
	  解析:'honest 以元音音素开头，用 an。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'代词', 分值:5,
  题目:[
	{ 题干:'The book is not mine. ____ is on the desk over there.',
	  选项:['My','Mine','Me','I'], 正确项:1,
	  提示:'提示：空格处作主语，且后面没有名词，用名词性物主代词。',
	  解析:'空格作主语，需用名词性物主代词 Mine。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'比较级', 分值:5,
  题目:[
	{ 题干:'The more you read, ____ you will be.',
	  选项:['the clever','the cleverer','cleverer','the cleverest'], 正确项:1,
	  提示:'提示："the + 比较级，the + 比较级"表示"越……越……"。',
	  解析:'clever 的比较级是 cleverer，故选 B。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'被动语态', 分值:5,
  题目:[
	{ 题干:'The homework ____ by the students yesterday.',
	  选项:['finished','was finished','is finished','finishes'], 正确项:1,
	  提示:'提示：homework 与 finish 是被动关系，且 yesterday 表示过去。',
	  解析:'一般过去时被动语态：was/were + 过去分词，故用 was finished。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[1], 知识点:'词汇辨析', 分值:5,
  题目:[
	{ 题干:'— What do you think of the film?  — It\'s ____. I want to see it again.',
	  选项:['boring','bored','interesting','interested'], 正确项:2,
	  提示:'提示：-ing 形容词修饰事物（令人……的）。',
	  解析:'形容电影"令人感兴趣的"用 interesting。' }
  ]
});


/* ==========================================
   难度 2：高职单招
========================================== */
注册.注册({
  学科:'英语', 类型:'选择题', 难度:[2], 知识点:'定语从句', 分值:5,
  题目:[
	{ 题干:'I still remember the day ____ we first met in Beijing.',
	  选项:['which','that','when','where'], 正确项:2,
	  提示:'提示：先行词是 the day，从句缺时间状语。',
	  解析:'先行词为时间，从句缺状语，故用关系副词 when。' },
	{ 题干:'This is the very book ____ I am looking for.',
	  选项:['which','that','what','who'], 正确项:1,
	  提示:'提示：先行词被 the very 修饰时，关系代词只能用 that。',
	  解析:'先行词被 the very 修饰，只能用 that。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[2], 知识点:'状语从句', 分值:5,
  题目:[
	{ 题干:'____ you work harder, you will not pass the final exam.',
	  选项:['If','Unless','Because','Though'], 正确项:1,
	  提示:'提示：句意是"除非你更努力，否则你考不及格"。',
	  解析:'Unless 意为"除非"，相当于 if...not。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[2], 知识点:'名词性从句', 分值:5,
  题目:[
	{ 题干:'____ he said at the meeting surprised all of us.',
	  选项:['What','That','Which','It'], 正确项:0,
	  提示:'提示：从句缺少 said 的宾语。',
	  解析:'从句缺宾语，需用 what 引导主语从句。' },
	{ 题干:'The question is ____ we can finish the task on time.',
	  选项:['what','that','whether','if'], 正确项:2,
	  提示:'提示：表语从句表示"是否"，且 if 一般不引导表语从句。',
	  解析:'表语从句"是否"用 whether，不用 if。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[2], 知识点:'宾语从句', 分值:5,
  题目:[
	{ 题干:'The teacher told us that the earth ____ around the sun.',
	  选项:['went','goes','will go','has gone'], 正确项:1,
	  提示:'提示：宾语从句表示客观真理时，时态用一般现在时。',
	  解析:'客观真理用一般现在时 goes。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[2], 知识点:'虚拟语气', 分值:5,
  题目:[
	{ 题干:'If I ____ you, I would accept the offer without hesitation.',
	  选项:['am','was','were','be'], 正确项:2,
	  提示:'提示：与现在事实相反的虚拟语气，be 动词一律用 were。',
	  解析:'与现在事实相反，if 从句谓语用过去式，be 用 were。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[2], 知识点:'情景交际', 分值:5,
  题目:[
	{ 题干:'— I\'m going to take the College Entrance Examination. — ____!',
	  选项:['Good luck','Congratulations','Cheers','Have fun'], 正确项:0,
	  提示:'提示：对方将参加考试，应祝对方好运。',
	  解析:'参加考试前，应祝福对方 Good luck（祝你好运）。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[2], 知识点:'词汇辨析', 分值:5,
  题目:[
	{ 题干:'He offered to help us, ____ was very kind of him.',
	  选项:['which','that','who','it'], 正确项:0,
	  提示:'提示：非限制性定语从句指代前面整个主句的内容，只能用 which。',
	  解析:'指代前面整句话，非限制性定语从句用 which。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[2], 知识点:'非谓语动词', 分值:5,
  题目:[
	{ 题干:'____ from the top of the hill, the city looks very beautiful.',
	  选项:['Seeing','Seen','To see','See'], 正确项:1,
	  提示:'提示：city 与 see 是被动关系（城市被看），作状语用过去分词。',
	  解析:'city 与 see 是被动关系，用过去分词 Seen 作状语。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[2], 知识点:'被动语态', 分值:5,
  题目:[
	{ 题干:'A new library ____ in our school next year.',
	  选项:['is built','will be built','will build','has built'], 正确项:1,
	  提示:'提示：library 与 build 是被动关系，next year 表示将来。',
	  解析:'一般将来时被动语态：will be + 过去分词。' }
  ]
});


/* ==========================================
   难度 3：高考
========================================== */
注册.注册({
  学科:'英语', 类型:'选择题', 难度:[3], 知识点:'虚拟语气', 分值:5,
  题目:[
	{ 题干:'____ it not for your help, I would have failed the exam.',
	  选项:['If','Were','Had','Should'], 正确项:1,
	  提示:'提示：这是省略 if 的虚拟条件句，从句部分倒装。',
	  解析:'与现在事实相反，省略 if 后 Were it not for... 是固定句型。' },
	{ 题干:'The doctor suggested that he ____ smoking immediately.',
	  选项:['stops','stopped','stop','has stopped'], 正确项:2,
	  提示:'提示：suggest 表示"建议"时，从句谓语用 (should) + 动词原形。',
	  解析:'suggest 表建议，从句谓语用 should + 动词原形，should 可省略。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[3], 知识点:'倒装句', 分值:5,
  题目:[
	{ 题干:'Only when I got to the classroom ____ that I had left my book at home.',
	  选项:['I realized','did I realize','I did realize','realized I'], 正确项:1,
	  提示:'提示：Only + 状语（从句）置于句首时，主句用部分倒装。',
	  解析:'Only + 状语从句置句首，主句部分倒装，一般过去时借助 did。' },
	{ 题干:'Not until he failed the exam ____ the importance of hard work.',
	  选项:['he realized','did he realize','he did realize','realized he'], 正确项:1,
	  提示:'提示：Not until 置于句首时，主句要部分倒装。',
	  解析:'Not until 置句首，主句部分倒装，故用 did he realize。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[3], 知识点:'名词性从句', 分值:5,
  题目:[
	{ 题干:'It doesn\'t matter ____ we start early or not.',
	  选项:['that','if','whether','what'], 正确项:2,
	  提示:'提示：表示"是否"且与 or not 连用时，只能用 whether。',
	  解析:'whether... or not 是固定搭配，不能用 if。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[3], 知识点:'定语从句', 分值:5,
  题目:[
	{ 题干:'We have entered an age ____ dreams have the best chance of coming true.',
	  选项:['which','that','when','where'], 正确项:3,
	  提示:'提示：抽象名词如 age, situation, case 等作先行词，从句缺状语时常用 where。',
	  解析:'先行词 an age 表示抽象地点，从句缺地点状语，故用 where。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[3], 知识点:'状语从句', 分值:5,
  题目:[
	{ 题干:'____ he is young, he knows a lot about computer science.',
	  选项:['As','Though','Since','Because'], 正确项:1,
	  提示:'提示：前后分句是让步关系——虽然他很年轻。',
	  解析:'让步关系"尽管"，用 Though 引导。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[3], 知识点:'非谓语动词', 分值:5,
  题目:[
	{ 题干:'The problem ____ at the meeting tomorrow is of great importance.',
	  选项:['to discuss','to be discussed','discussing','discussed'], 正确项:1,
	  提示:'提示：problem 与 discuss 是被动关系，tomorrow 表示将来。',
	  解析:'不定式表将来且为被动，故用 to be discussed 作定语。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[3], 知识点:'词汇辨析', 分值:5,
  题目:[
	{ 题干:'The scientist devoted all his life to ____ a cure for the disease.',
	  选项:['find','finding','found','be found'], 正确项:1,
	  提示:'提示：devote... to... 中的 to 是介词，后接动名词。',
	  解析:'devote oneself to doing sth. 是固定搭配。' }
  ]
});

注册.注册({
  学科:'英语', 类型:'选择题', 难度:[3], 知识点:'情景交际', 分值:5,
  题目:[
	{ 题干:'— I\'m afraid I can\'t finish the task on time. — ____. We can help you.',
	  选项:['Don\'t worry','Not at all','I\'m sorry','That\'s right'], 正确项:0,
	  提示:'提示：对方表达了担忧，应安慰并主动提供帮助。',
	  解析:'Don\'t worry（别担心）符合语境，且后文说"We can help you"。' }
  ]
});

})(window);