# EDM Download Tracking System

A full-stack application for tracking file downloads with lead generation. Users submit their details to download files, and all submissions are tracked and can be exported to Excel.

## 🎯 Quick Start - Connect Everything

**See [SETUP.md](./SETUP.md) for detailed connection instructions.**

### Quick Commands:

```bash
# Terminal 1: Start MongoDB (if not running as service)
mongod

# Terminal 2: Start Backend (connects to MongoDB)
cd backend
npm install
npm run dev

# Terminal 3: Start Frontend (connects to Backend)
cd frontend
npm install
npm run dev
```

### Verify Connections:

```bash
cd backend
npm run check
```

## Features

- **Download Form**: Users fill in their details (first name, last name, email, phone, company) to download files
- **File Tracking**: All downloads are tracked with user information
- **Admin Dashboard**: View all leads and export them to Excel
- **Universal Links**: Generate download links that work anywhere - PDF, DOCX, Email, Website, etc.

## Tech Stack

### Backend
- Node.js with Express
- MongoDB with Mongoose
- Multer for file uploads
- XLSX for Excel export

### Frontend
- React with Vite
- React Router for navigation
- Axios for API calls

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):
```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/edm
NODE_ENV=development
```

4. Start MongoDB (if running locally):
```bash
# On Windows (if MongoDB is installed as a service, it should start automatically)
# On Mac/Linux:
mongod
```

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):
```bash
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is busy)

## 🔗 Using the Download Link Anywhere

### Step 1: Upload a File

1. Go to: `http://localhost:5173/admin/upload`
2. Upload your file (PDF, DOCX, etc.)
3. Copy the generated download link (e.g., `http://localhost:5173/download/abc123xyz`)

### Step 2: Use the Link Anywhere

The link works when pasted in:

#### 📄 PDF Files (Adobe Acrobat):
1. Open your PDF
2. Tools → Edit PDF → Link
3. Draw a button/area
4. Link Properties → "Open a web page"
5. Paste: `http://localhost:5173/download/abc123xyz`
6. Save PDF

#### 📝 DOCX Files (Microsoft Word):
1. Open Word document
2. Select text or insert shape
3. Right-click → Hyperlink
4. Paste: `http://localhost:5173/download/abc123xyz`
5. Save document

#### 📧 Email:
Just paste the link directly:
```
Download our EDM: http://localhost:5173/download/abc123xyz
```

#### 🌐 Website/HTML:
```html
<a href="http://localhost:5173/download/abc123xyz">Get EDM</a>
```

#### 📱 Social Media:
Paste the link in any post or message.

### Step 3: User Experience

When someone clicks your link:
1. ✅ Opens a beautiful form asking for details
2. ✅ User fills: First Name, Last Name, Email, Phone, Company
3. ✅ Clicks "Submit & Download"
4. ✅ File downloads automatically
5. ✅ Lead information saved to database

### Step 4: View Leads

1. Go to: `http://localhost:5173/admin/leads`
2. See all submitted leads
3. Click "Export to Excel" to download all leads

## 🔌 Connection Architecture

```
Frontend (React) ←→ Backend (Express) ←→ MongoDB
   Port 5173          Port 5000          Port 27017
```

- **Frontend ↔ Backend**: HTTP API calls via Axios
- **Backend ↔ MongoDB**: Mongoose ODM connection
- All connections are configured and ready!

## API Endpoints

### Leads
- `GET /api/leads` - Get all leads
- `POST /api/leads` - Submit a new lead (form submission)
- `GET /api/leads/export` - Export all leads to Excel

### Download
- `GET /api/download/:fileId` - Download a file by fileId
- `POST /api/download/upload` - Upload a new file (multipart/form-data)
- `GET /api/download/info/:fileId` - Get file information

## Project Structure

```
edm/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── uploads/         # Uploaded files (created automatically)
│   ├── exports/         # Exported Excel files (created automatically)
│   └── server.js        # Main server file
├── frontend/
│   └── src/
│       ├── components/  # React components
│       └── App.jsx      # Main app component
└── README.md
```

## Production Deployment

1. Set environment variables for production
2. Build the frontend: `cd frontend && npm run build`
3. Serve the frontend build folder with a static file server
4. Use a process manager like PM2 for the backend
5. Set up MongoDB Atlas or another cloud MongoDB service
6. Configure CORS and security settings appropriately

## Notes

- Make sure MongoDB is running before starting the backend
- The `uploads` and `exports` directories are created automatically
- File uploads are stored locally in the `backend/uploads` directory
- All form submissions are stored in MongoDB and can be exported to Excel

