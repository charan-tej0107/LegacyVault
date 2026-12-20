# Deploying LegacyVault

| Part | Host | Plan |
|---|---|---|
| Frontend (React/Vite) | Vercel | Hobby (free) |
| API (Express) | Render | Free, or Starter for always-on |
| Database | MongoDB Atlas | M0 (free, 512 MB) |

Both Vercel and Render deploy from a Git repository, so push this project to GitHub first.

## 1. MongoDB Atlas

1. Create a free **M0** cluster at <https://cloud.mongodb.com>.
2. **Database Access** → add a database user with a password.
3. **Network Access** → add `0.0.0.0/0`. Render's free plan has no fixed outbound IP.
4. **Connect** → *Drivers* → copy the connection string. Add the database name before the `?`:
   `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/legacyvault?retryWrites=true&w=majority`

## 2. API on Render

1. Render dashboard → **New → Blueprint** → pick the repo. Render reads [`render.yaml`](../render.yaml).
2. When prompted, fill in:
   - `MONGO_URI`: the Atlas string from step 1.
   - `CLIENT_URL`: your Vercel URL. If you don't have it yet, use `http://localhost:5173` for now and update it after step 3.
   - `JWT_SECRET` is generated automatically.
3. Deploy, then open `https://<your-service>.onrender.com/api/health`. It should return `"LegacyVault API is healthy"`.

Optional: seed demo data from your machine by pointing it at Atlas:

```powershell
$env:MONGO_URI="<atlas string>"; npm run seed
```

## 3. Frontend on Vercel

1. Vercel → **Add New → Project** → import the repo.
2. **Root Directory:** `frontend`. The framework is detected as Vite; [`frontend/vercel.json`](../frontend/vercel.json) handles routing.
3. **Environment Variables:** `VITE_API_URL` = `https://<your-service>.onrender.com` (no trailing slash, no `/api`).
4. Deploy.

## 4. Connect them

Back on Render → service → **Environment** → set `CLIENT_URL` to the Vercel URL, for example `https://legacyvault.vercel.app`. To allow several origins, separate them with commas. Save; Render redeploys.

Changing `VITE_API_URL` later requires a **redeploy on Vercel**, because the value is baked in at build time.

## Things to know

- **Free Render sleeps.** After about 15 minutes with no traffic, the first request takes 30–60 seconds while the API wakes up. The Starter plan stays on all the time.
- **Uploaded files are not permanent on the free plan.** Documents and profile photos live on the API's disk, which Render wipes on every restart or deploy. Database records in Atlas are safe. To keep files:
  - switch to **Starter**, uncomment the `disk:` block in `render.yaml` and add `UPLOAD_DIR=/var/data/uploads`, or
  - move file storage to S3 or Cloudinary (needs code changes).
- **Vercel Hobby is for non-commercial use.** A commercial product needs Vercel Pro.
