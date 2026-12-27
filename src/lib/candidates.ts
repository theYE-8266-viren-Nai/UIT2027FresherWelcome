export type Nominee = {
  id: string;
  nameMy: string;
  nameEn: string;
  section: string;
  image: string;
};

// Both titles use the same roster. IDs match the active King entries in Neon.
export const kingAndPrinceNominees: Nominee[] = [
  { id: "5", nameEn: "Mg Aung Kaung Myat", nameMy: "မောင်အောင်ကောင်းမြတ်", section: "D", image: "/candidates/king-05-aung-kaung-myat.jpg" },
  { id: "6", nameEn: "Mg Thu Rein Soe Myat", nameMy: "မောင်သူရိန်စိုးမြတ်", section: "D", image: "/candidates/king-06-thu-rein-soe-myat.jpg" },
  { id: "8", nameEn: "Mg Shinn Myat Kyaw Zin Min", nameMy: "မောင်သျှင်းမြတ်ကျော်ဇင်မင်း", section: "A", image: "/candidates/king-08-shinn-myat-kyaw-zin-min.jpg" },
  { id: "9", nameEn: "Mg Kaung Hein Sett", nameMy: "မောင်ကောင်းဟိန်းဆက်", section: "B", image: "/candidates/king-09-kaung-hein-sett.jpg" },
  { id: "10", nameEn: "Mg Aung Kaung Khant", nameMy: "မောင်အောင်ကောင်းခန့်", section: "B", image: "/candidates/king-10-aung-kaung-khant.jpg" },
  { id: "11", nameEn: "Mg Saw Lin Htet Kyaw", nameMy: "မောင်စောလင်းထက်ကျော်", section: "C", image: "/candidates/king-11-saw-lin-htet-kyaw.jpg" },
  { id: "12", nameEn: "Mg Sai Htet Thu", nameMy: "မောင်စိုင်းထက်သူ", section: "B", image: "/candidates/king-12-sai-htet-thu.jpg" },
  { id: "14", nameEn: "Mg Lwin Min Aung", nameMy: "မောင်လွင်မင်းအောင်", section: "D", image: "/candidates/king-14-lwin-min-aung.jpg" },
  { id: "15", nameEn: "Mg Thant Htoo Zaw", nameMy: "မောင်သန့်ထူးဇော်", section: "A", image: "/candidates/king-15-thant-htoo-zaw.jpg" },
  { id: "17", nameEn: "Mg Hlyan Htet Arkar", nameMy: "မောင်လျှမ်းထက်အာကာ", section: "D", image: "/candidates/king-17-hlyan-htet-arkar.jpg" },
  { id: "20", nameEn: "Mg Kaung Htet Kyaw", nameMy: "မောင်ကောင်းထက်ကျော်", section: "E", image: "/candidates/king-20-kaung-htet-kyaw.jpg" },
];

export const candidates: Nominee[] = [
  { id: "01", nameMy: "အေးချိုမြဇင်", nameEn: "Ma AyeCho MyaZin", section: "C", image: "/candidates/sheet-01-aye-cho-mya-zin.jpg" },
  { id: "02", nameMy: "ဇူးဇူးစံ", nameEn: "Ma Zu Zu San", section: "B", image: "/candidates/sheet-02-zu-zu-san.jpg" },
  { id: "03", nameMy: "ဇွန်ဝတီ", nameEn: "Ma Zun Wady", section: "D", image: "/candidates/sheet-03-zun-wady.jpg" },
  { id: "04", nameMy: "သွန်းဆုစံ", nameEn: "Ma Thoon Hsu San", section: "C", image: "/candidates/sheet-04-thoon-hsu-san.jpg" },
  { id: "05", nameMy: "ချမ်းမြေ့သူ", nameEn: "Ma Chan Myae Thu", section: "D", image: "/candidates/sheet-05-chan-myae-thu.jpg" },
  { id: "06", nameMy: "အိမ့်မှူးသံစဉ်", nameEn: "Ma Eaint Hmue Thansin", section: "A", image: "/candidates/sheet-06-eaint-hmue-thansin.jpg" },
  { id: "07", nameMy: "နှင်းရွှေစင်ဝင်း", nameEn: "Ma Hnin Shwe Sin Win", section: "D", image: "/candidates/sheet-07-hnin-shwe-sin-win.jpg" },
  { id: "08", nameMy: "အေးချမ်းမြင့်မိုရ်", nameEn: "Ma Aye Chan Myint Moh", section: "C", image: "/candidates/sheet-08-aye-chan-myint-moh.jpg" },
  { id: "09", nameMy: "ဖြိုးပြည့်ပြည့်စံ", nameEn: "Ma Phyoe Pyae Pyae San", section: "B", image: "/candidates/sheet-09-phyoe-pyae-pyae-san.jpg" },
  { id: "10", nameMy: "လွေးချစ်စုလှိုင်ထွန်း", nameEn: "Ma Lway Chit SuHlaing Tun", section: "A", image: "/candidates/sheet-10-lway-chit-su-hlaing-tun.jpg" },
];

export const ballotTitles = [
  { id: "queen", field: "queenCandidateId", pairedField: "princessCandidateId", name: "Queen", icon: "👑", nominees: candidates },
  { id: "princess", field: "princessCandidateId", pairedField: "queenCandidateId", name: "Princess", icon: "✨", nominees: candidates },
  { id: "king", field: "kingCandidateId", pairedField: "princeCandidateId", name: "King", icon: "👑", nominees: kingAndPrinceNominees },
  { id: "prince", field: "princeCandidateId", pairedField: "kingCandidateId", name: "Prince", icon: "✨", nominees: kingAndPrinceNominees },
] as const;

export type BallotField = (typeof ballotTitles)[number]["field"];

export function isCandidateId(value: unknown, nominees: readonly Nominee[]): value is string {
  return typeof value === "string" && nominees.some((nominee) => nominee.id === value);
}
