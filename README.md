# CredVault — ELEVATE-SDE-Task-3
Backend-only certificate issuing and verification platform. Technology: Node.js 22.13+ (native HTTP REST API), SQLite (built-in node:sqlite), no external dependencies. Admin passwords are salted scrypt hashes; opaque bearer tokens expire after one hour and are invalidated on restart. SQLite data persists across restarts.

## Run in VS Code (Windows PowerShell)
Install Node.js 22.13 or later, open this folder in VS Code, then run:
```powershell
Copy-Item .env.example .env
```
Edit `.env` and set a unique admin password of at least 12 characters. Set CORS_ORIGIN to the exact Task 2 frontend origin (default http://localhost:5173). Then:
```powershell
npm start
```
API base: http://127.0.0.1:3000/api. No frontend is provided. Database and first admin are created automatically. Changing the environment password after first startup does not change an existing admin password. Do not commit `.env` or `data/`.

## API contract
Use JSON request bodies and `Content-Type: application/json`. For protected endpoints send `Authorization: Bearer <token>` from login.

| Method | Path | Body | Success response |
|---|---|---|---|
| POST | /api/applications | name, phone, gender, city, state | 201: success, message, applicationId, status |
| GET | /api/applications/track/:applicationId | none | 200: applicationId, name, status, submittedAt |
| GET | /api/certificates/verify/:certificateId | none | 200: certificateId, name, phone, issuedOn, status |
| POST | /api/admin/login | username, password | 200: success, message, token |
| GET | /api/admin/applications | none | 200: array of applications |
| PATCH | /api/admin/applications/:applicationId/approve | optional empty object | 200: success, message, applicationId, status, certificateId |
| PATCH | /api/admin/applications/:applicationId/reject | optional reason | 200: success, message, applicationId, status |
| GET | /api/admin/certificates | none | 200: array of certificates |
| GET | /api/admin/certificates/:certificateId/revoke | none | 200: success, message, certificateId, status |

GET revocation is retained exactly as specified by the SRS; PATCH is also accepted and recommended for future integrations. Responses are not cacheable. All admin routes except login require a token. Errors return `{success:false,message:...}`: 400 invalid input, 401 invalid credentials/token, 404 missing record/route, 409 application already decided, 413 oversized body, 415 unsupported content type, 429 login rate limit, 500 internal error.

## Example workflow
In Postman, POST `/api/applications` with:
```json
{"name":"Test Citizen","phone":"9876543210","gender":"Other","city":"Chennai","state":"Tamil Nadu"}
```
Copy applicationId, track it, then POST `/api/admin/login` with your configured username/password. Copy token into Postman's Bearer Token authorization. Approve the application using PATCH and copy certificateId. Verify publicly, revoke as admin, verify again, and track the application: certificate becomes Revoked while application remains Approved. Submit a second application to test rejection.

## Database and rules
Applications: applicationId (PK), name, phone, gender, city, state, status, submittedAt. Certificates: certificateId (PK), applicationId (unique FK), issuedOn, status. Admins: username (PK), password (hash). Additional Rejections table stores optional reason. IDs use UUIDs; dates use UTC ISO 8601. Approval is atomic and issues exactly one certificate. Only Pending applications may be decided. Revocation never changes application records. Required fields are trimmed nonempty strings; phone allows 7–15 digits and optional leading +. Gender is free text because SRS does not specify an enumeration.

## Testing
`npm test` runs an actual HTTP integration test covering all nine endpoints, invalid inputs, missing records, invalid login, unauthorized access, duplicate approval, rejection, and revocation invariants. Tests use an isolated in-memory database. Tested on Node.js 22.16.0. SQLite may print an experimental-feature warning on Node 22.

## Deployment notes
For internet deployment use HTTPS behind a reverse proxy, persistent storage, restricted CORS, and stronger distributed rate limiting/session management. The public verification endpoint returns phone as explicitly required by the SRS; review privacy requirements before production deployment. No screenshots required. Task 2 frontend integration has not been tested.

## Submission
Create an empty GitHub repository named `ELEVATE-SDE-Task-3`. From this folder:
```sh
git init
git add .
git commit -m "Complete CredVault backend APIs"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ELEVATE-SDE-Task-3.git
git push -u origin main
```
Submit the resulting repository URL. Replace YOUR_USERNAME with your actual GitHub username.
