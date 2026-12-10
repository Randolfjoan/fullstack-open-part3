# Deploying the backend (3.21)

The exercise 3.21 asks for the **backend** to be deployed to production, with
the database in the cloud. The frontend is not deployed in this part: the
backend serves the API, and the frontend build if it is copied into the image.

## What is already in the repository

| File | What it is |
|---|---|
| `Dockerfile.backend` | The production image with the backend only, running as a non root user with a health check on `/healthz` |
| `railway.json` | The configuration of Railway |
| `fly.toml` | The configuration of Fly.io |
| `scripts/verify-production.mjs` | The proof that the production image really works: it starts it, with a MongoDB, and probes the endpoints |
| `.env.example` | The variables the deployment needs |

## The variables

| Variable | What it is |
|---|---|
| `MONGODB_URI` | The connection string of the MongoDB in the cloud, for instance `mongodb+srv://...` of a MongoDB Atlas cluster |
| `SECRET` | The secret that signs the tokens. It must be long and it must not be in the repository |
| `TOKEN_TIME` | How long a token lasts, `1h` by default |
| `PORT` | The port of the server, `3001` by default |

## The steps

### 1. The database in the cloud

Create a MongoDB Atlas cluster (the free tier is enough for this exercise),
create a database user and allow the network of the deployment. Take the
connection string and keep it: that is the `MONGODB_URI`.

### 2. The deployment

**Railway**

```bash
railway login
railway init
railway add --database mongo
railway variables set MONGODB_URI="mongodb+srv://..." SECRET="a-long-secret" TOKEN_TIME=1h
railway up
```

The `railway.json` of the repository builds the image `Dockerfile.backend`.

**Fly.io**

```bash
fly launch --copy-config --no-deploy
fly secrets set MONGODB_URI="mongodb+srv://..." SECRET="a-long-secret" TOKEN_TIME=1h
fly deploy
fly apps open --port 3001
```

### 3. The proof

```bash
node scripts/verify-production.mjs
```

The script starts the production image with a MongoDB, waits for it to be
healthy and probes `/healthz`, `/info` and `/api/persons`. It is the same check
that the local verifier of the delivery does, but against the image that goes
to production.

After the deployment the same probes can be run against the public URL:

```bash
curl -sSf https://<your-app>.up.railway.app/healthz
curl -sSf https://<your-app>.up.railway.app/info
curl -sSf https://<your-app>.up.railway.app/api/persons
```
