import {
  CHAT_ITEMS,
  FIGMA_MAKE,
  MIX_LABELS,
  RING_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
} from "../constants";
import type { AppState, FormState, Idea, Kit } from "../types";
import { cntKit, estIdea, num, numsIdea, reachCounts, rp } from "./helpers";

export function profileText(form: FormState): string {
  const r = reachCounts(form);
  const L: string[] = [];
  const add = (label: string, v: string) => {
    const clean = String(v ?? "").trim();
    if (clean) L.push(`- ${label}: ${clean}`);
  };
  L.push("[KEAHLIAN DAN MINAT]");
  add("Keahlian", form.skills);
  add("Orang sering minta tolong soal", form.help);
  add("Minat", form.interest);
  add("Alat yang dimiliki", form.tools);
  add("Sedang dipelajari", form.learning);

  L.push("", "[KEBUTUHAN / KERESAHAN DI SEKITAR]");
  add("Hal yang bikin jengkel minggu ini", form.annoy);
  add("Keluhan yang sering didengar", form.complaints);
  add("Dicari tapi tidak ketemu atau kemahalan", form.notfound);

  L.push("", "[NILAI EKONOMI / SIAPA YANG MEMBAYAR]");
  add("Paling mungkin bayar duluan", form.buyer);
  add("Alasan mereka mau bayar", form.buyerWhy);

  L.push("", "[ZONE OF INFLUENCE]");
  L.push(`- Lingkar 1, kenal langsung: ${r.c} kontak di HP`);
  L.push(
    `- Lingkar 2, komunitas: ${r.g} grup WhatsApp aktif${r.k ? `; lingkaran: ${form.circles.join(", ")}` : ""}`
  );
  add(
    "3 kelompok yang paling mudah dihubungi dan paling ingin dibantu",
    form.circleNote
  );
  L.push(
    `- Lingkar 3, follower: total ${r.f} (Instagram ${num(form.fIg)}, TikTok ${num(form.fTt)}, YouTube ${num(form.fYt)}, lainnya ${num(form.fOther)})`
  );

  L.push("", "[BATASAN]");
  add("Modal awal", form.budget);
  add("Waktu per minggu", form.hours);
  return L.join("\n");
}

