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

test("refinement replaces aliases without splitting quoted terms", () => {
  const base = localPlan('"최근 7일 문서" ext:xlsx modified:7d size:<1MB -초안');
  expect(localPlan("그중 PDF만", base).query).toBe('"최근 7일 문서" modified:7d size:<1MB -초안 확장자:pdf');
  expect(localPlan("그중 종류:폴더 수정:오늘 크기:>3MB", base).query).toBe('"최근 7일 문서" -초안 종류:폴더 수정:오늘 크기:>3MB');
  expect(localPlan("그중에서 어제만", base).query).not.toContain("modified:");
  expect(localPlan("그중 파일만", base).query).toContain("ext:xlsx");
  expect(localPlan("그중 파일만", localPlan("폴더")).query).toBe("종류:파일");
});

test("duration, size and content survive follow-ups", () => {
  const base = localPlan("최근 2주 동안 본문에 계약이 포함된 PDF를 찾아줘요");
  expect(base).toEqual({ query: "계약 수정:2주 확장자:pdf", content: true });
  expect(localPlan("그중 1.5MB 이상", base)).toEqual({ query: "계약 수정:2주 확장자:pdf 크기:>1.5MB", content: true });
  expect(localPlan("지난12시간 1GB미만 영상").query).toStartWith("수정:12시간 크기:<1GB 확장자:");
});

test("content needs a term and does not consume literal filenames", () => {
  expect(() => localPlan("본문에 PDF")).toThrow("단어");
  expect(() => localPlan('"견적서')).toThrow("큰따옴표");
  expect(localPlan("본문요약.pdf").query).toBe("본문요약.pdf");
  expect(localPlan('메모:"지난 7일" -본문').query).toBe('메모:"지난 7일" -본문');
});
