# agent-memory-kit

Yapay zeka kodlama ajanları için (Claude Code'a göre hazırlanmış) bir "ikinci beyin" başlangıç paketi. Gerçek bir ürün geliştirirken biriken çalışma kurallarını, süreçleri ve alınan dersleri, her yeni projenin ilk günden bilmesi gereken bir pakete çevirir.

[English](README.md)

## Neden

Kodlama ajanları unutur. Her yeni proje, her `/clear`, her yeni bilgisayar sıfırdan başlar: ajan tahmin yürütür, eski hataları tekrarlar, soruları kaybeder, sahip aynı tercihleri yeniden anlatır. Bu paket bilgiyi dosyalarda tutar:

- **Gerekçeli kurallar** (`memory/`, `template/docs/working-style.tr.md`): her biri NEDEN var olduğunu söyleyen 40 başlangıç kuralı. Gerekçe geçerliliğini yitirirse kural değiştirilir.
- **"Şu olursa ne yapılır"** (`playbook/`): belirti, ilk kontrol, çözüm ve doğan kural; kırılgan test, başarısız yayın, kaybolan soru, sızan sır vb. için.
- **Kayıtlar** (`template/docs/`): tüm işler için tek liste, gerekçeli kararlar, özellik kartları, günlük, hata geçmişi, günlük kutucuklu listeler.
- **Ekip** (`template/.claude/agents/`, `template/docs/team.md`): bir koordinatör ve rol ajanları; maliyet için model seviyeleri.
- **Otomasyon** (`scripts/docs-check`): bağımlılıksız denetleyici: iş listesi, bağlantı denetimi, tarihli takipler.
- **Kurulum ajanı** (`/setup`): size sorular sorar ve hepsini kurar.

## Hızlı başlangıç

Denetleyici için Node 20 ve üstü yeterli; başka kurulum yok. Önce bu depoyu indirin ya da klonlayın, sonra Claude Code'u paketin klasöründe açıp `/setup` çalıştırın. Hedef klasöre bakıp yolu kendisi seçer.

### Yeni proje

1. `/setup` çalıştırın ve yeni (boş) proje klasörünün yolunu verin.
2. Kurulum sorularını yanıtlayın (dil, proje, ekip, risk alanları, yayın süreci, modeller, hafıza). Emin değilseniz önerilen varsayılanları kabul edin; dili Türkçe seçin.
3. Ajan `template/` klasörünü kopyalar, yer tutucuları doldurur, başlangıç hafızasını Claude Code'un hafıza klasörüne kurar, `.agent-memory-kit.json` dosyasını yazar ve `node scripts/docs-check.mjs` çalıştırır.
4. Çalışmaya başlayın. Oturum başında ajan `docs/START.md` okur; sonunda `/session-close`; haftada bir `/weekly-memory-review` çalıştırın.

### Mevcut proje

1. `/setup` çalıştırın ve içinde dosyalar olan projenin yolunu verin. Kurulum dosyaları görür ve "mevcut proje" kipine geçer.
2. Hiçbir şeyi ezmez. Eksik dosya kopyalanır, aynı olan atlanır; farklı olan için siz seçersiniz: benimki kalsın, paketinki gelsin ya da birleştir (paketin eksik bölümleri sona eklenir).
3. Eski yapılacaklar ya da iş listesi dosyaları `docs/WORK.md` içine aktarılabilir; eski dosyalar silinmez, isterseniz başına "taşındı" notu eklenir. Aynı adlı ajanlarınız korunur. Hafızaya yalnız sizde olmayan kurallar eklenir.
4. Bir şey yazılmadan önce tek bir özet görür ve tek "evet" dersiniz; depoda kaydedilmemiş değişiklik varsa önce commit ya da stash noktası alınır.

## Güncelleme

Kurulu projenin içinde `/kit-update` çalıştırın. Paketi `.agent-memory-kit.json` üzerinden bulur, sürümünüzden bu yana CHANGELOG girişlerini gösterir, yeni ve değişen kuralları, oyun kitabı girişlerini ve şablon dosyalarını listeler. Hiç düzenlemediğiniz dosyaları günceller, düzenlediklerinizde "benimki / paketinki / birleştir" sorar, yalnız onayladığınızı uygular, denetleyiciyi çalıştırır ve yerelde commit eder. Asla push etmez.

## Sık sorulanlar

- **Kaldırabilir miyim?** Evet. Paketin eklediği dosyaları (liste `.agent-memory-kit.json` içindeki `files`), istemediğiniz hafıza kurallarını (`memoryRules`) ve manifest dosyasını silin. Kendi dosyalarınıza ve geçmişe dokunulmaz; git her şeyi geri alabilir.
- **Hangi dosyaları düzenleyebilirim?** Hepsini. Paket yalnızca kurulum anındaki içerik özetini (hash) tutar; böylece güncelleme sizin düzenlemelerinizi dokunulmamış dosyalardan ayırır ve sormadan ezmez. İstisna: projede sürekli düzenlenen kayıtlar (`docs/WORK.md`, `LOG.md`, `DECISIONS.md`, `FEATURES.md`, `BUGS.md`, `archive/WORK-CLOSED.md`, `daily/`) kurulumda bir kez kopyalanır; sonra izlenmez ve güncellenmez. Kurulumda kendi halinde bıraktığınız ya da birleştirdiğiniz dosya sessizce değiştirilmez; yalnız paket onu yeniden değiştirirse sorulur. Kural ve dosya adları sabit kalmalı, çünkü güncelleme adla eşleştirir.
- **Manifest ne içerir?** Paket sürümü ve kaynak yolu, kurulum tarihi, dil, paketler, ajanlar, kurulan ve bırakılan hafıza kuralları (hash ile) ve kurulan şablon dosyaları (hash ile). Sır ve kişisel veri yok.
- **Bir yere veri gönderir mi?** Hayır. Her şey yerel dosyadır; paket hiçbir sunucuyla konuşmaz ve push etmez. Paketin `git pull` işlemi yalnız siz "evet" derseniz yapılır.

## Nasıl çalışır

```
 sahip <--- sade raporlar, "cevap bekleyen" bloğu ---> koordinatör (ana oturum, ince)
                                                          |
     rol ajanları  --  başlangıç hafızası  --  proje belgeleri  --  scripts/docs-check
     (S0..S3, testi        (40 kural + neden)    START WORK DECISIONS      iş listesi, kimlik kaybı,
      başka model yazar)                         FEATURES LOG BUGS         tarihli takip, bozuk bağlantı
                          playbook: şu olursa ne yapılır
              /session-close   /weekly-memory-review   /promote-rule
```

Her şey düz markdown ve tek bir betik. Hiçbir şey makinenizden çıkmaz; kurulum ajanı sır istemez.

## İçindekiler

| Yol | İçerik |
|---|---|
| `template/` | Yeni projeye kopyalanan dosyalar |
| `memory/` | Başlangıç hafızası (40 kural) ve 4 hafıza türünün açıklaması |
| `playbook/` | 18 "şu olursa ne yapılır" kaydı |
| `domain-packs/` | Ürün alanına özel isteğe bağlı kurallar (ödeme/finans) |
| `scripts/` | `docs-check` (+ testler), `leak-scan` |
| `CONTRIBUTING.md` | Kural önerme ve temizleme kontrol listesi (İngilizce) |

## Katkı

Kendi projenizde öğrendiğiniz ders herkes için kural olabilir: projede `/promote-rule` çalıştırın; proje özelliklerini ayıklar, inceleyeceğiniz dal ve çekme isteği metnini hazırlar. Önce `CONTRIBUTING.md` okuyun. Projenizden sır ya da isim eklemeyin (`SECURITY.md`).

## Lisans

MIT. `LICENSE` dosyasına bakın.
