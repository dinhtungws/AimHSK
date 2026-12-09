/** Kiểm tra nhanh các lỗi ngữ pháp tiếng Trung phổ biến nhất của người học Việt Nam (HSK 1–4). */
export function checkEnglishSentence(rawSentence: string): {
  issues: string[];
  corrected: string;
} {
  let corrected = rawSentence.trim();
  const issues: string[] = [];

  const rules: Array<{ pattern: RegExp; replace: string; tip: string }> = [
    {
      pattern: /是(很|非常|太)?(忙|累|高|好|大|小|冷|热|贵|便宜|高兴|漂亮|聪明|开心)/g,
      replace: "很$2",
      tip: "Trước tính từ tiếng Trung dùng phó từ mức độ **很** (ví dụ: **我很忙 / 我很高兴**), KHÔNG dùng **是** như tiếng Trung!",
    },
    {
      pattern: /(没|没有)([\u4e00-\u9fff]{1,2})了/g,
      replace: "$1$2",
      tip: "Khi phủ định quá khứ bằng **没 / 没有**, phải **bỏ 了** sau động từ (ví dụ: **没买 / 没去**, không nói 没买了).",
    },
    {
      pattern: /比([\u4e00-\u9fff]{1,4})(很|非常)([\u4e00-\u9fff]{1,2})/g,
      replace: "比$1$3得多",
      tip: "Trong câu so sánh chữ **比**, KHÔNG dùng **很 / 非常** trước tính từ; hãy đặt **得多 / 多了** ở sau tính từ!",
    },
    {
      pattern: /二(个|本|杯|口|件|次|位|家)/g,
      replace: "两$1",
      tip: "Trước lượng từ (个, 本, 杯, 件...) luôn dùng **两 (liǎng)** thay vì **二 (èr)** (ví dụ: **两个人, 两本书**).",
    },
    {
      pattern: /(什么|谁|哪儿|哪里|怎么|多少|几)([^？?。！!]*)吗([？?]?)/g,
      replace: "$1$2？",
      tip: "Câu đã có từ để hỏi (**什么, 谁, 哪儿, 多少...**) thì **KHÔNG thêm 吗** ở cuối câu!",
    },
  ];

  for (const rule of rules) {
    if (rule.pattern.test(corrected)) {
      issues.push(rule.tip);
      corrected = corrected.replace(rule.pattern, rule.replace);
    }
  }

  return { issues, corrected };
}
