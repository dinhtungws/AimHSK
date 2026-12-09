#!/usr/bin/env python3
"""Build complete HSK 1 -> HSK 4 Chinese learning datasets for AimHSK.

Generates:
  - src/data/generated/lessons.json     (24 curated lessons across HSK1-HSK4, 240+ core words)
  - src/data/generated/grammar.json     (16 curated HSK1-HSK4 grammar topics, 96 exercises)
  - src/data/generated/sounds.json      (52 Pinyin items: 5 tones + 23 initials + 24 finals)
  - src/data/generated/dictionary.json  (400+ searchable HSK1-HSK4 Hanzi/Pinyin/Han-Viet entries)
  - src/data/generated/meta.json        (dataset summary & academic sources)
"""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from expand_hsk_pack import (
    EXTRA_ACADEMIC_SOURCES,
    EXTRA_DICTIONARY_PACK,
    EXTRA_GRAMMAR_TOPICS,
    EXTRA_LESSONS,
)

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "src" / "data" / "generated"

# ---------------------------------------------------------------------------
# 1. CURATED HSK 1 -> HSK 4 VOCABULARY LESSONS
#    Tuple format: (hanzi, pinyin, pos, han_viet, vi, example_zh, example_vi)
# ---------------------------------------------------------------------------
LESSON_SPECS = [
    # ================= HSK 1 (6 bài · 60 từ) =================
    (
        "hsk1-01", "HSK1", "Chào hỏi & Giao tiếp cơ bản", "问候与日常交流", "👋",
        [
            ("你好", "nǐ hǎo", "câu chào", "nhĩ hảo", "xin chào", "你好！很高兴认识你。", "Xin chào! Rất vui được quen bạn."),
            ("谢谢", "xiè xie", "động từ", "tạ tạ", "cảm ơn", "谢谢你的帮助！", "Cảm ơn sự giúp đỡ của bạn!"),
            ("不客气", "bú kè qi", "câu đáp", "bất khách khí", "đừng khách sáo, không có gì", "不客气，这是我应该做的。", "Không có gì, đây là việc tôi nên làm."),
            ("对不起", "duì bu qǐ", "câu xin lỗi", "đối bất khởi", "xin lỗi", "对不起，我来晚了。", "Xin lỗi, tôi đến muộn rồi."),
            ("没关系", "méi guān xi", "câu đáp", "một quan hệ", "không sao đâu", "没关系，别在意。", "Không sao đâu, đừng để tâm."),
            ("再见", "zài jiàn", "động từ", "tái kiến", "tạm biệt", "明天见，再见！", "Hẹn gặp ngày mai, tạm biệt!"),
            ("请", "qǐng", "động từ", "thỉnh", "mời, xin vui lòng", "请进，请坐！", "Mời vào, mời ngồi!"),
            ("是", "shì", "động từ", "thị", "là", "我是越南学生。", "Tôi là học sinh Việt Nam."),
            ("不是", "bú shì", "động từ", "bất thị", "không phải", "他不是老师，他是医生。", "Anh ấy không phải giáo viên, anh ấy là bác sĩ."),
            ("叫", "jiào", "động từ", "khiếu", "tên là, gọi là", "你叫什么名字？", "Bạn tên là gì?"),
        ],
    ),
    (
        "hsk1-02", "HSK1", "Gia đình & Xưng hô", "家庭与称呼", "👨‍👩‍👧",
        [
            ("家", "jiā", "danh từ", "gia", "nhà, gia đình", "我家有四口人。", "Nhà tôi có bốn người."),
            ("爸爸", "bà ba", "danh từ", "ba ba", "bố, cha", "我爸爸是工程师。", "Bố tôi là kỹ sư."),
            ("妈妈", "mā ma", "danh từ", "ma ma", "mẹ, má", "妈妈做的菜很好吃。", "Món mẹ nấu rất ngon."),
            ("儿子", "ér zi", "danh từ", "nhi tử", "con trai", "她的儿子今年八岁。", "Con trai cô ấy năm nay 8 tuổi."),
            ("女儿", "nǚ ér", "danh từ", "nữ nhi", "con gái", "我女儿很喜欢画画。", "Con gái tôi rất thích vẽ tranh."),
            ("朋友", "péng you", "danh từ", "bằng hữu", "bạn bè", "他是我的好朋友。", "Anh ấy là bạn thân của tôi."),
            ("老师", "lǎo shī", "danh từ", "lão sư", "giáo viên, thầy/cô", "王老师教我们汉语。", "Thầy Vương dạy chúng tôi tiếng Hán."),
            ("学生", "xué sheng", "danh từ", "học sinh", "học sinh, sinh viên", "我们都是大学生。", "Chúng tôi đều là sinh viên đại học."),
            ("先生", "xiān sheng", "danh từ", "tiên sinh", "ông, ngài, chồng", "请问，您是李先生吗？", "Xin hỏi, ngài có phải là ông Lý không?"),
            ("小姐", "xiǎo jiě", "danh từ", "tiểu thư", "cô, tiểu thư", "张小姐在办公室等你。", "Cô Trương đang đợi bạn ở văn phòng."),
        ],
    ),
    (
        "hsk1-03", "HSK1", "Số đếm, Ngày tháng & Thời gian", "数字与时间", "⏰",
        [
            ("今天", "jīn tiān", "danh từ", "kim thiên", "hôm nay", "今天天气非常好。", "Thời tiết hôm nay rất đẹp."),
            ("明天", "míng tiān", "danh từ", "minh thiên", "ngày mai", "明天上午我有课。", "Sáng mai tôi có tiết học."),
            ("昨天", "zuó tiān", "danh từ", "tạc thiên", "hôm qua", "昨天我去书店买书了。", "Hôm qua tôi đến hiệu sách mua sách."),
            ("现在", "xiàn zài", "danh từ", "hiện tại", "bây giờ", "现在是下午三点。", "Bây giờ là 3 giờ chiều."),
            ("星期", "xīng qī", "danh từ", "tinh kỳ", "tuần, thứ", "今天星期几？", "Hôm nay là thứ mấy?"),
            ("上午", "shàng wǔ", "danh từ", "thượng ngọ", "buổi sáng", "我每天上午八点上班。", "Mỗi ngày tôi đi làm lúc 8 giờ sáng."),
            ("中午", "zhōng wǔ", "danh từ", "trung ngọ", "buổi trưa", "中午我们一起吃饭吧。", "Buổi trưa chúng ta cùng ăn cơm nhé."),
            ("下午", "xià wǔ", "danh từ", "hạ ngọ", "buổi chiều", "下午我要去图书馆。", "Buổi chiều tôi phải đến thư viện."),
            ("点", "diǎn", "lượng từ", "điểm", "giờ (đồng hồ)", "你几点起床？", "Mấy giờ bạn thức dậy?"),
            ("分钟", "fēn zhōng", "danh từ", "phân chung", "phút", "请等我十分钟。", "Xin đợi tôi mười phút."),
        ],
    ),
    (
        "hsk1-04", "HSK1", "Ẩm thực & Đồ uống", "饮食与饮料", "🍜",
        [
            ("吃", "chī", "động từ", "ngật", "ăn", "你想吃什么？", "Bạn muốn ăn gì?"),
            ("喝", "hē", "động từ", "hát", "uống", "我喜欢喝绿茶。", "Tôi thích uống trà xanh."),
            ("米饭", "mǐ fàn", "danh từ", "mễ phạn", "cơm trắng", "请给我一碗米饭。", "Cho tôi một bát cơm."),
            ("茶", "chá", "danh từ", "trà", "trà, chè", "中国茶非常有名。", "Trà Trung Quốc rất nổi tiếng."),
            ("水", "shuǐ", "danh từ", "thủy", "nước", "每天要多喝水。", "Mỗi ngày cần uống nhiều nước."),
            ("水果", "shuǐ guǒ", "danh từ", "thủy quả", "hoa quả, trái cây", "这些水果很新鲜。", "Những trái cây này rất tươi."),
            ("苹果", "píng guǒ", "danh từ", "bình quả", "quả táo", "我想买两斤苹果。", "Tôi muốn mua hai cân táo."),
            ("菜", "cài", "danh từ", "thái", "món ăn, rau", "这家饭馆的菜很香。", "Món ăn ở quán này rất thơm."),
            ("杯子", "bēi zi", "danh từ", "bôi tử", "cái cốc, ly", "桌子上有两个杯子。", "Trên bàn có hai cái cốc."),
            ("饭馆", "fàn guǎn", "danh từ", "phạn quán", "nhà hàng, quán ăn", "前面有一家中国饭馆。", "Phía trước có một nhà hàng Trung Quốc."),
        ],
    ),
    (
        "hsk1-05", "HSK1", "Học tập & Lớp học", "学习与课堂", "📖",
        [
            ("学习", "xué xí", "động từ", "học tập", "học, học tập", "我每天学习一个小时汉语。", "Tôi học tiếng Hán một tiếng mỗi ngày."),
            ("汉语", "Hàn yǔ", "danh từ", "Hán ngữ", "tiếng Trung, tiếng Hán", "汉语的声调很有趣。", "Thanh điệu tiếng Hán rất thú vị."),
            ("字", "zì", "danh từ", "tự", "chữ, chữ Hán", "这个汉字怎么写？", "Chữ Hán này viết như thế nào?"),
            ("书", "shū", "danh từ", "thư", "sách", "这本书非常实用。", "Quyển sách này rất thực tế."),
            ("听", "tīng", "động từ", "thính", "nghe", "我喜欢听中文歌。", "Tôi thích nghe nhạc tiếng Trung."),
            ("说", "shuō", "động từ", "thuyết", "nói", "你会说汉语吗？", "Bạn biết nói tiếng Hán không?"),
            ("读", "dú", "động từ", "độc", "đọc (thành tiếng)", "请跟我一起读课文。", "Hãy đọc bài khóa cùng tôi."),
            ("写", "xiě", "động từ", "tả", "viết", "我在练习写汉字。", "Tôi đang luyện viết chữ Hán."),
            ("同学", "tóng xué", "danh từ", "đồng học", "bạn học cùng lớp", "我的同学都很友好。", "Các bạn học của tôi đều rất thân thiện."),
            ("电脑", "diàn nǎo", "danh từ", "điện não", "máy vi tính", "我用电脑查词典。", "Tôi dùng máy tính để tra từ điển."),
        ],
    ),
    (
        "hsk1-06", "HSK1", "Địa điểm, Đi lại & Mua sắm", "地点与出行", "🏮",
        [
            ("去", "qù", "động từ", "khứ", "đi", "周末我们去公园吧。", "Cuối tuần chúng ta đi công viên nhé."),
            ("来", "lái", "động từ", "lai", "đến, tới", "欢迎你来北京玩！", "Chào mừng bạn đến Bắc Kinh chơi!"),
            ("学校", "xué xiào", "danh từ", "học hiệu", "trường học", "我们的学校很大。", "Trường học của chúng tôi rất lớn."),
            ("医院", "yī yuàn", "danh từ", "y viện", "bệnh viện", "医院离这里不远。", "Bệnh viện cách đây không xa."),
            ("商店", "shāng diàn", "danh từ", "thương điếm", "cửa hàng", "这家商店卖很多东西。", "Cửa hàng này bán rất nhiều đồ."),
            ("钱", "qián", "danh từ", "tiền", "tiền", "这本书多少钱？", "Quyển sách này bao nhiêu tiền?"),
            ("买", "mǎi", "động từ", "mãi", "mua", "我想买一件新衣服。", "Tôi muốn mua một chiếc áo mới."),
            ("飞机", "fēi jī", "danh từ", "phi cơ", "máy bay", "我们坐飞机去上海。", "Chúng tôi đi máy bay đến Thượng Hải."),
            ("出租车", "chū zū chē", "danh từ", "xuất tô xa", "xe taxi", "下雨了，我们坐出租车吧。", "Trời mưa rồi, chúng ta đi taxi nhé."),
            ("火车站", "huǒ chē zhàn", "danh từ", "hỏa xa trạm", "ga tàu hỏa", "火车站在市中心。", "Ga tàu hỏa nằm ở trung tâm thành phố."),
        ],
    ),
    # ================= HSK 2 (6 bài · 60 từ) =================
    (
        "hsk2-01", "HSK2", "Du lịch & Khám phá", "旅游与风景", "✈️",
        [
            ("旅游", "lǚ yóu", "động từ", "lữ du", "du lịch", "我今年夏天想去云南旅游。", "Mùa hè năm nay tôi muốn đi Vân Nam du lịch."),
            ("准备", "zhǔn bèi", "động từ", "chuẩn bị", "chuẩn bị", "你准备好出发了吗？", "Bạn chuẩn bị xuất phát xong chưa?"),
            ("机场", "jī chǎng", "danh từ", "cơ trường", "sân bay", "我们提前两个小时到机场。", "Chúng tôi đến sân bay sớm hai tiếng."),
            ("票", "piào", "danh từ", "phiếu", "vé (tàu, máy bay, phim)", "我已经买好火车票了。", "Tôi đã mua xong vé tàu hỏa rồi."),
            ("宾馆", "bīn guǎn", "danh từ", "tân quán", "khách sạn", "这家宾馆的房间很干净。", "Phòng ở khách sạn này rất sạch sẽ."),
            ("房间", "fáng jiān", "danh từ", "phòng gian", "căn phòng", "我的房间在三楼。", "Phòng của tôi ở tầng ba."),
            ("公共汽车", "gōng gòng qì chē", "danh từ", "công cộng khí xa", "xe buýt", "坐公共汽车只要两块钱。", "Đi xe buýt chỉ tốn hai tệ."),
            ("离", "lí", "giới từ", "ly", "cách (khoảng cách)", "我家离公司很近。", "Nhà tôi cách công ty rất gần."),
            ("远", "yuǎn", "tính từ", "viễn", "xa", "那个景点不太远。", "Điểm tham quan đó không xa lắm."),
            ("近", "jìn", "tính từ", "cận", "gần", "地铁站就在附近，很近。", "Ga tàu điện ngầm ngay gần đây."),
        ],
    ),
    (
        "hsk2-02", "HSK2", "Sức khỏe & Thể thao", "健康与运动", "🏃",
        [
            ("身体", "shēn tǐ", "danh từ", "thân thể", "cơ thể, sức khỏe", "祝您身体健康！", "Chúc bạn dồi dào sức khỏe!"),
            ("生病", "shēng bìng", "động từ", "sinh bệnh", "bị ốm, đổ bệnh", "天气变冷，别生病了。", "Trời trở lạnh rồi, đừng để bị ốm nhé."),
            ("药", "yào", "danh từ", "dược", "thuốc", "医生让我按时吃药。", "Bác sĩ dặn tôi uống thuốc đúng giờ."),
            ("休息", "xiū xi", "động từ", "hưu tức", "nghỉ ngơi", "你太累了，快休息一下吧。", "Bạn mệt quá rồi, nghỉ ngơi chút đi."),
            ("运动", "yùn dòng", "động từ", "vận động", "tập thể dục, thể thao", "每天运动半小时对身体好。", "Tập thể dục nửa tiếng mỗi ngày tốt cho sức khỏe."),
            ("跑步", "pǎo bù", "động từ", "bào bộ", "chạy bộ", "他每天早上在公园跑步。", "Anh ấy chạy bộ ở công viên mỗi sáng."),
            ("游泳", "yóu yǒng", "động từ", "du vịnh", "bơi lội", "夏天我最喜欢去游泳。", "Mùa hè tôi thích nhất là đi bơi."),
            ("踢足球", "tī zú qiú", "động từ", "thích túc cầu", "đá bóng", "周末他们常常一起踢足球。", "Cuối tuần họ thường đá bóng cùng nhau."),
            ("打篮球", "dǎ lán qiú", "động từ", "đả lam cầu", "chơi bóng rổ", "我弟弟很会打篮球。", "Em trai tôi chơi bóng rổ rất giỏi."),
            ("累", "lèi", "tính từ", "lụy", "mệt mỏi", "忙了一整天，真累啊！", "Bận cả một ngày trời, mệt thật đấy!"),
        ],
    ),
    (
        "hsk2-03", "HSK2", "Công việc & Cuộc sống thường ngày", "工作与日常", "💼",
        [
            ("上班", "shàng bān", "động từ", "thượng ban", "đi làm", "我每天早上八点半上班。", "Mỗi sáng tôi đi làm lúc 8 giờ rưỡi."),
            ("公司", "gōng sī", "danh từ", "công ty", "công ty", "他在一家科技公司工作。", "Anh ấy làm việc ở một công ty công nghệ."),
            ("忙", "máng", "tính từ", "mang", "bận rộn", "最近工作特别忙。", "Gần đây công việc cực kỳ bận."),
            ("问题", "wèn tí", "danh từ", "vấn đề", "câu hỏi, vấn đề", "这个问题不难解决。", "Vấn đề này không khó giải quyết."),
            ("帮助", "bāng zhù", "động từ", "bang trợ", "giúp đỡ", "朋友之间应该互相帮助。", "Giữa bạn bè nên giúp đỡ lẫn nhau."),
            ("介绍", "jiè shào", "động từ", "giới thiệu", "giới thiệu", "请介绍一下你自己。", "Xin hãy giới thiệu bản thân một chút."),
            ("希望", "xī wàng", "động từ", "hi vọng", "hy vọng, mong muốn", "我希望今年通过HSK四级。", "Tôi hy vọng năm nay đỗ HSK 4."),
            ("觉得", "jué de", "động từ", "giác đắc", "cảm thấy, cho rằng", "我觉得学中文很有意思。", "Tôi thấy học tiếng Trung rất thú vị."),
            ("知道", "zhī dào", "động từ", "tri đạo", "biết", "你知道图书馆怎么走吗？", "Bạn có biết đường đến thư viện không?"),
            ("意思", "yì si", "danh từ", "ý tứ", "ý nghĩa, thú vị", "这个词是什么意思？", "Từ này có nghĩa là gì?"),
        ],
    ),
    (
        "hsk2-04", "HSK2", "Thời tiết & Bốn mùa", "天气与四季", "🌸",
        [
            ("晴", "qíng", "tính từ", "tình", "nắng đẹp, quang đãng", "明天是个晴天。", "Ngày mai là một ngày nắng đẹp."),
            ("阴", "yīn", "tính từ", "âm", "âm u, nhiều mây", "今天阴天，可能会下雨。", "Hôm nay trời âm u, có thể sẽ mưa."),
            ("雪", "xuě", "danh từ", "tuyết", "tuyết", "北京的冬天常常下雪。", "Mùa đông ở Bắc Kinh thường có tuyết rơi."),
            ("冷", "lěng", "tính từ", "lãnh", "lạnh", "外面很冷，多穿点衣服。", "Ngoài trời rất lạnh, mặc thêm áo nhé."),
            ("热", "rè", "tính từ", "nhiệt", "nóng", "七月是一年中最热的时候。", "Tháng 7 là lúc nóng nhất trong năm."),
            ("穿", "chuān", "động từ", "xuyên", "mặc, đi (giày)", "她今天穿了一件红色外套。", "Hôm nay cô ấy mặc một chiếc áo khoác đỏ."),
            ("颜色", "yán sè", "danh từ", "nhan sắc", "màu sắc", "你最喜欢什么颜色？", "Bạn thích màu sắc nào nhất?"),
            ("红", "hóng", "tính từ", "hồng", "màu đỏ", "过年时大家喜欢挂红灯笼。", "Dịp Tết mọi người thích treo đèn lồng đỏ."),
            ("白", "bái", "tính từ", "bạch", "màu trắng", "天上的白云真好看。", "Mây trắng trên trời đẹp quá."),
            ("黑", "hēi", "tính từ", "hắc", "màu đen, tối", "天黑了，早点回家吧。", "Trời tối rồi, về nhà sớm thôi."),
        ],
    ),
    (
        "hsk2-05", "HSK2", "Mua sắm & Giao dịch", "购物与价格", "🛍️",
        [
            ("便宜", "pián yi", "tính từ", "tiện nghi", "rẻ, giá hời", "这件衣服既好看又便宜。", "Chiếc áo này vừa đẹp vừa rẻ."),
            ("贵", "guì", "tính từ", "quý", "đắt, mắc", "这双鞋有点贵。", "Đôi giày này hơi đắt."),
            ("卖", "mài", "động từ", "mại", "bán", "那个市场卖新鲜蔬菜。", "Khu chợ kia bán rau củ tươi."),
            ("送", "sòng", "động từ", "tống", "tặng, tiễn, giao hàng", "我想送她一本中文词典。", "Tôi muốn tặng cô ấy một cuốn từ điển tiếng Trung."),
            ("找", "zhǎo", "động từ", "trảo", "tìm, thối tiền lại", "我在找我的手机。", "Tôi đang tìm điện thoại của mình."),
            ("手机", "shǒu jī", "danh từ", "thủ cơ", "điện thoại di động", "现在大家用手机学汉语。", "Bây giờ mọi người dùng điện thoại học tiếng Hán."),
            ("手表", "shǒu biǎo", "danh từ", "thủ biểu", "đồng hồ đeo tay", "这块手表很精致。", "Chiếc đồng hồ đeo tay này rất tinh xảo."),
            ("件", "jiàn", "lượng từ", "kiện", "chiếc (áo), việc", "我有一件重要的事告诉你。", "Tôi có một việc quan trọng muốn nói với bạn."),
            ("次", "cì", "lượng từ", "thứ", "lần", "这是我第一次来西安。", "Đây là lần đầu tiên tôi đến Tây An."),
            ("已经", "yǐ jīng", "phó từ", "dĩ kinh", "đã, rồi", "我已经学完HSK二级了。", "Tôi đã học xong HSK 2 rồi."),
        ],
    ),
    (
        "hsk2-06", "HSK2", "So sánh & Biểu đạt cảm xúc", "比较与情感", "😊",
        [
            ("比", "bǐ", "giới từ", "tỉ", "so với", "今天比昨天暖和多了。", "Hôm nay ấm áp hơn hôm qua nhiều."),
            ("快乐", "kuài lè", "tính từ", "khoái lạc", "vui vẻ, hạnh phúc", "祝你生日快乐！", "Chúc bạn sinh nhật vui vẻ!"),
            ("笑", "xiào", "động từ", "tiếu", "cười", "听到这个消息大家都笑了。", "Nghe tin này mọi người đều cười."),
            ("可能", "kě néng", "phó từ", "khả năng", "có lẽ, có thể", "明天可能会下大雨。", "Ngày mai có thể sẽ mưa to."),
            ("可以", "kě yǐ", "động từ", "khả dĩ", "có thể, được phép", "我可以坐在这里吗？", "Tôi có thể ngồi ở đây không?"),
            ("因为", "yīn wèi", "liên từ", "nhân vi", "bởi vì", "因为热爱，所以我坚持学习。", "Bởi vì yêu thích nên tôi kiên trì học."),
            ("所以", "suǒ yǐ", "liên từ", "sở dĩ", "cho nên, vì vậy", "下雨了，所以我们没去爬山。", "Trời mưa nên chúng tôi không đi leo núi."),
            ("但是", "dàn shì", "liên từ", "đãn thị", "nhưng mà", "汉字有点难，但是很有趣。", "Chữ Hán hơi khó nhưng rất thú vị."),
            ("非常", "fēi cháng", "phó từ", "phi thường", "vô cùng, rất", "这里的风景非常迷人。", "Phong cảnh ở đây vô cùng quyến rũ."),
            ("一起", "yì qǐ", "phó từ", "nhất khởi", "cùng nhau", "我们一起复习生词吧！", "Chúng ta cùng nhau ôn từ mới nhé!"),
        ],
    ),
    # ================= HSK 3 (6 bài · 60 từ) =================
    (
        "hsk3-01", "HSK3", "Học tập & Phương pháp hiệu quả", "学习与方法", "🎓",
        [
            ("复习", "fù xí", "động từ", "phục tập", "ôn tập", "考前一定要认真复习。", "Trước kỳ thi nhất định phải ôn tập nghiêm túc."),
            ("练习", "liàn xí", "động từ", "luyện tập", "luyện tập, bài tập", "每天坚持练习口语很有用。", "Kiên trì luyện khẩu ngữ mỗi ngày rất hiệu quả."),
            ("提高", "tí gāo", "động từ", "đề cao", "nâng cao, cải thiện", "多听多说能很快提高水平。", "Nghe nói nhiều sẽ nhanh chóng nâng cao trình độ."),
            ("明白", "míng bai", "động từ", "minh bạch", "hiểu rõ", "老师讲得很清楚，我都明白了。", "Thầy giảng rất rõ, tôi hiểu hết rồi."),
            ("记得", "jì de", "động từ", "ký đắc", "nhớ", "你还记得这个词怎么读吗？", "Bạn còn nhớ từ này đọc thế nào không?"),
            ("忘记", "wàng jì", "động từ", "vong ký", "quên", "别忘记带准考证。", "Đừng quên mang theo thẻ dự thi."),
            ("认真", "rèn zhēn", "tính từ", "nhận chân", "nghiêm túc, chăm chỉ", "她学习一直非常认真。", "Cô ấy học hành lúc nào cũng rất nghiêm túc."),
            ("成绩", "chéng jì", "danh từ", "thành tích", "thành tích, điểm số", "这次考试他取得了好成绩。", "Kỳ thi lần này anh ấy đạt thành tích tốt."),
            ("水平", "shuǐ píng", "danh từ", "thủy bình", "trình độ, mức độ", "她的汉语水平越来越高。", "Trình độ tiếng Hán của cô ấy ngày càng cao."),
            ("词典", "cí diǎn", "danh từ", "từ điển", "từ điển", "遇到生词可以查词典。", "Gặp từ mới có thể tra từ điển."),
        ],
    ),
    (
        "hsk3-02", "HSK3", "Văn hóa & Đời sống Trung Hoa", "文化与生活", "🏮",
        [
            ("文化", "wén huà", "danh từ", "văn hóa", "văn hóa", "我对中国传统文化很感兴趣。", "Tôi rất có hứng thú với văn hóa truyền thống Trung Quốc."),
            ("历史", "lì shǐ", "danh từ", "lịch sử", "lịch sử", "西安是一座历史名城。", "Tây An là một cố đô lịch sử nổi tiếng."),
            ("城市", "chéng shì", "danh từ", "thành thị", "thành phố", "杭州是一座美丽的城市。", "Hàng Châu là một thành phố xinh đẹp."),
            ("环境", "huán jìng", "danh từ", "hoàn cảnh", "môi trường", "我们要保护自然环境。", "Chúng ta cần bảo vệ môi trường tự nhiên."),
            ("习惯", "xí guàn", "danh từ", "tập quán", "thói quen, quen với", "我已经习惯早睡早起了。", "Tôi đã quen đi ngủ sớm dậy sớm rồi."),
            ("故事", "gù shi", "danh từ", "cố sự", "câu chuyện", "爷爷常给我们讲古代故事。", "Ông nội hay kể cho chúng tôi nghe chuyện cổ."),
            ("音乐", "yīn yuè", "danh từ", "âm nhạc", "âm nhạc", "听古筝音乐让我很放松。", "Nghe nhạc đàn tranh cổ khiến tôi rất thư giãn."),
            ("热情", "rè qíng", "tính từ", "nhiệt tình", "nhiệt tình, nồng hậu", "当地人非常热情好客。", "Người dân địa phương vô cùng nhiệt tình hiếu khách."),
            ("世界", "shì jiè", "danh từ", "thế giới", "thế giới", "我想去看看外面的世界。", "Tôi muốn đi khám phá thế giới bên ngoài."),
            ("变化", "biàn huà", "danh từ", "biến hóa", "thay đổi, biến chuyển", "这几年家乡的变化很大。", "Mấy năm nay quê hương thay đổi rất nhiều."),
        ],
    ),
    (
        "hsk3-03", "HSK3", "Giao tiếp & Bày tỏ quan điểm", "沟通与表达", "💬",
        [
            ("决定", "jué dìng", "động từ", "quyết định", "quyết định", "我决定明年去中国留学。", "Tôi quyết định năm sau sang Trung Quốc du học."),
            ("选择", "xuǎn zé", "động từ", "tuyển trạch", "lựa chọn", "这是我自己的选择。", "Đây là sự lựa chọn của riêng tôi."),
            ("同意", "tóng yì", "động từ", "đồng ý", "đồng ý, tán thành", "大家都同意这个计划。", "Mọi người đều đồng ý với kế hoạch này."),
            ("相信", "xiāng xìn", "động từ", "tương tín", "tin tưởng", "我相信你一定能成功！", "Tôi tin chắc bạn sẽ thành công!"),
            ("担心", "dān xīn", "động từ", "đam tâm", "lo lắng", "别担心，一切都会顺利的。", "Đừng lo lắng, mọi chuyện sẽ suôn sẻ thôi."),
            ("关心", "guān xīn", "động từ", "quan tâm", "quan tâm, chăm sóc", "父母总是很关心我们。", "Bố mẹ luôn rất quan tâm đến chúng tôi."),
            ("影响", "yǐng xiǎng", "động từ", "ảnh hưởng", "ảnh hưởng, tác động", "好习惯对人生影响很大。", "Thói quen tốt ảnh hưởng rất lớn đến cuộc đời."),
            ("注意", "zhù yì", "động từ", "chú ý", "chú ý, cẩn thận", "过马路时要注意安全。", "Khi sang đường cần chú ý an toàn."),
            ("解决", "jiě jué", "động từ", "giải quyết", "giải quyết", "我们一起想办法解决这个问题。", "Chúng ta cùng tìm cách giải quyết vấn đề này."),
            ("要求", "yāo qiú", "động từ", "yêu cầu", "yêu cầu, đòi hỏi", "这项工作对语言要求较高。", "Công việc này đòi hỏi trình độ ngoại ngữ khá cao."),
        ],
    ),
    (
        "hsk3-04", "HSK3", "Thời gian & Hành động hàng ngày", "时间与行动", "⏳",
        [
            ("刚才", "gāng cái", "danh từ", "cương tài", "vừa mới, lúc nãy", "刚才谁给你打电话了？", "Lúc nãy ai gọi điện cho bạn thế?"),
            ("以后", "yǐ hòu", "danh từ", "dĩ hậu", "sau này, sau khi", "毕业以后我想当翻译。", "Sau khi tốt nghiệp tôi muốn làm phiên dịch."),
            ("以前", "yǐ qián", "danh từ", "dĩ tiền", "trước đây, trước khi", "我以前从来没学过汉语。", "Trước đây tôi chưa từng học tiếng Hán."),
            ("突然", "tū rán", "phó từ", "đột nhiên", "đột nhiên, bỗng nhiên", "天空突然下起了大雨。", "Bầu trời bỗng nhiên đổ mưa to."),
            ("终于", "zhōng yú", "phó từ", "chung ư", "cuối cùng thì", "经过努力，他终于成功了。", "Sau bao nỗ lực, cuối cùng anh ấy đã thành công."),
            ("马上", "mǎ shàng", "phó từ", "mã thượng", "lập tức, ngay bây giờ", "火车马上就要开了。", "Tàu hỏa sắp chạy ngay bây giờ rồi."),
            ("经常", "jīng cháng", "phó từ", "kinh thường", "thường xuyên", "我经常用闪卡背单词。", "Tôi thường xuyên dùng flashcard học từ vựng."),
            ("一直", "yì zhí", "phó từ", "nhất trực", "luôn luôn, đi thẳng", "沿着这条路一直往前走。", "Cứ đi thẳng theo con đường này."),
            ("完成", "wán chéng", "động từ", "hoàn thành", "hoàn thành", "我按时完成了所有作业。", "Tôi đã hoàn thành tất cả bài tập đúng hạn."),
            ("参加", "cān jiā", "động từ", "tham gia", "tham gia", "下周我要参加汉语比赛。", "Tuần sau tôi sẽ tham gia cuộc thi tiếng Hán."),
        ],
    ),
    (
        "hsk3-05", "HSK3", "Thiên nhiên & Thời tiết nâng cao", "自然与风景", "🌿",
        [
            ("季节", "jì jié", "danh từ", "quý tiết", "mùa", "春天是我最喜欢的季节。", "Mùa xuân là mùa tôi thích nhất."),
            ("春天", "chūn tiān", "danh từ", "xuân thiên", "mùa xuân", "春天来了，花都开了。", "Mùa xuân đến rồi, hoa đều nở rộ."),
            ("秋天", "qiū tiān", "danh từ", "thu thiên", "mùa thu", "秋天的枫叶像火一样红。", "Lá phong mùa thu đỏ rực như lửa."),
            ("太阳", "tài yáng", "danh từ", "thái dương", "mặt trời", "太阳从东方升起。", "Mặt trời mọc từ phương Đông."),
            ("月亮", "yuè liang", "danh từ", "nguyệt lượng", "mặt trăng", "中秋节的月亮又大又圆。", "Trăng rằm Trung thu vừa to vừa tròn."),
            ("河", "hé", "danh từ", "hà", "dòng sông", "古镇旁边有一条清澈的小河。", "Bên cạnh cổ trấn có một dòng sông nhỏ trong vắt."),
            ("树", "shù", "danh từ", "thụ", "cây cối", "湖边种着很多柳树。", "Ven hồ trồng rất nhiều cây liễu."),
            ("花园", "huā yuán", "danh từ", "hoa viên", "vườn hoa", "这个古典花园非常幽静。", "Khu vườn cổ điển này rất thanh tịnh."),
            ("空气", "kōng qì", "danh từ", "không khí", "không khí", "山里的空气特别清新。", "Không khí trên núi vô cùng trong lành."),
            ("干净", "gān jìng", "tính từ", "can tịnh", "sạch sẽ", "街道打扫得干干净净。", "Đường phố được quét dọn sạch bóng."),
        ],
    ),
    (
        "hsk3-06", "HSK3", "Câu chữ 把 & Kết quả hành động", "动作与结果", "⚡",
        [
            ("把", "bǎ", "giới từ", "bả", "đem, lấy (câu chữ 把)", "请把窗户打开一下。", "Làm ơn mở cửa sổ ra một chút."),
            ("发现", "fā xiàn", "động từ", "phát hiện", "phát hiện, nhận ra", "我发现学汉语其实很有规律。", "Tôi phát hiện học tiếng Hán thực ra rất có quy luật."),
            ("检查", "jiǎn chá", "động từ", "kiểm tra", "kiểm tra", "交卷前别忘了仔细检查。", "Trước khi nộp bài đừng quên kiểm tra kỹ."),
            ("放", "fàng", "động từ", "phóng", "đặt, để", "我把钥匙放在桌子上了。", "Tôi đã để chìa khóa lên bàn rồi."),
            ("拿", "ná", "động từ", "nã", "cầm, lấy", "请你帮我拿一下书包。", "Nhờ bạn cầm hộ tôi chiếc cặp sách."),
            ("带", "dài", "động từ", "đái", "mang theo, dẫn theo", "出门记得带雨伞。", "Ra ngoài nhớ mang theo ô."),
            ("借", "jiè", "động từ", "tá", "mượn, cho mượn", "我在图书馆借了三本书。", "Tôi đã mượn ba quyển sách ở thư viện."),
            ("还", "huán", "động từ", "hoàn", "trả lại", "下星期我要把书还给图书馆。", "Tuần sau tôi phải trả sách cho thư viện."),
            ("记得", "jì zhu", "động từ", "ký trụ", "ghi nhớ chắc", "请记住这个重要句型。", "Hãy ghi nhớ chắc mẫu câu quan trọng này."),
            ("清楚", "qīng chu", "tính từ", "thanh sở", "rõ ràng", "你听清楚我说的话了吗？", "Bạn nghe rõ lời tôi nói chưa?"),
        ],
    ),
    # ================= HSK 4 (6 bài · 60 từ) =================
    (
        "hsk4-01", "HSK4", "Sự nghiệp & Kinh nghiệm", "职业与经验", "🏆",
        [
            ("经验", "jīng yàn", "danh từ", "kinh nghiệm", "kinh nghiệm", "他有丰富的工作经验。", "Anh ấy có kinh nghiệm làm việc phong phú."),
            ("能力", "néng lì", "danh từ", "năng lực", "năng lực, khả năng", "沟通能力在职场非常重要。", "Năng lực giao tiếp rất quan trọng nơi công sở."),
            ("成功", "chéng gōng", "động từ", "thành công", "thành công", "坚持不懈是成功的关键。", "Kiên trì không bỏ cuộc là chìa khóa thành công."),
            ("失败", "shī bài", "động từ", "thất bại", "thất bại", "不要害怕失败，要从中学习。", "Đừng sợ thất bại, hãy học hỏi từ đó."),
            ("计划", "jì huà", "danh từ", "kế hoạch", "kế hoạch, dự định", "我们制定了详细的学习计划。", "Chúng tôi đã lập kế hoạch học tập chi tiết."),
            ("目标", "mù biāo", "danh từ", "mục tiêu", "mục tiêu", "我的目标是考过HSK四级。", "Mục tiêu của tôi là thi đỗ HSK 4."),
            ("责任", "zé rèn", "danh từ", "trách nhiệm", "trách nhiệm", "每个人都要对自己的选择负责任。", "Mỗi người đều phải chịu trách nhiệm với lựa chọn của mình."),
            ("机会", "jī huì", "danh từ", "cơ hội", "cơ hội", "机会总是留给有准备的人。", "Cơ hội luôn dành cho người có sự chuẩn bị."),
            ("压力", "yā lì", "danh từ", "áp lực", "áp lực", "适当放松可以减轻学习压力。", "Thư giãn hợp lý giúp giảm áp lực học tập."),
            ("鼓励", "gǔ lì", "động từ", "cổ lệ", "khích lệ, động viên", "老师的鼓励让我更有信心。", "Lời động viên của thầy giúp tôi tự tin hơn."),
        ],
    ),
    (
        "hsk4-02", "HSK4", "Xã hội, Công nghệ & Truyền thông", "社会与科技", "🌐",
        [
            ("科技", "kē jì", "danh từ", "khoa kỹ", "khoa học công nghệ", "现代科技改变了人们的生活方式。", "Công nghệ hiện đại đã thay đổi lối sống con người."),
            ("发展", "fā zhǎn", "động từ", "phát triển", "phát triển", "人工智能发展得非常迅速。", "Trí tuệ nhân tạo phát triển cực kỳ nhanh chóng."),
            ("信息", "xìn xī", "danh từ", "tín tức", "thông tin", "互联网让获取信息变得很容易。", "Internet giúp tiếp cận thông tin trở nên rất dễ."),
            ("交流", "jiāo liú", "động từ", "giao lưu", "giao lưu, trao đổi", "学习外语有助于跨文化交流。", "Học ngoại ngữ giúp ích cho giao lưu đa văn hóa."),
            ("社会", "shè huì", "danh từ", "xã hội", "xã hội", "我们要积极为社会做贡献。", "Chúng ta cần tích cực đóng góp cho xã hội."),
            ("经济", "jīng jì", "danh từ", "kinh tế", "kinh tế", "中越两国经济合作日益密切。", "Hợp tác kinh tế hai nước Trung–Việt ngày càng gắn kết."),
            ("保护", "bǎo hù", "động từ", "bảo hộ", "bảo vệ", "保护古建筑就是保护历史。", "Bảo vệ công trình cổ chính là bảo vệ lịch sử."),
            ("安全", "ān quán", "tính từ", "an toàn", "an toàn", "网络安全关系到每一个人。", "An toàn mạng liên quan đến tất cả mọi người."),
            ("普遍", "pǔ biàn", "tính từ", "phổ biến", "phổ biến, rộng khắp", "移动支付在中国非常普遍。", "Thanh toán di động rất phổ biến ở Trung Quốc."),
            ("效率", "xiào lǜ", "danh từ", "hiệu suất", "hiệu suất, hiệu quả", "用间隔重复法能大大提高效率。", "Dùng phương pháp lặp lại ngắt quãng nâng cao hiệu suất rõ rệt."),
        ],
    ),
    (
        "hsk4-03", "HSK4", "Tư duy, Lập luận & Tranh luận", "思维与观点", "🧠",
        [
            ("看法", "kàn fǎ", "danh từ", "khán pháp", "quan điểm, cách nhìn", "关于这件事，你有什么看法？", "Về chuyện này, bạn có quan điểm gì?"),
            ("观点", "guān diǎn", "danh từ", "quan điểm", "quan điểm, lập trường", "我非常赞同你的观点。", "Tôi rất tán đồng quan điểm của bạn."),
            ("原因", "yuán yīn", "danh từ", "nguyên nhân", "nguyên nhân", "我们要先找到问题的根本原因。", "Chúng ta phải tìm nguyên nhân gốc rễ của vấn đề trước."),
            ("结果", "jié guǒ", "danh từ", "kết quả", "kết quả", "不管结果如何，努力就不会后悔。", "Bất kể kết quả ra sao, nỗ lực rồi sẽ không hối hận."),
            ("证明", "zhèng míng", "động từ", "chứng minh", "chứng minh", "事实证明这个方法是正确的。", "Thực tế chứng minh phương pháp này là đúng."),
            ("解释", "jiě shì", "động từ", "giải thích", "giải thích", "请你详细解释一下这个语法。", "Bạn hãy giải thích chi tiết ngữ pháp này giúp tôi."),
            ("讨论", "tǎo lùn", "động từ", "thảo luận", "thảo luận", "大家正在热烈讨论新方案。", "Mọi người đang sôi nổi thảo luận phương án mới."),
            ("总结", "zǒng jié", "động từ", "tổng kết", "tổng kết, đúc kết", "每学完一课都要及时总结。", "Mỗi khi học xong một bài đều cần tổng kết kịp thời."),
            ("判断", "pàn duàn", "động từ", "phán đoán", "phán đoán, đánh giá", "根据语境就能判断词义。", "Dựa vào ngữ cảnh là có thể phán đoán nghĩa của từ."),
            ("关键", "guān jiàn", "danh từ", "quan kiện", "then chốt, mấu chốt", "多听多读是突破阅读的关键。", "Nghe nhiều đọc nhiều là chìa khóa bứt phá kỹ năng đọc."),
        ],
    ),
    (
        "hsk4-04", "HSK4", "Liên từ học thuật & Cấu trúc ghép", "连词与复句", "🔗",
        [
            ("虽然", "suī rán", "liên từ", "tuy nhiên", "mặc dù", "虽然路很远，但是风景很美。", "Mặc dù đường rất xa nhưng phong cảnh rất đẹp."),
            ("不但", "bú dàn", "liên từ", "bất đãn", "không những", "她不但会说汉语，而且写得很漂亮。", "Cô ấy không những biết nói tiếng Hán mà viết còn rất đẹp."),
            ("而且", "ér qiě", "liên từ", "nhi thả", "mà còn", "这个软件免费而且非常好用。", "Ứng dụng này miễn phí mà lại cực kỳ dễ dùng."),
            ("只要", "zhǐ yào", "liên từ", "chỉ yếu", "chỉ cần", "只要每天坚持，就一定能进步。", "Chỉ cần kiên trì mỗi ngày thì chắc chắn tiến bộ."),
            ("只有", "zhǐ yǒu", "liên từ", "chỉ hữu", "chỉ có… mới…", "只有多练习，才能说得流利。", "Chỉ có luyện tập nhiều mới nói trôi chảy được."),
            ("即使", "jí shǐ", "liên từ", "tức sử", "cho dù, ngay cả khi", "即使遇到困难，我们也不要放弃。", "Cho dù gặp khó khăn, chúng ta cũng đừng bỏ cuộc."),
            ("既然", "jì rán", "liên từ", "ký nhiên", "đã… thì…", "既然开始了，就要坚持到底。", "Đã bắt đầu rồi thì phải kiên trì đến cùng."),
            ("无论", "wú lùn", "liên từ", "vô luận", "bất kể, dù cho", "无论多忙，我每天都背十个词。", "Bất kể bận đến đâu, mỗi ngày tôi đều học 10 từ."),
            ("因此", "yīn cǐ", "liên từ", "nhân thử", "do đó, vì thế", "他非常努力，因此获得了奖学金。", "Anh ấy rất nỗ lực, do đó nhận được học bổng."),
            ("然而", "rán ér", "liên từ", "nhiên nhi", "tuy nhiên", "计划很完美，然而执行起来并不容易。", "Kế hoạch rất hoàn hảo, tuy nhiên thực hiện không hề dễ."),
        ],
    ),
    (
        "hsk4-05", "HSK4", "Tâm lý, Phẩm chất & Giao tiếp tinh tế", "性格与修养", "✨",
        [
            ("耐心", "nài xīn", "tính từ", "nại tâm", "kiên nhẫn", "学语言最重要的是保持耐心。", "Học ngôn ngữ quan trọng nhất là giữ sự kiên nhẫn."),
            ("勇敢", "yǒng gǎn", "tính từ", "dũng cảm", "dũng cảm", "要勇敢地开口说中文。", "Hãy dũng cảm mở miệng nói tiếng Trung."),
            ("诚实", "chéng shí", "tính từ", "thành thực", "trung thực, thật thà", "诚实是最宝贵的品质。", "Trung thực là phẩm chất quý giá nhất."),
            ("谦虚", "qiān xū", "tính từ", "khiêm hư", "khiêm tốn", "他虽然很优秀，却一直很谦虚。", "Dù rất xuất sắc nhưng anh ấy luôn khiêm tốn."),
            ("自信", "zì xìn", "tính từ", "tự tín", "tự tin", "多练习能让你在面试时更自信。", "Luyện tập nhiều giúp bạn tự tin hơn khi phỏng vấn."),
            ("感动", "gǎn dòng", "động từ", "cảm động", "cảm động", "这部电影的故事让人非常感动。", "Câu chuyện của bộ phim này khiến người xem vô cùng cảm động."),
            ("尊重", "zūn zhòng", "động từ", "tôn trọng", "tôn trọng", "我们要尊重不同的文化习俗。", "Chúng ta cần tôn trọng các phong tục văn hóa khác nhau."),
            ("适应", "shì yìng", "động từ", "thích ứng", "thích nghi", "他很快就适应了新环境。", "Anh ấy rất nhanh đã thích nghi với môi trường mới."),
            ("积极", "jī jí", "tính từ", "tích cực", "tích cực, chủ động", "保持积极的心态面对每一天。", "Giữ tâm thế tích cực đón nhận mỗi ngày."),
            ("坚持", "jiān chí", "động từ", "kiên trì", "kiên trì", "坚持每天打卡，三个月见效！", "Kiên trì điểm danh mỗi ngày, ba tháng sẽ thấy hiệu quả!"),
        ],
    ),
    (
        "hsk4-06", "HSK4", "Cố đô, Kiến trúc & Di sản Trung Hoa", "古迹与名胜", "🏯",
        [
            ("长城", "Cháng chéng", "danh từ", "Trường Thành", "Vạn Lý Trường Thành", "不到长城非好汉。", "Bất đáo Trường Thành phi hảo hán (Chưa đến Trường Thành chưa phải hảo hán)."),
            ("故宫", "Gù gōng", "danh từ", "Cố Cung", "Tử Cấm Thành (Cố Cung)", "北京故宫的建筑非常宏伟。", "Kiến trúc Cố Cung Bắc Kinh vô cùng tráng lệ."),
            ("风景", "fēng jǐng", "danh từ", "phong cảnh", "phong cảnh", "西湖的风景如诗如画。", "Phong cảnh Tây Hồ đẹp như tranh vẽ."),
            ("传统", "chuán tǒng", "danh từ", "truyền thống", "truyền thống", "春节是中国最重要的传统节日。", "Tết Nguyên Đán là lễ hội truyền thống quan trọng nhất Trung Quốc."),
            ("艺术", "yì shù", "danh từ", "nghệ thuật", "nghệ thuật", "中国书法是一门古老的艺术。", "Thư pháp Trung Quốc là một môn nghệ thuật lâu đời."),
            ("著名", "zhù míng", "tính từ", "trứ danh", "nổi tiếng", "苏州以古典园林而著名。", "Tô Châu nổi tiếng với các khu vườn cổ điển."),
            ("丰富", "fēng fù", "tính từ", "phong phú", "phong phú", "中华美食种类非常丰富。", "Ẩm thực Trung Hoa vô cùng phong phú đa dạng."),
            ("印象", "yìn xiàng", "danh từ", "ấn tượng", "ấn tượng", "江南古镇给我留下了深刻印象。", "Cổ trấn Giang Nam để lại cho tôi ấn tượng sâu sắc."),
            ("体验", "tǐ yàn", "động từ", "thể nghiệm", "trải nghiệm", "我想亲自体验一次中国茶道。", "Tôi muốn tự mình trải nghiệm trà đạo Trung Hoa một lần."),
            ("值得", "zhí dé", "động từ", "trị đắc", "đáng, xứng đáng", "这个地方非常值得一看。", "Nơi này rất đáng để ghé thăm một lần."),
        ],
    ),
]

