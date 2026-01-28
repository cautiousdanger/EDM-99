







Security Assessment on OFFPST – Cert-In

## Focus: Finding Vulnerability







VAPT Conducted by: Cache Digitech Pvt. Ltd.




## DISCLAIMER

This report is intended only for the use of the individual or entity to which it is addressed
and may contain information that is privileged, Confidential and exempt from disclosure
under applicable law. If the reader of this disclaimer is not the intended recipient, you are
hereby notified that any dissemination, distribution or copying of this document is strictly
prohibited. If you received this document in error, please notify us immediately by telephone
and return the original document to us at the post address below.





## Cache Digitech Pvt. Ltd.
## L-31, KAILASH COLONY, NEW DELHI, 110048



Table of Contents
ELECTRONIC DOCUMENT MANAGEMENT (EDM) PRODUCT – SECURITY ASSESSMENT REPORT ........... 2
- Executive Summary.......................................................................................................................... 2
- Methodology.................................................................................................................................... 3
- Detailed Findings ............................................................................................................................. 3
Finding 1: Anyone Can Download Files Without Verification ......................................................... 3
Finding 2: Backend API Exposed ...................................................................................................... 4
Finding 3 : No Authorization Bearer Token Required for API Access .............................................. 5
Finding 4: Broken Access Control on Admin Panel .......................................................................... 6
Finding 5: Malicious File Upload (Unrestricted File Upload) ........................................................... 7
Finding 6: File Upload Without Authentication ............................................................................... 8
Finding 7: IDOR on /uploads ............................................................................................................ 9
Finding 8: Improper Error Handling ...............................................................................................10
Finding 9: Packages Page Disclosed ...............................................................................................11
Finding 10: Phishing Possible Through URL-Based File Uploa .......................................................12
Finding 11: No Input Validation .....................................................................................................13
- Conclusion ......................................................................................................................................14



















## ELECTRONIC DOCUMENT MANAGEMENT (EDM)
## PRODUCT – SECURITY ASSESSMENT REPORT
## 1. Executive Summary
A security assessment was performed on the Electronic Document Management (EDM)
system. Multiple high-severity vulnerabilities were identified that collectively allow:
- Unauthorized access to sensitive documents
- API compromise
- Admin panel takeover
- Remote malicious file uploads
- Phishing attacks
- Information disclosure
- Broken authentication & authorization
- Lack of input validation across the platform
Immediate remediation is recommended to prevent data breaches, phishing attacks, and full
system compromise.

## 2. Methodology
Testing followed industry-standard security frameworks:
- OWASP Top 10 (Web & API)
- CWE weakness classifications
- Manual exploitation & validation
- Best practices for secure design and access control



## 3. Detailed Findings

## Finding 1: Anyone Can Download Files Without Verification

- Description: The application allows downloading files without verifying user
identity (email/phone/auth). Anyone who knows or guesses file URLs can download
sensitive files.




## 2. Severity: High

- Affected Path: http://192.168.1.75:3000/download

- Steps to Reproduce:


- Open any file URL without authentication.
- The server returns the file.

## 5. Impact:
- Exposure of sensitive/internal documents
- Privacy & compliance violations
- Potential data leak and business damage

## 6. Solution:
- Enforce authentication & authorization on all download routes
- Validate ownership before returning file
- Use secure signed URLs

Finding 2: Backend API Exposed

- Description: Backend API endpoints respond without authentication and are directly
accessible.




## 2. Severity: High

- Affected Path: http://192.168.1.75:3000/api , http://192.168.1.75:5000/api

- Steps to Reproduce:


- Visit any API endpoint directly.
- API responds with data without login/token.

## 5. Impact:
- Unauthorized data exposure
- Possibility of file upload, deletion, or modification
- Increased attack surface

## 6. Solution:
- Require authentication for all API endpoints
- Implement rate-limiting and RBAC
- Hide internal API documentation

Finding 3 : No Authorization Bearer Token Required for API Access

- Description: Protected API endpoints do not require a Bearer token. They are
accessible anonymously.

## 2. Severity: Critical




- Affected Path: http://192.168.1.75:3000/api , http://192.168.1.75:5000/api

- Steps to Reproduce:



- GET /api/ (no Authorization header)
- Server returns 200 OK.

## 5. Impact:
- Total API takeover
- Unauthorized data reading and modification
- Admin-level control possible

## 6. Solution:
- Enforce Bearer token authentication globally
- Add authentication middleware
- Implement Role-Based Access Control (RBAC)

Finding 4: Broken Access Control on Admin Panel

- Description: The admin panel opens without authentication.




## 2. Severity: Critical

- Affected Path: http://192.168.1.75:3000/admin

