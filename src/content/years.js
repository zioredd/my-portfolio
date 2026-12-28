// Months are counted from January 2020. `to: null` means still going.
const m = (y, month) => (y - 2020) * 12 + month - 1;

export const FIRST = m(2023, 1);
export const NOW = m(2026, 12);

// `doing` completes the sentence "In March 2025 I was ..."
export const YEARS = [
  { track: "software", name: "Space Science Society", from: m(2023, 5), to: m(2024, 2), doing: { en: "building web features at the Ethiopian Space Science Society", am: "በኢትዮጵያ ስፔስ ሳይንስ ሶሳይቲ የዌብ ሥራዎችን እገነባ" } },
  { track: "software", name: "Mella Marketing", from: m(2024, 6), to: m(2024, 11), doing: { en: "designing and building Mella Marketing's landing page", am: "የMella Marketingን ማረፊያ ገጽ እነድፍ እና እገነባ" } },
  { track: "software", name: "Aladia", from: m(2024, 8), to: m(2025, 1), doing: { en: "writing NestJS microservices for Aladia", am: "ለAladia የNestJS ማይክሮሰርቪሶችን እጽፍ" } },
  { track: "software", name: "Artopia", from: m(2025, 9), to: m(2026, 7), doing: { en: "building the Artopia marketplace", am: "የArtopiaን ገበያ እገነባ" } },
  { track: "software", name: "Zeytun", from: m(2025, 10), to: null, doing: { en: "running my own product, Zeytun", am: "የራሴን ምርት Zeytunን አካሂድ" } },
  { track: "software", name: "Baltena", from: m(2026, 11), to: m(2026, 11), doing: { en: "building the Baltena store", am: "የባልትናን ሱቅ እገነባ" } },
  { track: "software", name: "PayConfirm", from: m(2026, 11), to: null, doing: { en: "co-founding PayConfirm", am: "PayConfirmን በጋራ እመሠርት" } },
  { track: "ai", name: "A2SV", from: m(2023, 11), to: m(2024, 3), doing: { en: "training in algorithms at A2SV", am: "በA2SV በአልጎሪዝም እሠለጥን" } },
  { track: "ai", name: "iCog Labs, intern", from: m(2024, 4), to: m(2024, 9), doing: { en: "interning on symbolic AI at iCog Labs", am: "በiCog Labs በምልክታዊ AI ላይ እለማመድ" }, short: "iCog intern" },
  { track: "ai", name: "iCog Labs, engineer", from: m(2024, 9), to: m(2025, 11), doing: { en: "working as a machine learning engineer at iCog Labs", am: "በiCog Labs በማሽን ለርኒንግ መሐንዲስነት እሠራ" } },
  { track: "ai", name: "Revelo", from: m(2024, 9), to: m(2025, 6), doing: { en: "evaluating model output for Revelo", am: "ለRevelo የሞዴል ውጤቶችን እገመግም" } },
  { track: "ai", name: "Turing", from: m(2025, 2), to: m(2025, 8), doing: { en: "ranking model answers for Turing", am: "ለTuring የሞዴል መልሶችን ደረጃ እሰጥ" } },
  { track: "ai", name: "Shipd", from: m(2025, 6), to: null, doing: { en: "writing AI benchmarks for Shipd", am: "ለShipd የAI ፈተናዎችን እጽፍ" } },
  { track: "study", name: "BSc, Addis Ababa University", from: m(2020, 1), to: m(2025, 7), doing: { en: "studying biomedical engineering at Addis Ababa University", am: "በአዲስ አበባ ዩኒቨርሲቲ ባዮሜዲካል ምህንድስና እማር" } },
];

// Greedy packing: each job takes the first row with room for it.
export function pack(jobs) {
  const ends = [];
  return [...jobs]
    .sort((a, b) => a.from - b.from)
    .map((job) => {
      let row = ends.findIndex((end) => end < job.from);
      if (row < 0) row = ends.length;
      ends[row] = job.to ?? NOW;
      return { ...job, row };
    });
}

export const during = (month) => YEARS.filter((j) => j.from <= month && (j.to ?? NOW) >= month);