export function ideaPrompt(form: FormState): string {
  return `Kamu mentor usaha yang membantu anak muda Indonesia mendapatkan pembeli pertama dari keahlian yang sudah mereka punya. Pakai pendekatan problem-first, IKIGAI (keahlian, minat, kebutuhan, nilai ekonomi), dan Million Dollar Weekend: jual dulu ke zone of influence (orang yang sudah kenal), validasi dengan uang sungguhan, baru bangun yang lebih besar.

${profileText(form)}

TUGAS: Tulis tepat 10 ide usaha yang paling layak diuji minggu ini.

JENIS ("kind"), pilih satu:
- "jasa": mengerjakan sesuatu untuk orang lain (desain, servis, les, admin, foto, dan sejenisnya).
- "produk": produk digital siap pakai (template, checklist, ebook tipis, preset, paket file, kelas rekaman).
- "aplikasi": aplikasi web atau HP sederhana, bot, kalkulator, atau tools yang bisa dibuat dengan no-code atau vibe coding.
Komposisi: ${MIX_LABELS[form.mix] || MIX_LABELS.campur}.

ATURAN:
- Setiap ide memakai keahlian atau alat yang SUDAH dimiliki dan menjawab keresahan yang disebut di data, bukan masalah umum.
- Bedakan pengguna ("user", yang memakai) dan pembayar ("buyer", yang memegang dompet). Boleh sama.
- Pembeli pertama datang dari lingkar terdekat. Isi "firstRing" dengan "kontak", "komunitas", atau "follower". Kalau follower di bawah 1.000, jangan bergantung pada konten viral.
- Versi pertama harus bisa ditawarkan dalam 48 jam. Untuk aplikasi, versi pertama boleh berupa layanan manual atau prototipe sederhana yang menunjukkan cara kerjanya.
- Modal dan waktu sesuai batasan. Harga dalam rupiah, wajar untuk pembeli di lingkaran tersebut. "priceNum" dan "costNum" = harga jual dan perkiraan biaya per unit dalam rupiah, berupa angka.
- "keyword" = 1-3 kata kunci untuk dicek di Google Trends.
- Dilarang: ide yang butuh izin khusus atau modal besar, angka penghasilan atau data pasar karangan, ide kembar beda nama, pembeli yang kabur.

SKOR 1-5 (5 paling baik): "mendesak" (seberapa mengganggu masalahnya), "cocok" (sesuai keahlian dan alat), "dekat" (pembayarnya ada di lingkaran pengguna), "hemat" (modal kecil), "cepat" (cepat dapat pembeli pertama).

Bahasa Indonesia santai tapi rapi, sapa pengguna dengan "kamu". Tiap field teks cukup 1 kalimat pendek.

FORMAT (dibaca mesin): JSON Lines, satu objek JSON per baris, tanpa teks lain, tanpa markdown, tanpa code fence, tanpa baris kosong. Urutkan dari yang paling layak.
{"type":"idea","no":1,"name":"Nama ide singkat","kind":"jasa","pitch":"Apa yang kamu bantu dan untuk siapa","user":"Yang memakai","buyer":"Yang membayar, spesifik","problem":"Keresahan yang diselesaikan","offer":"Apa persisnya yang dikerjakan atau diserahkan","price":"Rp35.000 per desain","priceNum":35000,"costNum":5000,"firstRing":"kontak","firstMove":"Langkah pertama yang bisa dilakukan hari ini","whyYou":"Kenapa kamu cocok mengerjakannya","cost":"Modal awal","keyword":"jasa desain menu","scores":{"mendesak":4,"cocok":5,"dekat":4,"hemat":5,"cepat":4}}
Baris terakhir:
{"type":"pick","no":1,"why":"Kenapa ide ini paling layak dicoba duluan","ladder":"Bagaimana ide ini bisa naik kelas, misalnya dari jasa ke produk digital lalu ke aplikasi"}
Mulai sekarang dengan baris ide pertama.`;
}

