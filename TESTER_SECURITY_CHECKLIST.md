# 🧪 Security Testing Checklist for Testers

## Pre-Testing Setup

- [ ] Install security testing tools:
  - [ ] Burp Suite / OWASP ZAP (for web app testing)
  - [ ] Postman (for API testing)
  - [ ] curl / httpie (command line testing)
  - [ ] Browser DevTools (for XSS testing)

---

## 🔴 CRITICAL VULNERABILITIES TO TEST

### 1. Authentication & Authorization

**Test Cases:**
- [ ] **Test:** Access `/api/leads` without authentication token
  - **Expected:** Should return 401 Unauthorized
  - **Actual:** ________________
  
- [ ] **Test:** Access `/api/leads/export` without authentication
  - **Expected:** Should return 401 Unauthorized
  - **Actual:** ________________

- [ ] **Test:** Upload file without authentication
  - **Expected:** Should require authentication
  - **Actual:** ________________

- [ ] **Test:** Download file without authentication
  - **Expected:** Should require authentication (if implemented)
  - **Actual:** ________________

**Commands:**
```bash
# Should fail
curl http://localhost:3001/api/leads

# Should work with token
curl -H "Authorization: Bearer VALID_TOKEN" http://localhost:3001/api/leads
```

---

### 2. File Upload Vulnerabilities

**Test Cases:**
- [ ] **Test:** Upload `.exe` file
  - **Expected:** Should reject with "Invalid file type"
  - **Actual:** ________________

- [ ] **Test:** Upload `.php` file
  - **Expected:** Should reject
  - **Actual:** ________________

- [ ] **Test:** Upload `.sh` (shell script) file
  - **Expected:** Should reject
  - **Actual:** ________________

- [ ] **Test:** Upload file with double extension: `malware.pdf.exe`
  - **Expected:** Should reject
  - **Actual:** ________________

- [ ] **Test:** Upload file larger than 50MB
  - **Expected:** Should reject with size limit error
  - **Actual:** ________________

- [ ] **Test:** Upload valid PDF file
  - **Expected:** Should accept
  - **Actual:** ________________

**Commands:**
```bash
# Test malicious file upload
curl -X POST -F "file=@test.exe" http://localhost:3001/api/upload

# Test oversized file
dd if=/dev/zero of=large.pdf bs=1M count=51
curl -X POST -F "file=@large.pdf" http://localhost:3001/api/upload
```

---

### 3. Path Traversal

**Test Cases:**
- [ ] **Test:** Access file with `../` in fileId: `/api/download/../../../etc/passwd`
  - **Expected:** Should return 400/403 error
  - **Actual:** ________________

- [ ] **Test:** Access file with encoded path: `/api/download/%2e%2e%2f%2e%2e%2f`
  - **Expected:** Should reject
  - **Actual:** ________________

- [ ] **Test:** Access file outside uploads directory
  - **Expected:** Should be blocked
  - **Actual:** ________________

**Commands:**
```bash
# Path traversal attempts
curl http://localhost:3001/api/download/../../../etc/passwd
curl http://localhost:3001/api/download/%2e%2e%2f%2e%2e%2fetc%2fpasswd
```

---

### 4. NoSQL Injection

**Test Cases:**
- [ ] **Test:** FileId with MongoDB operator: `{"$ne": null}`
  - **Expected:** Should reject or return no results
  - **Actual:** ________________

- [ ] **Test:** FileId with regex: `{"$regex": ".*"}`
  - **Expected:** Should reject
  - **Actual:** ________________

- [ ] **Test:** Email field with injection: `{"$gt": ""}`
  - **Expected:** Should sanitize/reject
  - **Actual:** ________________

**Commands:**
```bash
# NoSQL injection attempts
curl -X POST http://localhost:3001/api/leads \
  -H "Content-Type: application/json" \
  -d '{"fileId": {"$ne": null}, "firstName": "test", ...}'
```

---

### 5. CORS Misconfiguration

**Test Cases:**
- [ ] **Test:** Request from unauthorized origin
  - **Expected:** Should be blocked by CORS
  - **Actual:** ________________

- [ ] **Test:** Preflight OPTIONS request from unauthorized origin
  - **Expected:** Should be rejected
  - **Actual:** ________________

- [ ] **Test:** Request from allowed origin
  - **Expected:** Should work
  - **Actual:** ________________

**Browser Test:**
```javascript
// Run in browser console on unauthorized domain
fetch('http://localhost:3001/api/leads', {
  method: 'GET',
  credentials: 'include'
})
.then(r => r.json())
.catch(e => console.log('CORS blocked:', e));
```

---

## ⚠️ HIGH SEVERITY VULNERABILITIES

### 6. XSS (Cross-Site Scripting)

**Test Cases:**
- [ ] **Test:** Submit form with XSS payload in firstName: `<script>alert('XSS')</script>`
  - **Expected:** Should be sanitized/escaped
  - **Actual:** ________________

- [ ] **Test:** Submit email with XSS: `test@test.com<img src=x onerror=alert(1)>`
  - **Expected:** Should be sanitized
  - **Actual:** ________________

- [ ] **Test:** Check if XSS executes when viewing leads
  - **Expected:** Should not execute
  - **Actual:** ________________

**Payloads to Test:**
```javascript
<script>alert('XSS')</script>
<img src=x onerror=alert(1)>
<svg onload=alert(1)>
javascript:alert(1)
<iframe src="javascript:alert(1)">
```

---

### 7. Rate Limiting

