# 🆓 Free Restaurant Search Setup Guide

This guide explains how to use the **completely free** restaurant search and map integration in your Chompetition app.

## 🎉 **What You Get (100% FREE!)**

### **Restaurant Search Features:**
- ✅ **OpenStreetMap + Nominatim** - No API keys required
- ✅ **Google Maps Link Parsing** - Paste any Google Maps link
- ✅ **Global Coverage** - Works worldwide
- ✅ **Real-time Search** - Instant results as you type
- ✅ **Rich Location Data** - Addresses, coordinates, city info

### **Map Features:**
- ✅ **MapLibre GL** - Free, open-source map engine
- ✅ **Beautiful Styling** - Modern, responsive design
- ✅ **Interactive Markers** - Animated restaurant pins
- ✅ **Precise Locations** - Exact coordinates from search results
- ✅ **No API Keys Required** - Completely free to use

## 🔧 **How It Works**

### **1. Restaurant Name Search**
- Type a restaurant name (e.g., "McDonald's")
- Enter city and country (e.g., "Tokyo, Japan")
- Get instant results from OpenStreetMap database

### **2. Google Maps Link Support**
- Paste any Google Maps link:
  - `https://maps.google.com/maps?q=restaurant+name`
  - `https://goo.gl/maps/xyz123`
  - `https://maps.app.goo.gl/xyz123`
- Automatically extracts coordinates and shows on map

### **3. Map Integration**
- Uses MapLibre GL (free alternative to Google Maps)
- Beautiful CartoDB Voyager style
- Animated restaurant markers
- Responsive and mobile-friendly

## 🚀 **Setup Instructions**

### **Step 1: No API Keys Needed!**
The system works completely free using:
- **Nominatim (OpenStreetMap)** for restaurant search
- **MapLibre GL** for map display
- **No registration or API keys required**

### **Step 2: Test the Integration**
1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Go to the "Add Contest" page:**
   - Navigate to `http://localhost:3000/add-contest`

3. **Test restaurant search:**
   - Enter a city and country (e.g., "Tokyo, Japan")
   - Type a restaurant name (e.g., "McDonald's")
   - See instant results from OpenStreetMap

4. **Test Google Maps link parsing:**
   - Copy a Google Maps link from your phone/browser
   - Paste it in the restaurant search field
   - Watch it automatically extract coordinates and show on map

## 🎯 **Usage Examples**

### **Restaurant Name Search:**
```
City, Country: "Paris, France"
Restaurant Name: "McDonald's"
Result: Shows all McDonald's locations in Paris
```

### **Google Maps Link:**
```
Paste: "https://maps.google.com/maps?q=McDonald's+Paris"
Result: Extracts exact coordinates and shows on map
```

## 🌍 **Supported Features**

### **Restaurant Search:**
- ✅ Search by restaurant name
- ✅ Filter by city and country
- ✅ Global database coverage
- ✅ Real-time results
- ✅ No rate limits

### **Google Maps Integration:**
- ✅ Parse Google Maps links
- ✅ Extract coordinates automatically
- ✅ Support all Google Maps URL formats
- ✅ Works with shared links from mobile

### **Map Display:**
- ✅ Beautiful MapLibre GL rendering
- ✅ Animated restaurant markers
- ✅ Responsive design
- ✅ Mobile-friendly
- ✅ No API key requirements

## 🆓 **Why This Solution is Better**

### **Cost:**
- **$0/month** - Completely free forever
- **No API keys** - No registration required
- **No rate limits** - Use as much as you want
- **No billing** - No credit card needed

### **Reliability:**
- **OpenStreetMap** - Community-driven, always updated
- **MapLibre GL** - Open-source, no vendor lock-in
- **Global coverage** - Works everywhere
- **No downtime** - Multiple data sources

### **Features:**
- **Google Maps link support** - Best of both worlds
- **Rich data** - Addresses, coordinates, city info
- **Beautiful UI** - Modern, responsive design
- **Fast performance** - Optimized for speed

## 🔧 **Technical Details**

### **Data Sources:**
- **Nominatim (OpenStreetMap)** - Restaurant search
- **MapLibre GL** - Map rendering
- **CartoDB Voyager** - Map styling

### **Supported Google Maps Formats:**
- `https://maps.google.com/maps?q=lat,lng`
- `https://www.google.com/maps/place/name/@lat,lng`
- `https://maps.google.com/maps?ll=lat,lng`
- `https://goo.gl/maps/xyz123`
- `https://maps.app.goo.gl/xyz123`

## 🎉 **Ready to Use!**

Your restaurant search and map integration is now **100% free** and ready to use! No setup required, no API keys needed, and no costs ever.

Just start your development server and test it out! 🚀
