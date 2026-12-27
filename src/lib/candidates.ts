export type Candidate = {
  id: string;
  nameMy: string;
  nameEn: string;
  section: string;
  image: string;
};

export const candidates: Candidate[] = [
  { id: "01", nameMy: "အေးချိုမြဇင်", nameEn: "Ma AyeCho MyaZin", section: "C", image: "/candidates/01-aye-cho-mya-zin.jpg" },
  { id: "02", nameMy: "ဇူးဇူးစံ", nameEn: "Ma Zu Zu San", section: "B", image: "/candidates/02-zu-zu-san.jpg" },
  { id: "03", nameMy: "ဇွန်ဝတီ", nameEn: "Ma Zun Wady", section: "D", image: "/candidates/03-zun-wady.jpg" },
  { id: "04", nameMy: "သွန်းဆုစံ", nameEn: "Ma Thoon Hsu San", section: "C", image: "/candidates/04-thoon-hsu-san.jpg" },
  { id: "05", nameMy: "ချမ်းမြေ့သူ", nameEn: "Ma Chan Myae Thu", section: "D", image: "/candidates/05-chan-myae-thu.jpg" },
  { id: "06", nameMy: "အိမ့်မှူးသံစဉ်", nameEn: "Ma Eaint Hmue Thansin", section: "A", image: "/candidates/06-eaint-hmue-thansin.jpg" },
  { id: "07", nameMy: "နှင်းရွှေစင်ဝင်း", nameEn: "Ma Hnin Shwe Sin Win", section: "D", image: "/candidates/07-hnin-shwe-sin-win.jpg" },
  { id: "08", nameMy: "အေးချမ်းမြင့်မိုရ်", nameEn: "Ma Aye Chan Myint Moh", section: "C", image: "/candidates/08-aye-chan-myint-moh.jpg" },
  { id: "09", nameMy: "ဖြိုးပြည့်ပြည့်စံ", nameEn: "Ma Phyoe Pyae Pyae San", section: "B", image: "/candidates/09-phyoe-pyae-pyae-san.jpg" },
  { id: "10", nameMy: "လွေးချစ်စုလှိုင်ထွန်း", nameEn: "Ma Lway Chit SuHlaing Tun", section: "A", image: "/candidates/10-lway-chit-su-hlaing-tun.jpg" },
];

export function isCandidateId(value: unknown): value is string {
  return typeof value === "string" && candidates.some((candidate) => candidate.id === value);
}