**Test Cases:**
- [ ] **Test:** Make 101 requests in 15 minutes
  - **Expected:** Should get rate limit error after 100
  - **Actual:** ________________

- [ ] **Test:** Submit form 6 times in 1 hour
  - **Expected:** Should be blocked after 5
  - **Actual:** ________________

- [ ] **Test:** Upload 11 files in 1 hour
  - **Expected:** Should be blocked after 10
  - **Actual:** ________________

**Commands:**
```bash
# Test rate limiting
for i in {1..101}; do 
  curl http://localhost:3001/api/health
  echo "Request $i"
done
```

---

### 8. Information Disclosure

**Test Cases:**
- [ ] **Test:** Trigger error and check response
  - **Expected:** Should not expose stack trace or system info
  - **Actual:** ________________

- [ ] **Test:** Check error messages for sensitive info
  - **Expected:** No database errors, file paths, etc.
  - **Actual:** ________________

- [ ] **Test:** Check console logs in production
  - **Expected:** Should not log sensitive data
  - **Actual:** ________________

---

### 9. Static File Access

**Test Cases:**
- [ ] **Test:** Direct access to uploaded file: `http://server/api/uploads/filename`
  - **Expected:** Should be blocked or require auth
  - **Actual:** ________________

- [ ] **Test:** List files in uploads directory
  - **Expected:** Should not be possible
  - **Actual:** ________________

---

## ⚡ MEDIUM SEVERITY

### 10. CSRF Protection

**Test Cases:**
- [ ] **Test:** Submit form without CSRF token
  - **Expected:** Should be rejected
  - **Actual:** ________________

- [ ] **Test:** Submit form with invalid CSRF token
  - **Expected:** Should be rejected
  - **Actual:** ________________

---

### 11. Input Validation

**Test Cases:**
- [ ] **Test:** Submit form with extremely long firstName (1000 chars)
  - **Expected:** Should reject or truncate
  - **Actual:** ________________

- [ ] **Test:** Submit invalid email: `notanemail`
  - **Expected:** Should reject
  - **Actual:** ________________

- [ ] **Test:** Submit invalid phone: `abc123`
  - **Expected:** Should reject
  - **Actual:** ________________

- [ ] **Test:** Submit empty required fields
  - **Expected:** Should reject
  - **Actual:** ________________

---

### 12. Security Headers

**Test Cases:**
- [ ] **Test:** Check for `X-Frame-Options` header
  - **Expected:** Should be present
  - **Actual:** ________________

- [ ] **Test:** Check for `Content-Security-Policy` header
  - **Expected:** Should be present
  - **Actual:** ________________

- [ ] **Test:** Check for `X-Content-Type-Options: nosniff`
  - **Expected:** Should be present
  - **Actual:** ________________

**Commands:**
```bash
curl -I http://localhost:3001/api/health | grep -i "x-frame\|csp\|x-content"
```

---

## 📋 LOW SEVERITY

### 13. File ID Predictability

**Test Cases:**
- [ ] **Test:** Generate multiple file IDs and check pattern
  - **Expected:** Should be random/unpredictable
  - **Actual:** ________________

- [ ] **Test:** Try to guess file IDs
  - **Expected:** Should not be possible
  - **Actual:** ________________

---

### 14. HTTPS Enforcement

**Test Cases:**
- [ ] **Test:** Access HTTP endpoint in production
  - **Expected:** Should redirect to HTTPS
  - **Actual:** ________________

---

## 📊 Test Results Template

```
VULNERABILITY: [Name]
SEVERITY: [Critical/High/Medium/Low]
STATUS: [Vulnerable/Fixed/Not Applicable]
DESCRIPTION: [What you found]
STEPS TO REPRODUCE:
1. 
2. 
3. 

EXPECTED BEHAVIOR: 
ACTUAL BEHAVIOR:
EVIDENCE: [Screenshots, logs, etc.]
RECOMMENDATION:
```

---

## 🛠️ Testing Tools

### Burp Suite / OWASP ZAP
- Intercept requests
- Modify parameters
- Test for injection
- Check security headers

### Postman
- Create test collections
- Automated testing
- Parameter fuzzing

### Browser DevTools
- Check network requests
- Test XSS in console
- Inspect headers

### Command Line
```bash
# Test various endpoints
curl -X POST http://localhost:3001/api/upload -F "file=@test.pdf"

# Test with authentication
curl -H "Authorization: Bearer TOKEN" http://localhost:3001/api/leads

# Test rate limiting
ab -n 101 -c 10 http://localhost:3001/api/health
```

---

## 📝 Reporting Template

**Security Test Report**

**Date:** _______________  
**Tester:** _______________  
**Application:** EDM Download System  
**Version:** _______________

**Summary:**
- Total Issues Found: ___
- Critical: ___
- High: ___
- Medium: ___
- Low: ___

**Critical Issues:**
1. [Issue Name] - [Status]
2. [Issue Name] - [Status]

**Recommendations:**
1. 
2. 
3. 

**Next Steps:**
- [ ] Retest after fixes
- [ ] Verify all critical issues resolved
- [ ] Document fixes

---

## ✅ Final Checklist

Before marking testing complete:

- [ ] All critical vulnerabilities tested
- [ ] All high severity vulnerabilities tested
- [ ] Test results documented
- [ ] Evidence collected (screenshots, logs)
- [ ] Report generated
- [ ] Issues prioritized
- [ ] Recommendations provided

---

**Remember:** Security testing should be ongoing, not just a one-time activity!

