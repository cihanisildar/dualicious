# URL-Based Step Navigation Implementation Plan

## 🎯 **Current Problem**
- Using `sessionStorage` for step data
- Data lost on page refresh
- Can't bookmark specific steps
- Poor browser navigation experience
- Not following web best practices

## ✅ **Proposed Solution: URL Parameters**

### **Benefits:**
1. **Bookmarkable URLs** - Users can save and return to any step
2. **Browser Navigation** - Back/forward buttons work properly
3. **Shareable Links** - Can share specific step with data
4. **Data Persistence** - Survives page refresh and browser restart
5. **Better UX** - No data loss, proper navigation
6. **SEO Friendly** - Search engines can index steps
7. **Debugging** - Easy to debug specific steps

### **Implementation Strategy:**

#### **1. URL Structure**
```
/add-contest/step-1?title=My%20Contest&description=Amazing%20challenge&category=Quantity&difficulty=Intermediate&timeLimit=30%20minutes

/add-contest/step-2?title=My%20Contest&description=Amazing%20challenge&category=Quantity&difficulty=Intermediate&timeLimit=30%20minutes&rules=Complete%20in%20time&prize=Free%20meal

/add-contest/step-3?title=My%20Contest&description=Amazing%20challenge&category=Quantity&difficulty=Intermediate&timeLimit=30%20minutes&rules=Complete%20in%20time&prize=Free%20meal&location=New%20York%2C%20USA&restaurant=Joe%27s%20Diner

/add-contest/step-4?title=My%20Contest&description=Amazing%20challenge&category=Quantity&difficulty=Intermediate&timeLimit=30%20minutes&rules=Complete%20in%20time&prize=Free%20meal&location=New%20York%2C%20USA&restaurant=Joe%27s%20Diner&coordinates=%7B%22lat%22%3A40.7128%2C%22lng%22%3A-74.0060%7D
```

#### **2. Data Flow**
- **Step 1 → Step 2**: Add step 1 data to URL params
- **Step 2 → Step 3**: Add step 2 data to existing URL params
- **Step 3 → Step 4**: Add step 3 data to existing URL params
- **Step 4**: Submit all data from URL params

#### **3. Key Components**

**Utility Functions** (`src/lib/step-navigation.ts`):
- `buildStepUrl()` - Build URL with form data
- `getFormDataFromUrl()` - Extract data from URL params
- `updateUrlWithFormData()` - Navigate with data

**Updated Step Pages**:
- Use `useSearchParams()` to get data from URL
- Use `useRouter()` to navigate with data
- Initialize forms with URL data
- Update URL on form changes

#### **4. Implementation Steps**

1. **Create utility functions** ✅
2. **Update Step 1 page**:
   - Get data from URL params
   - Initialize form with URL data
   - Navigate to step 2 with form data in URL

3. **Update Step 2 page**:
   - Get previous data from URL params
   - Add new step 2 data to URL
   - Navigate to step 3 with combined data

4. **Update Step 3 page**:
   - Get previous data from URL params
   - Add new step 3 data to URL
   - Navigate to step 4 with combined data

5. **Update Step 4 page**:
   - Get all data from URL params
   - Submit complete form data
   - Clear URL params on success

#### **5. Data Handling**

**Simple Fields** (strings):
- Direct URL encoding/decoding
- Example: `title=My%20Contest`

**Complex Fields** (arrays, objects):
- JSON stringify for URL
- Example: `coordinates=%7B%22lat%22%3A40.7128%2C%22lng%22%3A-74.0060%7D`

**File Uploads** (images):
- Store in temporary state
- Don't put in URL (too large)
- Handle separately

#### **6. Error Handling**

- **Invalid URL params**: Redirect to step 1
- **Missing required data**: Show validation errors
- **Malformed data**: Graceful fallback to defaults

#### **7. User Experience**

- **Form persistence**: Data survives refresh
- **Browser navigation**: Back/forward works
- **Bookmarking**: Can bookmark any step
- **Sharing**: Can share step with data
- **Loading states**: Show loading while parsing URL

### **Migration Strategy**

1. **Phase 1**: Implement URL-based navigation
2. **Phase 2**: Remove sessionStorage dependencies
3. **Phase 3**: Add URL validation and error handling
4. **Phase 4**: Test and polish

### **Testing Checklist**

- [ ] Step 1 → Step 2 navigation with data
- [ ] Step 2 → Step 3 navigation with data
- [ ] Step 3 → Step 4 navigation with data
- [ ] Page refresh preserves data
- [ ] Browser back/forward works
- [ ] Bookmarking works
- [ ] URL sharing works
- [ ] Form validation works
- [ ] Error handling works
- [ ] File uploads work (separate from URL)

### **Benefits Over Current System**

| Current (sessionStorage) | New (URL params) |
|-------------------------|------------------|
| ❌ Data lost on refresh | ✅ Data persists |
| ❌ Can't bookmark steps | ✅ Bookmarkable |
| ❌ No browser navigation | ✅ Proper navigation |
| ❌ Can't share links | ✅ Shareable |
| ❌ Poor UX | ✅ Better UX |
| ❌ Not SEO friendly | ✅ SEO friendly |

This approach follows web standards and provides a much better user experience!
