// Loads question sets and topics from questions.xlsx (via SheetJS).
// Sets:            key | label | name | sheet | source | description
// Question sheets: id | topic | question | A | B | C | D | answer | explanation | note | details |
//                  next_question | next_A..next_D | next_answer | next_explanation   (optional harder follow-up)
// Topics:          key | name | icon | exam_count
(function () {
  "use strict";
  const FILE = "questions.xlsx";
  const LETTERS = ["A", "B", "C", "D"];
  const str = (v) => (v == null ? "" : String(v)).replace(/\r\n?/g, "\n").trim();

  window.loadQuestionBank = async function () {
    if (!window.XLSX) throw new Error("The spreadsheet reader (SheetJS) didn't load. Check your internet connection.");
    let res;
    try { res = await fetch(FILE, { cache: "no-cache" }); }
    catch (e) { throw new Error(`Couldn't read ${FILE}.`); }
    if (!res.ok) throw new Error(`Couldn't read ${FILE} (HTTP ${res.status}).`);
    const wb = window.XLSX.read(await res.arrayBuffer(), { type: "array" });
    const rows = (name) => {
      if (!wb.Sheets[name]) throw new Error(`The sheet "${name}" is missing from ${FILE}.`);
      return window.XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: "" });
    };
    const warn = (m) => console.warn(`[${FILE}]`, m);

    const topics = {};
    rows("Topics").forEach((r) => {
      if (str(r.key)) topics[str(r.key)] = { name: str(r.name), icon: str(r.icon), examCount: Number(r.exam_count) || 0 };
    });

    const sets = rows("Sets").filter((s) => str(s.key)).map((s) => {
      const key = str(s.key), seen = new Set(), questions = [];
      rows(str(s.sheet)).forEach((r, i) => {
        const where = `${str(s.sheet)} row ${i + 2}`;
        const id = Number(r.id), answer = str(r.answer).toUpperCase(), topic = str(r.topic);
        const choices = LETTERS.map((L) => str(r[L]));
        if (!str(r.question)) return;
        if (!id || seen.has(id)) return warn(`${where}: missing or repeated id. Skipped.`);
        if (choices.some((c) => !c)) return warn(`${where}: needs four choices. Skipped.`);
        if (!LETTERS.includes(answer)) return warn(`${where}: answer must be A, B, C or D. Skipped.`);
        if (!topics[topic]) return warn(`${where}: unknown topic "${topic}". Skipped.`);
        seen.add(id);
        const uid = `${key}-${id}`;
        let next = null; // harder follow-up question
        if (str(r.next_question)) {
          next = { uid: uid + "-next", stem: str(r.next_question), choices: LETTERS.map((L) => str(r["next_" + L])), answer: str(r.next_answer).toUpperCase(), explanation: str(r.next_explanation) };
          if (next.choices.some((c) => !c) || !LETTERS.includes(next.answer)) { warn(`${where}: incomplete follow-up question. Left out.`); next = null; }
        }
        questions.push({ uid, id, set: key, topic, stem: str(r.question), choices, answer, explanation: str(r.explanation), note: str(r.note), details: str(r.details), next });
      });
      return { key, label: str(s.label), name: str(s.name), source: str(s.source), description: str(s.description), questions };
    }).filter((s) => s.questions.length);
    if (!sets.length) throw new Error(`No questions found in ${FILE}.`);
    return { sets, topics };
  };
})();
