# Cloudflare R2 Image Storage - Installation Guide

## 🚀 Quick Setup

### 1. Install Dependencies
```bash
npm install @aws-sdk/client-s3
```

### 2. Environment Variables
Add to your `.env.local`:
```env
# Cloudflare R2 Configuration
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key_id
R2_SECRET_ACCESS_KEY=your_secret_access_key
R2_BUCKET_NAME=chompetition-images
R2_PUBLIC_URL=https://your-bucket.your-domain.com
```

### 3. Cloudflare R2 Setup
1. **Create R2 Bucket:**
   - Go to Cloudflare Dashboard → R2 Object Storage
   - Create bucket: `chompetition-images`
   - Enable public access

2. **Create API Token:**
   - Go to "Manage R2 API Tokens"
   - Create token with R2 permissions
   - Copy Account ID, Access Key ID, Secret Access Key

3. **Configure CORS (Optional):**
   ```json
   [
     {
       "AllowedOrigins": ["https://yourdomain.com", "http://localhost:3000"],
       "AllowedMethods": ["GET", "PUT", "POST"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

## 📁 Files Created/Modified

### New Files:
- `src/lib/r2-upload.ts` - R2 upload utilities
- `src/app/actions/upload.ts` - Server actions for uploads
- `src/components/ui/ImageUpload.tsx` - Reusable upload component
- `CLOUDFLARE_R2_SETUP.md` - Detailed setup guide

### Modified Files:
- `src/components/contests/ContestForm.tsx` - Uses ImageUpload component
- `src/app/add-contest/step-2/page.tsx` - Uses ImageUpload component
- `package.json` - Added AWS SDK dependency

## 🎯 Features Implemented

✅ **File Upload:** Drag & drop or click to upload  
✅ **Multiple Images:** Up to 5 images per contest  
✅ **Image Validation:** File type, size, and count validation  
✅ **Progress Indicators:** Upload progress and status  
✅ **Image Preview:** Grid view with remove functionality  
✅ **Server Actions:** Clean server-side upload handling  
✅ **Error Handling:** Comprehensive error messages  
✅ **Type Safety:** Full TypeScript support  

## 🔧 Usage

### In Forms:
```tsx
import ImageUpload from '@/components/ui/ImageUpload';

<ImageUpload
  onImagesChange={(urls) => setValue('imageUrls', urls)}
  maxImages={5}
  existingImages={existingImages}
/>
```

### Server Actions:
```tsx
import { uploadImagesAction } from '@/app/actions/upload';

const result = await uploadImagesAction(files);
if (result.success) {
  console.log('Uploaded URLs:', result.urls);
}
```

## 🛡️ Security Features

- **File Type Validation:** Only JPEG, PNG, WebP allowed
- **Size Limits:** 5MB per file maximum
- **Count Limits:** Maximum 5 images per contest
- **Server-Side Validation:** All validation happens server-side
- **Unique Filenames:** Timestamp + random ID prevents conflicts

## 📊 Performance

- **CDN Delivery:** Images served via Cloudflare's global CDN
- **Caching:** 1-year cache headers for optimal performance
- **Optimized Uploads:** Direct R2 uploads, no intermediate storage
- **Lazy Loading:** Images load only when needed

## 🚨 Important Notes

1. **Environment Variables:** Make sure all R2 env vars are set
2. **Bucket Permissions:** Ensure bucket allows public read access
3. **CORS:** Configure CORS if using custom domain
4. **File Limits:** Current limits: 5MB per file, 5 files max
5. **Error Handling:** Check console for upload errors

## 🔄 Migration from URL Inputs

The system now uses file uploads instead of URL inputs. Existing contests with URL-based images will continue to work, but new contests will use the upload system.

## 📞 Support

If you encounter issues:
1. Check environment variables are set correctly
2. Verify R2 bucket permissions
3. Check browser console for errors
4. Ensure CORS is configured if using custom domain