# Extra HSK 1-4 dictionary entries beyond the 240 lesson words (total ~400 searchable words!)
EXTRA_DICTIONARY = [
    # HSK1 extras
    ("我", "wǒ", "đại từ", "HSK1", "ngã", "tôi, mình"),
    ("你", "nǐ", "đại từ", "HSK1", "nhĩ", "bạn, anh, chị"),
    ("他", "tā", "đại từ", "HSK1", "tha", "anh ấy, ông ấy"),
    ("她", "tā", "đại từ", "HSK1", "tha", "cô ấy, bà ấy"),
    ("我们", "wǒ men", "đại từ", "HSK1", "ngã môn", "chúng tôi, chúng ta"),
    ("什么", "shén me", "đại từ", "HSK1", "thập ma", "cái gì"),
    ("谁", "shuí", "đại từ", "HSK1", "thùy", "ai"),
    ("哪儿", "nǎr", "đại từ", "HSK1", "na nhi", "ở đâu"),
    ("怎么", "zěn me", "đại từ", "HSK1", "chẩm ma", "như thế nào, làm sao"),
    ("多少", "duō shao", "đại từ", "HSK1", "đa thiểu", "bao nhiêu"),
    ("一", "yī", "số từ", "HSK1", "nhất", "một"),
    ("二", "èr", "số từ", "HSK1", "nhị", "hai"),
    ("三", "sān", "số từ", "HSK1", "tam", "ba"),
    ("四", "sì", "số từ", "HSK1", "tứ", "bốn"),
    ("五", "wǔ", "số từ", "HSK1", "ngũ", "năm"),
    ("六", "liù", "số từ", "HSK1", "lục", "sáu"),
    ("七", "qī", "số từ", "HSK1", "thất", "bảy"),
    ("八", "bā", "số từ", "HSK1", "bát", "tám"),
    ("九", "jiǔ", "số từ", "HSK1", "cửu", "chín"),
    ("十", "shí", "số từ", "HSK1", "thập", "mười"),
    ("大", "dà", "tính từ", "HSK1", "đại", "to, lớn"),
    ("小", "xiǎo", "tính từ", "HSK1", "tiểu", "nhỏ, bé"),
    ("多", "duō", "tính từ", "HSK1", "đa", "nhiều"),
    ("少", "shǎo", "tính từ", "HSK1", "thiểu", "ít"),
    ("好", "hǎo", "tính từ", "HSK1", "hảo", "tốt, đẹp"),
    ("高兴", "gāo xìng", "tính từ", "HSK1", "cao hứng", "vui mừng"),
    ("漂亮", "piào liang", "tính từ", "HSK1", "phiếu lượng", "xinh đẹp"),
    ("爱", "ài", "động từ", "HSK1", "ái", "yêu, thích"),
    ("喜欢", "xǐ huan", "động từ", "HSK1", "hỉ hoan", "thích"),
    ("认识", "rèn shi", "động từ", "HSK1", "nhận thức", "quen biết"),
    ("看", "kàn", "động từ", "HSK1", "khán", "nhìn, xem, đọc"),
    ("看见", "kàn jiàn", "động từ", "HSK1", "khán kiến", "nhìn thấy"),
    ("睡觉", "shuì jiào", "động từ", "HSK1", "thụy giác", "đi ngủ"),
    ("打电话", "dǎ diàn huà", "động từ", "HSK1", "đả điện thoại", "gọi điện thoại"),
    ("做", "zuò", "động từ", "HSK1", "tác", "làm, nấu"),
    ("坐", "zuò", "động từ", "HSK1", "tọa", "ngồi, đi (phương tiện)"),
    ("住", "zhù", "động từ", "HSK1", "trú", "sống, ở"),
    ("在", "zài", "giới từ", "HSK1", "tại", "ở, đang"),
    ("有", "yǒu", "động từ", "HSK1", "hữu", "có"),
    ("没有", "méi yǒu", "động từ", "HSK1", "một hữu", "không có"),
    ("猫", "māo", "danh từ", "HSK1", "miêu", "con mèo"),
    ("狗", "gǒu", "danh từ", "HSK1", "cẩu", "con chó"),
    ("天气", "tiān qì", "danh từ", "HSK1", "thiên khí", "thời tiết"),
    ("电影", "diàn yǐng", "danh từ", "HSK1", "điện ảnh", "phim điện ảnh"),
    ("电视", "diàn shì", "danh từ", "HSK1", "điện thị", "ti vi"),
    ("中国", "Zhōng guó", "danh từ", "HSK1", "Trung Quốc", "Trung Quốc"),
    ("北京", "Běi jīng", "danh từ", "HSK1", "Bắc Kinh", "Bắc Kinh"),
    ("医生", "yī shēng", "danh từ", "HSK1", "y sinh", "bác sĩ"),
    # HSK2 extras
    ("哥哥", "gē ge", "danh từ", "HSK2", "ca ca", "anh trai"),
    ("姐姐", "jiě jie", "danh từ", "HSK2", "tỉ tỉ", "chị gái"),
    ("弟弟", "dì di", "danh từ", "HSK2", "đệ đệ", "em trai"),
    ("妹妹", "mèi mei", "danh từ", "HSK2", "muội muội", "em gái"),
    ("丈夫", "zhàng fu", "danh từ", "HSK2", "trượng phu", "chồng"),
    ("妻子", "qī zi", "danh từ", "HSK2", "thê tử", "vợ"),
    ("服务员", "fú wù yuán", "danh từ", "HSK2", "phục vụ viên", "nhân viên phục vụ"),
    ("牛奶", "niú nǎi", "danh từ", "HSK2", "ngưu nãi", "sữa bò"),
    ("鸡蛋", "jī dàn", "danh từ", "HSK2", "kê đản", "trứng gà"),
    ("西瓜", "xī guā", "danh từ", "HSK2", "tây qua", "dưa hấu"),
    ("咖啡", "kā fēi", "danh từ", "HSK2", "ca phê", "cà phê"),
    ("面条", "miàn tiáo", "danh từ", "HSK2", "miến điều", "mì sợi"),
    ("报纸", "bào zhǐ", "danh từ", "HSK2", "báo chỉ", "tờ báo"),
    ("教室", "jiào shì", "danh từ", "HSK2", "giáo thất", "phòng học"),
    ("考试", "kǎo shì", "động từ", "HSK2", "khảo thí", "thi cử, kiểm tra"),
    ("问题", "wèn tí", "danh từ", "HSK2", "vấn đề", "câu hỏi, vấn đề"),
    ("告诉", "gào su", "động từ", "HSK2", "cáo tố", "nói cho biết, bảo"),
    ("说话", "shuō huà", "động từ", "HSK2", "thuyết thoại", "nói chuyện"),
    ("唱歌", "chàng gē", "động từ", "HSK2", "xướng ca", "ca hát"),
    ("跳舞", "tiào wǔ", "động từ", "HSK2", "khiêu vũ", "nhảy múa"),
    ("起床", "qǐ chuáng", "động từ", "HSK2", "khởi sàng", "thức dậy"),
    ("洗", "xǐ", "động từ", "HSK2", "tẩy", "rửa, giặt"),
    ("等", "děng", "động từ", "HSK2", "đẳng", "đợi, chờ"),
    ("让", "ràng", "động từ", "HSK2", "nhượng", "bảo, để cho, nhường"),
    ("给", "gěi", "giới từ", "HSK2", "cấp", "cho, đưa cho"),
    ("快", "kuài", "tính từ", "HSK2", "khoái", "nhanh"),
    ("慢", "màn", "tính từ", "HSK2", "mạn", "chậm"),
    ("新", "xīn", "tính từ", "HSK2", "tân", "mới"),
    ("旧", "jiù", "tính từ", "HSK2", "cựu", "cũ"),
    ("长", "cháng", "tính từ", "HSK2", "trường", "dài"),
    ("高", "gāo", "tính từ", "HSK2", "cao", "cao"),
    ("错", "cuò", "tính từ", "HSK2", "thác", "sai, nhầm"),
    ("对", "duì", "tính từ", "HSK2", "đối", "đúng"),
    # HSK3 extras
    ("图书馆", "tú shū guǎn", "danh từ", "HSK3", "đồ thư quán", "thư viện"),
    ("护照", "hù zhào", "danh từ", "HSK3", "hộ chiếu", "hộ chiếu"),
    ("行李箱", "xíng li xiāng", "danh từ", "HSK3", "hành lý tương", "va-li hành lý"),
    ("地铁", "dì tiě", "danh từ", "HSK3", "địa thiết", "tàu điện ngầm"),
    ("地图", "dì tú", "danh từ", "HSK3", "địa đồ", "bản đồ"),
    ("熊猫", "xióng māo", "danh từ", "HSK3", "hùng miêu", "gấu trúc"),
    ("筷子", "kuài zi", "danh từ", "HSK3", "khoái tử", "đôi đũa"),
    ("衬衫", "chèn shān", "danh từ", "HSK3", "sấn sam", "áo sơ mi"),
    ("眼镜", "yǎn jìng", "danh từ", "HSK3", "nhãn kính", "kính mắt"),
    ("伞", "sǎn", "danh từ", "HSK3", "tản", "cái ô, dù"),
    ("照相机", "zhào xiàng jī", "danh từ", "HSK3", "chiếu tướng cơ", "máy ảnh"),
    ("邻居", "lín jū", "danh từ", "HSK3", "lân cư", "hàng xóm"),
    ("校长", "xiào zhǎng", "danh từ", "HSK3", "hiệu trưởng", "hiệu trưởng"),
    ("经理", "jīng lǐ", "danh từ", "HSK3", "kinh lý", "giám đốc"),
    ("客人", "kè rén", "danh từ", "HSK3", "khách nhân", "khách"),
    ("满意", "mǎn yì", "tính từ", "HSK3", "mãn ý", "hài lòng"),
    ("方便", "fāng biàn", "tính từ", "HSK3", "phương tiện", "thuận tiện"),
    ("重要", "zhòng yào", "tính từ", "HSK3", "trọng yếu", "quan trọng"),
    ("主要", "zhǔ yào", "tính từ", "HSK3", "chủ yếu", "chủ yếu"),
    ("简单", "jiǎn dān", "tính từ", "HSK3", "giản đơn", "đơn giản"),
    ("容易", "róng yì", "tính từ", "HSK3", "dung dị", "dễ dàng"),
    ("难", "nán", "tính từ", "HSK3", "nan", "khó"),
    ("聪明", "cōng ming", "tính từ", "HSK3", "thông minh", "thông minh"),
    ("可爱", "kě ài", "tính từ", "HSK3", "khả ái", "đáng yêu"),
    ("健康", "jiàn kāng", "tính từ", "HSK3", "kiện khang", "khỏe mạnh"),
    ("安静", "ān jìng", "tính từ", "HSK3", "an tĩnh", "yên tĩnh"),
    ("特别", "tè bié", "phó từ", "HSK3", "đặc biệt", "đặc biệt"),
    ("一定", "yí dìng", "phó từ", "HSK3", "nhất định", "nhất định"),
    ("应该", "yīng gāi", "động từ", "HSK3", "ưng cai", "nên, phải"),
    ("必须", "bì xū", "phó từ", "HSK3", "tất tu", "nhất thiết phải"),
    # HSK4 extras
    ("安排", "ān pái", "động từ", "HSK4", "an bài", "sắp xếp, bố trí"),
    ("按照", "àn zhào", "giới từ", "HSK4", "án chiếu", "dựa theo, căn cứ theo"),
    ("保证", "bǎo zhèng", "động từ", "HSK4", "bảo chứng", "đảm bảo, cam đoan"),
    ("报名", "bào míng", "động từ", "HSK4", "báo danh", "đăng ký tham gia"),
    ("表达", "biǎo dá", "động từ", "HSK4", "biểu đạt", "diễn đạt, bày tỏ"),
    ("毕业", "bì yè", "động từ", "HSK4", "tốt nghiệp", "tốt nghiệp"),
    ("标准", "biāo zhǔn", "danh từ", "HSK4", "tiêu chuẩn", "tiêu chuẩn, chuẩn mực"),
    ("参观", "cān guān", "động từ", "HSK4", "tham quan", "tham quan"),
    ("成为", "chéng wéi", "động từ", "HSK4", "thành vi", "trở thành"),
    ("出发", "chū fā", "động từ", "HSK4", "xuất phát", "xuất phát"),
    ("答案", "dá àn", "danh từ", "HSK4", "đáp án", "đáp án, câu trả lời"),
    ("调查", "diào chá", "động từ", "HSK4", "điều tra", "khảo sát, điều tra"),
    ("方面", "fāng miàn", "danh từ", "HSK4", "phương diện", "phương diện, mặt"),
    ("放弃", "fàng qì", "động từ", "HSK4", "phóng khí", "từ bỏ"),
    ("负责", "fù zé", "động từ", "HSK4", "phụ trách", "phụ trách, chịu trách nhiệm"),
    ("改善", "gǎi shàn", "động từ", "HSK4", "cải thiện", "cải thiện"),
    ("感觉", "gǎn jué", "danh từ", "HSK4", "cảm giác", "cảm giác"),
    ("共同", "gòng tóng", "tính từ", "HSK4", "cộng đồng", "chung, cùng nhau"),
    ("过程", "guò chéng", "danh từ", "HSK4", "quá trình", "quá trình"),
    ("合适", "hé shì", "tính từ", "HSK4", "hợp thích", "phù hợp, thích hợp"),
    ("后悔", "hòu huǐ", "động từ", "HSK4", "hối hận", "hối hận"),
    ("获得", "huò dé", "động từ", "HSK4", "hoạch đắc", "giành được, đạt được"),
    ("积累", "jī lěi", "động từ", "HSK4", "tích lũy", "tích lũy"),
    ("及时", "jí shí", "tính từ", "HSK4", "cập thời", "kịp thời"),
    ("继续", "jì xù", "động từ", "HSK4", "kế tục", "tiếp tục"),
    ("建议", "jiàn yì", "danh từ", "HSK4", "kiến nghị", "đề nghị, lời khuyên"),
    ("将来", "jiāng lái", "danh từ", "HSK4", "tương lai", "tương lai"),
    ("奖学金", "jiǎng xué jīn", "danh từ", "HSK4", "tưởng học kim", "học bổng"),
    ("减少", "jiǎn shǎo", "động từ", "HSK4", "giảm thiểu", "giảm bớt"),
    ("联系", "lián xì", "động từ", "HSK4", "liên hệ", "liên hệ, kết nối"),
    ("流利", "liú lì", "tính từ", "HSK4", "lưu lợi", "trôi chảy, lưu loát"),
    ("明显", "míng xiǎn", "tính từ", "HSK4", "minh hiển", "rõ rệt, rõ ràng"),
    ("内容", "nèi róng", "danh từ", "HSK4", "nội dung", "nội dung"),
    ("平时", "píng shí", "danh từ", "HSK4", "bình thời", "ngày thường"),
    ("确实", "què shí", "phó từ", "HSK4", "xác thực", "quả thực, thực sự"),
    ("深入", "shēn rù", "tính từ", "HSK4", "thâm nhập", "sâu sắc"),
    ("熟悉", "shú xī", "động từ", "HSK4", "thục tất", "quen thuộc, nắm rõ"),
    ("顺利", "shùn lì", "tính từ", "HSK4", "thuận lợi", "thuận lợi, suôn sẻ"),
    ("态度", "tài du", "danh từ", "HSK4", "thái độ", "thái độ"),
    ("提供", "tí gōng", "động từ", "HSK4", "đề cung", "cung cấp"),
    ("提醒", "tí xǐng", "động từ", "HSK4", "đề tỉnh", "nhắc nhở"),
    ("通过", "tōng guò", "động từ", "HSK4", "thông qua", "vượt qua (kỳ thi), thông qua"),
    ("完全", "wán quán", "phó từ", "HSK4", "hoàn toàn", "hoàn toàn"),
    ("吸引", "xī yǐn", "động từ", "HSK4", "hấp dẫn", "thu hút, hấp dẫn"),
    ("效果", "xiào guǒ", "danh từ", "HSK4", "hiệu quả", "hiệu quả, tác dụng"),
    ("信心", "xìn xīn", "danh từ", "HSK4", "tín tâm", "niềm tin, sự tự tin"),
    ("优秀", "yōu xiù", "tính từ", "HSK4", "ưu tú", "xuất sắc, ưu tú"),
    ("语法", "yǔ fǎ", "danh từ", "HSK4", "ngữ pháp", "ngữ pháp"),
    ("专门", "zhuān mén", "phó từ", "HSK4", "chuyên môn", "chuyên biệt, dành riêng"),
    ("仔细", "zǐ xì", "tính từ", "HSK4", "tử tế", "cẩn thận, tỉ mỉ"),
]


