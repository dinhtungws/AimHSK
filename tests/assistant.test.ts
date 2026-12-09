import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkEnglishSentence } from "../src/server/assistant/sentence-check.ts";

describe("AimHSK Chinese sentence checker", () => {
  it("phát hiện và gợi ý sửa các lỗi ngữ pháp tiếng Trung phổ biến", () => {
    const r1 = checkEnglishSentence("我是很忙");
    assert.ok(r1.issues.length >= 1);
    assert.equal(r1.corrected, "我很忙");

    const r2 = checkEnglishSentence("我昨天没买了二本书");
    assert.ok(r2.issues.length >= 2);
    assert.equal(r2.corrected, "我昨天没买两本书");

    const r3 = checkEnglishSentence("今天比昨天很冷");
    assert.ok(r3.issues.length >= 1);
    assert.equal(r3.corrected, "今天比昨天冷得多");

    const r4 = checkEnglishSentence("我每天学习汉语。");
    assert.equal(r4.issues.length, 0);
    assert.equal(r4.corrected, "我每天学习汉语。");
  });
});
