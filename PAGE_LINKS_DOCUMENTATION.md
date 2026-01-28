# EDM Download System - Page Links Documentation

## Base URL
- **Local**: `http://localhost:3000`
- **Network**: `http://192.168.0.107:3000`

## Available Pages/Routes

### 1. Home Page / Generate Link Page
- **URL**: `http://localhost:3000/`
- **URL**: `http://localhost:3000/generate-link`
- **Description**: Main page for generating download links
- **Features**: 
  - Upload file or use PDF URL
  - Generate universal download links

### 2. Download Form Page (Fill Details Container)
- **URL**: `http://localhost:3000/download/:fileId`
- **Example**: `http://localhost:3000/download/abc123xyz`
- **Description**: Form page where users fill their details to download files
- **Features**:
  - First Name, Last Name, Email, Phone, Company, Role fields
  - Auto-downloads file after submission
  - Saves lead information to database

### 3. Admin - Leads Management
- **URL**: `http://localhost:3000/admin/leads`
- **Description**: View and manage all leads collected from download forms
- **Features**:
  - View all leads in table format
  - Export leads to Excel
  - Refresh leads list
  - Columns: Serial No., First Name, Last Name, Email, Phone, Company, Role, File Name, Submitted At, IP Address

### 4. Home Menu Page
- **URL**: `http://localhost:3000/home`
- **Description**: Navigation menu page with links to all admin pages
- **Features**:
  - Quick access to all admin functions
  - Navigation buttons to all pages

## API Endpoints

### Base API URL
- **Local**: `http://localhost:3001/api`
- **Network**: `http://192.168.0.107:3001/api`

### Available API Endpoints

#### File Management
- `POST /api/upload` - Upload a file
- `GET /api/download/:fileId` - Download a file by fileId
- `GET /api/download/info/:fileId` - Get file information
- `GET /api/files` - Get all files/links
- `GET /api/files/:fileId` - Get single file by fileId
- `PUT /api/files/:fileId` - Update file (change PDF URL)

#### Lead Management
- `POST /api/leads` - Submit lead form (when user downloads file)
- `GET /api/leads` - Get all leads
- `GET /api/leads/export` - Export leads to Excel

#### Link Generation
- `POST /api/generate-link` - Generate download link from PDF URL

#### Health Check
- `GET /api/health` - Check API status and get endpoint list

## Complete URL Examples

### Local Development
```
Home/Generate Link:     http://localhost:3000/
Download Form:          http://localhost:3000/download/abc123xyz
Admin Leads:            http://localhost:3000/admin/leads
Home Menu:              http://localhost:3000/home
```

### Network Access (192.168.0.107)
```
Home/Generate Link:     http://192.168.0.107:3000/
Download Form:          http://192.168.0.107:3000/download/abc123xyz
Admin Leads:            http://192.168.0.107:3000/admin/leads
Home Menu:              http://192.168.0.107:3000/home
```

## Workflow

1. **Generate Link**: Go to `http://localhost:3000/` or `http://localhost:3000/generate-link` → Upload file or use PDF URL → Get download link
2. **Use Link**: Copy the generated link (e.g., `http://localhost:3000/download/abc123`)
3. **User Clicks Link**: Opens `http://localhost:3000/download/abc123` → Shows form
4. **User Fills Form**: Enters details → Submits → File downloads → Lead saved
5. **View Leads**: Go to `http://localhost:3000/admin/leads` → See all collected leads
6. **Export Leads**: Click "Export to Excel" → Download Excel file with all leads

## Notes

- All pages use the same background color: `#84b59f`
- All text is in black color for better visibility
- API is accessible from any origin (CORS enabled)
- Backend runs on port `3001`
- Frontend runs on port `3000`
- Replace `localhost` with `192.168.0.107` for network access