export function kitPrompt(idea: Idea, state: AppState): string {
  const n = numsIdea(idea, state);
  const A: string[] = [];
  if (n.price) A.push(`- Harga yang dipakai: ${rp(n.price)}`);
  if (n.price) {
    A.push(
      `- Biaya per unit: ${rp(n.cost)}; profit per unit ${rp(n.profit)}`
    );
  }
  if (n.need) {
    A.push(
      `- Target profit per bulan: ${rp(n.free)}; butuh ${n.need} pembeli per bulan`
    );
  }

  return `Kamu mentor usaha yang memandu pemula menjalankan validasi pra-jual: dalam 48 jam dapatkan 1 pesanan yang dibayar atau 3 booking dari orang yang dikenal. Like dan pujian tidak dihitung.

${profileText(state.form)}

IDE YANG DIUJI:
- Nama: ${idea.name}
- Jenis: ${TYPE_LABELS[idea.kind]}
- Ringkasan: ${idea.pitch || ""}
- Pengguna: ${idea.user || idea.buyer || ""}
- Pembayar: ${idea.buyer || ""}
- Keresahan: ${idea.problem || ""}
- Yang diserahkan: ${idea.offer || ""}
- Lingkar pertama: ${RING_LABELS[idea.firstRing]}
${A.length ? "\nANGKA DARI MODEL BISNIS 1 MENIT:\n" + A.join("\n") + "\n" : ""}
TUGAS: Susun kit pra-jual 48 jam yang langsung bisa dipakai. Semua isi harus spesifik untuk ide dan lingkaran di atas.
- gaps: 3 celah yang belum diisi kompetitor atau opsi umum, ditulis sebagai keunggulan ide ini.
- uvp: 1 kalimat UVP (maksimal 16 kata) yang membuat penawaran ini lebih praktis, lebih murah, atau lebih cepat dari opsi umum. angle: "praktis", "murah", atau "cepat". subline: 1-2 kalimat penjelas.
- guarantee: jaminan sederhana yang jujur dan sanggup dipenuhi.
- packages: 2-3 paket.${n.price ? ` Paket pertama memakai harga ${rp(n.price)}.` : ""} priceNum = harga dalam rupiah berupa angka.
- firstVersion: 4-6 langkah membuat MVP, versi paling simpel yang menyelesaikan 1 masalah, dalam 48 jam dengan alat gratis. tools: alat gratis yang dipakai.
- people: tepat 10 kandidat dari zone of influence pengguna, urut dari lingkar paling dekat. who = tipe orang yang spesifik (contoh: "Ketua kelas yang mengurus kaos angkatan"), from = kenal dari mana (teman, keluarga, tetangga, alumni, komunitas, dan sebagainya), why = kenapa mungkin butuh, ring = kontak | komunitas | follower.
- chat: pesan WhatsApp yang natural, pendek, dan tidak memaksa. Pakai [nama] untuk nama penerima. presell = pesan pra-jual personal: manfaat, harga, kuota yang jujur sesuai kapasitas (misalnya "minggu ini aku cuma ambil 5 orang"), sertakan [link Figma Make] supaya dia bisa melihat halaman penawaranmu, lalu akhiri dengan "Mau?". referral = PS yang meminta rekomendasi kenalan lain yang mungkin butuh. followup = menyapa lagi setelah 24 jam.
- objections: 3 keberatan yang paling mungkin muncul, masing-masing dengan jawaban yang jujur.
- caption: status WhatsApp atau Instagram 3-5 baris.
- proof: cara mengumpulkan bukti asli (screenshot pembayaran, foto hasil, testimoni) setelah pembeli pertama.
- next: kalau target tercapai apa langkah berikutnya; kalau belum, apa yang diubah (harga, frekuensi, segmen pembeli, atau penawarannya).
Dilarang: testimoni karangan, diskon atau batas waktu palsu, kuota palsu, janji hasil yang tidak pasti.

Balas HANYA satu objek JSON, tanpa code fence:
{"gaps":["","",""],"uvp":"","angle":"praktis","subline":"","guarantee":"","packages":[{"name":"","price":"Rp","priceNum":0,"includes":[""]}],"firstVersion":[""],"tools":[""],"people":[{"ring":"kontak","who":"","from":"","why":""}],"chat":{"presell":"","referral":"","followup":""},"objections":[{"q":"","a":""}],"caption":"","proof":"","next":""}`;
}

export function landingPrompt(k: Kit): string {
  const d = k.data || {};
  const i = k.idea;
  const pk = Array.isArray(d.packages) ? d.packages : [];
  const harga = pk.length
    ? pk
        .map(
          (p) =>
            `- ${p.name || "Paket"}: ${p.price || "[Rp…]"}${Array.isArray(p.includes) && p.includes.length ? ` (${p.includes.join(", ")})` : ""}`
        )
        .join("\n")
    : `- ${i.price || "[Rp…]"}`;
  const keunggulan =
    Array.isArray(d.gaps) && d.gaps.length
      ? d.gaps.map((g) => `- ${g}`).join("\n")
      : "- [keunggulan 1]\n- [keunggulan 2]\n- [keunggulan 3]";

  return `Buat landing page satu halaman yang sederhana, rapi, dan enak dibaca di HP, dalam Bahasa Indonesia, untuk "${i.name}". Target pembeli: ${i.buyer || "[siapa]"}.

Susun dari atas ke bawah:
1. Judul masalah (besar, di paling atas): ${i.problem || "[masalah pembeli]"}
2. Solusi: ${d.subline || i.offer || "[solusi yang kamu tawarkan]"}
3. Tiga keunggulan, dengan kalimat utama "${d.uvp || d.headline || "[UVP]"}":
${keunggulan}
4. Harga:
${harga}
5. Tombol besar "Pesan via WhatsApp" yang membuka https://wa.me/[62nomorWA]?text=Halo%2C%20saya%20mau%20pesan

Gaya: bersih, satu warna utama yang cerah, huruf besar dan jelas, satu tempat gambar contoh hasil di bagian atas.
Jangan menambahkan angka statistik, testimoni, logo klien, atau kontak lain selain nomor WhatsApp di atas.`;
}

