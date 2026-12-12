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

## Hızlı başlangıç (5 adım)

1. Bu depoyu indirin ya da klonlayın.
2. Claude Code'u paketin klasöründe açıp `/setup` komutunu çalıştırın ve yeni projenizin yolunu verin.
3. Kurulum sorularını yanıtlayın (dil, proje, ekip, risk alanları, yayın süreci, modeller, hafıza). Emin değilseniz önerilen varsayılanları kabul edin; dili Türkçe seçin.
4. Ajan `template/` klasörünü kopyalar, yer tutucuları doldurur, başlangıç hafızasını Claude Code'un hafıza klasörüne kurar ve `node scripts/docs-check.mjs` çalıştırır.
5. Çalışmaya başlayın. Oturum başında ajan `docs/START.md` okur; sonunda `/session-close`; haftada bir `/weekly-memory-review` çalıştırın.

Denetleyici için Node 20 ve üstü yeterli; başka kurulum yok.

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
