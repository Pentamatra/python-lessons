/**
 * PyEvren — Genişletilmiş Python Müfredatı
 * Adım adım, anlaşılır, detaylı ders içerikleri
 */
import { outputEquals, outputContains, outputLines, codeHas } from './validators.js';

export const WORLD = {
  name: 'PyEvren',
  tagline: 'Kod yaz, evreni keşfet',
  description: 'Her Python kavramı bir gezegen. Sen bir Kod Kaşifi\'sin — gezegenleri keşfederek Python ustası ol.',
  mentor: 'Kaptan Nova'
};

const LESSON_STEPS = ['Hikaye', 'Öğren', 'Uygula', 'Görev'];

export { LESSON_STEPS };

function chapter(base) {
  return { ...base, steps: LESSON_STEPS };
}

export const CHAPTERS = [
  chapter({
    id: 'planet-01',
    order: 1,
    title: 'Başlangıç Gezegeni',
    subtitle: 'print() — Ekrana Yazdırma',
    icon: '🌍',
    color: '#6366f1',
    xp: 100,
    duration: '5 dk',
    objectives: [
      'print() fonksiyonunun ne işe yaradığını anlamak',
      'Ekrana metin yazdırmayı öğrenmek',
      'Tırnak işaretlerinin kullanımını kavramak'
    ],
    analogy: 'print() bir megafon gibidir — Python\'a "şunu ekranda göster" dersin ve o da gösterir.',
    story: {
      intro: 'Uzay gemin PyEvren\'e indi. Kaptan Nova sana dönüp şöyle dedi: "İlk görevin gezegene sinyal göndermek. Python\'da bunun için print() kullanılır — tıpkı telsizle konuşmak gibi."',
      success: 'Sinyal alındı! Gezegen seni duydu. İlk Python kodun başarıyla çalıştı — macera başladı!'
    },
    concept: {
      title: 'print() — Python\'un Ses Megafonu',
      explanation: 'Bilgisayar ekranına yazı yazdırmak için print() fonksiyonunu kullanırız. Parantez içine tırnakla çevrili metin koyarsın — Python bunu ekranda gösterir.',
      example: '# Tek satır yorum — Python bunu çalıştırmaz\nprint("Merhaba PyEvren!")\nprint(\'Ben bir kaşifim!\')',
      tip: 'Satır başındaki # işareti yorumdur. Python o satırı atlar — not almak için kullanılır.',
      steps: [
        {
          title: '1. print() yaz',
          content: 'Önce print kelimesini yaz, ardından parantez aç. Python\'da fonksiyonlar parantezle çağrılır.',
          code: 'print()'
        },
        {
          title: '2. Metni tırnak içine al',
          content: 'Parantez içine çift tırnak " veya tek tırnak \' kullanarak metnini yaz. İkisi de aynı işi yapar.',
          code: 'print("Merhaba!")'
        },
        {
          title: '3. Çalıştır ve sonucu gör',
          content: 'Kodu çalıştırdığında ekranda tam yazdığın metin görünür. Büyük/küçük harf önemlidir!',
          code: 'print("PyEvren\'e hoş geldin!")'
        }
      ]
    },
    examples: [
      {
        title: 'Basit selamlama',
        code: 'print("Merhaba Dünya!")',
        explanation: 'En klasik programlama örneği — ekrana Merhaba Dünya! yazar.'
      },
      {
        title: 'Birden fazla satır',
        code: 'print("Satır 1")\nprint("Satır 2")',
        explanation: 'Her print() ayrı bir satır oluşturur.'
      }
    ],
    commonMistakes: [
      'Tırnakları kapatmayı unutmak: print("metin) → Hata!',
      'Print büyük harfle yazmak: Print() çalışmaz, print() olmalı',
      'Türkçe karakterler sorun değil — print("şğüöç") rahatlıkla çalışır'
    ],
    challenge: {
      title: 'İlk Sinyali Gönder',
      description: 'Kaptan Nova\'nın talimatı: Ekrana tam olarak şunu yazdır → PyEvren\'e hoş geldin!',
      starterCode: '# Görev: Aşağıya print() ile mesajını yaz\n# İpucu: print("...") formatını kullan\n\n',
      hints: [
        'print() fonksiyonunu kullan — parantez ve tırnak unutma.',
        'print("PyEvren\'e hoş geldin!") şeklinde yazabilirsin.',
        'Tek tırnak da olur: print(\'PyEvren\\\'e hoş geldin!\')'
      ],
      validator: (output) => outputContains(output, 'pyevren', 'hoş geldin')
    }
  }),

  chapter({
    id: 'planet-02',
    order: 2,
    title: 'Değişken Nebulası',
    subtitle: 'Değişkenler — Veri Saklama',
    icon: '✨',
    color: '#8b5cf6',
    xp: 120,
    duration: '7 dk',
    objectives: [
      'Değişken kavramını anlamak',
      'Değişkene değer atamayı öğrenmek (= operatörü)',
      'Değişkeni print ile ekrana yazdırmak'
    ],
    analogy: 'Değişken bir etiketli kutu gibidir. Kutunun üstüne "isim" yazarsın, içine "Aylin" koyarsın. Sonra "isim" dediğinde Python kutunun içindekini verir.',
    story: {
      intro: 'Nebulada parlayan enerji küreleri uçuşuyor. Kaptan Nova: "Bunlar değişkenler — isim ver, değer koy, istediğin zaman kullan."',
      success: 'Harika! İlk enerji küreni oluşturdun. Artık verilerini saklayabilirsin.'
    },
    concept: {
      title: 'Değişkenler — İsimlendirilmiş Hafıza',
      explanation: 'Değişken, bir değeri isimle saklamamızı sağlar. eşittir (=) işareti "atama" yapar — sağdaki değer, soldaki isme kaydedilir.',
      example: 'isim = "Kaşif"    # Metin (string)\nyas = 25           # Tam sayı (int)\nprint(isim)        # Ekrana: Kaşif\nprint(yas)         # Ekrana: 25',
      tip: 'Değişken isimleri: harf veya _ ile başlar, boşluk yok, sayı ile başlayamaz. gezegen_adi ✓  2gezegen ✗',
      steps: [
        { title: '1. İsim seç', content: 'Anlamlı, kısa bir isim belirle: gezegen, isim, puan gibi.', code: 'gezegen' },
        { title: '2. Değer ata', content: '= işaretinin sağına değeri yaz. Metinler tırnak içinde olmalı.', code: 'gezegen = "Mars"' },
        { title: '3. Kullan', content: 'Değişken adını print içine koy — tırnak KOYMA, yoksa metin sanır.', code: 'print(gezegen)  # Mars yazar' }
      ]
    },
    examples: [
      { title: 'Sayı saklama', code: 'yildiz_sayisi = 100\nprint(yildiz_sayisi)', explanation: 'Sayılar tırnaksız yazılır.' },
      { title: 'Değeri değiştirme', code: 'puan = 0\npuan = 10\nprint(puan)  # 10', explanation: 'Aynı değişkene yeni değer atayabilirsin — eskisi silinir.' }
    ],
    commonMistakes: [
      'print("gezegen") → tırnak içinde yazarsan kelimenin kendisini yazar, değeri değil',
      'gezegen = Mars → metin değerler tırnak içinde olmalı: "Mars"',
      'Değişken adında boşluk: gezegen adi ✗ → gezegen_adi ✓'
    ],
    challenge: {
      title: 'Enerji Küresi Oluştur',
      description: 'gezegen adında bir değişken oluştur, değerini "Mars" yap ve ekrana yazdır.',
      starterCode: '# gezegen değişkenini oluştur ve yazdır\n\n',
      hints: ['gezegen = "Mars" ile başla.', 'Sonra print(gezegen) — tırnaksız!', 'Çıktı sadece Mars olmalı.'],
      validator: (output, code) => codeHas(code, /gezegen\s*=/) && outputEquals(output, 'Mars')
    }
  }),

  chapter({
    id: 'planet-03',
    order: 3,
    title: 'Sayı Galaksisi',
    subtitle: 'Sayılar ve Matematik',
    icon: '🔢',
    color: '#06b6d4',
    xp: 130,
    duration: '6 dk',
    objectives: ['Tam sayı (int) ve ondalık (float) kullanmak', 'Temel operatörleri (+, -, *, /) uygulamak', 'Hesap sonucunu ekrana yazdırmak'],
    analogy: 'Sayılar galaksideki yıldızlar gibidir — birleştirip (+), ayırıp (-), çoğaltıp (*) işlem yapabilirsin.',
    story: {
      intro: 'Sayı Galaksisi\'nde yıldızlar matematikle dans ediyor. Kaptan Nova: "Python mükemmel bir hesap makinesi — hemen dene!"',
      success: 'Galaksi senin matematik becerilerine hayran kaldı!'
    },
    concept: {
      title: 'Sayılar ve Operatörler',
      explanation: 'Python tam sayılar (42) ve ondalıklı sayılar (3.14) ile çalışır. + toplar, - çıkarır, * çarpar, / böler.',
      example: 'a = 10\nb = 3\nprint(a + b)   # 13\nprint(a * b)   # 30\nprint(a / b)   # 3.333...',
      tip: '// tam sayı bölme, % kalan verir. 10 % 3 → 1 (10\'u 3\'e bölersen kalan 1)',
      steps: [
        { title: '1. Sayıları tanı', content: 'Tırnaksız yazılan sayılar matematikte kullanılır.', code: '15\n7\n3.14' },
        { title: '2. İşlem yap', content: 'Operatörleri doğrudan print içinde kullanabilirsin.', code: 'print(15 + 7)' },
        { title: '3. Sonucu gör', content: 'Python önce hesaplar, sonra sonucu yazar.', code: '# Çıktı: 22' }
      ]
    },
    examples: [
      { title: 'Toplama', code: 'print(100 + 50)', explanation: 'Ekrana 150 yazar.' },
      { title: 'Değişkenle hesap', code: 'x = 20\ny = 2\nprint(x * y)  # 40', explanation: 'Değişkenlerle de hesap yapılır.' }
    ],
    commonMistakes: ['"15" + "7" → 157 yazar (metin birleştirir, toplamaz!)', 'Sıfıra bölme hatası alırsın', 'print(15 + 7) doğru — print("15 + 7") yanlış (metin yazar)'],
    challenge: {
      title: 'Galaksi Hesabı',
      description: '15 ile 7\'yi topla ve sonucu ekrana yazdır. Cevap 22 olmalı.',
      starterCode: '# 15 + 7 hesapla ve yazdır\n\n',
      hints: ['print(15 + 7) en kısa yol.', 'Veya: sonuc = 15 + 7 sonra print(sonuc)', 'Sadece 22 görünmeli.'],
      validator: (output) => outputEquals(output, '22')
    }
  }),

  chapter({
    id: 'planet-04',
    order: 4,
    title: 'Metin Asteroidi',
    subtitle: 'Stringler — Metin İşleme',
    icon: '📝',
    color: '#f59e0b',
    xp: 140,
    duration: '7 dk',
    objectives: ['String (metin) kavramını öğrenmek', 'Metinleri + ile birleştirmek', 'f-string ile değişken gömmek'],
    analogy: 'Stringler boncuk dizisi gibidir — tek tek boncuklar (harfler) birleşince kelimeler ve cümleler oluşur.',
    story: {
      intro: 'Metin Asteroidi parçalarından oluşuyor. Kaptan Nova: "Python\'da metinlere string denir — birleştir, kes, biçimlendir!"',
      success: 'Metin asteroidini ustaca manipüle ettin!'
    },
    concept: {
      title: 'Stringler — Metinlerle Çalışma',
      explanation: 'Tırnak içindeki her şey string\'dir. + operatörü stringleri birleştirir. f"..." ile değişken gömebilirsin.',
      example: 'ad = "Py"\nsoyad = "Evren"\nprint(ad + soyad)        # PyEvren\nisim = "Kaşif"\nprint(f"Merhaba {isim}!")  # Merhaba Kaşif!',
      tip: 'f-string (f"...") en modern yöntem — değişkenleri süslü parantez {} içine yaz.',
      steps: [
        { title: '1. String oluştur', content: 'Tek veya çift tırnak kullan.', code: 'mesaj = "Merhaba"' },
        { title: '2. Birleştir', content: '+ ile stringleri yan yana koy.', code: 'print("Kod" + "Kaşifi")' },
        { title: '3. f-string dene', content: 'Değişkenleri metne göm.', code: 'isim = "Nova"\nprint(f"Kaptan {isim}")' }
      ]
    },
    examples: [
      { title: 'Birleştirme', code: 'print("Py" + "thon")', explanation: 'Python yazar.' },
      { title: 'f-string', code: 'yas = 10\nprint(f"{yas} yasindayim")', explanation: 'Değişken değeri metne yerleşir.' }
    ],
    commonMistakes: ['Sayı + string: 5 + "5" hata verir — str(5) ile çevir', 'Unclosed quote: "metin → tırnağı kapat', 'Boşluk eklemek için: "Kod" + " " + "Kaşifi"'],
    challenge: {
      title: 'Mesaj Birleştir',
      description: '"Kod" ve "Kaşifi" kelimelerini birleştir (arada boşluk OLMADAN). Sonuç: KodKaşifi',
      starterCode: '# String birleştirme\n\n',
      hints: ['print("Kod" + "Kaşifi")', 'Boşluk ekleme!', 'Tek satır print yeterli.'],
      validator: (output) => outputEquals(output, 'KodKaşifi')
    }
  }),

  chapter({
    id: 'planet-05',
    order: 5,
    title: 'Karar Gezegeni',
    subtitle: 'if / else — Koşullu Kararlar',
    icon: '⚖️',
    color: '#10b981',
    xp: 150,
    duration: '10 dk',
    objectives: ['if/else yapısını kullanmak', 'Koşul ifadelerini yazmak', 'Girintileme (indent) kuralını öğrenmek'],
    analogy: 'if/else bir yol ayrımı gibidir: "Eğer yağmur yağıyorsa şemsiye al, değilse güneş gözlüğü tak."',
    story: {
      intro: 'Karar Gezegeni\'nde her adımda seçim yapmalısın. Kaptan Nova: "if ile koduna akıl kat — koşula göre farklı davransın!"',
      success: 'Kodun artık düşünüyor ve karar verebiliyor!'
    },
    concept: {
      title: 'Koşullu İfadeler — if / else',
      explanation: 'if koşul doğruysa altındaki kodu çalıştırır. else koşul yanlışsa devreye girer. Python\'da girinti (4 boşluk) zorunludur!',
      example: 'enerji = 50\n\nif enerji > 40:\n    print("Yeterli")\nelse:\n    print("Az")',
      tip: 'if satırının sonuna : (iki nokta) koymayı unutma! Alt satırlar girintili olmalı.',
      steps: [
        { title: '1. Koşul yaz', content: 'if ile başla, karşılaştırma yap, : ile bitir.', code: 'if enerji > 40:' },
        { title: '2. Doğruysa', content: 'Girintili satırda ne yapılacağını yaz.', code: '    print("Yeterli")' },
        { title: '3. Yanlışsa', content: 'else: ile alternatif ekle.', code: 'else:\n    print("Az")' }
      ]
    },
    examples: [
      { title: 'Basit kontrol', code: 'yas = 18\nif yas >= 18:\n    print("Yetiskin")', explanation: 'Koşul doğruysa yazdırır.' },
      { title: 'if/else', code: 'puan = 45\nif puan >= 60:\n    print("Gecti")\nelse:\n    print("Kaldi")', explanation: 'İki farklı sonuç.' }
    ],
    commonMistakes: ['Girinti unutmak — Python hata verir', 'if enerji > 40 (iki nokta yok) → SyntaxError', 'if satırı girintili olmamalı, sadece alt satırlar'],
    challenge: {
      title: 'Yol Ayrımı',
      description: 'enerji = 50 olsun. enerji 40\'tan büyükse "Yeterli", değilse "Az" yazdır.',
      starterCode: 'enerji = 50\n# if/else ile karar ver\n\n',
      hints: ['if enerji > 40: ile başla', 'Girintili: print("Yeterli")', 'else: print("Az")'],
      validator: (output, code) => outputEquals(output, 'Yeterli') && codeHas(code, /if\s+enerji/)
    }
  }),

  chapter({
    id: 'planet-06',
    order: 6,
    title: 'Döngü Orbiti',
    subtitle: 'for Döngüsü — Tekrar',
    icon: '🔄',
    color: '#ec4899',
    xp: 160,
    duration: '10 dk',
    objectives: ['for döngüsünü kullanmak', 'range() fonksiyonunu anlamak', 'Tekrarlayan işlemleri otomatikleştirmek'],
    analogy: 'for döngüsü bir playlist gibidir — listedeki her şarkıyı (elemanı) sırayla çalar, bitene kadar devam eder.',
    story: {
      intro: 'Yörüngedeki cisimler sürekli dönüyor. Kaptan Nova: "for ile aynı işi 100 kez yazmak yerine 3 satırda halledersin!"',
      success: 'Döngü ustası oldun — tekrarlar artık senin kontrolünde!'
    },
    concept: {
      title: 'for Döngüsü',
      explanation: 'for, bir dizi veya aralıktaki her eleman için kod bloğunu tekrar çalıştırır. range(başlangıç, bitiş) sayı üretir — bitiş dahil değildir!',
      example: 'for i in range(3):\n    print("Tur", i)\n# Tur 0, Tur 1, Tur 2\n\nfor n in range(1, 4):\n    print(n)\n# 1, 2, 3',
      tip: 'range(1, 4) → 1, 2, 3 verir (4 dahil değil). range(5) → 0,1,2,3,4',
      steps: [
        { title: '1. for yaz', content: 'for degisken in range(...): formatı', code: 'for i in range(1, 4):' },
        { title: '2. Girintili kod', content: 'Her turda çalışacak kodu girintile.', code: '    print(i)' },
        { title: '3. Sonuç', content: 'Döngü bitene kadar tekrarlar.', code: '# 1\\n2\\n3' }
      ]
    },
    examples: [
      { title: '0\'dan 4\'e', code: 'for i in range(5):\n    print(i)', explanation: '0, 1, 2, 3, 4 yazar.' },
      { title: 'Liste ile', code: 'for meyve in ["elma", "armut"]:\n    print(meyve)', explanation: 'Listede gezinir.' }
    ],
    commonMistakes: ['range(1, 3) sadece 1, 2 verir — 3 dahil değil', 'Girinti hatası en sık yapılan hata', 'for i in range(3): sonrası : unutma'],
    challenge: {
      title: 'Yörünge Turu',
      description: '1, 2, 3 sayılarını her biri ayrı satırda yazdır.',
      starterCode: '# for döngüsü ile 1, 2, 3\n\n',
      hints: ['for i in range(1, 4):', '    print(i)', 'Her satırda bir sayı'],
      validator: (output, code) => outputLines(output, ['1', '2', '3']) && codeHas(code, /for\s/)
    }
  }),

  chapter({
    id: 'planet-07',
    order: 7,
    title: 'Liste Takım Yıldızı',
    subtitle: 'Listeler — Veri Koleksiyonları',
    icon: '📋',
    color: '#3b82f6',
    xp: 170,
    duration: '10 dk',
    objectives: ['Liste oluşturmayı öğrenmek', 'İndeks ile elemana erişmek (0\'dan başlar)', 'Liste metodlarını tanımak'],
    analogy: 'Liste bir alışveriş listesi gibidir — sıralı maddeler vardır, 1. madde aslında 0. indekstir (Python böyle sayar!).',
    story: {
      intro: 'Takım yıldızları birbirine bağlı yıldızlardan oluşur — Python listeleri de tam böyle!',
      success: 'Liste ustası oldun — artık birden fazla veriyi tek yerde tutabilirsin!'
    },
    concept: {
      title: 'Listeler',
      explanation: 'Köşeli parantez [] ile oluşturulur. Elemanlara indeks ile erişilir — ilk eleman [0], ikinci [1]. append() sona ekler.',
      example: 'meyveler = ["elma", "armut", "kiraz"]\nprint(meyveler[0])   # elma\nprint(meyveler[1])   # armut\nmeyveler.append("muz")',
      tip: 'len(liste) eleman sayısını verir. Son eleman: liste[-1]',
      steps: [
        { title: '1. Liste oluştur', content: 'Elemanları virgülle ayır, köşeli parantez içine al.', code: 'gezegenler = ["Venüs", "Mars", "Jüpiter"]' },
        { title: '2. İndeks kullan', content: '0 = birinci, 1 = ikinci eleman.', code: 'print(gezegenler[1])  # Mars' },
        { title: '3. Eleman ekle', content: 'append() ile sona ekle.', code: 'gezegenler.append("Satürn")' }
      ]
    },
    examples: [
      { title: 'Erişim', code: 'renkler = ["kirmizi", "mavi"]\nprint(renkler[0])', explanation: 'kirmizi yazar.' },
      { title: 'Uzunluk', code: 'sayilar = [1, 2, 3]\nprint(len(sayilar))  # 3', explanation: '3 eleman var.' }
    ],
    commonMistakes: ['gezegenler[1] ikinci eleman — birinci değil!', 'Liste dışı indeks → IndexError', 'Tek elemanlı liste: [42] — virgül şart değil ama [] gerekli'],
    challenge: {
      title: 'Takım Yıldızı Oluştur',
      description: 'gezegenler = ["Venüs", "Mars", "Jüpiter"] oluştur, ikinci gezegeni (Mars) yazdır.',
      starterCode: '# Liste oluştur ve Mars\'ı yazdır\n\n',
      hints: ['gezegenler = ["Venüs", "Mars", "Jüpiter"]', 'Mars ikinci eleman → indeks 1', 'print(gezegenler[1])'],
      validator: (output, code) =>
        outputEquals(output, 'Mars') && codeHas(code, /gezegenler\s*=/) && codeHas(code, /\[\s*1\s*\]/)
    }
  }),

  chapter({
    id: 'planet-08',
    order: 8,
    title: 'Fonksiyon İstasyonu',
    subtitle: 'Fonksiyonlar — Yeniden Kullanılabilir Kod',
    icon: '⚡',
    color: '#a855f7',
    xp: 180,
    duration: '12 dk',
    objectives: ['def ile fonksiyon tanımlamak', 'Parametre almak ve return kullanmak', 'Fonksiyon çağırmayı öğrenmek'],
    analogy: 'Fonksiyon bir tarif gibidir — malzemeleri (parametreler) alır, işler, yemek (sonuç) döndürür. Bir kez yaz, istediğin kadar kullan.',
    story: {
      intro: 'Uzay istasyonunda her modül bir fonksiyon gibi — girdi alır, işler, çıktı verir.',
      success: 'İlk fonksiyonunu yazdın! Kod tekrarından kurtuldun.'
    },
    concept: {
      title: 'Fonksiyonlar',
      explanation: 'def ile tanımlanır. Parametreler parantez içinde, gövde girintili. return sonucu geri verir — return yoksa None döner.',
      example: 'def selamla(isim):\n    return f"Merhaba, {isim}!"\n\nmesaj = selamla("Kaşif")\nprint(mesaj)',
      tip: 'Fonksiyon tanımı tek başına çalışmaz — çağırman gerek: fonksiyon_adi()',
      steps: [
        { title: '1. def ile tanımla', content: 'def isim(parametre): formatı', code: 'def kare(n):' },
        { title: '2. Gövde yaz', content: 'Girintili satırlarda işlem yap.', code: '    return n * n' },
        { title: '3. Çağır', content: 'Fonksiyon adını parantezle çağır.', code: 'print(kare(5))  # 25' }
      ]
    },
    examples: [
      { title: 'Toplama', code: 'def topla(a, b):\n    return a + b\n\nprint(topla(3, 7))  # 10', explanation: 'İki sayıyı toplar.' },
      { title: 'Parametresiz', code: 'def merhaba():\n    print("Selam!")\n\nmerhaba()', explanation: 'Parametre almayabilir.' }
    ],
    commonMistakes: ['return unutmak → None döner', 'def kare(n) iki nokta unutma', 'print(kare(5)) vs kare(5) — ikisi de geçerli ama farklı'],
    challenge: {
      title: 'Modül Aktive Et',
      description: 'kare(n) fonksiyonu yaz — sayının karesini döndürsün. print(kare(5)) ile 25 yazdır.',
      starterCode: '# kare fonksiyonunu yaz\n\n',
      hints: ['def kare(n):\n    return n * n', 'print(kare(5))', 'Çıktı: 25'],
      validator: (output, code) =>
        outputEquals(output, '25') && codeHas(code, /def\s+kare/) && codeHas(code, /return/)
    }
  }),

  chapter({
    id: 'planet-09',
    order: 9,
    title: 'Sözlük Kütüphanesi',
    subtitle: 'Dictionary — Anahtar-Değer Çiftleri',
    icon: '📚',
    color: '#14b8a6',
    xp: 190,
    duration: '10 dk',
    objectives: ['Sözlük (dict) oluşturmak', 'Anahtar ile değere erişmek', 'get() ile güvenli erişim'],
    analogy: 'Sözlük gerçek bir sözlük gibidir — kelime (anahtar) ararsın, anlamını (değer) bulursun.',
    story: {
      intro: 'Kozmik kütüphanede her kitabın bir anahtarı var. Python sözlükleri tam böyle çalışır!',
      success: 'Sözlük ustası oldun!'
    },
    concept: {
      title: 'Sözlükler (dict)',
      explanation: 'Süslü parantez {} ile oluşturulur. anahtar: değer çiftleri saklar. Köşeli parantez ile erişilir.',
      example: 'rover = {"model": "Perseverance", "gezegen": "Mars"}\nprint(rover["model"])\nprint(rover.get("gezegen"))',
      tip: 'rover.get("yok") hata vermez, None döner. rover["yok"] → KeyError',
      steps: [
        { title: '1. Sözlük oluştur', content: 'anahtar: değer çiftleri', code: 'rover = {"model": "Perseverance"}' },
        { title: '2. Eriş', content: 'Köşeli parantez ile anahtar kullan.', code: 'print(rover["model"])' },
        { title: '3. Güvenli erişim', content: 'get() ile anahtar yoksa hata almazsın.', code: 'print(rover.get("model"))' }
      ]
    },
    examples: [
      { title: 'Basit sözlük', code: 'kisi = {"isim": "Aylin", "yas": 25}\nprint(kisi["isim"])', explanation: 'Aylin yazar.' },
      { title: 'Güncelleme', code: 'puan = {"Ali": 90}\npuan["Ali"] = 95', explanation: 'Değer güncellenir.' }
    ],
    commonMistakes: ['Anahtar tırnak içinde olmalı (string ise)', '{model: "x"} ✗ → {"model": "x"} ✓', 'Liste [] sözlük {} — karıştırma!'],
    challenge: {
      title: 'Kayıt Defteri',
      description: 'rover = {"model": "Perseverance", "gezegen": "Mars"} oluştur, model değerini yazdır.',
      starterCode: '# Sözlük oluştur\n\n',
      hints: ['rover = {"model": "Perseverance", "gezegen": "Mars"}', 'print(rover["model"])', 'Sonuç: Perseverance'],
      validator: (output, code) => outputEquals(output, 'Perseverance') && codeHas(code, /rover\s*=/)
    }
  }),

  chapter({
    id: 'planet-10',
    order: 10,
    title: 'Usta Gezegeni',
    subtitle: 'Final — Hepsini Birleştir',
    icon: '🏆',
    color: '#f97316',
    xp: 300,
    duration: '15 dk',
    objectives: ['Tüm kavramları bir arada kullanmak', 'Gerçek bir mini program yazmak', 'Python Kaşifi unvanını kazanmak!'],
    analogy: 'Son görev bir mezuniyet töreni gibidir — öğrendiğin her şeyi bir araya getirip gerçek bir program yazıyorsun.',
    story: {
      intro: 'Son gezegen! Kaptan Nova: "Tüm becerilerini birleştir — gerçek bir Python programcısı olduğunu kanıtla!"',
      success: 'TEBRİKLER! PyEvren\'i keşfettin ve Python Kaşifi oldun! 🎉🚀👑'
    },
    concept: {
      title: 'Hepsini Birleştir',
      explanation: 'Gerçek programlar değişkenler, döngüler, koşullar, listeler ve fonksiyonları bir arada kullanır. Küçük parçalara böl, test et, birleştir.',
      example: 'sayilar = [2, 4, 6]\ntoplam = 0\nfor n in sayilar:\n    toplam += n\nprint(toplam)  # 12',
      tip: 'toplam += n demek toplam = toplam + n demektir — kısa yazım.',
      steps: [
        { title: '1. Veriyi hazırla', content: 'Liste veya değişkenler oluştur.', code: 'sayilar = [2, 4, 6]' },
        { title: '2. Döngü kur', content: 'Her eleman için işlem yap.', code: 'toplam = 0\nfor n in sayilar:\n    toplam += n' },
        { title: '3. Sonucu göster', content: 'print ile sonucu yaz.', code: 'print(toplam)  # 12' }
      ]
    },
    examples: [
      { title: 'Liste toplamı', code: 'nums = [1, 2, 3]\nt = 0\nfor x in nums:\n    t += x\nprint(t)  # 6', explanation: 'Basit toplama döngüsü.' }
    ],
    commonMistakes: ['toplam değişkenini başlatmayı unut (toplam = 0)', 'Girinti hatası for döngüsünde', 'print(toplam) unutma'],
    challenge: {
      title: 'Final Görev — Liste Toplamı',
      description: 'sayilar = [2, 4, 6] listesindeki sayıları for döngüsü ile topla. Sonuç 12 olmalı.',
      starterCode: 'sayilar = [2, 4, 6]\n# Toplamı hesapla\n\n',
      hints: ['toplam = 0 ile başla', 'for n in sayilar:\n    toplam += n', 'print(toplam)'],
      validator: (output, code) =>
        outputEquals(output, '12') && codeHas(code, /for\s/) && codeHas(code, /toplam/)
    }
  })
];