export function researchMarketPrompt(i: Idea): string {
  return `Lakukan riset dengan mencari di internet, lalu laporkan hasilnya dalam Bahasa Indonesia.

Saya pemula yang ingin menjual "${i.name}" (${TYPE_LABELS[i.kind]}): ${i.pitch || ""}
Calon pembeli: ${i.buyer || "[siapa]"}. Lokasi saya: [kota atau kecamatan].

1. Ukuran pasar: kira-kira ada berapa calon pembeli seperti ini di [kota atau kecamatan]? Pakai data yang bisa dicek (BPS, pemerintah daerah, asosiasi, berita). Tulis cara menghitungnya langkah demi langkah dan beri rentang terendah–tertinggi, bukan satu angka pasti.
2. Harga pasaran: 5–10 penjual atau penyedia serupa (marketplace, Instagram, TikTok, Google Maps) beserta harganya.
3. Tren: apakah minat pada "${i.keyword || i.name}" naik atau turun (misalnya dari Google Trends).
4. Kesimpulan singkat: berapa pembeli yang realistis saya jangkau dulu dari orang yang sudah kenal saya.

Sertakan link sumber untuk setiap angka. Kalau datanya tidak ada, tulis "tidak ditemukan". Jangan mengarang angka.`;
}

export function researchCompetitorPrompt(k: Kit): string {
  const d = k.data || {};
  const i = k.idea;
  return `Lakukan riset dengan mencari di internet, lalu laporkan hasilnya dalam Bahasa Indonesia.

Saya akan menjual "${i.name}": ${i.pitch || ""}
Calon pembeli: ${i.buyer || "[siapa]"}. Lokasi saya: [kota atau kecamatan].

1. Temukan 5–10 kompetitor atau cara yang sekarang dipakai pembeli ini (penjual di marketplace, akun Instagram atau TikTok, jasa di Google Maps, atau cara gratis yang biasa dipakai). Untuk tiap kompetitor tulis nama, link, harga, dan apa yang ditawarkan.
2. Baca ulasan, komentar, dan keluhan pembeli mereka. Kutip keluhan yang paling sering muncul beserta link-nya.
3. Dari keluhan itu, simpulkan 3 celah yang belum diisi kompetitor.
4. Usulkan 1 kalimat UVP yang membuat penawaran saya lebih praktis, lebih murah, atau lebih cepat dari mereka.
${Array.isArray(d.gaps) && d.gaps.length ? "\nCelah awal yang perlu dicek benar atau tidaknya:\n" + d.gaps.map((g) => `- ${g}`).join("\n") + "\n" : ""}
Sertakan link sumber. Jangan mengarang kompetitor, harga, atau ulasan; tulis "tidak ditemukan" kalau memang tidak ada.`;
}

export function pitchItems(k: Kit, state: AppState): Array<[string, string, string]> {
  const i = k.idea;
  const n = numsIdea(i, state);
  const c = cntKit(k);
  const e = estIdea(i, state.kits);
  const payer =
    i.user &&
    String(i.user).trim().toLowerCase() !==
      String(i.buyer || "")
        .trim()
        .toLowerCase()
      ? `Pengguna: ${i.user}. Yang membayar: ${i.buyer}.`
      : `Yang membayar: ${i.buyer || "-"}.`;

  return [
    [
      "Masalah & siapa yang membayar",
      "30 dtk",
      (i.problem
        ? String(i.problem).trim().replace(/[.!?]?$/, ". ")
        : "") + payer,
    ],
    [
      "Demo versi pertama atau landing page",
      "1 mnt",
      "Tunjukkan langsung di layar, bukan cuma diceritakan.",
    ],
    [
      "Angka",
      "1 mnt",
      n.price
        ? `Harga ${rp(n.price)}, profit ${rp(n.profit)} per unit${n.need ? `, target ${n.need} pembeli per bulan.` : "."}`
        : e.price
          ? `Harga ${rp(e.price)}${e.cost !== null ? `, perkiraan untung ${rp(e.price - e.cost)} per pesanan (biaya masih tebakan).` : "."} Isi target bulanan di langkah Angka.`
          : "Sebutkan harga dan perkiraan untung per pesanan.",
    ],
    [
      "Bukti",
      "1 mnt",
      `Dari 10 kandidat: ${c.sent} sudah dikirimi pesan, ${c.book} booking, ${c.paid} dibayar.`,
    ],
    [
      "Rencana 48 jam ke depan",
      "30 dtk",
      c.todo
        ? `Kirim pesan pra-jual ke ${c.todo} kandidat yang belum dihubungi, sapa lagi yang belum membalas, minta rekomendasi kenalan.`
        : "Sapa lagi yang belum membalas dan minta rekomendasi kenalan baru.",
    ],
  ];
}

