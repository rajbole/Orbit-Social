# Orbit | Mini social feed

React + basic CSS • Node.js + Express • MongoDB

Anyone can read the newest public posts. Create an account, sign in and publish text, a photo or both. Like or unlike, inspect the list of people who liked a post, and open the thread to read or add comments. Refresh to see other sessions' activity. No Tailwind, cloud photo service or local upload directory.

## Social page
The reference screenshots informed the Social header, search row, composer, horizontal filter chips, floating create button and bottom navigation. Search and sort operate on the posts loaded so far. Load more extends the results. Home returns to the top and Social opens the feed. Following shows posts from followed accounts, paginated on the server.

Follow another author from a public post. Tap Following on their card to unfollow. GET /following retrieves the signed-in user’s list. PUT /following accepts username and a boolean following. The API adds or removes canonical usernames atomically on users.following. Older accounts default to an empty list. GET /following/posts filters by those authors before applying pagination. No third collection is needed.

## Appearance

The sun or moon in the header switches the entire interface between light and dark. The first visit respects the device setting. A manual choice is saved in this browser under orbit-theme and applies before the next page renders. Changing the theme leaves drafts and uploaded photos intact.

## Run on Windows

Install Node.js 22.12+ (Node 24 recommended) and start MongoDB locally, or use an Atlas development database. Open the folder containing this README in VS Code. In PowerShell run the following once.

    cd backend
    npm.cmd install
    Copy-Item .env.example .env
    node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"

Paste the random output after JWT_SECRET= in backend/.env. Keep it private. For Atlas replace MONGODB_URI with your driver connection string including a database name before the query string. Use a separate development database. Local example uses orbit. CLIENT_URL must match your frontend origin exactly, without a trailing slash.

    npm.cmd test
    npm.cmd start

Check http://localhost:4000/health for {"ok":true}. Leave the server running. In a second PowerShell at the project root run

    cd frontend
    npm.cmd install
    npm.cmd run build
    npm.cmd run dev -- --port 5173 --strictPort

Open http://localhost:5173. Click Sign in, then New here? Create account. Use a unique username and email. After signup enter the password again to sign in. No account is preloaded. On macOS/Linux use npm instead of npm.cmd and cp instead of Copy-Item.

## Test before release

1. In a third terminal inside backend run npm.cmd run smoke ONLY against a disposable local test DB on port 4000. This creates two users and nine posts. It checks duplicate signup, login, rejected writes, images, pagination, like/unlike and comment attribution. Run npm.cmd test separately for validation tests.
2. Create two different accounts in normal and incognito windows. Publish text, image, and combined posts. Check that blank text alone cannot be sent. Use the other account to like and comment. Refresh the first tab and check counts, usernames and persistence. Sign out and verify public reading and protected writes.
3. Try a phone screen, slow network and a wrong password. Verify posts survive a server restart. Check a ninth post appears through Load more.

## Deployment

This repository includes render.yaml for a free API service with a generated JWT secret. Use a Render Blueprint with the repository root as the blueprint location or follow the manual configuration below. Supply MONGODB_URI privately in Render. For CLIENT_URL use the Vercel origin or http://localhost:5173 temporarily, then replace it once the frontend is live. Use frontend as the Vercel root, where vercel.json configures the Vite build. Both lockfiles are included.

Run npm test in each folder to execute the 19 unit tests. The backend smoke test also checks follow and unfollow against a disposable database.


1. GitHub. Create an empty public repository. From the folder holding frontend and backend run git init, git add ., then git status. Check both folders, README, .gitignore and the generated package-lock.json files are present. Never include .env, credentials, node_modules, or a private connection string. Then run the following with your own GitHub username and repository.

       git commit -m "Build Orbit social feed"
       git branch -M main
       git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
       git push -u origin main

2. MongoDB Atlas. Create a cluster, a database user with read/write access to the orbit database, and add the Render service outbound IP ranges in Network Access. Allow your current IP for local development only if needed. Use the Node driver connection string with /orbit before the ? and URL-encode special characters in the database password.
3. Render. Create a Node web service from the repository. Root Directory = backend. Build = npm ci (use npm install if no lockfile). Start = npm start. Set MONGODB_URI and a fresh random JWT_SECRET in the service environment. Set CLIENT_URL to the exact production frontend origin once available. Use Node 24. The service reads Render's PORT. Verify /health.
4. Vercel. Import the same repo. Root Directory = frontend. Framework = Vite. Build = npm run build. Output = dist. Set VITE_API_URL to the Render HTTPS origin with no path. Deploy. Never put secrets in VITE variables. Changing this value requires a new frontend build.
5. Copy the stable Vercel production origin to Render CLIENT_URL, save, and check that the API restarts. A CORS error usually means the frontend origin differs by scheme, port, hostname or slash. Test both URLs in incognito before sharing them. For Netlify use frontend as base and dist as publish directory instead.

## Implementation

- backend/server.js defines routes and uses only users and posts. Email and normalized username have unique indexes. Passwords are hashed with bcrypt. Authentication uses a short-lived signed bearer token in sessionStorage. Sign out clears the current tab. The server derives the username from the verified token.
- POST /auth/signup and /auth/login accept email and password. Signup also needs username. GET /posts?before=OBJECT_ID returns up to eight posts and a next cursor. GET /posts/ID/image serves the photo. POST /posts takes text and/or image. PUT /posts/ID/like takes a liked boolean. POST /posts/ID/comments takes text.
- frontend/main.jsx mounts App.jsx. The app composes the screen and coordinates events. The app replaces the updated post from the API response without reloading. Other viewers use Refresh. The cursor uses the indexed _id field instead of growing skip offsets.
- The browser converts images to JPEG up to 1440 pixels on the longest edge. Each image is capped at 1 MiB before base64 encoding and stored in the post. Feed responses omit image bytes. Browser lazy loading fetches them separately. Usernames, likes and comments are embedded for this small two-collection design.
- Trade-offs. Embedded arrays grow and MongoDB documents have a size limit. For high volume consider separate paginated interactions and object storage. Before a broader launch add moderation, abuse controls, server-side image decoding, account recovery and token revocation.

## Frontend maintenance guide

| Change | Start here |
| --- | --- |
| Sign up or sign in | components/AuthDialog.jsx and hooks/useAuth.js |
| Publish and preview photos | components/Composer.jsx and utils/compressPhoto.js |
| Likes, comments and counts | components/PostCard.jsx |
| Pagination and updates | hooks/useFeed.js and components/Feed.jsx |
| Search and sort | components/SearchBar.jsx, components/FeedFilters.jsx and utils/filterPosts.js |
| Following | components/FollowButton.jsx, hooks/useFollowing.js and backend/following.js |
| API URL and bearer headers | services/api.js |
| Navigation and appearance | components/Header.jsx, components/BottomNav.jsx, components/ThemeButton.jsx and styles/ |

The paths in this table are relative to frontend. The style.css file loads the individual stylesheets in cascade order. Run node --test tests/filterPosts.test.js inside frontend to check filtering without a server.

### Trace one like

PostCard sends the desired like state through request(). The server returns the updated post. App passes feed.replace as the update callback. That hook creates a new posts array and replaces only the matching item. React renders the new count. Composer keeps its own unsent draft because the feed does not need it.
