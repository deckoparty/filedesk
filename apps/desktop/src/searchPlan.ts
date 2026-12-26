// Offline fallback. Keep quoted phrases and native query tokens intact.
export type Plan = { query: string; content: boolean };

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

// Group aliases accepted by fd-core so a refinement replaces, rather than
// unions with, the previous type or silently keeps an incompatible filter.
function group(token: string) {
  if (!token.includes(":")) return;
  const key = token.split(":", 1)[0].toLowerCase();
  if (/^(수정|수정일|고친|고친날|날짜|modified|date)$/.test(key)) return "date";
  if (/^(종류|kind|type|확장자|ext)$/.test(key)) return "type";
  if (/^(크기|size)$/.test(key)) return "size";
  if (/^(메모|memo)$/.test(key)) return "memo";
  if (/^(색|color)$/.test(key)) return "color";
}

function tokens(s: string) {
  if ((s.match(/"/g)?.length ?? 0) % 2) throw new Error("닫는 큰따옴표를 입력하세요.");
  return s.match(/(?:[^\s"]+|"[^"]*")+/g) ?? [];
}

export function localPlan(question: string, previous?: Plan): Plan {
  const refine = /^(?:그\s*중(?:에서|에)?|여기서|결과에서)(?:\s+|$)/;
  const base = refine.test(question) ? previous : undefined;
  let content = base?.content ?? false;
  const filters: string[] = [];
  const terms: string[] = [];
  const words = tokens(question.replace(refine, "").replace(/(?:찾아\s*줘|보여\s*줘|찾기|검색해\s*줘)(?:요)?[.?! ]*$/u, ""));
  for (let i = 0; i < words.length; i++) {
    const part = words[i];
    if (part.includes(":") || part.startsWith("-")) {
      terms.push(part);
      continue;
    }
    const span = /^(?:지난|최근)(\d+)(시간|일|주|개월|달|년)(?:간|동안)?$/.exec(
      /^(지난|최근)$/.test(part) ? part + words[i + 1] : part,
    );
    if (span) {
      filters.push(`수정:${span[1]}${span[2]}`);
      if (part === "지난" || part === "최근") i++;
      if (/^(간|동안)$/.test(words[i + 1])) i++;
      continue;
    }
    const size = /^(\d+(?:\.\d+)?[KMGT]?B)(이상|미만)$/i.exec(
      /^(이상|미만)$/.test(words[i + 1]) ? part + words[i + 1] : part,
    );
    if (size) {
      filters.push(`크기:${size[2] === "이상" ? ">" : "<"}${size[1]}`);
      if (part === size[1]) i++;
      continue;
    }
    const word = part.replace(/(?:만|으로|로|을|를)$/, "");
    if (/^(본문|내용)(에서|에)?$/.test(word)) content = true;
    else if (content && /^(들어간|포함한|포함된|언급된)$/.test(part)) {
      const last = terms.at(-1);
      if (last && !last.includes(":") && !last.startsWith("-"))
        terms[terms.length - 1] = last.replace(/(?<=.)(이|가|을|를)$/, "");
    } else if (word === "오늘" || word === "어제") filters.push(`수정:${word}`);
    else if (Object.hasOwn(types, word.toLowerCase())) filters.push(`확장자:${types[word.toLowerCase()]}`);
    else if (word === "폴더") filters.push("종류:폴더");
    else if (part === "파일만" || part === "파일들만") filters.push("종류:파일");
    else if (!/^(파일|파일들|수정한|수정된|저장한|작성한|만든|최근|중에서)$/.test(word))
      terms.push(base ? part.replace(/만$/, "") : part);
  }
  const added = [...terms, ...filters];
  const replaced = new Set(added.map(group).filter(Boolean));
  const prior = tokens(base?.query ?? "").filter((t) => {
    if (added.includes("종류:파일") && /^(ext|확장자):/i.test(t)) return true;
    return !replaced.has(group(t));
  });
  const query = [...prior, ...added].join(" ").trim();
  if (content && ![...prior, ...terms].some((t) => !group(t) && !t.startsWith("-") && t !== '""'))
    throw new Error("본문에서 찾을 단어를 입력하세요.");
  if (!query) throw new Error("파일 이름이나 종류, 날짜를 알려 주세요.");
  return { query, content };
}
