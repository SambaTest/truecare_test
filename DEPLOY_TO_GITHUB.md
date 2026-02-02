# How to Deploy & Connect Your Domain

To publish this website on `crawluptruecare.com`, follow these steps. Since this is a specialized Python application (not just static HTML), you need a host that supports Python.

## Step 1: Push Code to GitHub
1.  **Initialize Git** (if not done):
    ```bash
    git init
    git add .
    git commit -m "Initial commit"
    ```
2.  **Create a Repo**: Go to [GitHub.com](https://github.com/new) and create a new repository named `marketing-website`.
3.  **Push Code**:
    ```bash
    git remote add origin https://github.com/YOUR_USERNAME/marketing-website.git
    git branch -M main
    git push -u origin main
    ```

## Step 2: Deploy to Render (Free & Easy)
Render is perfect for Python apps and supports custom domains on the free tier.

1.  Sign up at [render.com](https://render.com).
2.  Click **New +** -> **Web Service**.
3.  Connect your GitHub repository.
4.  **Settings**:
    *   **Runtime**: Python 3
    *   **Build Command**: `pip install -r requirements.txt`
    *   **Start Command**: `python -m app.main`
5.  Click **Create Web Service**.

## Step 3: Connect Your Domain
1.  Once deployed on Render, go to the **Settings** tab of your service.
2.  Scroll to **Custom Domains**.
3.  Click **Add Custom Domain** and enter `crawluptruecare.com`.
4.  Render will give you DNS records (A record or CNAME).
5.  **Go to your Domain Registrar** (e.g., GoDaddy, Namecheap) and update the DNS records as shown by Render.

## Alternative: Vercel
1.  Install Vercel CLI: `npm i -g vercel`
2.  Run `vercel` in this folder and follow the prompts.
3.  Add `vercel.json` if needed (already configured in project if present).
