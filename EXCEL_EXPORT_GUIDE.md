# 📊 Excel Export Guide - View MongoDB Data in Excel

This guide shows you how to export all download data from MongoDB to Excel and view it.

## ✅ What Data is Stored in MongoDB

When users download files, the following information is automatically saved to MongoDB:

- **First Name** - User's first name
- **Last Name** - User's last name
- **Email** - User's email address
- **Phone** - User's phone number
- **Company** - User's company name
- **File Downloaded** - Name of the file they downloaded
- **File ID** - Unique identifier for the file
- **Download Date** - When they downloaded (date and time)
- **IP Address** - User's IP address

## 📋 Step-by-Step: Export to Excel

### Step 1: Make Sure Backend is Running

```bash
cd backend
npm run dev
```

You should see:
```
✅ Connected to MongoDB successfully
✅ Backend server running on http://localhost:5000
```

### Step 2: Make Sure Frontend is Running

```bash
cd frontend
npm run dev
```

### Step 3: Open Admin Leads Page

1. Open your browser
2. Go to: **`http://localhost:5173/admin/leads`**

### Step 4: View Current Data

You'll see a table showing all leads/downloads:
- Total number of downloads
- All user details
- File names
- Download dates

### Step 5: Export to Excel

1. Click the **"Export to Excel"** button (top right)
2. The file will automatically download
3. File name format: `file-downloads-YYYY-MM-DD-HHMMSS.xlsx`

### Step 6: Open Excel File

1. Go to your **Downloads** folder
2. Find the file: `file-downloads-YYYY-MM-DD-HHMMSS.xlsx`
3. Double-click to open in Excel (or Microsoft Excel, Google Sheets, LibreOffice)

## 📊 Excel File Structure

The Excel file contains a sheet named **"File Downloads"** with the following columns:

| Column Name | Description | Example |
|------------|-------------|---------|
| **Downloaded By** | Full name (First + Last) | John Doe |
| **First Name** | User's first name | John |
| **Last Name** | User's last name | Doe |
| **Email** | Email address | john.doe@example.com |
| **Phone** | Phone number | +1234567890 |
| **Company** | Company name | ABC Corp |
| **File Downloaded** | Name of downloaded file | marketing-brochure.pdf |
| **File ID** | Unique file identifier | abc123xyz |
| **Download Date** | Date and time of download | 12/25/2024, 10:30:45 AM |
| **IP Address** | User's IP address | 192.168.1.1 |

## 📝 Excel File Details

### File Format
- **Type**: Excel Workbook (.xlsx)
- **Format**: XLSX (Excel 2007+ compatible)
- **Opens in**: Microsoft Excel, Google Sheets, LibreOffice Calc, etc.

### Column Widths
Columns are automatically sized for readability:
- Downloaded By: 20 characters
- Email: 25 characters
- File Downloaded: 30 characters
- Other columns: 15-20 characters

### Data Sorting
- Data is sorted by **Download Date** (newest first)
- Most recent downloads appear at the top

## 🔍 How to Use Excel Data

### Filter Data
1. Select the header row
2. Go to **Data** → **Filter**
3. Click dropdown arrows to filter by:
   - Company
   - File Downloaded
   - Download Date
   - etc.

### Sort Data
1. Select any column
2. Go to **Data** → **Sort**
3. Choose sort order (A-Z, Z-A, Date, etc.)

### Search Data
1. Press **Ctrl + F** (Windows) or **Cmd + F** (Mac)
2. Type what you're looking for
3. Excel will highlight matching cells

### Create Charts
1. Select the data you want to chart
2. Go to **Insert** → **Chart**
3. Choose chart type (Bar, Pie, Line, etc.)

## 📈 Example Use Cases

### 1. See Who Downloaded Which File
- Filter by "File Downloaded" column
- See all users who downloaded a specific file

### 2. Company Analysis
- Filter by "Company" column
- See which companies are downloading your files

### 3. Date Range Analysis
- Sort by "Download Date"
- See downloads in chronological order
- Identify peak download times

### 4. Contact List
- Copy Email column
- Use for email marketing campaigns

## 🛠️ Troubleshooting

### Excel File Won't Download

**Problem**: Click "Export to Excel" but nothing happens

**Solutions**:
1. Check browser's download settings (may be blocked)
2. Check Downloads folder
3. Check browser console for errors (F12)
4. Make sure backend is running

### Excel File is Empty

**Problem**: Excel file opens but has no data

**Solutions**:
1. Make sure there are leads in the database
2. Check MongoDB connection
3. Refresh the admin page
4. Try exporting again

### Can't Open Excel File

**Problem**: File won't open or shows error

**Solutions**:
1. Make sure you have Excel or compatible software installed
2. Try opening with Google Sheets (upload to Google Drive)
3. Try LibreOffice Calc (free alternative)
4. Check if file is corrupted (try exporting again)

## 💡 Tips

1. **Regular Exports**: Export regularly to keep backups
2. **File Naming**: Files are named with timestamps, so you can track multiple exports
3. **Data Analysis**: Use Excel's pivot tables for advanced analysis
4. **Backup**: Keep exported Excel files as backups of your data

## 📞 Quick Reference

- **Admin Page**: `http://localhost:5173/admin/leads`
- **Export Button**: Top right corner
- **File Location**: Downloads folder
- **File Format**: .xlsx (Excel format)

## ✅ Verification Checklist

- [ ] Backend is running (port 5000)
- [ ] Frontend is running (port 5173)
- [ ] MongoDB is connected
- [ ] There is data in the database (leads exist)
- [ ] Can access admin page
- [ ] Export button is clickable
- [ ] Excel file downloads successfully
- [ ] Excel file opens correctly
- [ ] Data is visible in Excel

That's it! You can now export all MongoDB data to Excel and view it easily! 🎉








