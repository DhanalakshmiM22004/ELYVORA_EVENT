# Turn on "Continue with Google" and "Continue with Facebook"

Your terminal line  `Social login -> Google off | Facebook off`  means the IDs are not in `server/.env` yet.
The code is ready — the IDs must come from your own free Google / Facebook developer accounts (nobody else can create them for you).

## Fast way (2 steps after you have the IDs)
1. Get the IDs (below).
2. In the server folder run:  `npm run social`  — paste the IDs when asked. It saves them into `server/.env`.
   Then refresh the website and click the button. **No server restart is needed.**
   (Or edit `server/.env` yourself: `GOOGLE_CLIENT_ID=...apps.googleusercontent.com` and `FACEBOOK_APP_ID=1234567890`. The file must be named exactly `.env` — on Windows not `.env.txt`.)

## Get the Google Client ID (~5 min)
1. https://console.cloud.google.com -> New project "ELYVORA".
2. APIs & Services -> OAuth consent screen -> External -> app name + your email -> Save. Under **Test users** add your own Gmail.
3. APIs & Services -> Credentials -> Create credentials -> **OAuth client ID** -> **Web application**.
4. **Authorized JavaScript origins**: add the exact address you open the site on, e.g. `http://localhost:5173`
   (and your dev-tunnel address if you use one, e.g. `https://xxxx-5173.inc1.devtunnels.ms`). No redirect URI needed.
5. Copy the **Client ID** (ends with `.apps.googleusercontent.com`). Do NOT use the Client Secret.

## Get the Facebook App ID (~5 min)
1. https://developers.facebook.com -> My Apps -> Create App -> use case "Authenticate and request data from users with Facebook Login".
2. Add product **Facebook Login** -> Web -> Site URL `http://localhost:5173`.
3. Facebook Login -> Settings: turn ON **Login with the JavaScript SDK** and add `http://localhost:5173` (and your https tunnel address) to **Allowed Domains for the JavaScript SDK**.
4. App settings -> Basic -> copy the **App ID** (digits only; not the App Secret).
5. Keep the app in **Development mode** while testing (only you and added Testers can sign in). To open it to everyone, switch to Live
   (Facebook asks for a Privacy Policy URL — use `https://YOUR-SITE/privacy`).

## When it still does not work
- The red message in the corner now tells you why: server not running / no `.env` file found / ID missing.
- Google `origin_mismatch` or the pop-up closes at once: the address in your browser is not in **Authorized JavaScript origins** (check http vs https and the port).
- "Access blocked: app not verified": add your Gmail under **Test users**.
- Pop-up blocked: allow pop-ups for the site.
- On the live site, a button is hidden automatically until its ID is configured.
