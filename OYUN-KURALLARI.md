# YazYaz — Oyun Kuralları

Bu belge, YazYaz'ın temel oynanışını, zamanlayıcıları, özel yetenekleri ve puanlama sistemini özetler.

---

## Nasıl Oynanır?

1. Ekranın üstünde **hedef kelime** görünür.
2. Alttaki **tahtada** bu kelimenin harflerine **doğru sırayla** dokunursun.
3. Tüm harfleri doğru seçtiğinde kelime tamamlanır:
   - Seçtiğin harfler **patlar** ve tahtadan silinir.
   - Kalan harfler **aşağı kayar** (sütunlar içinde yerçekimi gibi).
   - Boşalan üst hücrelere **yeni harfler** düşer.
4. Yeni bir hedef kelime gelir; tur devam eder.

Yanlış sırayla dokunursan seçim sıfırlanır. Doğru kelimeyi oluşturana kadar denemeye devam edebilirsin.

### Oyun modları

| Mod | Açıklama |
|-----|----------|
| **Solo** | Süre sınırı yok — tahtayı temizleyene kadar oyna; geçen süre kaydedilir. |
| **1v1 Düello** | Arkadaşınla aynı anda oyna; **2 dakika** sonunda en yüksek puan kazanır. İkiniz de **aynı tahta** ve **aynı kelimelerle** başlarsınız — eşit şartlarda yarış. Düelloya özel: **2×** ve **Shuffle**. |

---

## Zamanlayıcılar

YazYaz'da kelime süresi her modda vardır; maç süresi yalnızca düelloda vardır.

### Maç süresi (yalnızca Düello — 2 dakika)

**1v1 düelloda** tur **2 dakika** sürer. Süre dolunca maç biter ve kim daha yüksek puan aldıysa o kazanır.

**Solo'da maç süresi yoktur.** Üstte geçen süre gösterilir; oyun tahtayı temizlediğinde (veya pes ettiğinde) biter.

### Kelime süresi

Her kelime için ayrı bir **kelime zamanlayıcısı** çalışır. Süre şunlara göre belirlenir:

- Kelimenin **uzunluğu** (harf sayısı)
- Tahtanın **doluluk oranı**
- Kelimedeki harflerin tahtada **ne kadar nadir** olduğu
- Oyunun başındaki **ısınma bonusu** (ilk kelimeler biraz daha uzun süre verir)

Zamanlayıcı dolduğunda kelime henüz bitmemişse **fazla süre** başlar: her saniye toplam skorundan **5 puan** düşülür. Kelimeyi bitirdiğinde veya atladığında ceza durur.

> **İpucu:** Kelime süresi dolunca bar boşalır. Ne kadar erken bitirirsen o kadar yüksek hız bonusu alırsın.

---

## Özel Yetenekler

### Atla (Solo ve Düello)

Zorlandığın kelimeyi **atlayarak** bir sonrakine geçebilirsin.

- Doğrudan puan cezası yoktur.
- **Serini** sıfırlar.
- Düelloda **2× modunu** sonlandırır.
- Solo modda bir sonraki kelimelerin süresini etkileyebilir (adaptif zamanlayıcı).

### 2× Bonus (yalnızca Düello)

Maç başına **bir kez** kullanılabilir.

- Aktifken kelime süresi **yarıya iner**.
- Aynı sürede bitirdiğin kelimeler **daha yüksek puan** verir.
- Ardışık kelimeleri kaçırmadan bulursan bonus **büyümeye devam eder** (süre biraz daha kısalır, puan çarpanı artar).
- Kelimeyi **kaçırırsan**, **atlar**san veya **süre dolarsa** 2× modu biter ve bir daha kullanılamaz.

Risk–ödül hamlesi: hızlı ve isabetli oynayabilirsen skoru ciddi şekilde yükseltir.

### Shuffle / Karıştır (yalnızca Düello)

Maç başına **bir kez** kullanılır. Ekranın altındaki **zar** butonudur.

- Senin tahtana dokunmaz — **rakibin tahtasını** karıştırır.
- Rakibin tahtasındaki harfler yerlerinde **rastgele yeniden dağılır**; aynı harfler kalır, sadece konumları değişir.
- Rakibin o anda seçili harfleri **sıfırlanır** (yazmakta olduğu kelime bozulur).
- Bir kez kullandıktan sonra buton kilitlenir; rakibin de sana karşı bir Shuffle hakkı vardır.

Amaç: rakip iyi bir kelimeye yaklaşırken tahtasını bozup tempo kaybettirmek.

---

## Puanlama

Her doğru kelime için puan şu faktörlerin çarpımıyla hesaplanır:

| Faktör | Ne anlama gelir? |
|--------|------------------|
| **Taban puan** | Kelime uzunluğu — kısa kelimeler az, uzun kelimeler çok puan verir. |
| **Harf nadirliği** | Kelimedeki harfler tahtada seyrekse bonus; her yerde varsa daha az. |
| **Stres (süre baskısı)** | O kelimeye verilen süre ne kadar kısaysa puan o kadar yüksek. Örn. 2× modunda süre yarıya iner → aynı çözüm daha çok puan getirir. |
| **Hız bonusu** | Kelimeyi ne kadar erken bitirdiğine bağlı; kısa sürede bitirmek ekstra puan. |

### Taban puan tablosu

| Harf sayısı | Taban puan |
|-------------|------------|
| 3 | 1 |
| 4 | 2 |
| 5 | 4 |
| 6 | 7 |
| 7 | 11 |
| 8 | 16 |

### Üç örnek

**Örnek 1 — Kelime uzunluğu**

Aynı hızda iki kelimeyi tamamladığını düşün:

- **"bal"** (3 harf) → yaklaşık **10 puan**
- **"balon"** (5 harf) → yaklaşık **28–50 puan**

Uzun kelimeler hem daha zor hem de taban puanda daha yüksek başlar.

---

**Örnek 2 — Tahtadaki harf nadirliği**

**"balon"** kelimesini aynı hızda çözdüğünü hayal et:

- Harfler tahtada **seyrek** (her harf farklı köşede) → yaklaşık **51 puan**
- Aynı harfler tahtada **bol bol** var → yaklaşık **28 puan**

Tahtada zor bulunan harfleri kullanmak ekstra ödüllendirilir.

---

**Örnek 3 — 2× modu (düello)**

**"kale"** kelimesini normal tempoda bitirdiğinde yaklaşık **17 puan** alırsın.

Aynı kelimeyi **2× aktifken** (süre yarıya indiği için) aynı hızda bitirirsen yaklaşık **33 puan** alırsın — neredeyse iki katı.

Ama süre dolduğunda saniye başına 5 puan kaybedersin; 2× modunda bir hata tüm bonusu sonlandırır.

---

## Kısa Özet

```
Hedef kelimeyi gör → Tahtada harflere sırayla dokun → Kelime tamamlanınca harfler patlar, tahta kayar
Hızlı ol → Daha çok puan | Süre dolunca → Saniye başına −5 puan
Düelloda: Atla (seriyi sıfırlar) | 2× (bir kez, riskli ama güçlü) | Shuffle (rakibin tahtasını karıştır, bir kez)
```