export const ACHIEVEMENTS = [
  { id: 'first-step', title: 'İlk Adım', desc: 'İlk gezegeni tamamla', icon: '🚀', check: (p) => p.completed.length >= 1 },
  { id: 'explorer', title: 'Kaşif', desc: '5 gezegen keşfet', icon: '🧭', check: (p) => p.completed.length >= 5 },
  { id: 'master', title: 'Usta Kaşif', desc: 'Tüm gezegenleri tamamla', icon: '👑', check: (p) => p.completed.length >= 10 },
  { id: 'no-hints', title: 'Zeka Küresi', desc: 'İpucu kullanmadan 3 görev tamamla', icon: '💡', check: (p) => p.noHintCount >= 3 },
  { id: 'streak-3', title: 'Ateşli Seri', desc: '3 günlük seri yakala', icon: '🔥', check: (p) => p.streak >= 3 },
  { id: 'xp-500', title: 'XP Avcısı', desc: '500 XP topla', icon: '⭐', check: (p) => p.xp >= 500 },
  { id: 'xp-1000', title: 'Evren Ustası', desc: '1000 XP topla', icon: '🌟', check: (p) => p.xp >= 1000 }
];

export function getChapter(id) {
  return CHAPTERS.find(c => c.id === id);
}

export function getNextChapter(currentId) {
  const idx = CHAPTERS.findIndex(c => c.id === currentId);
  return idx >= 0 && idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;
}

export function isChapterUnlocked(chapterId, progress) {
  const chapter = getChapter(chapterId);
  if (!chapter) return false;
  if (chapter.order === 1) return true;
  const prev = CHAPTERS.find(c => c.order === chapter.order - 1);
  return prev ? progress.completed.includes(prev.id) : false;
}