# ---------------------------------------------------------------------------
# 2. CURATED HSK 1 -> HSK 4 GRAMMAR TOPICS (16 topics · 96 exercises)
# ---------------------------------------------------------------------------
GRAMMAR_TOPICS = [
    # ---- HSK 1 ----
    {
        "slug": "cau-chu-shi",
        "level": "HSK1",
        "order": 1,
        "title": "Câu chữ 是 (shì) — Khẳng định & Phủ định",
        "titleEn": "“是”字句",
        "summary": "Dùng 是 để nối hai danh từ (A là B) và 不是 để phủ định; tuyệt đối không đặt 是 trước tính từ như tiếng Anh.",
        "sections": [
            {
                "heading": "Công thức cơ bản",
                "body": "Chủ ngữ + 是 / 不是 + Danh từ (nghề nghiệp, quốc tịch, danh tính).",
                "table": {
                    "headers": ["Dạng câu", "Cấu trúc", "Ví dụ"],
                    "rows": [
                        ["Khẳng định", "A + 是 + B", "我是学生。(Wǒ shì xuésheng.)"],
                        ["Phủ định", "A + 不是 (bú shì) + B", "他不是医生。(Tā bú shì yīshēng.)"],
                        ["Nghi vấn", "A + 是 + B + 吗？", "你是越南人吗？(Nǐ shì Yuènán rén ma?)"],
                    ],
                },
                "examples": [
                    {"en": "我是越南学生。(Wǒ shì Yuènán xuésheng.)", "vi": "Tôi là học sinh Việt Nam."},
                    {"en": "这不是我的书。(Zhè bú shì wǒ de shū.)", "vi": "Đây không phải là sách của tôi."},
                ],
            }
        ],
        "tips": [
            "Chữ 不 đọc là bù, nhưng đứng trước thanh 4 như 是 (shì) phải biến âm thành bú shì!",
            "Với tính từ (tốt, đẹp, bận) dùng 很 (hěn), KHÔNG dùng 是: 我很忙 (đúng), tránh nói 我是忙.",
        ],
        "exercises": [
            {"id": "h1g1-1", "type": "choice", "question": "Chọn câu đúng nghĩa 'Tôi là học sinh':", "options": ["我是学生。", "我很学生。", "我有学生。", "我在学生。"], "answer": 0, "explanation": "Dùng 是 để nối chủ ngữ với danh từ chỉ nghề nghiệp/danh tính."},
            {"id": "h1g1-2", "type": "choice", "question": "Phủ định của '他是老师' là:", "options": ["他没老师。", "他不是老师。", "他不老师。", "他没有老师。"], "answer": 1, "explanation": "Phủ định của 是 luôn là 不是 (bú shì)."},
            {"id": "h1g1-3", "type": "choice", "question": "Biến âm đúng của '不是' là:", "options": ["bù shì", "bú shì", "bǔ shì", "bū shì"], "answer": 1, "explanation": "不 đứng trước thanh 4 (shì) đổi thành thanh 2 (bú)."},
            {"id": "h1g1-4", "type": "choice", "question": "Câu nào SAI ngữ pháp tiếng Trung?", "options": ["她是医生。", "我很忙。", "我是很高兴。", "他不是中国人。"], "answer": 2, "explanation": "Trước tính từ 高兴 chỉ dùng phó từ mức độ 很, không dùng 是."},
            {"id": "h1g1-5", "type": "choice", "question": "Điền từ: 这___我的汉语书。", "options": ["是", "很", "吗", "在"], "answer": 0, "explanation": "Nối đại từ 这 (đây) với cụm danh từ 我的汉语书 dùng 是."},
            {"id": "h1g1-6", "type": "choice", "question": "Hỏi 'Bạn có phải là giáo viên không?':", "options": ["你是老师吗？", "你什么老师？", "你在老师吗？", "你有老师吗？"], "answer": 0, "explanation": "Thêm trợ từ 吗 ở cuối câu trần thuật để tạo câu hỏi Có/Không."},
        ],
    },
    {
        "slug": "cau-hoi-ma-shenme-na",
        "level": "HSK1",
        "order": 2,
        "title": "Câu nghi vấn với 吗, 什么, 哪, 谁",
        "titleEn": "疑问句 (吗 / 什么 / 哪)",
        "summary": "Cách đặt câu hỏi Có/Không với 吗 và câu hỏi có từ nghi vấn (không đảo ngữ như tiếng Anh!).",
        "sections": [
            {
                "heading": "Điểm cực dễ nhớ cho người Việt",
                "body": "Trong tiếng Trung, từ để hỏi (什么, 谁, 哪儿) đặt ĐÚNG vị trí của câu trả lời — không cần đảo lên đầu câu!",
                "examples": [
                    {"en": "你叫什么名字？(Nǐ jiào shénme míngzi?)", "vi": "Bạn tên là gì?"},
                    {"en": "他是谁？(Tā shì shuí?)", "vi": "Anh ấy là ai?"},
                    {"en": "你去哪儿？(Nǐ qù nǎr?)", "vi": "Bạn đi đâu thế?"},
                ],
            }
        ],
        "tips": [
            "Đã có từ để hỏi (什么, 谁, 哪) thì KHÔNG thêm 吗 ở cuối câu!",
            "哪 (nǎ, thanh 3) là 'nào', còn 那 (nà, thanh 4) là 'kia/đó'.",
        ],
        "exercises": [
            {"id": "h1g2-1", "type": "choice", "question": "Điền từ: 你叫___名字？", "options": ["吗", "什么", "谁", "哪儿"], "answer": 1, "explanation": "什么 (shénme) đứng trước danh từ 名字 để hỏi 'tên gì'."},
            {"id": "h1g2-2", "type": "choice", "question": "Câu nào đúng ngữ pháp?", "options": ["你叫什么名字吗？", "他是谁吗？", "你喜欢喝茶吗？", "你去哪儿吗？"], "answer": 2, "explanation": "Câu đã có 什么/谁/哪儿 không được thêm 吗."},
            {"id": "h1g2-3", "type": "choice", "question": "Hỏi 'Bạn là người nước nào?':", "options": ["你是哪国人？", "你是那国人？", "你是谁国人？", "你是吗国人？"], "answer": 0, "explanation": "哪国人 (nǎ guó rén) = người nước nào."},
            {"id": "h1g2-4", "type": "choice", "question": "Điền từ: 那个老师是___？", "options": ["什么", "谁", "哪儿", "多少"], "answer": 1, "explanation": "Hỏi người dùng 谁 (shuí / shéi)."},
            {"id": "h1g2-5", "type": "choice", "question": "Hỏi 'Quyển sách này bao nhiêu tiền?':", "options": ["这本书多少钱？", "这本书什么钱？", "这本书谁钱？", "这本书哪儿钱？"], "answer": 0, "explanation": "多少钱 (duōshao qián) dùng để hỏi giá tiền."},
            {"id": "h1g2-6", "type": "choice", "question": "Điền từ: 你现在在___？", "options": ["谁", "哪儿", "吗", "几"], "answer": 1, "explanation": "在 + 哪儿 hỏi vị trí 'đang ở đâu'."},
        ],
    },
    {
        "slug": "luong-tu-co-ban",
        "level": "HSK1",
        "order": 3,
        "title": "Lượng từ cơ bản (个, 本, 杯, 口, 件)",
        "titleEn": "常用量词",
        "summary": "Giữa số từ / đại từ chỉ thị (这/那) và danh từ bắt buộc phải có lượng từ tương ứng.",
        "sections": [
            {
                "heading": "Công thức: Số từ / 这 / 那 + Lượng từ + Danh từ",
                "body": "Giống như 'một quyển sách', 'hai cái cốc' trong tiếng Việt, tiếng Trung luôn yêu cầu lượng từ.",
                "table": {
                    "headers": ["Lượng từ", "Pinyin", "Dùng cho", "Ví dụ"],
                    "rows": [
                        ["个", "gè", "Người, vật chung", "三个朋友 (3 người bạn)"],
                        ["本", "běn", "Sách, vở, từ điển", "两本书 (2 quyển sách)"],
                        ["杯", "bēi", "Cốc, ly nước/trà", "一杯茶 (1 cốc trà)"],
                        ["口", "kǒu", "Thành viên gia đình", "我家有四口人"],
                        ["件", "jiàn", "Áo, sự việc", "一件衣服 (1 chiếc áo)"],
                    ],
                },
            }
        ],
        "tips": ["Trước lượng từ luôn dùng 两 (liǎng) chứ không dùng 二 (èr): 两个人, 两本书."],
        "exercises": [
            {"id": "h1g3-1", "type": "choice", "question": "Chọn cách nói đúng cho 'hai quyển sách':", "options": ["二本书", "两本书", "两个书", "二个书"], "answer": 1, "explanation": "Số 2 đứng trước lượng từ dùng 两; sách dùng lượng từ 本."},
            {"id": "h1g3-2", "type": "choice", "question": "请给我一___绿茶。", "options": ["本", "杯", "件", "口"], "answer": 1, "explanation": "Đồ uống đựng trong cốc dùng lượng từ 杯 (bēi)."},
            {"id": "h1g3-3", "type": "choice", "question": "我家有五___人。", "options": ["本", "杯", "口", "件"], "answer": 2, "explanation": "Đếm nhân khẩu trong gia đình dùng 口 (kǒu)."},
            {"id": "h1g3-4", "type": "choice", "question": "我想买这___红色外套。", "options": ["件", "本", "口", "杯"], "answer": 0, "explanation": "Quần áo (phần trên) dùng lượng từ 件 (jiàn)."},
            {"id": "h1g3-5", "type": "choice", "question": "他有三___中国朋友。", "options": ["本", "个", "杯", "件"], "answer": 1, "explanation": "Người nói chung dùng lượng từ 个 (gè)."},
            {"id": "h1g3-6", "type": "choice", "question": "哪___词典是你的？", "options": ["本", "杯", "口", "件"], "answer": 0, "explanation": "Từ điển là dạng sách đóng quyển nên dùng 本."},
        ],
    },
    {
        "slug": "trat-tu-thoi-gian-dia-diem",
        "level": "HSK1",
        "order": 4,
        "title": "Trật tự câu: Thời gian – Địa điểm – Hành động",
        "titleEn": "语序：时间 + 地点 + 动作",
        "summary": "Khác với tiếng Việt (làm gì + ở đâu + lúc nào), tiếng Trung luôn đặt Thời gian và 在 + Địa điểm TRƯỚC động từ!",
        "sections": [
            {
                "heading": "Quy tắc vàng HSK",
                "body": "Chủ ngữ + [Thời gian] + [在 + Địa điểm] + Động từ + Tân ngữ.",
                "examples": [
                    {"en": "我明天上午在图书馆学习汉语。", "vi": "Sáng mai tôi học tiếng Hán ở thư viện."},
                    {"en": "妈妈现在在家里做饭。", "vi": "Bây giờ mẹ đang nấu cơm ở nhà."},
                ],
            }
        ],
        "tips": ["Không nói '我学习汉语在学校' mà phải nói '我在学校学习汉语'!"],
        "exercises": [
            {"id": "h1g4-1", "type": "choice", "question": "Chọn trật tự đúng cho 'Tôi ăn cơm ở nhà hàng':", "options": ["我吃饭在饭馆。", "我在饭馆吃饭。", "在饭馆吃饭我。", "我饭馆在吃饭。"], "answer": 1, "explanation": "在 + Địa điểm luôn đứng trước động từ 吃饭."},
            {"id": "h1g4-2", "type": "choice", "question": "Chọn câu đúng 'Ngày mai tôi đi Bắc Kinh':", "options": ["我去北京明天。", "我明天去北京。", "去北京我明天。", "我北京明天去。"], "answer": 1, "explanation": "Thời gian (明天) đứng trước động từ (去)."},
            {"id": "h1g4-3", "type": "choice", "question": "Sắp xếp: (1)看书 (2)下午 (3)在图书馆 (4)我", "options": ["4-2-3-1", "4-1-3-2", "4-3-2-1", "2-4-1-3"], "answer": 0, "explanation": "我 + 下午 + 在图书馆 + 看书."},
            {"id": "h1g4-4", "type": "choice", "question": "Chọn câu đúng:", "options": ["爸爸工作在公司。", "爸爸在公司工作。", "爸爸在工作公司。", "在公司爸爸工作吗？"], "answer": 1, "explanation": "在公司 đứng trước động từ 工作."},
            {"id": "h1g4-5", "type": "choice", "question": "Thời gian trong tiếng Trung sắp xếp theo chiều:", "options": ["Nhỏ trước, lớn sau (giờ -> ngày -> năm)", "Lớn trước, nhỏ sau (năm -> tháng -> ngày -> giờ)", "Tùy ý", "Luôn đứng cuối câu"], "answer": 1, "explanation": "Tiếng Trung luôn đi từ đơn vị lớn đến nhỏ: 2026年12月9日上午8点."},
            {"id": "h1g4-6", "type": "choice", "question": "Điền vào chỗ trống: 我每天晚上___房间复习生词。", "options": ["在", "是", "有", "去"], "answer": 0, "explanation": "在 + 房间 = ở trong phòng."},
        ],
    },
    # ---- HSK 2 ----
    {
        "slug": "tro-tu-le",
        "level": "HSK2",
        "order": 5,
        "title": "Trợ từ động thái 了 (le) — Hoàn thành & Biến đổi",
        "titleEn": "动态助词“了”",
        "summary": "Phân biệt 了 sau động từ (hành động đã hoàn thành) và 了 cuối câu (sự thay đổi trạng thái), kèm phủ định 没(有).",
        "sections": [
            {
                "heading": "2 cách dùng cốt lõi của 了",
                "body": "1) Động từ + 了 + Tân ngữ (có số lượng): nhấn mạnh hành động đã xong. 2) Cuối câu + 了: báo hiệu sự thay đổi so với trước.",
                "examples": [
                    {"en": "我买了一本汉语词典。", "vi": "Tôi đã mua một cuốn từ điển tiếng Hán."},
                    {"en": "下雨了，快回家吧！", "vi": "Trời mưa rồi, mau về nhà thôi!"},
                    {"en": "昨天我没去商店。(KHÔNG dùng 了)", "vi": "Hôm qua tôi không đi cửa hàng."},
                ],
            }
        ],
        "tips": ["Khi phủ định quá khứ bằng 没 / 没有, TUYỆT ĐỐI BỎ 了 sau động từ!"],
        "exercises": [
            {"id": "h2g1-1", "type": "choice", "question": "Chọn câu phủ định đúng cho 'Tôi đã mua sách':", "options": ["我没买了书。", "我没买书。", "我不买了书。", "我不了买书。"], "answer": 1, "explanation": "Phủ định hành động đã xảy ra dùng 没 + V, bỏ 了."},
            {"id": "h2g1-2", "type": "choice", "question": "昨天我吃___两碗米饭。", "options": ["着", "了", "吗", "比"], "answer": 1, "explanation": "吃 + 了 + 两碗米饭 diễn tả hành động ăn đã hoàn thành."},
            {"id": "h2g1-3", "type": "choice", "question": "Câu '天黑了' dùng 了 để diễn tả:", "options": ["Mệnh lệnh", "Sự thay đổi trạng thái (trời đã tối rồi)", "Kinh nghiệm", "So sánh"], "answer": 1, "explanation": "了 cuối câu diễn tả trạng thái mới xuất hiện."},
            {"id": "h2g1-4", "type": "choice", "question": "他昨天___来上课。", "options": ["不", "没", "了", "别"], "answer": 1, "explanation": "Phủ định sự việc trong quá khứ dùng 没."},
            {"id": "h2g1-5", "type": "choice", "question": "我已经喝___三杯水了。", "options": ["了", "在", "被", "把"], "answer": 0, "explanation": "喝了三杯水了 nhấn mạnh lượng đã hoàn thành tính đến hiện tại."},
            {"id": "h2g1-6", "type": "choice", "question": "Câu nào SAI?", "options": ["我昨天没去公园。", "他买了一件衣服。", "我没看了那部电影。", "现在天气变冷了。"], "answer": 2, "explanation": "Đã có 没 thì không dùng 了 sau 看."},
        ],
    },
    {
        "slug": "cau-so-sanh-bi",
        "level": "HSK2",
        "order": 6,
        "title": "Câu so sánh với 比 (bǐ)",
        "titleEn": "“比”字比较句",
        "summary": "So sánh A hơn B về tính chất hoặc mức độ: A 比 B + Tính từ + (一点儿 / 得多 / 数量).",
        "sections": [
            {
                "heading": "Công thức & Lưu ý sống còn",
                "body": "A + 比 + B + Tính từ. TUYỆT ĐỐI KHÔNG đặt 很 / 非常 trước tính từ trong câu chữ 比! Muốn nhấn mạnh dùng 多了 / 得多 ở SAU tính từ.",
                "examples": [
                    {"en": "今天比昨天冷多了。", "vi": "Hôm nay lạnh hơn hôm qua nhiều."},
                    {"en": "哥哥比我高五厘米。", "vi": "Anh trai cao hơn tôi 5 cm."},
                    {"en": "这件衣服没有那件贵。", "vi": "Chiếc áo này không đắt bằng chiếc kia."},
                ],
            }
        ],
        "tips": ["Nói '今天比昨天冷得多' (đúng), KHÔNG nói '今天比昨天很冷'!"],
        "exercises": [
            {"id": "h2g2-1", "type": "choice", "question": "Chọn câu đúng 'Hôm nay nóng hơn hôm qua nhiều':", "options": ["今天比昨天很热。", "今天比昨天热多了。", "今天很比昨天热。", "今天比昨天非常热。"], "answer": 1, "explanation": "Không dùng 很/非常 trước tính từ trong câu 比; dùng 多了 sau tính từ."},
            {"id": "h2g2-2", "type": "choice", "question": "飞机___火车快。", "options": ["比", "把", "被", "在"], "answer": 0, "explanation": "A 比 B + tính từ = A ... hơn B."},
            {"id": "h2g2-3", "type": "choice", "question": "Phủ định của '我比他高' là:", "options": ["我不比他高 / 我没有他高", "我比他不高", "我没比他高", "我比不他高"], "answer": 0, "explanation": "Phủ định đặt 不 trước 比 hoặc dùng 没有 (không bằng)."},
            {"id": "h2g2-4", "type": "choice", "question": "苹果比西瓜便宜___。", "options": ["一点儿", "很", "非常", "太"], "answer": 0, "explanation": "一点儿 đặt sau tính từ chỉ chênh lệch nhỏ."},
            {"id": "h2g2-5", "type": "choice", "question": "我的房间___你的大五平方米。", "options": ["比", "和", "跟", "从"], "answer": 0, "explanation": "A 比 B + tính từ + số lượng cụ thể."},
            {"id": "h2g2-6", "type": "choice", "question": "Câu nào SAI?", "options": ["他跑得比我快。", "这本书比那本贵十块。", "妹妹比我非常高。", "今天没有昨天冷。"], "answer": 2, "explanation": "Không dùng 非常 trong câu so sánh chữ 比."},
        ],
    },
    {
        "slug": "bo-ngu-trang-thai-de",
        "level": "HSK2",
        "order": 7,
        "title": "Bổ ngữ trạng thái với 得 (de)",
        "titleEn": "状态补语“得”",
        "summary": "Miêu tả mức độ hoặc trạng thái thực hiện hành động: Động từ + 得 + Phó từ + Tính từ.",
        "sections": [
            {
                "heading": "Khi động từ có tân ngữ",
                "body": "Nếu có tân ngữ, phải lặp lại động từ: Chủ ngữ + (V) + Tân ngữ + V + 得 + Tính từ.",
                "examples": [
                    {"en": "她说汉语说得很流利。", "vi": "Cô ấy nói tiếng Hán rất trôi chảy."},
                    {"en": "他写汉字写得非常漂亮。", "vi": "Anh ấy viết chữ Hán cực kỳ đẹp."},
                ],
            }
        ],
        "tips": ["Phân biệt 3 chữ 'de': 的 (sở hữu/định ngữ), 地 (trạng ngữ trước V), 得 (bổ ngữ sau V)."],
        "exercises": [
            {"id": "h2g3-1", "type": "choice", "question": "他跑___非常快。", "options": ["的", "地", "得", "了"], "answer": 2, "explanation": "Sau động từ 跑 đánh giá mức độ nhanh dùng 得."},
            {"id": "h2g3-2", "type": "choice", "question": "Chọn câu đúng 'Cô ấy hát rất hay':", "options": ["她唱歌得很好听。", "她唱歌动听。", "她唱歌唱得很好听。", "她得唱歌很好听。"], "answer": 2, "explanation": "唱歌 là động từ ly hợp có tân ngữ 歌, cần lặp lại 唱 trước 得."},
            {"id": "h2g3-3", "type": "choice", "question": "你今天起___真早！", "options": ["的", "得", "地", "着"], "answer": 1, "explanation": "起 + 得 + 真早 = dậy thật sớm."},
            {"id": "h2g3-4", "type": "choice", "question": "Phủ định của '他写得好' là:", "options": ["他不写得好。", "他写得不好。", "他没写得好。", "他写不好得。"], "answer": 1, "explanation": "Phủ định đặt 不 ngay sau 得 (写得不好)."},
            {"id": "h2g3-5", "type": "choice", "question": "她汉语说___很标准。", "options": ["得", "的", "地", "过"], "answer": 0, "explanation": "Đưa tân ngữ 汉语 lên trước rồi dùng 说 + 得 + 很标准."},
            {"id": "h2g3-6", "type": "choice", "question": "昨天晚上我睡___很香。", "options": ["得", "的", "地", "了"], "answer": 0, "explanation": "睡得很香 = ngủ rất ngon giấc."},
        ],
    },
    {
        "slug": "dang-va-sap-xay-ra",
        "level": "HSK2",
        "order": 8,
        "title": "Đang diễn ra (正在…呢) & Sắp xảy ra (快要…了)",
        "titleEn": "正在……呢 / 快要……了",
        "summary": "Diễn tả hành động đang xảy ra ngay lúc nói và hành động sắp diễn ra trong tương lai gần.",
        "sections": [
            {
                "heading": "Cặp khung thời gian quen thuộc",
                "body": "正在 / 在 + Động từ + 呢 (đang làm gì) | 快要 / 就要 / 要 + Động từ + 了 (sắp làm gì).",
                "examples": [
                    {"en": "我正在复习HSK二级生词呢。", "vi": "Tôi đang ôn tập từ mới HSK 2 đây."},
                    {"en": "火车马上就要开了。", "vi": "Tàu hỏa sắp chạy ngay rồi."},
                ],
            }
        ],
        "tips": ["Nếu có mốc thời gian cụ thể (như 明天, 下周), dùng 就要…了 chứ KHÔNG dùng 快要…了!"],
        "exercises": [
            {"id": "h2g4-1", "type": "choice", "question": "我___看电影呢，一会儿给你回电话。", "options": ["正在", "已经", "刚", "曾"], "answer": 0, "explanation": "正在…呢 diễn tả hành động đang diễn ra."},
            {"id": "h2g4-2", "type": "choice", "question": "快___下雨了，快收衣服吧！", "options": ["要", "在", "被", "把"], "answer": 0, "explanation": "快要…了 = sắp sửa."},
            {"id": "h2g4-3", "type": "choice", "question": "下个月我们___毕业了。(có mốc thời gian 下个月)", "options": ["快要", "就要", "正在", "已经"], "answer": 1, "explanation": "Có thời gian cụ thể 下个月 phải dùng 就要…了."},
            {"id": "h2g4-4", "type": "choice", "question": "你在做___呢？", "options": ["什么", "吗", "了", "过"], "answer": 0, "explanation": "你在做什么呢？= Bạn đang làm gì đấy?"},
            {"id": "h2g4-5", "type": "choice", "question": "Phủ định của '他在睡觉' là:", "options": ["他没在睡觉。", "他不在睡觉了。", "他没睡觉了。", "他别睡觉。"], "answer": 0, "explanation": "Phủ định hành động đang diễn ra dùng 没(有)在 + V."},
            {"id": "h2g4-6", "type": "choice", "question": "春天___到了，花都快开了。", "options": ["快要", "正在", "刚", "被"], "answer": 0, "explanation": "快要到了 = sắp đến rồi."},
        ],
    },
    # ---- HSK 3 ----
    {
        "slug": "cau-chu-ba",
        "level": "HSK3",
        "order": 9,
        "title": "Câu chữ 把 (bǎ) — Xử lý & Thay đổi đối tượng",
        "titleEn": "“把”字句",
        "summary": "Nhấn mạnh chủ ngữ tác động làm thay đổi vị trí hoặc trạng thái của tân ngữ xác định: S + 把 + O + V + thành phần khác.",
        "sections": [
            {
                "heading": "3 điều kiện bắt buộc của câu chữ 把",
                "body": "1) Tân ngữ O phải xác định. 2) Động từ phải mang tính tác động (không dùng 是, 有, 喜欢, 知道). 3) Sau động từ BẮT BUỘC có thành phần khác (了, bổ ngữ kết quả, 在+nơi chốn...).",
                "examples": [
                    {"en": "请把书放在桌子上。", "vi": "Làm ơn đặt quyển sách lên trên bàn."},
                    {"en": "我已经把作业做完了。", "vi": "Tôi đã làm xong bài tập rồi."},
                ],
            }
        ],
        "tips": ["Phủ định (没/不) và động từ năng nguyện (想/要/能) luôn đặt TRƯỚC chữ 把: 我没把书弄丢."],
        "exercises": [
            {"id": "h3g1-1", "type": "choice", "question": "Chọn câu đúng 'Hãy đóng cửa lại':", "options": ["请把门关。", "请把门关上。", "请关把门上。", "请把关上门。"], "answer": 1, "explanation": "Sau động từ 关 phải có bổ ngữ kết quả 上."},
            {"id": "h3g1-2", "type": "choice", "question": "Vị trí đúng của '想' trong câu chữ 把:", "options": ["我把这本书想看完。", "我想把这本书看完。", "我把想这本书看完。", "我把这本书看完想。"], "answer": 1, "explanation": "Động từ năng nguyện 想 đứng TRƯỚC 把."},
            {"id": "h3g1-3", "type": "choice", "question": "Câu nào KHÔNG thể chuyển thành câu chữ 把?", "options": ["我喝完了那杯茶。", "我喜欢这本书。", "他放好了钥匙。", "我打扫干净了房间。"], "answer": 1, "explanation": "Động từ cảm xúc 喜欢 không tạo tác động thay đổi nên không dùng 把."},
            {"id": "h3g1-4", "type": "choice", "question": "我忘了___护照带出来。", "options": ["把", "被", "比", "给"], "answer": 0, "explanation": "把 + 护照 + 带出来 = mang hộ chiếu ra ngoài."},
            {"id": "h3g1-5", "type": "choice", "question": "Phủ định đúng: Hôm qua tôi không mang sách về nhà.", "options": ["我昨天把书没带回家。", "我昨天没把书带回家。", "我昨天把没书带回家。", "我没昨天把书带回家。"], "answer": 1, "explanation": "没 đứng trước 把."},
            {"id": "h3g1-6", "type": "choice", "question": "请把黑板上的汉字写___。", "options": ["清楚", "很", "吗", "比"], "answer": 0, "explanation": "写清楚 (viết rõ ràng) là động từ + bổ ngữ kết quả."},
        ],
    },
    {
        "slug": "tro-tu-guo-va-zhe",
        "level": "HSK3",
        "order": 10,
        "title": "Trợ từ 过 (kinh nghiệm) & 着 (trạng thái tiếp diễn)",
        "titleEn": "“过”与“着”",
        "summary": "V + 过 nhấn mạnh từng có trải nghiệm trong quá khứ; V + 着 nhấn mạnh trạng thái đang duy trì.",
        "sections": [
            {
                "heading": "So sánh nhanh 过 và 着",
                "body": "我去过北京 (Tôi từng đi Bắc Kinh — hiện không còn ở đó). 门开着 (Cửa đang mở — trạng thái duy trì).",
                "examples": [
                    {"en": "你吃过北京烤鸭吗？", "vi": "Bạn từng ăn vịt quay Bắc Kinh chưa?"},
                    {"en": "墙上挂着一幅中国画。", "vi": "Trên tường đang treo một bức tranh Trung Quốc."},
                ],
            }
        ],
        "tips": ["Phủ định của V + 过 là 没(有) + V + 过 (GIỮ nguyên chữ 过, khác với 了!)."],
        "exercises": [
            {"id": "h3g2-1", "type": "choice", "question": "Tôi chưa từng đến Thượng Hải:", "options": ["我没去上海。", "我没去过上海。", "我不去过上海。", "我没去了上海。"], "answer": 1, "explanation": "Phủ định kinh nghiệm dùng 没 + V + 过 (vẫn giữ 过)."},
            {"id": "h3g2-2", "type": "choice", "question": "桌子上面放___两杯热茶。", "options": ["着", "过", "把", "比"], "answer": 0, "explanation": "Đặt sẵn và duy trì trạng thái trên bàn dùng 放着."},
            {"id": "h3g2-3", "type": "choice", "question": "他笑___对我说谢谢。", "options": ["着", "过", "了", "得"], "answer": 0, "explanation": "V1 + 着 + V2 diễn tả hai hành động đi kèm nhau (vừa cười vừa nói)."},
            {"id": "h3g2-4", "type": "choice", "question": "我看___那部电影，非常精彩！", "options": ["过", "着", "在", "比"], "answer": 0, "explanation": "Từng xem trong quá khứ dùng 看过."},
            {"id": "h3g2-5", "type": "choice", "question": "外面下雨，窗户关___呢。", "options": ["着", "过", "把", "被"], "answer": 0, "explanation": "关着 = đang đóng."},
            {"id": "h3g2-6", "type": "choice", "question": "你以前学___汉语吗？", "options": ["过", "着", "得", "把"], "answer": 0, "explanation": "以前 + V + 过 hỏi trải nghiệm trước đây."},
        ],
    },
    {
        "slug": "bo-ngu-ket-qua",
        "level": "HSK3",
        "order": 11,
        "title": "Bổ ngữ kết quả (完, 到, 见, 懂, 好, 错)",
        "titleEn": "结果补语",
        "summary": "Gắn trực tiếp động từ/tính từ kết quả ngay sau động từ chính để nói rõ kết quả hành động.",
        "sections": [
            {
                "heading": "Các cặp bổ ngữ kết quả hay thi nhất HSK 3",
                "body": "做完 (làm xong) · 找到 (tìm thấy) · 看见 (nhìn thấy) · 听懂 (nghe hiểu) · 准备好 (chuẩn bị xong) · 写错 (viết sai).",
                "examples": [
                    {"en": "我终于找到我的词典了！", "vi": "Cuối cùng tôi cũng tìm thấy cuốn từ điển rồi!"},
                    {"en": "老师的话你听懂了吗？", "vi": "Lời thầy nói bạn nghe hiểu chưa?"},
                ],
            }
        ],
        "tips": ["Phủ định bổ ngữ kết quả dùng 没(有) + V + Kết quả (ví dụ: 没听懂 = chưa nghe hiểu)."],
        "exercises": [
            {"id": "h3g3-1", "type": "choice", "question": "不好意思，刚才太吵，我没听___。", "options": ["懂", "完", "错", "走"], "answer": 0, "explanation": "听懂 = nghe hiểu; 没听懂 = chưa nghe hiểu."},
            {"id": "h3g3-2", "type": "choice", "question": "我已经买___回家的火车票了。", "options": ["到", "见", "懂", "错"], "answer": 0, "explanation": "买到 = mua được (đạt mục đích)."},
            {"id": "h3g3-3", "type": "choice", "question": "饭已经做___了，快来吃吧！", "options": ["好", "懂", "见", "错"], "answer": 0, "explanation": "做好 = làm xong xuôi, sẵn sàng."},
            {"id": "h3g3-4", "type": "choice", "question": "这个汉字我写___了，少了一笔。", "options": ["错", "完", "好", "懂"], "answer": 0, "explanation": "写错 = viết sai."},
            {"id": "h3g3-5", "type": "choice", "question": "你在街上看___小王了吗？", "options": ["见", "完", "懂", "好"], "answer": 0, "explanation": "看见 = nhìn thấy."},
            {"id": "h3g3-6", "type": "choice", "question": "今天的练习你做___了吗？", "options": ["完", "见", "懂", "错"], "answer": 0, "explanation": "做完 = làm xong hết."},
        ],
    },
    {
        "slug": "bo-ngu-xu-huong",
        "level": "HSK3",
        "order": 12,
        "title": "Bổ ngữ xu hướng (来 / 去 · 出来 / 进去 / 上来)",
        "titleEn": "趋向补语",
        "summary": "Dùng 来 (hướng về phía người nói) và 去 (đi xa khỏi người nói) sau động từ chuyển động.",
        "sections": [
            {
                "heading": "Phân biệt 来 và 去 cực trực quan",
                "body": "Đứng trong phòng gọi bạn vào → 进来! Đứng ngoài cửa bảo bạn vào → 进去!",
                "examples": [
                    {"en": "请进来坐吧！(người nói ở trong phòng)", "vi": "Mời vào đây ngồi nhé!"},
                    {"en": "他从书包里拿出一本书来。", "vi": "Anh ấy lấy từ trong cặp ra một quyển sách."},
                ],
            }
        ],
        "tips": ["Nếu tân ngữ là nơi chốn (như 房间, 教室), luôn đặt tân ngữ TRƯỚC 来/去: 走进教室来."],
        "exercises": [
            {"id": "h3g4-1", "type": "choice", "question": "Bạn đang ở tầng 3 gọi người ở tầng 1 lên:", "options": ["你上来吧！", "你上去吧！", "你下来吧！", "你下去吧！"], "answer": 0, "explanation": "Hướng về phía người nói ở trên cao dùng 上来."},
            {"id": "h3g4-2", "type": "choice", "question": "Chọn vị trí đúng của tân ngữ nơi chốn 教室:", "options": ["老师走进来教室。", "老师走进教室来。", "老师来走进教室。", "教室老师走进来。"], "answer": 1, "explanation": "Tân ngữ nơi chốn phải đứng trước 来/去."},
            {"id": "h3g4-3", "type": "choice", "question": "请把手机从口袋里拿___。", "options": ["出来", "上去", "回来", "进去"], "answer": 0, "explanation": "拿出…来 = lấy từ bên trong ra ngoài."},
            {"id": "h3g4-4", "type": "choice", "question": "Bạn đang ở nhà gọi bố đang đi làm về:", "options": ["爸爸什么时候回来？", "爸爸什么时候回去？", "爸爸什么时候出来？", "爸爸什么时候上去？"], "answer": 0, "explanation": "Hướng về nơi người nói đang ở dùng 回来."},
            {"id": "h3g4-5", "type": "choice", "question": "外面下雨了，快回屋里___吧。(người nói đang ở ngoài sân)", "options": ["去", "来", "上", "出"], "answer": 0, "explanation": "Người nói ở ngoài, bảo đi vào trong (xa người nói) dùng 去."},
            {"id": "h3g4-6", "type": "choice", "question": "他跑___楼下去了。", "options": ["到", "来", "过", "着"], "answer": 0, "explanation": "跑到楼下去 = chạy xuống dưới lầu."},
        ],
    },
    # ---- HSK 4 ----
    {
        "slug": "cau-bi-dong-bei",
        "level": "HSK4",
        "order": 13,
        "title": "Câu bị động chữ 被 (bèi)",
        "titleEn": "“被”字被动句",
        "summary": "Diễn tả chủ ngữ chịu tác động (thường không mong muốn hoặc bất ngờ): S + 被 + (Tác nhân) + V + thành phần khác.",
        "sections": [
            {
                "heading": "Cấu trúc chuẩn HSK 4",
                "body": "Giống câu chữ 把, động từ sau 被 cũng cần có thành phần phụ đi kèm (了, bổ ngữ kết quả...). Trong khẩu ngữ có thể thay 被 bằng 叫 hoặc 让 (khi có tác nhân).",
                "examples": [
                    {"en": "我的雨伞被风吹坏了。", "vi": "Cái ô của tôi bị gió thổi hỏng mất rồi."},
                    {"en": "这个问题已经被解决了。", "vi": "Vấn đề này đã được giải quyết rồi."},
                ],
            }
        ],
        "tips": ["Với 被 có thể lược bỏ tác nhân (被解决了), nhưng với 叫/让 thì BẮT BUỘC có tác nhân!"],
        "exercises": [
            {"id": "h4g1-1", "type": "choice", "question": "我的手机___弟弟拿走了。", "options": ["被", "把", "比", "在"], "answer": 0, "explanation": "Chủ ngữ 手机 chịu tác động bị em trai cầm đi dùng 被."},
            {"id": "h4g1-2", "type": "choice", "question": "Chọn câu bị động đúng:", "options": ["蛋糕被猫吃。", "蛋糕被猫吃完了。", "蛋糕吃被猫完了。", "被猫蛋糕吃完了。"], "answer": 1, "explanation": "Động từ 吃 cần bổ ngữ kết quả 完 + 了."},
            {"id": "h4g1-3", "type": "choice", "question": "Vị trí của '没' trong câu bị động:", "options": ["杯子被他没打碎。", "杯子没被他打碎。", "杯子被没他打碎。", "没杯子被他打碎。"], "answer": 1, "explanation": "Phủ định 没 đặt TRƯỚC 被."},
            {"id": "h4g1-4", "type": "choice", "question": "Khi KHÔNG nêu tác nhân, chỉ được dùng:", "options": ["叫", "让", "被", "把"], "answer": 2, "explanation": "Chỉ có 被 cho phép lược bỏ tác nhân (S + 被 + V + ...)."},
            {"id": "h4g1-5", "type": "choice", "question": "我的文章___杂志社发表了。", "options": ["被", "比", "向", "离"], "answer": 0, "explanation": "被 cũng dùng cho sự việc tích cực mang sắc thái trang trọng (được đăng báo)."},
            {"id": "h4g1-6", "type": "choice", "question": "自行车___小偷偷走了。", "options": ["被", "把", "对", "跟"], "answer": 0, "explanation": "Bị trộm lấy mất dùng 被."},
        ],
    },
    {
        "slug": "lien-tu-cap-hsk4",
        "level": "HSK4",
        "order": 14,
        "title": "Liên từ cặp HSK 4 (不但…而且…, 只要…就…, 只有…才…)",
        "titleEn": "常用关联词语",
        "summary": "Nắm chắc các cặp liên từ kinh điển chiếm tỉ trọng lớn trong phần Đọc hiểu & Viết HSK 4.",
        "sections": [
            {
                "heading": "Bảng đối chiếu 5 cặp liên từ vàng",
                "body": "Chú ý phân biệt điều kiện đủ (只要…就…) và điều kiện cần duy nhất (只有…才…).",
                "table": {
                    "headers": ["Cặp liên từ", "Nghĩa tiếng Việt", "Ví dụ"],
                    "rows": [
                        ["不但…而且…", "Không những… mà còn…", "她不但聪明，而且很努力。"],
                        ["只要…就…", "Chỉ cần… thì…", "只要坚持，就能成功。"],
                        ["只有…才…", "Chỉ có… mới…", "只有多练，才能流利。"],
                        ["即使…也…", "Cho dù… cũng…", "即使下雨，我也要去。"],
                        ["既然…就…", "Đã… thì…", "既然来了，就多玩几天。"],
                    ],
                },
            }
        ],
        "tips": ["Nếu 2 vế cùng chủ ngữ, chủ ngữ đứng TRƯỚC 不但/虽然; nếu khác chủ ngữ, đặt SAU 不但/虽然!"],
        "exercises": [
            {"id": "h4g2-1", "type": "choice", "question": "___每天坚持复习，___一定能考过HSK四级。", "options": ["只要…就…", "只有…就…", "既然…才…", "即使…就…"], "answer": 0, "explanation": "只要 luôn đi cặp với 就 (điều kiện đủ)."},
            {"id": "h4g2-2", "type": "choice", "question": "___通过努力，___能实现梦想。", "options": ["只要…才…", "只有…才…", "虽然…才…", "不但…才…"], "answer": 1, "explanation": "只有 luôn đi cặp với 才 (điều kiện duy nhất)."},
            {"id": "h4g2-3", "type": "choice", "question": "这家饭馆___环境好，___菜很地道。", "options": ["不但…而且…", "虽然…而且…", "因为…而且…", "即使…而且…"], "answer": 0, "explanation": "Quan hệ tăng tiến dùng 不但…而且…."},
            {"id": "h4g2-4", "type": "choice", "question": "___遇到困难，我们___绝不放弃。", "options": ["即使…也…", "既然…也…", "只要…也…", "因为…也…"], "answer": 0, "explanation": "Giả thiết nhượng bộ dùng 即使…也…."},
            {"id": "h4g2-5", "type": "choice", "question": "___你已经决定了，___勇敢去做吧！", "options": ["既然…就…", "即使…就…", "只有…就…", "不但…就…"], "answer": 0, "explanation": "Dựa trên sự thật đã rồi suy ra kết luận dùng 既然…就…."},
            {"id": "h4g2-6", "type": "choice", "question": "Chọn vị trí chủ ngữ đúng (cùng 1 chủ ngữ 我):", "options": ["不但我会说汉语，而且会写。", "我不但会说汉语，而且会写。", "我不但会说汉语，我而且会写。", "不但会说我汉语，而且会写。"], "answer": 1, "explanation": "Cùng chủ ngữ thì đặt chủ ngữ 我 trước 不但."},
        ],
    },
    {
        "slug": "bo-ngu-kha-nang",
        "level": "HSK4",
        "order": 15,
        "title": "Bổ ngữ khả năng (V + 得/不 + Kết quả)",
        "titleEn": "可能补语",
        "summary": "Chèn 得 (có thể) hoặc 不 (không thể) vào giữa động từ và bổ ngữ kết quả/xu hướng để diễn tả năng lực hoặc điều kiện khách quan.",
        "sections": [
            {
                "heading": "Các cụm cực phổ biến trong giao tiếp",
                "body": "看得懂 / 看不懂 (đọc hiểu / không hiểu) · 买得起 / 买不起 (đủ tiền mua / không đủ) · 来得及 / 来不及 (kịp / không kịp) · 受得了 / 受不了 (chịu nổi / không chịu nổi).",
                "examples": [
                    {"en": "这篇文章不难，我完全看得懂。", "vi": "Bài viết này không khó, tôi hoàn toàn đọc hiểu được."},
                    {"en": "快走吧，不然就来不及了！", "vi": "Mau đi thôi, không thì không kịp mất!"},
                ],
            }
        ],
        "tips": ["Bổ ngữ khả năng KHÔNG dùng chung với câu chữ 把!"],
        "exercises": [
            {"id": "h4g3-1", "type": "choice", "question": "作业太多了，我今天晚上做___完。", "options": ["不", "没", "别", "很"], "answer": 0, "explanation": "做不完 = không thể làm xong nổi."},
            {"id": "h4g3-2", "type": "choice", "question": "现在出发还来___及吗？", "options": ["得", "的", "地", "了"], "answer": 0, "explanation": "来得及 = vẫn còn kịp."},
            {"id": "h4g3-3", "type": "choice", "question": "Cụm từ 'nghe không rõ' trong tiếng Trung là:", "options": ["听不清楚", "没听清楚", "听得清楚", "不清楚听"], "answer": 0, "explanation": "听不清楚 (khả năng khách quan không nghe rõ được)."},
            {"id": "h4g3-4", "type": "choice", "question": "这件外套太贵了，我买___起。", "options": ["不", "没", "得", "了"], "answer": 0, "explanation": "买不起 = không đủ khả năng chi trả."},
            {"id": "h4g3-5", "type": "choice", "question": "你的字写得太小，我___。", "options": ["看不见", "没看见", "看得见", "不见看"], "answer": 0, "explanation": "看不见 = không nhìn thấy được."},
            {"id": "h4g3-6", "type": "choice", "question": "教室里坐___下五十个人。", "options": ["得", "的", "地", "着"], "answer": 0, "explanation": "坐得下 = đủ chỗ ngồi cho..."},
        ],
    },
    {
        "slug": "cau-nhan-manh-shi-de",
        "level": "HSK4",
        "order": 16,
        "title": "Cấu trúc nhấn mạnh 是……的 (shì... de)",
        "titleEn": "“是……的”强调句",
        "summary": "Dùng cho sự việc ĐÃ XẢY RA để nhấn mạnh thời gian, địa điểm, phương thức hoặc tác nhân thực hiện.",
        "sections": [
            {
                "heading": "Đặt 是 ngay trước thông tin muốn nhấn mạnh",
                "body": "Chủ ngữ + 是 + [Thời gian / Địa điểm / Cách thức / Tác nhân] + Động từ + 的.",
                "examples": [
                    {"en": "我是去年来中国的。(nhấn mạnh thời gian)", "vi": "Tôi đến Trung Quốc vào năm ngoái."},
                    {"en": "我们是坐高铁去上海的。(nhấn mạnh phương tiện)", "vi": "Chúng tôi đi Thượng Hải bằng tàu cao tốc."},
                ],
            }
        ],
        "tips": ["Trong câu khẳng định có thể lược bỏ 是, nhưng câu phủ định BẮT BUỘC giữ 不是!"],
        "exercises": [
            {"id": "h4g4-1", "type": "choice", "question": "你___什么时候开始学汉语的？", "options": ["是", "在", "有", "被"], "answer": 0, "explanation": "Cấu trúc 是…的 nhấn mạnh thời điểm đã xảy ra."},
            {"id": "h4g4-2", "type": "choice", "question": "这本书是我从网上买___。", "options": ["的", "得", "地", "着"], "answer": 0, "explanation": "是…的 nhấn mạnh nguồn gốc mua từ trên mạng."},
            {"id": "h4g4-3", "type": "choice", "question": "Phủ định của '他是坐飞机来的' là:", "options": ["他不是坐飞机来的。", "他没是坐飞机来的。", "他是没坐飞机来的。", "他是不坐飞机来的。"], "answer": 0, "explanation": "Phủ định đặt 不 ngay trước 是."},
            {"id": "h4g4-4", "type": "choice", "question": "Cấu trúc 是…的 dùng để nhấn mạnh sự việc:", "options": ["Chưa xảy ra", "Đã xảy ra rồi", "Đang xảy ra", "Sắp xảy ra"], "answer": 1, "explanation": "是…的 chỉ dùng nhấn mạnh chi tiết của sự việc đã xảy ra."},
            {"id": "h4g4-5", "type": "choice", "question": "我们是在大学___认识的。", "options": ["里", "了", "着", "过"], "answer": 0, "explanation": "在大学里 nhấn mạnh địa điểm quen nhau."},
            {"id": "h4g4-6", "type": "choice", "question": "这道菜___妈妈亲手做的。", "options": ["是", "把", "比", "让"], "answer": 0, "explanation": "是 + 妈妈 + 亲手做的 nhấn mạnh người thực hiện."},
        ],
    },
]

