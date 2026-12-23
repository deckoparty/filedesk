// Offline, deterministic fallback. Keep native search tokens intact and only
// translate common phrases. The CLI can interpret more complex requests.
export type Plan = { query: string; content: boolean };

export function localPlan(question: string, previous?: Plan): Plan {
  const refine = /^(그\s*중(?:에서|에)?|여기서|결과에서)\s*/;
  const base = refine.test(question) ? previous : undefined;
  let content = base?.content ?? false;
  const filters: string[] = [];
  let words = question
    .replace(refine, "")
    .replace(/(?:찾아\s*줘|보여\s*줘|찾기|보여줘요|검색해\s*줘)[.?! ]*$/u, "")
    .trim();
  if (/본문|내용에/.test(words)) {
    content = true;
    words = words.replace(/(?:본문|내용)(?:에서|에)?/g, " ").replace(/(?:이|가|을|를)?\s*(?:들어간|포함한|포함된|언급된)/g, " ");
  }
  const types: Record<string, string> = {
    pdf: "pdf",
    엑셀: "xls,xlsx,xlsm,csv",
    사진: "jpg,jpeg,png,webp,heic",
    이미지: "jpg,jpeg,png,webp,heic,gif,svg",
    동영상: "mp4,mkv,avi,mov,webm",
    영상: "mp4,mkv,avi,mov,webm",
    문서: "pdf,doc,docx,hwp,hwpx,odt,rtf,txt,md",
    발표자료: "ppt,pptx,key,odp,pdf",
  };
  words = words.replace(/(?:지난|최근)\s*(\d+)일(?:\s*(?:간|동안))?/g, (_, days) => {
    filters.push(`수정:${days}일`);
    return " ";
  });
  const terms: string[] = [];
  for (const part of words.split(/\s+/)) {
    if (!part) continue;
    if (part.includes(":")) {
      terms.push(part);
      continue;
    }
    const word = part.replace(/(?:만|으로|로)$/, "");
    if (word === "오늘" || word === "어제") filters.push(`수정:${word}`);
    else if (Object.hasOwn(types, word.toLowerCase())) filters.push(`확장자:${types[word.toLowerCase()]}`);
    else if (word === "폴더") filters.push("종류:폴더");
    else if (!/^(파일|파일들|수정한|수정된|저장한|작성한|만든|최근|중에서)$/.test(word))
      terms.push(base ? part.replace(/만$/, "") : part);
  }
  const prior = base?.query.split(/\s+/).filter((t) => !filters.some((f) => t.startsWith(f.split(":")[0] + ":"))) ?? [];
  const query = [...prior, ...terms, ...filters].join(" ").trim();
  if (!query) throw new Error("파일 이름이나 종류, 날짜를 알려 주세요.");
  return { query, content };
}