- Steps to Reproduce:



## • Visit /admin.
- Admin portal loads without credentials.

## 5. Impact:
- Full system takeover
- Data deletion, configuration changes, account creation

## 6. Solution:
- Enforce login + RBAC
- Add MFA for admin routes
- Restrict admin URL to internal networks

Finding 5: Malicious File Upload (Unrestricted File Upload)

- Description: The EDM application allows users to upload files without proper
validation, enabling attackers to upload malicious files.




## 2. Severity: Critical

- Affected Path: http://192.168.1.75:3000/

- Steps to Reproduce:



- Upload shell.php or malware.html.
- Server stores file without validation.
- Access uploaded file directly.

## 5. Impact:
- Remote Code Execution (RCE)
- Malware hosting
- Full server compromise

## 6. Solution:
- Validate file types (whitelist)
- Store files outside webroot
- Block execution of uploads
- Implement antivirus scanning




## Finding 6: File Upload Without Authentication

- Description: The file upload endpoint allows anyone to upload files without
authentication. The server does not check whether a user is logged in or authorized
before accepting a file upload.

## 2. Severity: High

- Affected Path: http://192.168.1.75:3000/

- Steps to Reproduce:

- Navigate to http://192.168.1.75:3000.
- Try to upload a file .

## 5. Impact:
- An attacker can upload malware to the server
- Host phishing pages on your domain
- Upload scripts that may lead to RCE
- Distribute malicious content using your trusted domain
- Flood the system with large files (resource exhaustion)
- If upload files are publicly accessible, this becomes a critical compromise.

## 6. Solution:
- Require user authentication for all upload endpoints



- Enforce RBAC (only specific roles should upload files)
- Validate file type, MIME type, magic bytes
- Store uploaded files outside webroot
- Block uploading of HTML, JS, PHP, EXE, ZIP, and scriptable formats
- Implement antivirus/malware scanning

Finding 7: IDOR on /uploads

- Description: Direct access to /uploads/<file> allows downloading any stored file.

## 2. Severity: High

- Affected Path: http://192.168.1.75:3000/uploads

- Steps to Reproduce:


- Navigate to /uploads/<filename> .
- The file can get started downloading .

## 5. Impact:
- Massive data leak
- Confidential info exposure




## 6. Solution:
- Remove direct public access to uploads
- Serve files via authenticated API endpoint

## Finding 8: Improper Error Handling

- Description: System returns detailed error messages including stack traces, file paths,
and server versions.

## 2. Severity: Medium

- Affected Path: http://192.168.1.75:3000

- Steps to Reproduce:



- Send invalid input → receive verbose error.

## 5. Impact:
- Attackers learn server technologies
- Easier exploitation of other vulnerabilities




## 6. Solution:
- Disable verbose errors in production
- Show generic user-safe messages

## Finding 9: Packages Page Disclosed

- Description: A page listing installed packages is publicly accessible.

## 2. Severity: Medium

- Affected Path: http://192.168.1.75:3000/packages

- Steps to Reproduce:



- Visit the page → package list visible.

## 5. Impact:
- Attackers identify vulnerable dependencies
- Speeds up targeted attacks




## 6. Solution:
- Restrict access (admin ONLY)
- Remove package listing from production

Finding 10: Phishing Possible Through URL-Based File Upload

- Description: The “upload from URL” feature downloads any file and hosts it under
the EDM domain without verification.

## 2. Severity: Critical

- Affected Path: http://192.168.1.75:3000/

- Steps to Reproduce:



- Enter: http://attacker.com/phishing.html
- System downloads it and generates a new link using its own url .

## 5. Impact:
- Phishing pages hosted under trusted domain
- Malware distribution
- Brand and reputational damage




## 6. Solution:
- Disable the feature or restrict allowed domains
- Block HTML/EXE uploads
- Enforce malware scanning


## Finding 11: No Input Validation

- Description: Application accepts any input (scripts, SQL payloads, malicious URLs,
oversized strings).

## 2. Severity: High

- Affected Path: http://192.168.1.75:3000

- Steps to Reproduce:



- Submit "><script>alert(1)</script> in Name .
- It got saved in admin panel as it is

## 5. Impact:
## • XSS



- SQL injection
- Logic bypass
- Phishing & malicious upload abuse

## 6. Solution:
- Implement strict server-side validation
- Enforce character whitelisting & length limits
- Validate file types, paths, parameters

## 4. Conclusion
The EDM product contains multiple critical security vulnerabilities enabling:
- Unauthorized access
- Full API compromise
- Admin panel takeover
- Phishing and malware distribution
- Backup and document leakage
- RCE (depending on file upload handling)
These issues require immediate remediation.








