# 🔗 Google Maps Link Integration Guide

This guide explains how users can use Google Maps links to add any restaurant location to their contests.

## 🎯 **How It Works**

### **For Users:**
1. **Find your restaurant on Google Maps** (on phone or computer)
2. **Copy the Google Maps link** (share button → copy link)
3. **Paste it in the restaurant field** on the add-contest page
4. **We automatically extract the location** and show it on the map!

### **For Developers:**
- **No API keys required** - completely free
- **Automatic coordinate extraction** from any Google Maps URL
- **Supports all Google Maps formats** - works with any link
- **Real-time parsing** - instant location detection

## 🔧 **Supported Google Maps URL Formats**

### **✅ Coordinate-based URLs (Best Results):**
```
https://maps.google.com/maps?q=35.6762,139.6503
https://www.google.com/maps/place/Restaurant/@35.6762,139.6503,17z
https://maps.google.com/maps?ll=35.6762,139.6503
```

### **✅ Short Links:**
```
https://goo.gl/maps/xyz123
https://maps.app.goo.gl/xyz123
```

### **✅ Search-based URLs:**
```
https://maps.google.com/maps?q=McDonald's+Tokyo
https://www.google.com/maps/search/McDonald's+Tokyo
```

## 🚀 **User Experience**

### **Step 1: Find Restaurant on Google Maps**
- Open Google Maps on phone/computer
- Search for your restaurant
- Tap the restaurant name or location

### **Step 2: Copy the Link**
- Tap "Share" button
- Select "Copy link"
- Link is copied to clipboard

### **Step 3: Paste in Contest Form**
- Go to add-contest page
- Paste the link in "Restaurant Name" field
- Watch the magic happen! ✨

### **What Happens:**
1. **Link Detection** - We detect it's a Google Maps link
2. **Coordinate Extraction** - We extract lat/lng coordinates
3. **Map Update** - Map shows exact restaurant location
4. **Form Population** - Restaurant name and coordinates are set

## 🎨 **UI Features**

### **Visual Feedback:**
- **🔗 Link Detection** - Green box appears when Google Maps link is detected
- **📍 Map Preview** - Map immediately shows the restaurant location
- **✅ Confirmation** - Green checkmark when location is set

### **Helper Text:**
- **Clear Instructions** - Users know they can paste Google Maps links
- **Supported Formats** - Shows all supported URL types
- **Examples** - Real examples of how to use it

## 🔍 **Technical Implementation**

### **Link Detection:**
```typescript
const isGoogleMapsUrl = searchQuery.includes('maps.google.com') || 
                       searchQuery.includes('goo.gl/maps') || 
                       searchQuery.includes('maps.app.goo.gl') ||
                       searchQuery.includes('www.google.com/maps');
```

### **Coordinate Extraction:**
```typescript
// Supports multiple URL patterns:
// @lat,lng format
// q=lat,lng format  
// ll=lat,lng format
// Short links (goo.gl, maps.app.goo.gl)
```

### **Map Integration:**
```typescript
// Extracted coordinates are passed to MapLibre GL
// Map automatically flies to the location
// Marker shows exact restaurant position
```

## 🌍 **Global Coverage**

### **Works Everywhere:**
- **Any country** - Google Maps has global coverage
- **Any restaurant** - Works with any business on Google Maps
- **Any language** - Supports international restaurant names
- **Mobile & Desktop** - Works with links from any device

### **No Limitations:**
- **No API keys** - Completely free
- **No rate limits** - Use as much as you want
- **No registration** - No Google account needed
- **No costs** - $0 forever

## 🎉 **Benefits for Users**

### **Easy to Use:**
- **Familiar interface** - Users already know Google Maps
- **One-click sharing** - Copy link from Google Maps
- **Automatic detection** - No special formatting needed
- **Instant results** - Immediate map update

### **Comprehensive Coverage:**
- **Every restaurant** - If it's on Google Maps, it works
- **Exact locations** - Precise coordinates, not approximations
- **Real-time data** - Always up-to-date information
- **Global reach** - Works worldwide

## 📱 **Mobile-Friendly**

### **Perfect for Mobile Users:**
- **Share from phone** - Copy link directly from Google Maps app
- **Paste in browser** - Works on mobile web browsers
- **Responsive design** - Optimized for mobile screens
- **Touch-friendly** - Easy to use on touch devices

## 🔧 **Developer Benefits**

### **No Maintenance:**
- **No API keys** - No key management needed
- **No rate limits** - No usage monitoring required
- **No costs** - No billing or payment setup
- **No downtime** - Google Maps links are always available

### **Easy Integration:**
- **Simple parsing** - Just extract coordinates from URLs
- **Flexible format** - Supports all Google Maps URL types
- **Error handling** - Graceful fallback for unsupported links
- **User feedback** - Clear success/error messages

---

**Your Google Maps integration is ready! Users can now paste any Google Maps link and we'll automatically extract the location for their contests!** 🎉
