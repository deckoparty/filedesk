import { expect, test } from "bun:test";
import { localPlan } from "../src/searchPlan";

test("home prompts work without a CLI", () => {
  expect(localPlan("견적서 찾아줘")).toEqual({ query: "견적서", content: false });
  expect(localPlan("본문에 계약이 들어간 PDF")).toEqual({ query: "계약 확장자:pdf", content: true });
  expect(localPlan("최근 7일 동안 수정한 문서 찾아줘").query).toMatch(/^수정:7일 확장자:pdf,/);
});

test("follow-ups keep unrelated filters and replace file type", () => {
  const docs = localPlan("최근 7일 수정한 문서");
  const pdf = localPlan("그중 PDF만 보여줘", docs);
  expect(pdf.query).toBe("수정:7일 확장자:pdf");
  expect(localPlan("그 중에서 어제만", pdf).query).toBe("확장자:pdf 수정:어제");
  expect(localPlan("엑셀", pdf).query).not.toContain("수정:");
});

test("direct search tokens and literal names survive parsing", () => {
  expect(localPlan("수정:오늘 확장자:xlsx -사본").query).toBe("수정:오늘 확장자:xlsx -사본");
  expect(localPlan("해외여행_2026.pdf").query).toBe("해외여행_2026.pdf");
  expect(() => localPlan("찾아줘")).toThrow();
});
