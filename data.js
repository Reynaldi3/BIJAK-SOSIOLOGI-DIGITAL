/**
 * data.js — Pusat Data Pembelajaran Bijak (Sosiologi SMA)
 * ---------------------------------------------------------------------------
 * Struktur hierarki dipisah berdasarkan jenjang kelas:
 *   window.BIJAK_DATA.classes = [ Kelas X, Kelas XI, Kelas XII ]
 * Di dalam setiap kelas terdapat array `subChapters` (Sub-bab) yang masing-masing
 * memuat langkah materi (`steps`), contoh nyata, diagram SVG, ringkasan, dan 5 soal kuis.
 */

window.BIJAK_DATA = {
  appName: "Bijak",
  subject: "Sosiologi",
  targetAudience: "Siswa SMA Kelas X, XI, dan XII",
  tagline: "Belajar sosiologi jadi dekat, seru, dan bermakna untuk kehidupan sehari-hari.",

  classes: [
    // =========================================================================
    // KELAS X — DASAR-DASAR SOSIOLOGI & INTERAKSI SOSIAL
    // =========================================================================
    {
      id: "kelas-x",
      grade: "Kelas X",
      title: "Dasar Sosiologi & Interaksi Sosial",
      shortDesc: "Memahami cara pandang ilmu sosiologi, syarat interaksi sosial, hingga peran nilai dan norma di masyarakat.",
      icon: "🧭",
      gradient: "linear-gradient(135deg, #1d63ed 0%, #3b82f6 100%)",
      subChapters: [
        {
          id: "x-1",
          code: "Sub-bab 1.1",
          title: "Mengenal Sosiologi sebagai Ilmu",
          shortDesc: "Pelajari pengertian sosiologi, objek kajian masyarakat, empat ciri ilmiah, dan manfaat mempelajarinya.",
          estimatedTime: "12 menit",
          taskTitle: "Observasi Mini Gejala Sosial di Sekolah",
          taskPrompt: "Amati satu kebiasaan sosial siswa di sekolahmu (misal budaya antre kantin atau belajar kelompok), jelaskan dengan 4 ciri sosiologi (empiris, teoritis, kumulatif, non-etis), lalu kirim dalam format PDF (1–2 halaman).",
          steps: [
            {
              id: "x1-s1",
              title: "Apa Itu Sosiologi dan Objek Kajiannya?",
              paragraphs: [
                "Pernahkah kamu bertanya mengapa tren gaya bicara, kebiasaan nongkrong di kafe, atau aturan berpakaian di sekolah bisa memengaruhi perilaku banyak siswa? Pertanyaan seperti itulah yang menjadi pintu masuk ilmu sosiologi.",
                "Secara sederhana, sosiologi adalah ilmu yang mempelajari masyarakat, hubungan timbal balik antarmanusia, serta pola perilaku yang terbentuk dari kehidupan bersama. Objek kajian utama sosiologi adalah masyarakat dan seluruh gejala sosial yang muncul di dalamnya."
              ],
              bullets: [
                "<strong>Fokus pada hubungan sosial:</strong> bukan hanya melihat satu orang, melainkan bagaimana orang saling memengaruhi dalam kelompok.",
                "<strong>Melihat pola berulang:</strong> misalnya kebiasaan gotong royong, tren media sosial, atau pembagian peran di kelas.",
                "<strong>Membantu berpikir kritis:</strong> masalah pribadi sering berkaitan erat dengan kondisi sosial di sekitar kita."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Ketika banyak pelajar lebih memilih belajar kelompok di kedai kopi daripada di perpustakaan, sosiolog meneliti pola kebutuhan ruang sosial, gaya hidup remaja, dan pengaruh lingkungan terhadap cara belajar."
              }
            },
            {
              id: "x1-s2",
              title: "Empat Ciri Sosiologi sebagai Ilmu Pengetahuan",
              paragraphs: [
                "Sosiologi bukan sekadar pendapat pribadi atau gosip tentang masyarakat. Sebagai ilmu pengetahuan modern, sosiologi memiliki empat ciri utama yang menjaganya tetap objektif:"
              ],
              bullets: [
                "<strong>Empiris:</strong> disusun berdasarkan hasil pengamatan nyata (observasi, wawancara, survei) di lapangan, bukan karangan.",
                "<strong>Teoritis:</strong> berusaha menyusun kesimpulan umum (teori) dari temuan sosial untuk menjelaskan hubungan sebab-akibat.",
                "<strong>Kumulatif:</strong> teori sosiologi dibangun di atas teori yang sudah ada, lalu diperbaiki, diperluas, dan disempurnakan sesuai perkembangan zaman.",
                "<strong>Non-etis:</strong> sosiologi tidak menghakimi suatu fakta sosial sebagai 'baik' atau 'buruk', melainkan menjelaskan mengapa fakta itu terjadi."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Saat meneliti perilaku penumpang yang menyerobot antrean bus, sosiolog tidak melabeli mereka 'jahat' (non-etis), melainkan mengamati faktor kepadatan jam sibuk dan kurangnya rambu antrean (empiris)."
              },
              diagramTitle: "Empat Pilar Ciri Ilmu Sosiologi",
              diagramCaption: "Keempat ciri ini memastikan analisis sosiologi selalu berdasar fakta nyata dan tidak menghakimi.",
              diagramSvg: `
                <svg viewBox="0 0 640 220" class="diagram-svg" role="img" aria-label="Diagram empat ciri ilmu sosiologi: Empiris, Teoritis, Kumulatif, Non-etis">
                  <rect x="4" y="4" width="632" height="212" rx="18" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="2"/>
                  <rect x="210" y="20" width="220" height="44" rx="12" fill="#0F2952"/>
                  <text x="320" y="47" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF">4 CIRI ILMU SOSIOLOGI</text>

                  <rect x="24" y="88" width="136" height="106" rx="14" fill="#FFFFFF" stroke="#1D63ED" stroke-width="2.5"/>
                  <text x="92" y="116" text-anchor="middle" font-size="14" font-weight="800" fill="#1D63ED">Empiris</text>
                  <text x="92" y="140" text-anchor="middle" font-size="11.5" fill="#475569">Berdasarkan</text>
                  <text x="92" y="157" text-anchor="middle" font-size="11.5" fill="#475569">observasi nyata</text>

                  <rect x="176" y="88" width="136" height="106" rx="14" fill="#FFFFFF" stroke="#0EA5E9" stroke-width="2.5"/>
                  <text x="244" y="116" text-anchor="middle" font-size="14" font-weight="800" fill="#0284C7">Teoritis</text>
                  <text x="244" y="140" text-anchor="middle" font-size="11.5" fill="#475569">Menyusun abstraksi</text>
                  <text x="244" y="157" text-anchor="middle" font-size="11.5" fill="#475569">sebab-akibat</text>

                  <rect x="328" y="88" width="136" height="106" rx="14" fill="#FFFFFF" stroke="#F97316" stroke-width="2.5"/>
                  <text x="396" y="116" text-anchor="middle" font-size="14" font-weight="800" fill="#EA580C">Kumulatif</text>
                  <text x="396" y="140" text-anchor="middle" font-size="11.5" fill="#475569">Memperbaiki teori</text>
                  <text x="396" y="157" text-anchor="middle" font-size="11.5" fill="#475569">yang sudah ada</text>

                  <rect x="480" y="88" width="136" height="106" rx="14" fill="#FFFFFF" stroke="#16A34A" stroke-width="2.5"/>
                  <text x="548" y="116" text-anchor="middle" font-size="14" font-weight="800" fill="#15803D">Non-etis</text>
                  <text x="548" y="140" text-anchor="middle" font-size="11.5" fill="#475569">Menjelaskan fakta,</text>
                  <text x="548" y="157" text-anchor="middle" font-size="11.5" fill="#475569">bukan menghakimi</text>
                </svg>
              `
            },
            {
              id: "x1-s3",
              title: "Manfaat Belajar Sosiologi bagi Pelajar SMA",
              paragraphs: [
                "Mengapa siswa SMA perlu belajar sosiologi? Karena hampir setiap profesi dan keputusan hidup menuntut kemampuan memahami manusia serta lingkungan sosialnya.",
                "Berikut beberapa peran praktis sosiologi dalam kehidupan sehari-hari:"
              ],
              bullets: [
                "<strong>Perencanaan sosial:</strong> membantu pemerintah atau sekolah merancang program yang tepat sasaran (misalnya program anti-perundungan).",
                "<strong>Pemecahan masalah sosial:</strong> menelusuri akar masalah kemiskinan, kenakalan remaja, atau hoaks agar solusinya tepat.",
                "<strong>Menumbuhkan empati & toleransi:</strong> memahami bahwa setiap kelompok memiliki latar belakang budaya dan kondisi berbeda."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Pengurus OSIS yang melakukan survei singkat sebelum menentukan acara pensi sedang mempraktikkan pendekatan empiris sosiologi agar kegiatan sesuai kebutuhan seluruh siswa."
              }
            }
          ],
          summary: [
            "Sosiologi mempelajari masyarakat, hubungan sosial, dan pola perilaku manusia dalam hidup bersama.",
            "Empat ciri ilmiah sosiologi adalah empiris, teoritis, kumulatif, dan non-etis.",
            "Belajar sosiologi membantu kita berpikir kritis, berempati pada keberagaman, dan ikut merancang solusi masalah sosial."
          ],
          quiz: [
            {
              question: "Objek kajian utama dalam ilmu sosiologi adalah...",
              options: [
                "Struktur batuan dan lapisan bumi",
                "Masyarakat dan hubungan antarmanusia",
                "Reaksi kimia dalam tubuh manusia",
                "Perhitungan laba rugi perusahaan"
              ],
              correctIndex: 1,
              explanation: "Sosiologi memusatkan perhatian pada masyarakat, interaksi sosial, dan pola kehidupan bersama manusia."
            },
            {
              question: "Seorang peneliti mengamati perilaku antre di halte bus tanpa menilai penumpang yang menyerobot sebagai 'orang jahat', melainkan mencari penyebabnya. Ini menunjukkan ciri...",
              options: ["Empiris", "Kumulatif", "Non-etis", "Spekulatif"],
              correctIndex: 2,
              explanation: "Ciri non-etis berarti sosiologi tidak menilai baik atau buruk suatu fenomena, melainkan menjelaskan alasan terjadinya secara objektif."
            },
            {
              question: "Teori tentang komunikasi digital masa kini dikembangkan dengan menyempurnakan teori komunikasi tatap muka terdahulu. Hal ini mencerminkan ciri sosiologi yaitu...",
              options: ["Kumulatif", "Non-etis", "Statis", "Individualistis"],
              correctIndex: 0,
              explanation: "Kumulatif berarti teori sosiologi dibentuk di atas teori lama untuk diperbaiki, diperluas, dan disesuaikan dengan realitas baru."
            },
            {
              question: "Sosiologi disebut bersifat empiris karena...",
              options: [
                "Hanya mengandalkan cerita turun-temurun",
                "Disusun berdasarkan hasil pengamatan nyata di masyarakat",
                "Selalu memprediksi masa depan tanpa data",
                "Hanya berlaku di lingkungan sekolah"
              ],
              correctIndex: 1,
              explanation: "Empiris artinya pengetahuan sosiologi lahir dari observasi dan data nyata di lapangan, bukan spekulasi."
            },
            {
              question: "Manfaat langsung mempelajari sosiologi bagi pelajar di lingkungan sekolah yang majemuk adalah...",
              options: [
                "Menghindari kerja sama dengan teman berbeda latar belakang",
                "Menumbuhkan sikap empati, toleransi, dan kepekaan terhadap masalah sosial",
                "Membatasi pergaulan hanya pada satu geng saja",
                "Menghafal angka statistik tanpa memahami maknanya"
              ],
              correctIndex: 1,
              explanation: "Sosiologi melatih kita memahami keragaman latar belakang orang lain sehingga tercipta sikap saling menghargai dan peka terhadap situasi sosial."
            }
          ]
        },
        {
          id: "x-2",
          code: "Sub-bab 1.2",
          title: "Interaksi Sosial, Nilai, dan Norma",
          shortDesc: "Kenali syarat interaksi sosial, bentuk asosiatif vs disosiatif, serta fungsi nilai dan norma.",
          estimatedTime: "15 menit",
          taskTitle: "Analisis Kasus Interaksi Sosial & Norma",
          taskPrompt: "Tuliskan masing-masing 1 contoh interaksi asosiatif dan disosiatif yang pernah kamu lihat di lingkungan sekitar, beserta norma yang mengaturnya. Simpan sebagai PDF dan unggah di sini.",
          steps: [
            {
              id: "x2-s1",
              title: "Dua Syarat Terjadinya Interaksi Sosial",
              paragraphs: [
                "Interaksi sosial adalah hubungan timbal balik yang saling memengaruhi antara individu dengan individu, individu dengan kelompok, maupun kelompok dengan kelompok.",
                "Menurut Soerjono Soekanto, sebuah kejadian baru disebut interaksi sosial jika memenuhi dua syarat wajib:"
              ],
              bullets: [
                "<strong>Kontak Sosial:</strong> pertemuan sosial antar pihak, baik secara langsung (tatap muka) maupun tidak langsung melalui media (chat, panggilan video).",
                "<strong>Komunikasi:</strong> penyampaian pesan dan pemberian tafsiran atas pesan tersebut sehingga muncul reaksi timbal balik."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Saat kamu mengirim pesan menanyakan jadwal piket kelas (kontak sosial tidak langsung) lalu temanmu membalas dengan daftar nama petugas piket (komunikasi), interaksi sosial telah berlangsung."
              },
              diagramTitle: "Diagram Syarat & Arah Interaksi Sosial",
              diagramCaption: "Kontak sosial dan komunikasi harus hadir bersama agar interaksi sosial tercipta.",
              diagramSvg: `
                <svg viewBox="0 0 640 230" class="diagram-svg" role="img" aria-label="Diagram syarat interaksi sosial">
                  <rect x="4" y="4" width="632" height="222" rx="18" fill="#F8FAFC" stroke="#BFDBFE" stroke-width="2"/>
                  <rect x="26" y="30" width="172" height="76" rx="14" fill="#FFFFFF" stroke="#1D63ED" stroke-width="2.5"/>
                  <text x="112" y="60" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0F2952">1. Kontak Sosial</text>
                  <text x="112" y="82" text-anchor="middle" font-size="12" fill="#475569">Langsung / Media</text>

                  <rect x="26" y="124" width="172" height="76" rx="14" fill="#FFFFFF" stroke="#F97316" stroke-width="2.5"/>
                  <text x="112" y="154" text-anchor="middle" font-size="14.5" font-weight="800" fill="#9A3412">2. Komunikasi</text>
                  <text x="112" y="176" text-anchor="middle" font-size="12" fill="#475569">Pesan &amp; Tafsiran</text>

                  <path d="M198 68 L272 110" stroke="#1D63ED" stroke-width="3" fill="none"/>
                  <path d="M198 162 L272 120" stroke="#F97316" stroke-width="3" fill="none"/>
                  <circle cx="282" cy="115" r="18" fill="#0F2952"/>
                  <text x="282" y="120" text-anchor="middle" font-size="16" font-weight="800" fill="#FFFFFF">+</text>
                  <path d="M300 115 L354 115" stroke="#0F2952" stroke-width="3"/>
                  <polygon points="354,108 368,115 354,122" fill="#0F2952"/>

                  <rect x="372" y="36" width="240" height="158" rx="16" fill="#1D63ED"/>
                  <text x="492" y="70" text-anchor="middle" font-size="15.5" font-weight="800" fill="#FFFFFF">INTERAKSI SOSIAL</text>
                  <rect x="392" y="88" width="200" height="26" rx="8" fill="#EFF6FF"/>
                  <text x="492" y="105" text-anchor="middle" font-size="12" font-weight="700" fill="#0F2952">• Individu ↔ Individu</text>
                  <rect x="392" y="120" width="200" height="26" rx="8" fill="#EFF6FF"/>
                  <text x="492" y="137" text-anchor="middle" font-size="12" font-weight="700" fill="#0F2952">• Individu ↔ Kelompok</text>
                  <rect x="392" y="152" width="200" height="26" rx="8" fill="#EFF6FF"/>
                  <text x="492" y="169" text-anchor="middle" font-size="12" font-weight="700" fill="#0F2952">• Kelompok ↔ Kelompok</text>
                </svg>
              `
            },
            {
              id: "x2-s2",
              title: "Bentuk Interaksi Asosiatif & Disosiatif",
              paragraphs: [
                "Interaksi sosial dapat mengarah pada persatuan (asosiatif) maupun pada persaingan dan pertentangan (disosiatif):"
              ],
              bullets: [
                "<strong>Asosiatif (Mempersatukan):</strong> Kerja sama (gotong royong), Akomodasi (meredakan konflik lewat mediasi/kompromi), Asimilasi (peleburan budaya hingga ciri lama memudar), dan Akulturasi (perpaduan budaya tanpa menghilangkan jati diri asli).",
                "<strong>Disosiatif (Pertentangan):</strong> Persaingan sportif (lomba cerdas cermat), Kontravensi (penolakan tersembunyi lewat sindiran/rumor), dan Konflik (benturan keras disertai ancaman atau kekerasan)."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Masjid Menara Kudus yang memadukan menara bergaya Hindu-Jawa dengan fungsi masjid adalah contoh akulturasi; sedangkan dua kelas yang bersaing sehat meraih piala kebersihan adalah contoh kompetisi sportif."
              }
            },
            {
              id: "x2-s3",
              title: "Nilai dan Norma sebagai Pengatur Interaksi",
              paragraphs: [
                "Agar interaksi sosial berjalan tertib dan tidak saling merugikan, masyarakat memiliki nilai sosial dan norma sosial.",
                "Nilai adalah segala sesuatu yang dianggap baik, pantas, dan berharga oleh masyarakat (seperti kejujuran dan sopan santun), sedangkan norma adalah aturan nyata disertai sanksi agar nilai tersebut dijalankan."
              ],
              bullets: [
                "<strong>Cara (Usage):</strong> aturan paling ringan, misalnya etika makan tidak mengecap (sanksi berupa teguran atau pandangan heran).",
                "<strong>Kebiasaan (Folkways):</strong> perilaku berulang yang dianggap baik, seperti mengucapkan salam saat bertemu guru.",
                "<strong>Tata Kelakuan (Mores):</strong> norma pengawas moral yang lebih kuat, misalnya larangan menyontek atau mencuri.",
                "<strong>Hukum (Laws):</strong> aturan tertulis resmi dari negara dengan sanksi tegas, seperti aturan memakai helm di jalan raya."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Nilai 'menghargai kejujuran' diwujudkan di sekolah melalui norma tata tertib ujian yang melarang menyontek beserta sanksinya."
              }
            }
          ],
          summary: [
            "Interaksi sosial membutuhkan dua syarat: kontak sosial dan komunikasi.",
            "Interaksi asosiatif mencakup kerja sama, akomodasi, asimilasi, dan akulturasi; interaksi disosiatif mencakup persaingan, kontravensi, dan konflik.",
            "Nilai sosial adalah ukuran baik/pantas, sedangkan norma sosial (cara, kebiasaan, tata kelakuan, hukum) adalah aturan pelaksanaannya."
          ],
          quiz: [
            {
              question: "Manakah peristiwa berikut yang sudah memenuhi kedua syarat terjadinya interaksi sosial?",
              options: [
                "Sinta mendengarkan lagu lewat earphone di angkutan umum.",
                "Andi mengirim chat menanyakan tugas kelompok, lalu Budi membalas jadwal diskusi.",
                "Rina melambaikan tangan dari seberang jalan, tetapi temannya tidak melihat.",
                "Dika membaca poster lomba di mading sekolah lalu langsung pulang."
              ],
              correctIndex: 1,
              explanation: "Pesan Andi (kontak sosial melalui media) dan balasan Budi (komunikasi timbal balik) memenuhi kedua syarat interaksi sosial."
            },
            {
              question: "Perpaduan dua kebudayaan yang menghasilkan bentuk budaya baru tanpa menghilangkan ciri khas budaya aslinya disebut...",
              options: ["Asimilasi", "Kontravensi", "Akulturasi", "Persaingan"],
              correctIndex: 2,
              explanation: "Akulturasi memadukan unsur budaya baru dan budaya asli secara harmonis tanpa menghapus identitas asalnya."
            },
            {
              question: "Sikap menolak keputusan rapat OSIS secara diam-diam dengan menyebar desas-desus di belakang layar termasuk bentuk interaksi disosiatif yaitu...",
              options: ["Persaingan", "Kontravensi", "Akomodasi", "Kerja sama"],
              correctIndex: 1,
              explanation: "Kontravensi adalah perasaan tidak suka atau penolakan yang masih tersembunyi, seperti hasutan, rumor, atau sindiran."
            },
            {
              question: "Mengucapkan salam dan mencium tangan orang tua sebelum berangkat sekolah merupakan contoh tingkatan norma...",
              options: ["Hukum (Laws)", "Kebiasaan (Folkways)", "Cara (Usage)", "Tata kelakuan tertulis"],
              correctIndex: 1,
              explanation: "Kebiasaan (folkways) adalah perbuatan yang dilakukan berulang-ulang dalam bentuk yang sama karena dinilai baik oleh masyarakat."
            },
            {
              question: "Perbedaan utama antara nilai sosial dan norma sosial adalah...",
              options: [
                "Nilai bersifat abstrak tentang apa yang dianggap baik, sedangkan norma adalah aturan nyata beserta sanksinya.",
                "Nilai memiliki sanksi penjara, sedangkan norma tidak memiliki sanksi.",
                "Nilai hanya berlaku di desa, sedangkan norma hanya berlaku di kota.",
                "Nilai dibuat oleh polisi, sedangkan norma dibuat oleh siswa."
              ],
              correctIndex: 0,
              explanation: "Nilai merupakan pedoman ideal yang bersifat abstrak, sedangkan norma menjabarkannya menjadi aturan perilaku konkret lengkap dengan sanksi."
            }
          ]
        }
      ]
    },

    // =========================================================================
    // KELAS XI — KELOMPOK SOSIAL, KONFLIK & INTEGRASI
    // =========================================================================
    {
      id: "kelas-xi",
      grade: "Kelas XI",
      title: "Kelompok, Konflik & Integrasi Sosial",
      shortDesc: "Mengenal pembentukan kelompok sosial di masyarakat serta cara mengelola konflik menuju integrasi yang harmonis.",
      icon: "👥",
      gradient: "linear-gradient(135deg, #ea580c 0%, #f97316 100%)",
      subChapters: [
        {
          id: "xi-1",
          code: "Sub-bab 2.1",
          title: "Kelompok Sosial dan Dinamika Masyarakat",
          shortDesc: "Pahami syarat kelompok sosial, paguyuban vs patembayan, primer vs sekunder, dan dinamika kelompok.",
          estimatedTime: "15 menit",
          taskTitle: "Pemetaan Kelompok Sosial di Sekitarmu",
          taskPrompt: "Buatlah tabel perbandingan 2 kelompok paguyuban dan 2 kelompok patembayan yang ada di kota/daerahmu, lengkap dengan ciri ikatannya dalam format PDF.",
          steps: [
            {
              id: "xi1-s1",
              title: "Pengertian dan Syarat Kelompok Sosial",
              paragraphs: [
                "Kumpulan orang yang kebetulan berdiri di halte bus bukanlah kelompok sosial, melainkan kerumunan sementara. Kelompok sosial adalah himpunan manusia yang hidup bersama secara teratur karena adanya hubungan timbal balik dan kesadaran saling memiliki.",
                "Menurut Soerjono Soekanto, suatu himpunan disebut kelompok sosial bila memenuhi syarat berikut:"
              ],
              bullets: [
                "<strong>Kesadaran anggota:</strong> setiap orang sadar dirinya menjadi bagian dari kelompok itu.",
                "<strong>Hubungan timbal balik:</strong> ada interaksi rutin antaranggota.",
                "<strong>Faktor pengikat:</strong> kesamaan tujuan, nasib, nilai, atau kepentingan.",
                "<strong>Struktur dan norma:</strong> ada pembagian peran dan aturan bersama."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Anggota ekstrakurikuler PMR di sekolah memiliki jadwal latihan rutin, pembagian tugas ketua-sekretaris, dan tujuan kemanusiaan yang sama—itulah kelompok sosial."
              }
            },
            {
              id: "xi1-s2",
              title: "Paguyuban (Gemeinschaft) vs Patembayan (Gesellschaft)",
              paragraphs: [
                "Ferdinand Tonnies membedakan kelompok sosial teratur ke dalam dua tipe besar berdasarkan sifat ikatan antaranggota:"
              ],
              bullets: [
                "<strong>Paguyuban (Gemeinschaft):</strong> ikatan batin yang murni, hangat, alami, dan bertahan lama (contoh: keluarga besar, warga desa, paguyuban perantau).",
                "<strong>Patembayan (Gesellschaft):</strong> ikatan lahiriah yang rasional, formal, berjangka terbatas, dan berorientasi kontrak atau tujuan kerja (contoh: perusahaan, serikat buruh)."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Silaturahmi keluarga besar saat Lebaran mencerminkan paguyuban, sedangkan hubungan kerja antarkaryawan di sebuah startup teknologi mencerminkan patembayan."
              },
              diagramTitle: "Perbandingan Paguyuban vs Patembayan",
              diagramCaption: "Kedekatan emosional menandai paguyuban, sedangkan tujuan rasional menandai patembayan.",
              diagramSvg: `
                <svg viewBox="0 0 640 235" class="diagram-svg" role="img" aria-label="Diagram perbandingan Paguyuban dan Patembayan">
                  <rect x="4" y="4" width="632" height="227" rx="18" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
                  <rect x="24" y="22" width="276" height="190" rx="16" fill="#EFF6FF" stroke="#1D63ED" stroke-width="2.5"/>
                  <rect x="24" y="22" width="276" height="42" rx="14" fill="#1D63ED"/>
                  <text x="162" y="48" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">PAGUYUBAN (Gemeinschaft)</text>
                  <text x="44" y="88" font-size="12.5" font-weight="600" fill="#0F2952">• Ikatan batin kuat &amp; alami</text>
                  <text x="44" y="114" font-size="12.5" font-weight="600" fill="#0F2952">• Hubungan personal &amp; akrab</text>
                  <text x="44" y="140" font-size="12.5" font-weight="600" fill="#0F2952">• Cenderung kekal / lama</text>
                  <rect x="42" y="158" width="240" height="36" rx="10" fill="#FFFFFF" stroke="#BFDBFE"/>
                  <text x="162" y="181" text-anchor="middle" font-size="12" font-weight="700" fill="#1D63ED">Contoh: Keluarga, Kerabat, RT</text>

                  <circle cx="320" cy="117" r="20" fill="#0F2952"/>
                  <text x="320" y="122" text-anchor="middle" font-size="13" font-weight="800" fill="#FFFFFF">VS</text>

                  <rect x="340" y="22" width="276" height="190" rx="16" fill="#FFF7ED" stroke="#F97316" stroke-width="2.5"/>
                  <rect x="340" y="22" width="276" height="42" rx="14" fill="#F97316"/>
                  <text x="478" y="48" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">PATEMBAYAN (Gesellschaft)</text>
                  <text x="360" y="88" font-size="12.5" font-weight="600" fill="#7C2D12">• Ikatan rasional &amp; formal</text>
                  <text x="360" y="114" font-size="12.5" font-weight="600" fill="#7C2D12">• Berbasis kontrak / target</text>
                  <text x="360" y="140" font-size="12.5" font-weight="600" fill="#7C2D12">• Jangka waktu terbatas</text>
                  <rect x="358" y="158" width="240" height="36" rx="10" fill="#FFFFFF" stroke="#FED7AA"/>
                  <text x="478" y="181" text-anchor="middle" font-size="12" font-weight="700" fill="#EA580C">Contoh: Perusahaan, Serikat Kerja</text>
                </svg>
              `
            },
            {
              id: "xi1-s3",
              title: "Kelompok Primer–Sekunder & Dinamika Kelompok",
              paragraphs: [
                "Berdasarkan keakrabannya, Charles H. Cooley membagi kelompok menjadi kelompok primer (kecil, akrab, emosional seperti keluarga inti dan sahabat) serta kelompok sekunder (besar, formal, berorientasi tugas seperti organisasi profesi).",
                "Selain itu, ada rasa kepemilikan 'kami' (in-group) dan 'mereka' (out-group). Kelompok sosial terus mengalami dinamika—berubah, beradaptasi, dan berganti peran seiring perkembangan zaman."
              ],
              bullets: [
                "<strong>Kelompok Primer:</strong> tatap muka intensif dan penuh kehangatan.",
                "<strong>Kelompok Sekunder:</strong> hubungan impersonal dan diatur anggaran dasar/aturan resmi.",
                "<strong>Sikap Bijak In-Group:</strong> kompak membela kelompok sendiri boleh, tetapi jangan merendahkan kelompok lain (out-group)."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Saat turnamen futsal antarkelas, semangat mendukung kelasmu (in-group) tetap harus dijaga secara sportif agar tidak memicu permusuhan dengan kelas lain (out-group)."
              }
            }
          ],
          summary: [
            "Kelompok sosial membutuhkan kesadaran anggota, interaksi timbal balik, faktor pengikat, dan aturan bersama.",
            "Paguyuban berdasar ikatan batin alami, sedangkan patembayan berdasar ikatan formal dan tujuan rasional.",
            "Kelompok primer berciri akrab dan kecil; kelompok sekunder berciri formal dan besar; dan kelompok terus berdinamika."
          ],
          quiz: [
            {
              question: "Orang-orang yang berteduh bersama di depan toko saat hujan deras lalu bubar ketika hujan reda tidak disebut kelompok sosial karena...",
              options: [
                "Jumlah orangnya terlalu sedikit",
                "Tidak ada interaksi berkelanjutan, kesadaran bersama, dan struktur aturan",
                "Mereka tidak mengenakan seragam",
                "Tidak ada orang dewasa di sana"
              ],
              correctIndex: 1,
              explanation: "Mereka hanyalah kerumunan sementara yang tidak memiliki interaksi rutin, faktor pengikat jangka panjang, maupun struktur aturan."
            },
            {
              question: "Paguyuban perantau asal Minangkabau di Jakarta yang saling membantu karena ikatan batin sedaerah termasuk contoh...",
              options: ["Patembayan", "Paguyuban", "Kelompok sekunder formal", "Kerumunan"],
              correctIndex: 1,
              explanation: "Paguyuban (Gemeinschaft) terbentuk atas dasar ikatan batin, kekerabatan, atau kesamaan tempat asal yang hangat."
            },
            {
              question: "Manakah pasangan contoh kelompok primer dan kelompok sekunder yang paling tepat?",
              options: [
                "Primer: keluarga inti; Sekunder: serikat pekerja pabrik",
                "Primer: perusahaan multinasional; Sekunder: sahabat karib",
                "Primer: penumpang kereta api; Sekunder: saudara kandung",
                "Primer: anggota parlemen; Sekunder: teman sebangku"
              ],
              correctIndex: 0,
              explanation: "Keluarga inti merupakan kelompok primer yang intim dan kecil, sedangkan serikat pekerja merupakan kelompok sekunder yang formal dan besar."
            },
            {
              question: "Fanatisme berlebihan yang memandang kelompok sendiri paling hebat dan merendahkan kelompok lain adalah dampak negatif dari perbedaan...",
              options: ["Paguyuban dan patembayan", "In-group dan out-group", "Primer dan primer", "Kontak dan komunikasi"],
              correctIndex: 1,
              explanation: "Pembagian 'kami' (in-group) dan 'mereka' (out-group) yang tidak dikelola bijak dapat menimbulkan prasangka dan permusuhan."
            },
            {
              question: "Komunitas baca sekolah yang beradaptasi dari pertemuan tatap muka menjadi diskusi daring selama liburan mencerminkan...",
              options: ["Disintegrasi permanen", "Dinamika kelompok sosial", "Penghapusan norma", "Konflik antarkelas"],
              correctIndex: 1,
              explanation: "Dinamika kelompok terlihat ketika anggota dan pola komunikasi kelompok mampu beradaptasi menghadapi perubahan situasi."
            }
          ]
        },
        {
          id: "xi-2",
          code: "Sub-bab 2.2",
          title: "Konflik Sosial, Kekerasan, dan Integrasi",
          shortDesc: "Pahami akar penyebab konflik sosial, bedanya dengan kekerasan, serta cara penyelesaian menuju integrasi.",
          estimatedTime: "15 menit",
          taskTitle: "Studi Kasus Resolusi Konflik Damai",
          taskPrompt: "Cari 1 contoh konflik sosial (di sekolah, media berita, atau masyarakat) dan usulkan metode pengendalian (mediasi/kompromi/arbitrasi) menuju integrasi. Kumpulkan dalam bentuk PDF.",
          steps: [
            {
              id: "xi2-s1",
              title: "Akar Penyebab Konflik Sosial",
              paragraphs: [
                "Dalam masyarakat yang beragam, perbedaan pendapat dan kepentingan adalah hal yang wajar. Konflik sosial terjadi ketika satu pihak berusaha mencapai tujuannya dengan menentang atau menyingkirkan pihak lawan.",
                "Secara umum, konflik sosial sering dipicu oleh empat faktor utama:"
              ],
              bullets: [
                "<strong>Perbedaan antarindividu:</strong> perbedaan watak, pendirian, atau cara pandang dalam situasi yang sama.",
                "<strong>Perbedaan kebudayaan:</strong> benturan nilai dan kebiasaan antarkelompok yang belum saling memahami.",
                "<strong>Perbedaan kepentingan:</strong> benturan kepentingan ekonomi, kekuasaan, atau ruang (misalnya perebutan lahan parkir atau jadwal lapangan).",
                "<strong>Perubahan sosial terlalu cepat:</strong> ketidaksiapan sebagian masyarakat menerima aturan atau teknologi baru."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Perbedaan kepentingan antara tim basket dan tim futsal yang sama-sama membutuhkan lapangan sekolah pada jam pulang bisa memicu konflik jadwal jika tidak diatur bersama."
              }
            },
            {
              id: "xi2-s2",
              title: "Konflik vs Kekerasan & Cara Pengendaliannya",
              paragraphs: [
                "Penting untuk membedakan konflik dan kekerasan. Konflik belum tentu disertai kekerasan; ia bisa diselesaikan lewat dialog. Kekerasan muncul ketika konflik sudah melibatkan serangan fisik, perusakan, atau ancaman verbal yang melukai.",
                "Untuk mencegah konflik berubah menjadi kekerasan, masyarakat mengenal beberapa cara penyelesaian (akomodasi):"
              ],
              bullets: [
                "<strong>Mediasi:</strong> mengundang pihak ketiga yang netral sebagai penengah pemberi saran, tanpa memaksa keputusan.",
                "<strong>Arbitrasi:</strong> pihak ketiga yang berwenang mengambil keputusan mengikat yang wajib ditaati kedua pihak.",
                "<strong>Kompromi:</strong> kedua pihak sama-sama mengurangi tuntutannya agar tercapai jalan tengah.",
                "<strong>Konsiliasi:</strong> mempertemukan pihak yang berselisih melalui lembaga atau forum bersama."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Ketika pembina OSIS membuat jadwal bergantian antara tim basket dan futsal lalu kedua tim wajib menaatinya, itu adalah arbitrasi. Jika keduanya sepakat membagi lapangan jadi setengah-setengah atas kesadaran sendiri, itu kompromi."
              },
              diagramTitle: "Alur Resolusi Konflik Menuju Integrasi Sosial",
              diagramCaption: "Pengelolaan konflik lewat dialog dan akomodasi mengubah ketegangan menjadi kesepakatan baru (integrasi).",
              diagramSvg: `
                <svg viewBox="0 0 640 210" class="diagram-svg" role="img" aria-label="Diagram alur resolusi konflik menuju integrasi sosial">
                  <rect x="4" y="4" width="632" height="202" rx="18" fill="#FFF7ED" stroke="#FED7AA" stroke-width="2"/>
                  <rect x="24" y="54" width="160" height="100" rx="14" fill="#FFFFFF" stroke="#DC2626" stroke-width="2.5"/>
                  <text x="104" y="88" text-anchor="middle" font-size="14" font-weight="800" fill="#B91C1C">Konflik Sosial</text>
                  <text x="104" y="110" text-anchor="middle" font-size="11.5" fill="#475569">Beda kepentingan /</text>
                  <text x="104" y="126" text-anchor="middle" font-size="11.5" fill="#475569">nilai / perubahan</text>

                  <path d="M186 104 L224 104" stroke="#0F2952" stroke-width="3"/>
                  <polygon points="224,97 238,104 224,111" fill="#0F2952"/>

                  <rect x="240" y="34" width="168" height="140" rx="14" fill="#FFFFFF" stroke="#1D63ED" stroke-width="2.5"/>
                  <text x="324" y="64" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1D63ED">Pengendalian</text>
                  <text x="324" y="88" text-anchor="middle" font-size="12" font-weight="600" fill="#0F2952">• Mediasi</text>
                  <text x="324" y="110" text-anchor="middle" font-size="12" font-weight="600" fill="#0F2952">• Arbitrasi</text>
                  <text x="324" y="132" text-anchor="middle" font-size="12" font-weight="600" fill="#0F2952">• Kompromi</text>
                  <text x="324" y="154" text-anchor="middle" font-size="12" font-weight="600" fill="#0F2952">• Konsiliasi</text>

                  <path d="M410 104 L448 104" stroke="#0F2952" stroke-width="3"/>
                  <polygon points="448,97 462,104 448,111" fill="#0F2952"/>

                  <rect x="464" y="54" width="152" height="100" rx="14" fill="#16A34A"/>
                  <text x="540" y="90" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF">Integrasi Sosial</text>
                  <text x="540" y="112" text-anchor="middle" font-size="11.5" fill="#DCFCE7">Harmoni &amp; konsensus</text>
                  <text x="540" y="128" text-anchor="middle" font-size="11.5" fill="#DCFCE7">bersama</text>
                </svg>
              `
            },
            {
              id: "xi2-s3",
              title: "Membangun Integrasi Sosial di Masyarakat Majemuk",
              paragraphs: [
                "Setelah konflik diselesaikan secara adil, masyarakat dapat mencapai integrasi sosial—yaitu proses penyesuaian unsur-unsur yang berbeda dalam masyarakat hingga tercipta keserasian hidup bersama.",
                "Integrasi sosial akan lebih cepat terwujud apabila masyarakat memiliki komunikasi lintas kelompok yang terbuka, saling menghargai budaya, dan mempunyai tujuan bersama."
              ],
              bullets: [
                "<strong>Integrasi Normatif:</strong> terjadi karena adanya aturan dan norma yang disepakati bersama (misal Pancasila dan UUD 1945).",
                "<strong>Integrasi Fungsional:</strong> terjadi karena tiap kelompok memiliki fungsi yang saling membutuhkan (petani, pedagang, guru, dokter).",
                "<strong>Integrasi Koersif:</strong> terbentuk karena adanya paksaan dari pihak berwenang (umumnya bersifat sementara bila tidak disertai kesadaran)."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Kerja sama antara panitia dekorasi, konsumsi, dan keamanan dalam acara pentas seni sekolah menunjukkan integrasi fungsional karena setiap divisi saling melengkapi."
              }
            }
          ],
          summary: [
            "Konflik sosial dipicu perbedaan individu, budaya, kepentingan, atau perubahan sosial yang terlalu cepat.",
            "Konflik dapat diselesaikan tanpa kekerasan melalui mediasi, arbitrasi, kompromi, dan konsiliasi.",
            "Integrasi sosial (normatif, fungsional, dan koersif) menyatukan keberagaman menjadi kehidupan bersama yang harmonis."
          ],
          quiz: [
            {
              question: "Perselisihan antara pengemudi ojek daring dan ojek pangkalan terkait titik penjemputan penumpang terutama disebabkan oleh faktor...",
              options: ["Perbedaan warna jaket", "Perbedaan kepentingan ekonomi", "Kesamaan hobi", "Ikatan paguyuban"],
              correctIndex: 1,
              explanation: "Perebutan penumpang dan sumber penghasilan merupakan contoh nyata perbedaan kepentingan ekonomi."
            },
            {
              question: "Guru BK menjadi penengah antara dua siswa yang berselisih tanpa memaksakan keputusan, melainkan membimbing mereka menemukan solusi sendiri. Cara ini disebut...",
              options: ["Arbitrasi", "Mediasi", "Koersi", "Segregasi"],
              correctIndex: 1,
              explanation: "Pada mediasi, pihak ketiga bersifat netral dan hanya memberi masukan atau memfasilitasi dialog, bukan memutus secara sepihak."
            },
            {
              question: "Apabila dua pihak yang bertikai sama-sama bersedia mengurangi tuntutannya demi tercapai kesepakatan damai, proses akomodasi tersebut adalah...",
              options: ["Kompromi", "Stalemate", "Konflik terbuka", "Kekerasan struktural"],
              correctIndex: 0,
              explanation: "Kompromi terjadi ketika kedua belah pihak saling memberi kelonggaran atau mengurangi tuntutan masing-masing."
            },
            {
              question: "Kehidupan masyarakat Indonesia yang terdiri atas beragam profesi—seperti petani, pengrajin, kurir, dan guru—yang saling bergantung satu sama lain mencerminkan...",
              options: ["Integrasi koersif", "Integrasi fungsional", "Disintegrasi sosial", "Kontravensi"],
              correctIndex: 1,
              explanation: "Integrasi fungsional terbentuk karena pembagian fungsi dan keahlian yang membuat tiap kelompok saling membutuhkan."
            },
            {
              question: "Pernyataan yang paling tepat mengenai hubungan konflik dan kekerasan adalah...",
              options: [
                "Semua konflik pasti berakhir dengan kekerasan fisik",
                "Konflik adalah perbedaan atau pertentangan yang masih dapat diselesaikan damai, sedangkan kekerasan melibatkan tindakan merusak atau melukai",
                "Kekerasan selalu lebih baik daripada dialog",
                "Konflik hanya terjadi jika ada bencana alam"
              ],
              correctIndex: 1,
              explanation: "Konflik bisa memicu perubahan positif bila dikelola lewat dialog, sedangkan kekerasan adalah tindakan destruktif yang melukai pihak lain."
            }
          ]
        }
      ]
    },

    // =========================================================================
    // KELAS XII — PERUBAHAN SOSIAL, GLOBALISASI & KEARIFAN LOKAL
    // =========================================================================
    {
      id: "kelas-xii",
      grade: "Kelas XII",
      title: "Perubahan Sosial & Globalisasi",
      shortDesc: "Menganalisis dinamika perubahan sosial, dampak globalisasi digital, serta cara menjaga kearifan lokal.",
      icon: "🌐",
      gradient: "linear-gradient(135deg, #0284c7 0%, #0ea5e9 100%)",
      subChapters: [
        {
          id: "xii-1",
          code: "Sub-bab 3.1",
          title: "Perubahan Sosial di Masyarakat",
          shortDesc: "Telusuri faktor pendorong internal-eksternal serta beragam bentuk perubahan sosial di sekitar kita.",
          estimatedTime: "15 menit",
          taskTitle: "Esai Perubahan Sosial Era Digital",
          taskPrompt: "Wawancarai orang tua atau tetangga tentang 1 kebiasaan yang berubah drastis dalam 10 tahun terakhir, analisis faktor penyebab dan bentuk perubahannya dalam file PDF.",
          steps: [
            {
              id: "xii1-s1",
              title: "Pengertian dan Faktor Pendorong Perubahan Sosial",
              paragraphs: [
                "Bandingkan cara orang memesan makanan atau mengikuti rapat sepuluh tahun lalu dengan hari ini. Pergeseran pada lembaga, nilai, teknologi, dan pola perilaku masyarakat itulah yang disebut perubahan sosial.",
                "Perubahan sosial dapat dipicu dari dalam masyarakat (internal) maupun dari luar masyarakat (eksternal):"
              ],
              bullets: [
                "<strong>Faktor Internal:</strong> perubahan jumlah penduduk, penemuan baru (inovasi), konflik dalam masyarakat, dan terjadinya revolusi.",
                "<strong>Faktor Eksternal:</strong> perubahan lingkungan alam (bencana/iklim), peperangan, dan pengaruh kebudayaan masyarakat lain."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Inovasi pembayaran digital (QRIS) merupakan faktor internal berupa penemuan baru yang mengubah kebiasaan transaksi di kantin sekolah hingga pasar tradisional."
              }
            },
            {
              id: "xii1-s2",
              title: "Bentuk-Bentuk Perubahan Sosial",
              paragraphs: [
                "Para sosiolog mengelompokkan bentuk perubahan sosial berdasarkan kecepatan, perencanaan, dan besar kecilnya dampak:"
              ],
              bullets: [
                "<strong>Evolusi vs Revolusi:</strong> Evolusi berlangsung lambat (pergeseran masyarakat agraris ke industri secara bertahap), sedangkan revolusi berlangsung cepat dan mendasar (Revolusi Industri).",
                "<strong>Direncanakan vs Tidak Direncanakan:</strong> Direncanakan memiliki program resmi (wajib belajar 12 tahun), sedangkan tidak direncanakan muncul mendadak di luar kendali (dampak pandemi terhadap pola kerja).",
                "<strong>Pengaruh Kecil vs Pengaruh Besar:</strong> Pengaruh kecil hanya menyentuh selera sementara (tren warna baju), sedangkan pengaruh besar mengubah struktur hidup (digitalisasi layanan publik)."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Tren model sepatu pelajar tiap semester adalah perubahan berpengaruh kecil, sedangkan peralihan belajar ke platform digital berskala nasional adalah perubahan berpengaruh besar."
              },
              diagramTitle: "Klasifikasi Bentuk Perubahan Sosial",
              diagramCaption: "Memahami kategori perubahan membantu kita membaca seberapa cepat dan luas dampak suatu peristiwa.",
              diagramSvg: `
                <svg viewBox="0 0 640 215" class="diagram-svg" role="img" aria-label="Diagram klasifikasi bentuk perubahan sosial">
                  <rect x="4" y="4" width="632" height="207" rx="18" fill="#F0F9FF" stroke="#BAE6FD" stroke-width="2"/>
                  <rect x="24" y="28" width="184" height="158" rx="14" fill="#FFFFFF" stroke="#1D63ED" stroke-width="2.5"/>
                  <text x="116" y="56" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1D63ED">Berdasarkan Waktu</text>
                  <rect x="40" y="74" width="152" height="44" rx="10" fill="#EFF6FF"/>
                  <text x="116" y="94" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0F2952">Evolusi</text>
                  <text x="116" y="110" text-anchor="middle" font-size="11" fill="#475569">Lambat &amp; bertahap</text>
                  <rect x="40" y="128" width="152" height="44" rx="10" fill="#FFF7ED"/>
                  <text x="116" y="148" text-anchor="middle" font-size="12.5" font-weight="700" fill="#9A3412">Revolusi</text>
                  <text x="116" y="164" text-anchor="middle" font-size="11" fill="#475569">Cepat &amp; mendasar</text>

                  <rect x="228" y="28" width="184" height="158" rx="14" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5"/>
                  <text x="320" y="56" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0284C7">Perencanaan</text>
                  <rect x="244" y="74" width="152" height="44" rx="10" fill="#EFF6FF"/>
                  <text x="320" y="94" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0F2952">Direncanakan</text>
                  <text x="320" y="110" text-anchor="middle" font-size="11" fill="#475569">Ada agen &amp; program</text>
                  <rect x="244" y="128" width="152" height="44" rx="10" fill="#FFF7ED"/>
                  <text x="320" y="148" text-anchor="middle" font-size="12.5" font-weight="700" fill="#9A3412">Tidak Direncanakan</text>
                  <text x="320" y="164" text-anchor="middle" font-size="11" fill="#475569">Di luar kendali</text>

                  <rect x="432" y="28" width="184" height="158" rx="14" fill="#FFFFFF" stroke="#F97316" stroke-width="2.5"/>
                  <text x="524" y="56" text-anchor="middle" font-size="13.5" font-weight="800" fill="#EA580C">Luas Pengaruh</text>
                  <rect x="448" y="74" width="152" height="44" rx="10" fill="#EFF6FF"/>
                  <text x="524" y="94" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0F2952">Pengaruh Kecil</text>
                  <text x="524" y="110" text-anchor="middle" font-size="11" fill="#475569">Sekadar gaya/tren</text>
                  <rect x="448" y="128" width="152" height="44" rx="10" fill="#FFF7ED"/>
                  <text x="524" y="148" text-anchor="middle" font-size="12.5" font-weight="700" fill="#9A3412">Pengaruh Besar</text>
                  <text x="524" y="164" text-anchor="middle" font-size="11" fill="#475569">Ubah sendi lembaga</text>
                </svg>
              `
            },
            {
              id: "xii1-s3",
              title: "Faktor Penghambat Perubahan Sosial",
              paragraphs: [
                "Tidak semua perubahan langsung diterima masyarakat. Ada pula hambatan sosial yang memperlambat proses pembaruan:"
              ],
              bullets: [
                "<strong>Kurangnya hubungan dengan masyarakat lain:</strong> keterisolasian geografis atau informasi.",
                "<strong>Prasangka terhadap hal baru:</strong> rasa curiga bahwa pembaruan selalu merusak tradisi.",
                "<strong>Adat atau kebiasaan yang mengakar kuat:</strong> sulit menerima cara kerja yang lebih efisien meski bermanfaat."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Sebagian warga awalnya ragu memakai layanan perbankan digital karena takut salah tekan atau kurang percaya keamanan data, sehingga perlu pendampingan literasi secara bertahap."
              }
            }
          ],
          summary: [
            "Perubahan sosial dipicu faktor internal (penduduk, inovasi, konflik) dan eksternal (alam, budaya luar).",
            "Bentuknya terbagi menjadi evolusi–revolusi, direncanakan–tidak direncanakan, serta pengaruh kecil–besar.",
            "Hambatan perubahan dapat berupa keterisolasian, prasangka pada hal baru, dan kebiasaan lama yang kaku."
          ],
          quiz: [
            {
              question: "Penemuan aplikasi belajar daring dan sistem pembayaran nontunai termasuk faktor pendorong perubahan sosial dari dalam masyarakat (internal) yaitu...",
              options: ["Bencana alam", "Inovasi atau penemuan baru", "Peperangan", "Perubahan iklim"],
              correctIndex: 1,
              explanation: "Inovasi teknologi lahir dari kreativitas masyarakat sendiri sehingga digolongkan sebagai faktor internal."
            },
            {
              question: "Program pemerintah memperluas jaringan internet desa dan wajib belajar 12 tahun merupakan contoh perubahan sosial...",
              options: ["Tidak direncanakan", "Berpengaruh sangat kecil", "Direncanakan (planned change)", "Evolusi alami"],
              correctIndex: 2,
              explanation: "Program tersebut disusun dengan tujuan, rencana, dan pelaksana yang jelas sehingga disebut perubahan yang direncanakan."
            },
            {
              question: "Perubahan model potongan rambut remaja yang hanya berlangsung beberapa bulan tanpa mengubah struktur ekonomi tergolong...",
              options: ["Revolusi sosial", "Perubahan berpengaruh besar", "Perubahan berpengaruh kecil", "Konflik struktural"],
              correctIndex: 2,
              explanation: "Tren gaya sementara hanya memengaruhi selera sebagian orang tanpa menyentuh lembaga sosial dasar."
            },
            {
              question: "Berikut ini yang termasuk faktor eksternal penyebab perubahan sosial adalah...",
              options: [
                "Pertambahan jumlah penduduk",
                "Konflik antargolongan di dalam negeri",
                "Masuknya pengaruh kebudayaan asing dan perubahan lingkungan alam",
                "Penemuan mesin oleh ilmuwan lokal"
              ],
              correctIndex: 2,
              explanation: "Lingkungan alam dan pengaruh budaya masyarakat lain datang dari luar sistem masyarakat itu sendiri."
            },
            {
              question: "Salah satu faktor penghambat perubahan sosial di masyarakat adalah...",
              options: [
                "Pendidikan yang terbuka dan merata",
                "Rasa curiga dan prasangka berlebihan terhadap hal-hal baru",
                "Kemudahan akses transportasi dan internet",
                "Semangat untuk maju dan berinovasi"
              ],
              correctIndex: 1,
              explanation: "Prasangka terhadap hal baru membuat masyarakat enggan mencoba inovasi meskipun sebenarnya bermanfaat."
            }
          ]
        },
        {
          id: "xii-2",
          code: "Sub-bab 3.2",
          title: "Globalisasi, Budaya Digital & Kearifan Lokal",
          shortDesc: "Analisis peluang dan tantangan globalisasi serta cara menjaga kearifan lokal dengan sikap glokal.",
          estimatedTime: "15 menit",
          taskTitle: "Rancangan Aksi Pelestarian Kearifan Lokal (Glokal)",
          taskPrompt: "Rancang ide kreatif (konten digital/produk lokal) untuk mempromosikan 1 kearifan lokal daerahmu ke pasar global. Susun proposal singkatnya dalam file PDF.",
          steps: [
            {
              id: "xii2-s1",
              title: "Peluang dan Tantangan Globalisasi",
              paragraphs: [
                "Globalisasi membuat batas jarak antarnegara terasa menipis berkat internet, media sosial, transportasi cepat, dan perdagangan global.",
                "Di satu sisi globalisasi membuka peluang besar, tetapi di sisi lain memunculkan tantangan sosial yang perlu diwaspadai:"
              ],
              bullets: [
                "<strong>Peluang Positif:</strong> akses ilmu pengetahuan tanpa batas, kolaborasi lintas negara, efisiensi kerja, dan promosi produk kreatif lokal ke pasar dunia.",
                "<strong>Tantangan Sosial:</strong> gaya hidup konsumtif (belanja demi gengsi), ketimpangan digital antara kota dan desa, maraknya hoaks, serta memudarnya minat terhadap budaya lokal."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Pelajar SMA yang mengikuti kursus desain grafis daring dari pengajar luar negeri sambil mempromosikan karya motif batik daerahnya sedang memanfaatkan sisi positif globalisasi."
              }
            },
            {
              id: "xii2-s2",
              title: "Menjaga Kearifan Lokal dengan Prinsip Glokal",
              paragraphs: [
                "Menghadapi arus globalisasi bukan berarti menutup diri, tetapi juga tidak menelan semua budaya luar secara mentah. Sosiologi mengenalkan konsep 'glokal' (berpikir global, bertindak lokal) serta pemberdayaan komunitas berbasis kearifan lokal.",
                "Kearifan lokal seperti gotong royong, subak di Bali, atau tenun tradisional tetap relevan bila dikemas adaptif."
              ],
              bullets: [
                "<strong>Berpikir Glokal:</strong> memanfaatkan teknologi modern untuk mengangkat nilai budaya Nusantara.",
                "<strong>Literasi Digital:</strong> memverifikasi kebenaran berita sebelum membagikan ke grup pesan.",
                "<strong>Konsumsi Bijak:</strong> mendahulukan kebutuhan nyata dan mendukung karya UMKM lokal."
              ],
              example: {
                label: "Contoh Sehari-hari",
                text: "Komunitas anak muda desa wisata yang membuat konten video pendek untuk mempromosikan kuliner tradisional dan kerajinan bambu setempat mempraktikkan strategi glokal."
              },
              diagramTitle: "Menyikapi Globalisasi Secara Bijak",
              diagramCaption: "Kombinasi literasi digital dan kearifan lokal menghasilkan pelajar yang adaptif sekaligus berkarakter.",
              diagramSvg: `
                <svg viewBox="0 0 640 210" class="diagram-svg" role="img" aria-label="Diagram strategi glokal menghadapi globalisasi">
                  <rect x="4" y="4" width="632" height="202" rx="18" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="2"/>
                  <rect x="26" y="42" width="166" height="126" rx="14" fill="#FFFFFF" stroke="#1D63ED" stroke-width="2.5"/>
                  <text x="109" y="76" text-anchor="middle" font-size="14" font-weight="800" fill="#1D63ED">Teknologi Global</text>
                  <text x="109" y="102" text-anchor="middle" font-size="11.5" fill="#475569">Internet, ilmu terbuka,</text>
                  <text x="109" y="120" text-anchor="middle" font-size="11.5" fill="#475569">jejaring lintas negara</text>

                  <circle cx="218" cy="105" r="16" fill="#0F2952"/>
                  <text x="218" y="110" text-anchor="middle" font-size="15" font-weight="800" fill="#FFFFFF">+</text>

                  <rect x="244" y="42" width="166" height="126" rx="14" fill="#FFFFFF" stroke="#F97316" stroke-width="2.5"/>
                  <text x="327" y="76" text-anchor="middle" font-size="14" font-weight="800" fill="#EA580C">Kearifan Lokal</text>
                  <text x="327" y="102" text-anchor="middle" font-size="11.5" fill="#475569">Gotong royong, etika,</text>
                  <text x="327" y="120" text-anchor="middle" font-size="11.5" fill="#475569">budaya Nusantara</text>

                  <path d="M414 105 L448 105" stroke="#0F2952" stroke-width="3"/>
                  <polygon points="448,98 462,105 448,112" fill="#0F2952"/>

                  <rect x="464" y="34" width="152" height="142" rx="16" fill="#0F2952"/>
                  <text x="540" y="72" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FACC15">SIKAP GLOKAL</text>
                  <text x="540" y="98" text-anchor="middle" font-size="11.5" fill="#FFFFFF">Kritis saring hoaks</text>
                  <text x="540" y="118" text-anchor="middle" font-size="11.5" fill="#FFFFFF">Bangga karya lokal</text>
                  <text x="540" y="138" text-anchor="middle" font-size="11.5" fill="#FFFFFF">Konsumsi rasional</text>
                </svg>
              `
            }
          ],
          summary: [
            "Globalisasi memudahkan akses ilmu dan kolaborasi, namun membawa risiko konsumerisme, hoaks, dan ketimpangan digital.",
            "Kearifan lokal dapat bertahan dan berkembang melalui prinsip glokal (memadukan jangkauan global dan nilai lokal).",
            "Pelajar perlu membiasakan literasi digital serta konsumsi rasional agar tidak hanyut oleh tren sesaat."
          ],
          quiz: [
            {
              question: "Berikut ini yang merupakan dampak positif globalisasi bagi dunia pendidikan adalah...",
              options: [
                "Meningkatnya penyebaran berita bohong tanpa sumber jelas",
                "Kemudahan mengakses materi belajar dan berkolaborasi lintas negara secara daring",
                "Mendorong sikap boros demi mengikuti tren media sosial",
                "Menghilangkan seluruh budaya daerah secara paksa"
              ],
              correctIndex: 1,
              explanation: "Globalisasi teknologi mempermudah siswa mengakses sumber belajar global dan berdiskusi lintas wilayah."
            },
            {
              question: "Kebiasaan membeli barang mahal secara berlebihan hanya demi pengakuan di media sosial mencerminkan tantangan globalisasi berupa...",
              options: ["Literasi digital", "Konsumerisme", "Integrasi fungsional", "Kearifan lokal"],
              correctIndex: 1,
              explanation: "Konsumerisme adalah gaya hidup yang mengutamakan konsumsi berlebihan untuk gengsi, bukan kebutuhan nyata."
            },
            {
              question: "Desainer muda asal Solo memakai teknologi cetak digital modern untuk membuat jaket berornamen wayang dan menjualnya ke pasar dunia. Sikap ini mencerminkan...",
              options: [
                "Menolak modernisasi sepenuhnya",
                "Westernisasi tanpa filter",
                "Prinsip glokal (memadukan teknologi global dan budaya lokal)",
                "Isolasi budaya daerah"
              ],
              correctIndex: 2,
              explanation: "Prinsip glokal menggabungkan inovasi serta pasar global dengan kekuatan identitas dan budaya lokal."
            },
            {
              question: "Langkah paling bijak ketika menerima pesan berantai berisi kabar mengejutkan di grup kelas adalah...",
              options: [
                "Langsung meneruskan ke semua kontak agar cepat viral",
                "Memeriksa kebenaran dan sumber resmi berita terlebih dahulu (literasi digital)",
                "Menambahkan opini pribadi tanpa mengecek fakta",
                "Mempercayai pesan hanya karena dikirim oleh teman dekat"
              ],
              correctIndex: 1,
              explanation: "Literasi digital menuntut kita memverifikasi keabsahan informasi sebelum menyebarkannya."
            },
            {
              question: "Perbedaan kecepatan akses internet antara pelajar di kota besar dan daerah terpencil menunjukkan tantangan globalisasi berupa...",
              options: ["Ketimpangan digital", "Asimilasi budaya", "Paguyuban modern", "Revolusi industri"],
              correctIndex: 0,
              explanation: "Ketimpangan digital terjadi ketika akses dan kemampuan memanfaatkan teknologi belum merata di semua wilayah."
            }
          ]
        }
      ]
    }
  ],

  // ===========================================================================
  // VIDEO PEMBELAJARAN AWAL (dapat ditambah / diedit / dihapus di Halaman Guru)
  // ===========================================================================
  videos: [
    {
      id: "vid-1",
      classId: "kelas-x",
      subId: "x-1",
      title: "Cara Sosiologi Membaca Kebiasaan Sehari-hari Remaja",
      duration: "06:45",
      sourceType: "presentation",
      url: "",
      description: "Penjelasan ringkas mengenai cara kerja imajinasi sosiologis dan empat ciri ilmu sosiologi melalui contoh kehidupan pelajar SMA.",
      keyPoints: [
        "Perbedaan masalah pribadi dan isu sosial masyarakat",
        "Mengapa sosiologi bersifat empiris dan non-etis",
        "Langkah sederhana mengamati gejala sosial di sekolah"
      ]
    },
    {
      id: "vid-2",
      classId: "kelas-xi",
      subId: "xi-2",
      title: "Mengelola Perbedaan Menjadi Integrasi Sosial",
      duration: "08:10",
      sourceType: "presentation",
      url: "",
      description: "Simulasi visual bagaimana konflik kepentingan di sekolah atau lingkungan warga diselesaikan lewat mediasi, kompromi, dan arbitrasi.",
      keyPoints: [
        "Bedanya konflik konstruktif dan kekerasan",
        "Peran pihak ketiga dalam mediasi vs arbitrasi",
        "Contoh nyata integrasi fungsional di Indonesia"
      ]
    },
    {
      id: "vid-3",
      classId: "kelas-xii",
      subId: "xii-2",
      title: "Berpikir Glokal: Produk Lokal Menembus Pasar Dunia",
      duration: "07:30",
      sourceType: "presentation",
      url: "",
      description: "Studi inspiratif anak muda Indonesia yang memanfaatkan media digital global untuk melestarikan batik, tenun, dan kuliner tradisional.",
      keyPoints: [
        "Dampak positif dan tantangan konsumerisme digital",
        "Makna berpikir global dan bertindak lokal (glokal)",
        "Tips literasi digital agar bebas hoaks"
      ]
    }
  ],

  // ===========================================================================
  // REFLEKSI PEMBELAJARAN AWAL (dapat ditambah / diedit di Halaman Guru)
  // ===========================================================================
  reflections: [
    {
      id: "ref-1",
      classId: "kelas-x",
      subId: "x-2",
      title: "Refleksi Sikap dalam Interaksi di Kelas & Media Sosial",
      prompt: "Pernahkah kamu melihat atau mengalami kesalahpahaman saat berkomunikasi lewat grup chat kelas? Nilai dan norma apa yang menurutmu paling penting dijaga agar interaksi tetap hangat dan saling menghargai?",
      guide: "Tuliskan pengalaman singkatmu (2–4 kalimat) dan 1 komitmen pribadi untuk interaksi yang lebih bijak."
    },
    {
      id: "ref-2",
      classId: "kelas-xi",
      subId: "xi-2",
      title: "Refleksi Resolusi Konflik Secara Damai",
      prompt: "Jika terjadi perbedaan pendapat tajam saat kerja kelompok atau rapat organisasi sekolah, langkah akomodasi apa (kompromi/mediasi) yang akan kamu pilih dan mengapa?",
      guide: "Jelaskan alasanmu dan bagaimana cara menjaga solidaritas kelompok tetap terjaga."
    },
    {
      id: "ref-3",
      classId: "kelas-xii",
      subId: "xii-2",
      title: "Refleksi Pelajar Bijak di Era Globalisasi",
      prompt: "Sebutkan satu tren global yang paling sering kamu temui di media sosial, lalu tuliskan bagaimana cara menyikapinya secara kritis tanpa melupakan budaya atau nilai lokal kita.",
      guide: "Sertakan satu contoh aksi nyata yang bisa kamu lakukan minggu ini."
    }
  ],

  // ===========================================================================
  // AKUN LOGIN KHUSUS GURU & DATA 21 SISWA KELAS X
  // ===========================================================================
  teacherAccount: {
    id: "guru-renaldi",
    name: "Renaldi",
    email: "Renaldi@gmail.com",
    password: "password123",
    role: "teacher",
    subject: "Sosiologi SMA"
  },

  defaultStudents: [
    "Afif@gmail.com",
    "Agrifa@gmail.com",
    "Alira@gmail.com",
    "Arif@gmail.com",
    "Axel@gmail.com",
    "Bunga@gmail.com",
    "Fauzan@gmail.com",
    "Fikri@gmail.com",
    "Jumadil@gmail.com",
    "Krisna@gmail.com",
    "Meiri@gmail.com",
    "Alfais@gmail.com",
    "Iqbal@gmail.com",
    "Nadia@gmail.com",
    "Putri@gmail.com",
    "Ragil@gmail.com",
    "Sachiko@gmail.com",
    "Tampan@gmail.com",
    "Windi@gmail.com",
    "Zaky@gmail.com",
    "April@gmail.com"
  ].map((email, idx) => {
    const rawName = email.split("@")[0];
    return {
      id: `std-x-${rawName.toLowerCase()}`,
      name: rawName,
      email,
      password: "password123",
      nis: `202610${String(idx + 1).padStart(2, "0")}`,
      classroom: "Kelas X",
      grade: "Kelas X",
      status: "Terdaftar"
    };
  })
};
