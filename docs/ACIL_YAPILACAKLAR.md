# 🚨 Acil Yapılacaklar Listesi

## 1. Environment Variables Kontrolü (5 dakika)

### Zorunlu Kontroller

#### `.env.local` Dosyası Var mı?
```bash
# Test edin:
cat .env.local
```

#### Gerekli Değişkenler

**Supabase (Zorunlu):**
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc... (anon key)
SUPABASE_PROJECT_ID=xxx
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**Cloudflare R2 (Resim yüklemek için zorunlu):**
```env
R2_ACCOUNT_ID=xxx
R2_BUCKET_NAME=chompetition-images
R2_ACCESS_KEY_ID=xxx
R2_SECRET_ACCESS_KEY=xxx
R2_PUBLIC_URL=https://your-bucket.r2.dev
```

**Google OAuth (Opsiyonel - sadece Google login için):**
```env
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
```

### Kontrol Komutu:
```bash
# Tüm değişkenlerin varlığını kontrol edin
cat .env.local | grep -E "SUPABASE|R2"
```

---

## 2. Database Migration (10 dakika)

### Yöntem 1: Supabase Dashboard (ÖNERİLİR)
1. https://app.supabase.com/project/_/sql/new
2. `supabase-migration.sql` dosyasını aç
3. İçeriğini kopyala
4. SQL Editor'e yapıştır
5. "Run" butonuna tıkla

### Yöntem 2: Script ile
```bash
npm run migrate
```

### Kontrol:
- ✅ `challenges` tablosu var mı?
- ✅ `users` tablosu var mı?
- ✅ `attempts` tablosu var mı?
- ✅ `reviews` tablosu var mı?

---

## 3. Lint Hatalarını Düzelt (Öncelikli)

### En Kritik Dosyalar:

#### a) `src/app/contests/[id]/page.tsx` (18 HATA!)
**Sorun:** `any` tipi kullanılmış

**Örnek Düzeltme:**
```typescript
// ❌ YANLIŞ
const contest: any = data.data

// ✅ DOĞRU
interface ContestData {
  id: string;
  title: string;
  // ... diğer field'lar
}
const contest: ContestData = data.data
```

#### b) Context ve Lib Dosyaları
- `src/contexts/LanguageContext.tsx` - `any` kullanılmış
- `src/lib/step-navigation.ts` - `any` kullanılmış
- `src/components/contests/EditAttemptModal.tsx` - `any` kullanılmış

**Basit Çözüm:** Her dosyaya uygun interface ekle

---

## 4. Production Build Test

```bash
# Build test
npm run build

# Hataları kontrol et
npm run lint
```

---

## 5. İlk Çalıştırma

### Development Mode:
```bash
npm run dev
```

### Kontrol Listesi:
- [ ] Ana sayfa açılıyor mu?
- [ ] Login sayfası çalışıyor mu?
- [ ] Contest listesi görünüyor mu?
- [ ] Resim yükleme çalışıyor mu?

---

## 🎯 Öncelik Sırası

### Bugün Yapılacaklar:
1. ✅ middleware.ts path hatası (YAPILDI)
2. ⏳ Environment variables kontrolü
3. ⏳ Database migration
4. ⏳ TypeScript hataları (en azından 10 tanesini düzelt)

### Bu Hafta Yapılacaklar:
1. Tüm TypeScript hatalarını düzelt
2. Unused variables temizle
3. Image optimization (<img> → <Image />)
4. Production deploy testi

---

## 📊 Durum Raporu

| Görev | Durum | Süre |
|-------|-------|------|
| middleware.ts düzeltme | ✅ TAMAMLANDI | 2 dk |
| Environment kontrol | ⏳ PENDING | 5 dk |
| Database migration | ⏳ PENDING | 10 dk |
| TypeScript düzeltme | ⏳ PENDING | 2-3 saat |
| Code quality | ⏳ PENDING | 1-2 saat |

**Toplam Tahmini Süre:** 4-6 saat

---

## 🚀 Hızlı Başlangıç

Eğer hemen test etmek istiyorsanız:

```bash
# 1. Environment variables kontrolü
cat .env.local

# 2. Build test
npm run build

# 3. Dev server
npm run dev
```

Sorun çıkarsa:
- `UYGULAMA_DEGERLENDIRME.md` dosyasına bakın
- Lint hataları: `npm run lint` sonuçlarını kontrol edin
- Database: Supabase dashboard'u kontrol edin

---

## ⚠️ Önemli Uyarılar

1. **.env.local dosyası commit etmeyin!** (.gitignore'da zaten var)
2. **NEXT_PUBLIC_ prefix'i olan değişkenler** client-side'da erişilebilir
3. **Supabase credentials** güvenli tutulmalı
4. **R2 credentials** sadece server-side kullanılmalı

---

Good luck! 🍀