export function kitText(k: Kit, state: AppState): string {
  const d = k.data || {};
  const i = k.idea;
  const n = numsIdea(i, state);
  const L: string[] = [];

  L.push(
    `KIT PRA-JUAL 48 JAM · ${i.name}`,
    `${TYPE_LABELS[i.kind]} · dibuat ${k.created}`,
    "",
    "Target: 1 pesanan dibayar atau 3 booking dalam 48 jam.",
    ""
  );
  if (n.price) {
    L.push(
      "ANGKA",
      `Harga ${rp(n.price)} · profit/unit ${rp(n.profit)}${n.need ? ` · target ${n.need} pembeli/bulan` : ""}`,
      ""
    );
  }
  L.push(
    "1. UVP DAN CELAH PASAR",
    ...(d.gaps || []).map((g, x) => `${x + 1}. ${g}`),
    `UVP: ${d.uvp || d.headline || ""}`
  );
  if (d.subline) L.push(d.subline);
  if (d.guarantee) L.push(`Jaminan: ${d.guarantee}`);

  L.push(
    "",
    "2. PAKET DAN HARGA",
    ...(d.packages || []).map(
      (p) =>
        `- ${p.name || ""} (${p.price || ""}): ${(p.includes || []).join(", ")}`
    )
  );
  L.push(
    "",
    "3. MVP: VERSI PERTAMA",
    ...(d.firstVersion || []).map(
      (s, x) => `${k.done[x] ? "[x] " : "[ ] "}${s}`
    )
  );
  if (d.tools?.length) L.push(`Alat: ${d.tools.join(", ")}`);

  L.push("", `4. PROMPT FIGMA MAKE (${FIGMA_MAKE})`, landingPrompt(k));
  L.push(
    "",
    "5. 10 KANDIDAT",
    ...k.people.map(
      (p, x) =>
        `${x + 1}. ${p.name || "(nama)"} | ${p.who}${p.from ? ` | kenal dari ${p.from}` : ""}${p.why ? ` | ${p.why}` : ""} | ${STATUS_LABELS[Number(p.status) || 0]}`
    )
  );

  L.push("", "6. PESAN PRA-JUAL");
  CHAT_ITEMS.forEach(([key, t]) => {
    const val = d.chat?.[key];
    if (val) L.push(t, val, "");
  });

  if (d.objections?.length) {
    L.push("7. KALAU MEREKA RAGU");
    d.objections.forEach((o) =>
      L.push(`T: ${o?.q || ""}`, `J: ${o?.a || ""}`, "")
    );
  }
  if (d.caption) L.push("8. STATUS DAN CAPTION", d.caption, "");
  L.push(
    "9. KERANGKA PITCH 4 MENIT",
    ...pitchItems(k, state).map(([t, du, x], idx) => `${idx + 1}. ${t} (${du}): ${x}`),
    ""
  );
  L.push(
    "10. SETELAH 48 JAM",
    `Bukti: ${d.proof || ""}`,
    `Langkah berikutnya: ${d.next || ""}`,
    "",
    "Dibuat dengan Bengkel Ide · Krearive"
  );
  return L.join("\n");
}