# ---------------------------------------------------------------------------
# 3. PINYIN & 4 TONES SYSTEM (52 items: 5 tones + 23 initials + 24 finals)
# ---------------------------------------------------------------------------
PINYIN_SOUNDS = [
    # 5 Thanh điệu (type: "vowel" -> Thanh điệu)
    {"symbol": "ā (Thanh 1)", "type": "vowel", "group": "Thanh điệu (4 thanh + thanh nhẹ)", "voiced": True, "tipVi": "Đọc cao, ngang và đều hơi (như nốt Sol cao), không lên xuống.", "examples": [{"word": "妈", "ipa": "mā (mẹ)"}, {"word": "他", "ipa": "tā (anh ấy)"}, {"word": "书", "ipa": "shū (sách)"}]},
    {"symbol": "á (Thanh 2)", "type": "vowel", "group": "Thanh điệu (4 thanh + thanh nhẹ)", "voiced": True, "tipVi": "Đọc đi lên dứt khoát từ trung lên cao, gần giống dấu sắc tiếng Việt.", "examples": [{"word": "麻", "ipa": "má (cây gai)"}, {"word": "茶", "ipa": "chá (trà)"}, {"word": "来", "ipa": "lái (đến)"}]},
    {"symbol": "ǎ (Thanh 3)", "type": "vowel", "group": "Thanh điệu (4 thanh + thanh nhẹ)", "voiced": True, "tipVi": "Hạ giọng xuống trầm rồi uốn nhẹ lên (giống dấu hỏi trầm). Hai thanh 3 liền nhau thì chữ đầu đọc thành thanh 2 (nǐ hǎo → ní hǎo)!", "examples": [{"word": "马", "ipa": "mǎ (ngựa)"}, {"word": "好", "ipa": "hǎo (tốt)"}, {"word": "我", "ipa": "wǒ (tôi)"}]},
    {"symbol": "à (Thanh 4)", "type": "vowel", "group": "Thanh điệu (4 thanh + thanh nhẹ)", "voiced": True, "tipVi": "Đọc dứt khoát, nhấn mạnh từ cao xuống thấp rất nhanh (mạnh hơn dấu huyền).", "examples": [{"word": "骂", "ipa": "mà (mắng)"}, {"word": "去", "ipa": "qù (đi)"}, {"word": "看", "ipa": "kàn (xem)"}]},
    {"symbol": "a (Thanh nhẹ)", "type": "vowel", "group": "Thanh điệu (4 thanh + thanh nhẹ)", "voiced": True, "tipVi": "Đọc thật ngắn, nhẹ và lướt nhanh (thường ở âm tiết lặp như 妈妈, 爸爸 hoặc trợ từ 吗, 呢).", "examples": [{"word": "妈妈", "ipa": "māma"}, {"word": "谢谢", "ipa": "xièxie"}, {"word": "朋友", "ipa": "péngyou"}]},

    # 23 Thanh mẫu (type: "consonant")
    {"symbol": "b", "type": "consonant", "group": "Thanh mẫu hai môi", "voiced": False, "tipVi": "Mím hai môi rồi bật nhẹ như chữ 'p' không bật hơi trong tiếng Việt (không đọc rung như 'b' Việt).", "examples": [{"word": "爸爸", "ipa": "bàba"}, {"word": "杯子", "ipa": "bēizi"}]},
    {"symbol": "p", "type": "consonant", "group": "Thanh mẫu hai môi", "voiced": False, "tipVi": "Mím hai môi rồi BẬT MẠNH LUỒNG HƠI ra ngoài (như 'ph' bật hơi rõ).", "examples": [{"word": "苹果", "ipa": "píngguǒ"}, {"word": "朋友", "ipa": "péngyou"}]},
    {"symbol": "m", "type": "consonant", "group": "Thanh mẫu hai môi", "voiced": True, "tipVi": "Đọc giống chữ 'm' trong tiếng Việt.", "examples": [{"word": "妈妈", "ipa": "māma"}, {"word": "米饭", "ipa": "mǐfàn"}]},
    {"symbol": "f", "type": "consonant", "group": "Thanh mẫu môi-răng", "voiced": False, "tipVi": "Răng trên chạm nhẹ môi dưới, đọc giống 'ph' trong tiếng Việt.", "examples": [{"word": "飞机", "ipa": "fēijī"}, {"word": "饭馆", "ipa": "fànguǎn"}]},
    {"symbol": "d", "type": "consonant", "group": "Thanh mẫu đầu lưỡi", "voiced": False, "tipVi": "Đầu lưỡi chạm lợi trên, đọc như chữ 't' không bật hơi tiếng Việt.", "examples": [{"word": "大", "ipa": "dà"}, {"word": "电脑", "ipa": "diànnǎo"}]},
    {"symbol": "t", "type": "consonant", "group": "Thanh mẫu đầu lưỡi", "voiced": False, "tipVi": "Đọc như chữ 'th' tiếng Việt kèm bật hơi rõ ràng.", "examples": [{"word": "他", "ipa": "tā"}, {"word": "天气", "ipa": "tiānqì"}]},
    {"symbol": "n", "type": "consonant", "group": "Thanh mẫu đầu lưỡi", "voiced": True, "tipVi": "Đọc giống chữ 'n' trong tiếng Việt.", "examples": [{"word": "你好", "ipa": "nǐ hǎo"}, {"word": "女儿", "ipa": "nǚ'ér"}]},
    {"symbol": "l", "type": "consonant", "group": "Thanh mẫu đầu lưỡi", "voiced": True, "tipVi": "Đọc giống chữ 'l' trong tiếng Việt.", "examples": [{"word": "老师", "ipa": "lǎoshī"}, {"word": "来", "ipa": "lái"}]},
    {"symbol": "g", "type": "consonant", "group": "Thanh mẫu gốc lưỡi", "voiced": False, "tipVi": "Gốc lưỡi chạm ngạc mềm, đọc như 'c/k' không bật hơi tiếng Việt.", "examples": [{"word": "高兴", "ipa": "gāoxìng"}, {"word": "公司", "ipa": "gōngsī"}]},
    {"symbol": "k", "type": "consonant", "group": "Thanh mẫu gốc lưỡi", "voiced": False, "tipVi": "Giống 'kh' tiếng Việt nhưng bật luồng hơi mạnh từ cuống họng.", "examples": [{"word": "看", "ipa": "kàn"}, {"word": "咖啡", "ipa": "kāfēi"}]},
    {"symbol": "h", "type": "consonant", "group": "Thanh mẫu gốc lưỡi", "voiced": False, "tipVi": "Giữa chữ 'h' và 'kh' nhẹ trong tiếng Việt, ma sát nhẹ ở cổ họng.", "examples": [{"word": "汉语", "ipa": "Hànyǔ"}, {"word": "喝", "ipa": "hē"}]},
    {"symbol": "j", "type": "consonant", "group": "Thanh mẫu mặt lưỡi", "voiced": False, "tipVi": "Đầu lưỡi đặt sau răng dưới, mặt lưỡi nâng lên — gần giống 'ch' nhẹ không bật hơi.", "examples": [{"word": "家", "ipa": "jiā"}, {"word": "今天", "ipa": "jīntiān"}]},
    {"symbol": "q", "type": "consonant", "group": "Thanh mẫu mặt lưỡi", "voiced": False, "tipVi": "Giống vị trí lưỡi âm j nhưng BẬT HƠI mạnh (như 'ch' bật hơi sắc).", "examples": [{"word": "请", "ipa": "qǐng"}, {"word": "去", "ipa": "qù"}]},
    {"symbol": "x", "type": "consonant", "group": "Thanh mẫu mặt lưỡi", "voiced": False, "tipVi": "Mặt lưỡi sát ngạc cứng, đọc giống 'x' mềm tiếng Việt (mỉm cười nhẹ).", "examples": [{"word": "谢谢", "ipa": "xièxie"}, {"word": "学习", "ipa": "xuéxí"}]},
    {"symbol": "zh", "type": "consonant", "group": "Thanh mẫu uốn lưỡi", "voiced": False, "tipVi": "Uốn đầu lưỡi cong lên ngạc cứng, đọc gần 'tr' không bật hơi.", "examples": [{"word": "中国", "ipa": "Zhōngguó"}, {"word": "知道", "ipa": "zhīdào"}]},
    {"symbol": "ch", "type": "consonant", "group": "Thanh mẫu uốn lưỡi", "voiced": False, "tipVi": "Uốn đầu lưỡi như zh nhưng BẬT HƠI MẠNH ra ngoài.", "examples": [{"word": "吃", "ipa": "chī"}, {"word": "茶", "ipa": "chá"}]},
    {"symbol": "sh", "type": "consonant", "group": "Thanh mẫu uốn lưỡi", "voiced": False, "tipVi": "Uốn đầu lưỡi cong lên, xì hơi giống 's' nặng tiếng Việt.", "examples": [{"word": "是", "ipa": "shì"}, {"word": "书", "ipa": "shū"}]},
    {"symbol": "r", "type": "consonant", "group": "Thanh mẫu uốn lưỡi", "voiced": True, "tipVi": "Uốn đầu lưỡi như sh nhưng rung dây thanh (giữa 'r' nhẹ và 'gi' không rung đầu lưỡi).", "examples": [{"word": "热", "ipa": "rè"}, {"word": "认识", "ipa": "rènshi"}]},
    {"symbol": "z", "type": "consonant", "group": "Thanh mẫu đầu lưỡi trước", "voiced": False, "tipVi": "Lưỡi thẳng sau răng trên, đọc gần 'ch/dz' không bật hơi (không uốn lưỡi).", "examples": [{"word": "再见", "ipa": "zàijiàn"}, {"word": "字", "ipa": "zì"}]},
    {"symbol": "c", "type": "consonant", "group": "Thanh mẫu đầu lưỡi trước", "voiced": False, "tipVi": "Vị trí như z nhưng BẬT HƠI mạnh (nghe như 'ts' bật hơi).", "examples": [{"word": "菜", "ipa": "cài"}, {"word": "次", "ipa": "cì"}]},
    {"symbol": "s", "type": "consonant", "group": "Thanh mẫu đầu lưỡi trước", "voiced": False, "tipVi": "Lưỡi thẳng, xì hơi nhẹ như chữ 'x' tiếng Việt.", "examples": [{"word": "三", "ipa": "sān"}, {"word": "送", "ipa": "sòng"}]},
    {"symbol": "y", "type": "consonant", "group": "Bán nguyên âm đầu", "voiced": True, "tipVi": "Bán nguyên âm đứng đầu thay cho i/ü, đọc nhẹ như 'd/i' (ví dụ: 一 yī, 月 yuè).", "examples": [{"word": "一", "ipa": "yī"}, {"word": "音乐", "ipa": "yīnyuè"}]},
    {"symbol": "w", "type": "consonant", "group": "Bán nguyên âm đầu", "voiced": True, "tipVi": "Bán nguyên âm tròn môi đứng đầu thay cho u (ví dụ: 我 wǒ, 五 wǔ).", "examples": [{"word": "我", "ipa": "wǒ"}, {"word": "文化", "ipa": "wénhuà"}]},

    # 24 Vận mẫu (type: "diphthong")
    {"symbol": "a", "type": "diphthong", "group": "Vận mẫu đơn", "voiced": True, "tipVi": "Mở rộng miệng, đọc giống 'a' tiếng Việt.", "examples": [{"word": "爸爸", "ipa": "bàba"}, {"word": "大", "ipa": "dà"}]},
    {"symbol": "o", "type": "diphthong", "group": "Vận mẫu đơn", "voiced": True, "tipVi": "Tròn môi nhẹ, đọc hơi lướt 'uô' khi đi sau b, p, m, f (wǒ, bō).", "examples": [{"word": "我", "ipa": "wǒ"}, {"word": "多", "ipa": "duō"}]},
    {"symbol": "e", "type": "diphthong", "group": "Vận mẫu đơn", "voiced": True, "tipVi": "Đọc giống âm 'ơ' pha nhẹ 'ưa' trong tiếng Việt (hē, lèi).", "examples": [{"word": "喝", "ipa": "hē"}, {"word": "热", "ipa": "rè"}]},
    {"symbol": "i", "type": "diphthong", "group": "Vận mẫu đơn", "voiced": True, "tipVi": "Đọc như 'i' Việt; riêng sau z/c/s/zh/ch/sh/r đọc thành âm 'ư' (shì, chī, zì)!", "examples": [{"word": "米饭", "ipa": "mǐfàn"}, {"word": "是", "ipa": "shì"}]},
    {"symbol": "u", "type": "diphthong", "group": "Vận mẫu đơn", "voiced": True, "tipVi": "Tròn môi chụm lại, đọc giống 'u' tiếng Việt.", "examples": [{"word": "书", "ipa": "shū"}, {"word": "读", "ipa": "dú"}]},
    {"symbol": "ü", "type": "diphthong", "group": "Vận mẫu đơn", "voiced": True, "tipVi": "Môi tròn hình chữ 'u' nhưng phát âm chữ 'i' (như 'uy' khép chặt). Sau j, q, x, y bỏ hai chấm nhưng vẫn đọc ü!", "examples": [{"word": "女儿", "ipa": "nǚ'ér"}, {"word": "去", "ipa": "qù"}]},
    {"symbol": "ai", "type": "diphthong", "group": "Vận mẫu kép", "voiced": True, "tipVi": "Đọc lướt giống 'ai' tiếng Việt.", "examples": [{"word": "买", "ipa": "mǎi"}, {"word": "来", "ipa": "lái"}]},
    {"symbol": "ei", "type": "diphthong", "group": "Vận mẫu kép", "voiced": True, "tipVi": "Đọc như 'ây' tiếng Việt.", "examples": [{"word": "杯子", "ipa": "bēizi"}, {"word": "飞机", "ipa": "fēijī"}]},
    {"symbol": "ui", "type": "diphthong", "group": "Vận mẫu kép", "voiced": True, "tipVi": "Viết tắt của uei, đọc giống 'uây' tiếng Việt.", "examples": [{"word": "水", "ipa": "shuǐ"}, {"word": "对不起", "ipa": "duìbuqǐ"}]},
    {"symbol": "ao", "type": "diphthong", "group": "Vận mẫu kép", "voiced": True, "tipVi": "Đọc tròn môi giống 'ao' tiếng Việt.", "examples": [{"word": "好", "ipa": "hǎo"}, {"word": "老师", "ipa": "lǎoshī"}]},
    {"symbol": "ou", "type": "diphthong", "group": "Vận mẫu kép", "voiced": True, "tipVi": "Đọc như 'âu' tiếng Việt.", "examples": [{"word": "狗", "ipa": "gǒu"}, {"word": "朋友", "ipa": "péngyou"}]},
    {"symbol": "iu", "type": "diphthong", "group": "Vận mẫu kép", "voiced": True, "tipVi": "Viết tắt của iou, đọc như 'iêu' tiếng Việt.", "examples": [{"word": "六", "ipa": "liù"}, {"word": "休息", "ipa": "xiūxi"}]},
    {"symbol": "ie", "type": "diphthong", "group": "Vận mẫu kép", "voiced": True, "tipVi": "Đọc như 'ia/iê' tiếng Việt.", "examples": [{"word": "谢谢", "ipa": "xièxie"}, {"word": "写", "ipa": "xiě"}]},
    {"symbol": "üe", "type": "diphthong", "group": "Vận mẫu kép", "voiced": True, "tipVi": "Lướt nhanh từ âm ü sang ê (xué, yuè).", "examples": [{"word": "学习", "ipa": "xuéxí"}, {"word": "月亮", "ipa": "yuèliang"}]},
    {"symbol": "er", "type": "diphthong", "group": "Vận mẫu uốn lưỡi", "voiced": True, "tipVi": "Đọc 'ơ' đồng thời uốn cong đầu lưỡi lên (như âm 'r' tiếng Anh).", "examples": [{"word": "二", "ipa": "èr"}, {"word": "儿子", "ipa": "érzi"}]},
    {"symbol": "an", "type": "diphthong", "group": "Vận mẫu mũi trước", "voiced": True, "tipVi": "Đọc giống 'an' tiếng Việt; sau y/j/q/x (ian) đọc gần 'iên'.", "examples": [{"word": "看", "ipa": "kàn"}, {"word": "今天", "ipa": "jīntiān"}]},
    {"symbol": "en", "type": "diphthong", "group": "Vận mẫu mũi trước", "voiced": True, "tipVi": "Đọc giống 'ân' tiếng Việt.", "examples": [{"word": "人", "ipa": "rén"}, {"word": "认真", "ipa": "rènzhēn"}]},
    {"symbol": "in", "type": "diphthong", "group": "Vận mẫu mũi trước", "voiced": True, "tipVi": "Đọc giống 'in' tiếng Việt.", "examples": [{"word": "今天", "ipa": "jīntiān"}, {"word": "信心", "ipa": "xìnxīn"}]},
    {"symbol": "un", "type": "diphthong", "group": "Vận mẫu mũi trước", "voiced": True, "tipVi": "Viết tắt của uen, đọc gần 'uân' tiếng Việt.", "examples": [{"word": "春天", "ipa": "chūntiān"}, {"word": "准备", "ipa": "zhǔnbèi"}]},
    {"symbol": "ün", "type": "diphthong", "group": "Vận mẫu mũi trước", "voiced": True, "tipVi": "Lướt từ ü sang n (yùn, jūn).", "examples": [{"word": "运动", "ipa": "yùndòng"}, {"word": "云", "ipa": "yún"}]},
    {"symbol": "ang", "type": "diphthong", "group": "Vận mẫu mũi sau", "voiced": True, "tipVi": "Mở miệng vang mũi sau giống 'ang' tiếng Việt.", "examples": [{"word": "帮忙", "ipa": "bāngmáng"}, {"word": "商店", "ipa": "shāngdiàn"}]},
    {"symbol": "eng", "type": "diphthong", "group": "Vận mẫu mũi sau", "voiced": True, "tipVi": "Đọc vang mũi sau giống 'âng' tiếng Việt.", "examples": [{"word": "朋友", "ipa": "péngyou"}, {"word": "风", "ipa": "fēng"}]},
    {"symbol": "ing", "type": "diphthong", "group": "Vận mẫu mũi sau", "voiced": True, "tipVi": "Đọc như 'ing' vang mũi.", "examples": [{"word": "苹果", "ipa": "píngguǒ"}, {"word": "明天", "ipa": "míngtiān"}]},
    {"symbol": "ong", "type": "diphthong", "group": "Vận mẫu mũi sau", "voiced": True, "tipVi": "Tròn môi vang mũi sau giống 'ung' tiếng Việt.", "examples": [{"word": "中国", "ipa": "Zhōngguó"}, {"word": "同学", "ipa": "tóngxué"}]},
]


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    lessons = []
    dict_map: dict[tuple[str, str], dict] = {}

    all_lesson_specs = list(LESSON_SPECS) + list(EXTRA_LESSONS)
    all_grammar_topics = list(GRAMMAR_TOPICS) + list(EXTRA_GRAMMAR_TOPICS)
    all_extra_dict = list(EXTRA_DICTIONARY) + [
        (hanzi, pinyin, "từ vựng", level, han_viet, vi)
        for hanzi, pinyin, han_viet, vi, level in EXTRA_DICTIONARY_PACK
    ]

    for lesson_id, level, title, title_zh, icon, words in all_lesson_specs:
        word_objs = []
        for idx, (hanzi, pinyin, pos, han_viet, vi, ex_zh, ex_vi) in enumerate(words, start=1):
            word_objs.append(
                {
                    "id": f"{lesson_id}-{idx:02d}",
                    "word": hanzi,
                    "pos": pos,
                    "ipa": pinyin,
                    "cefr": level,
                    "vi": vi,
                    "definition": f"Hán–Việt: {han_viet}",
                    "example": ex_zh,
                    "exampleVi": ex_vi,
                }
            )
            key = (hanzi, pos)
            if key not in dict_map:
                dict_map[key] = {
                    "w": hanzi,
                    "pos": pos,
                    "level": level,
                    "ipa": pinyin,
                    "def": f"Hán–Việt: {han_viet}",
                    "vi": vi,
                }
        lessons.append(
            {
                "id": lesson_id,
                "level": level,
                "title": title,
                "titleEn": title_zh,
                "icon": icon,
                "words": word_objs,
            }
        )

    for hanzi, pinyin, pos, level, han_viet, vi in all_extra_dict:
        key = (hanzi, pos)
        if key not in dict_map:
            dict_map[key] = {
                "w": hanzi,
                "pos": pos,
                "level": level,
                "ipa": pinyin,
                "def": f"Hán–Việt: {han_viet}",
                "vi": vi,
            }

    level_order = {"HSK1": 1, "HSK2": 2, "HSK3": 3, "HSK4": 4}
    dictionary = sorted(dict_map.values(), key=lambda x: (level_order[x["level"]], x["ipa"], x["w"]))

    # Validate unique exercise IDs
    ex_ids = set()
    total_ex = 0
    for topic in all_grammar_topics:
        for ex in topic["exercises"]:
            if ex["id"] in ex_ids:
                raise ValueError(f"Duplicate exercise id: {ex['id']}")
            ex_ids.add(ex["id"])
            total_ex += 1

    meta = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "dictionary": {
            "total": len(dictionary),
            "with_ipa": sum(1 for d in dictionary if d.get("ipa")),
            "with_definition": sum(1 for d in dictionary if d.get("def")),
        },
        "lessons": len(lessons),
        "lessonWords": sum(len(l["words"]) for l in lessons),
        "grammarTopics": len(all_grammar_topics),
        "grammarExercises": total_ex,
        "sounds": len(PINYIN_SOUNDS),
        "sources": EXTRA_ACADEMIC_SOURCES,
    }

    (OUT_DIR / "lessons.json").write_text(json.dumps(lessons, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT_DIR / "grammar.json").write_text(json.dumps(all_grammar_topics, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT_DIR / "sounds.json").write_text(json.dumps(PINYIN_SOUNDS, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT_DIR / "dictionary.json").write_text(json.dumps(dictionary, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT_DIR / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

    print(
        f"Generated AimHSK datasets: {meta['lessons']} lessons ({meta['lessonWords']} words), "
        f"{meta['grammarTopics']} grammar topics ({meta['grammarExercises']} exercises), "
        f"{meta['sounds']} Pinyin/Tone items, {meta['dictionary']['total']} dictionary entries."
    )


if __name__ == "__main__":
    main()
