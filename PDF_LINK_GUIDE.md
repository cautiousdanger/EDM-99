# 📄 PDF Link Guide - Embed Download Link in PDF

This guide shows you how to add a clickable link in your PDF that opens a form, collects user details, stores them in MongoDB, and allows you to export to Excel.

## 🎯 Complete Flow

```
PDF with Link → User Clicks Link → Form Opens → User Fills Details → 
Data Saved to MongoDB → File Downloads → Admin Exports to Excel
```

## 📋 Step-by-Step Instructions

### Step 1: Upload Your File and Get the Link

1. **Start your servers:**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev
   
   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

2. **Upload your file:**
   - Go to: `http://localhost:5173/admin/upload`
   - Click "Choose File" and select your PDF/DOCX file
   - Click "Upload File"
   - **Copy the download link** (e.g., `http://localhost:5173/download/abc123xyz`)

### Step 2: Add Link to Your PDF

#### Method 1: Using Adobe Acrobat (Recommended)

1. **Open your PDF** in Adobe Acrobat
2. **Go to Tools** → **Edit PDF** → **Link**
3. **Draw a rectangle/button** where you want the link (e.g., "Get EDM" button)
4. **In the Link Properties dialog:**
   - Select **"Open a web page"**
   - Paste your link: `http://localhost:5173/download/abc123xyz`
   - Click **"Set Link"**
5. **Save your PDF**

#### Method 2: Using Microsoft Word (Then Convert to PDF)

1. **Open Microsoft Word**
2. **Type your link text** (e.g., "Click here to download")
3. **Select the text**
4. **Right-click** → **Hyperlink** (or press Ctrl+K)
5. **Paste your link:** `http://localhost:5173/download/abc123xyz`
6. **Click OK**
7. **Save as PDF:** File → Save As → PDF

#### Method 3: Using Online PDF Editors

1. Upload your PDF to an online editor (e.g., PDFescape, SmallPDF)
2. Add a hyperlink/text box
3. Paste your link: `http://localhost:5173/download/abc123xyz`
4. Download the edited PDF

### Step 3: Test the Link

1. **Open your PDF** with the embedded link
2. **Click the link/button**
3. **It should open** a form page asking for:
   - First Name
   - Last Name
   - Email
   - Phone Number
   - Company

### Step 4: User Fills Form and Downloads

1. **User fills the form** with their details
2. **Clicks "Submit & Download"**
3. **File downloads automatically**
4. **Data is saved to MongoDB** (database: "file")

### Step 5: View and Export Data to Excel

1. **Go to admin page:** `http://localhost:5173/admin/leads`
2. **See all submissions** in the table
3. **Click "Export to Excel"** button
4. **Excel file downloads** with all details:
   - Downloaded By (Full Name)
   - First Name
   - Last Name
   - Email
   - Phone
   - Company
   - File Downloaded
   - File ID
   - Download Date
   - IP Address

## 🔗 Link Format

Your download link will look like:
```
http://localhost:5173/download/{fileId}
```

Example:
```
http://localhost:5173/download/abc123xyz456
```

## 📊 What Happens When User Clicks Link

1. **Form Page Opens** (`/download/{fileId}`)
2. **User sees a beautiful form** asking for details
3. **User fills in:**
   - First Name *
   - Last Name *
   - Email *
   - Phone Number *
   - Company *
4. **User clicks "Submit & Download"**
5. **Data is sent to backend** → Saved to MongoDB
6. **File downloads automatically**
7. **Success message appears**

## 💾 Data Storage

All data is stored in MongoDB:
- **Database:** `file`
- **Collection:** `leads`
- **Stored automatically** when form is submitted

## 📈 Export to Excel

### View All Data:
- Go to: `http://localhost:5173/admin/leads`
- See all submissions in a table

### Export to Excel:
- Click **"Export to Excel"** button
- File downloads: `file-downloads-YYYY-MM-DD-HHMMSS.xlsx`
- Open in Excel to see all details

## 🎨 Example PDF Link Text

You can use any text for the link:
- "Get EDM"
- "Download Now"
- "Click to Download"
- "Get Your Copy"
- "Download File"
- Or just paste the URL directly

## ✅ Complete Workflow Example

1. **You upload a file:** `marketing-brochure.pdf`
2. **Get link:** `http://localhost:5173/download/xyz789`
3. **Add link to PDF:** Create button "Get EDM" with the link
4. **Share PDF** with users
5. **User clicks "Get EDM"** in PDF
6. **Form opens** → User fills details
7. **File downloads** → Data saved to MongoDB
8. **You export to Excel** → See who downloaded

## 🔧 Troubleshooting

### Link Doesn't Work in PDF

**Problem:** Clicking link in PDF doesn't open form

**Solutions:**
1. Make sure link is correct: `http://localhost:5173/download/{fileId}`
2. Check if frontend is running
3. Try opening link directly in browser first
4. Make sure PDF viewer allows web links

### Form Doesn't Open

**Problem:** Link opens but shows error

**Solutions:**
1. Check backend is running (port 5000)
2. Check frontend is running (port 5173)
3. Verify the fileId in the link exists
4. Check browser console for errors (F12)

### Data Not Saving

**Problem:** Form submits but data not in MongoDB

**Solutions:**
1. Check MongoDB is running
2. Check backend console for errors
3. Verify database name is "file"
4. Check network tab in browser (F12)

## 📝 Quick Reference

- **Upload File:** `http://localhost:5173/admin/upload`
- **Download Link Format:** `http://localhost:5173/download/{fileId}`
- **View Leads:** `http://localhost:5173/admin/leads`
- **Export Excel:** Click "Export to Excel" button
- **Database:** MongoDB, name: "file"

## 🎉 That's It!

Your PDF link is ready! When users click it:
1. ✅ Form opens
2. ✅ User fills details
3. ✅ Data saves to MongoDB
4. ✅ File downloads
5. ✅ You can export to Excel

Everything is connected and working! 🚀








