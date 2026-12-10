## Lab 5.1: Auth with Clerk and Vercel deployment

Anyone can view employees and roles. Only signed-in users can add them:

- **Front-end:** `<ClerkProvider>` wraps the app (`main.tsx`). The header shows a
  **Sign In** button or the user's avatar menu (which has **Sign out**). The entry
  forms on both pages are replaced by a small sign-in prompt for anonymous users.
- **Requests:** creating an employee or role sends the user's Clerk session token
  in the `Authorization: Bearer <token>` header.
- **Back-end:** `clerkMiddleware()` verifies the token on every request, and only
  accepts tokens issued to our front-end (`authorizedParties`). The `requireSignedIn`
  middleware rejects `POST` requests without a signed-in user with `401`.

### Local setup

1. Create a Clerk application at [clerk.com](https://clerk.com) (email/username sign-in).
2. Copy each app's `.env.example` to `.env` and fill in the values:
   - `apps/frontend/.env`: `VITE_CLERK_PUBLISHABLE_KEY` (Clerk > API Keys > Quick Copy: **React**)
   - `apps/backend/.env`: `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (Quick Copy: **Express**)
3. Start the database and set it up:
   ```
   docker compose up -d
   npm install
   cd apps/backend
   npx prisma migrate deploy --config prisma7.config.ts
   npx prisma db seed --config prisma7.config.ts
   cd ../..
   ```
4. `npm run dev`

> `.env` files are git-ignored. Never commit `CLERK_SECRET_KEY`.

### Deploying to Vercel

Create **two** Vercel projects from this repository (Add New > Project > Import Git Repository).

For **each** project, in Settings:
- **Root Directory:** `apps/frontend` or `apps/backend`
  - Enable "Include files outside the root directory in the Build Step"
  - Enable "Skip deployments when there are no changes to the root directory or its dependencies"
- **Build and Deployment**
  - Build Command: `npm run vercel-build`
  - Install Command: `cd ../.. && npm install`

Optionally, copy each project's Project ID into the *other* app's `vercel.json` as
`"relatedProjects": ["<other-project-id>"]`.

**Database:** Storage > Create Database > Neon. Connect it to the **back-end** project
(Production only, no Auth). This adds `DATABASE_URL` to the back-end's environment variables.

**Back-end environment variables:**
```
CLERK_SECRET_KEY=<clerk-secret-key>
CLERK_PUBLISHABLE_KEY=<clerk-publishable-key>
FRONTEND_URL=https://<front-end-url>.vercel.app   (no trailing slash)
PORT=3000
```

**Front-end environment variables:**
```
VITE_API_BASE_URL=https://<back-end-url>.vercel.app   (no trailing slash)
VITE_CLERK_PUBLISHABLE_KEY=<clerk-publishable-key>
```

Redeploy both projects after changing environment variables.

Notes:
- `vercel-build` for the back-end runs migrations **and the seed**. The seed deletes all
  rows first, so every deployment resets the data to the seed data.
- The front-end `vercel.json` rewrites all paths to `index.html`, so refreshing
  `/organization` doesn't 404.
- The back-end is CommonJS (no `"type": "module"`) so that Vercel can run its
  extension-less TypeScript imports.

---

## Lab 5.2: Role-based authorization with Clerk Organizations

### 1. What change I wanted to make

In Lab 5.1, every signed-in user had the same permissions: they could view and add employees and roles, but nobody could fix a typo, move an employee to another department, or remove someone who left the company. I wanted to add editing and deleting, but only for trusted users. Administrators of the Pixell River Financial organization can now edit an employee's name and department, delete employees, and delete leadership roles. Regular members can still view and add entries, and anonymous visitors can only view.

### 2. What tools I used

I used **Clerk Organizations**, which group users into an organization and give each member a role. The Pixell River Financial organization has two default roles, `org:admin` and `org:member`. On the front-end, `@clerk/react` provides `<OrganizationSwitcher>` to choose the active organization and `<Show when={{ role: "org:admin" }}>` to render the admin-only buttons. On the back-end, `@clerk/express` puts the user's active organization and role into the verified session token, and my `requireRole("org:admin")` middleware checks it with `getAuth(req).has({ role })`. New Express routes (`PUT` and `DELETE /employees/:id`, `DELETE /roles/:id`) use Prisma's `update` and `deleteMany`.

### 3. How this affects the user experience

Each type of user sees an interface that fits what they are allowed to do. Anonymous visitors see the directory and a prompt to sign in. Members see the "add" forms. Administrators see an "Admin" badge in the navigation, plus Edit and Delete buttons next to every employee and a Delete button for every role. Editing happens inline, without leaving the page, and deleting asks for confirmation first. Users never see buttons they can't use, and if a request is refused anyway, they get a clear message instead of a silent failure.

### 4. How this affects my understanding of the app

Before, I thought of authentication as a yes/no question: is the user signed in? This lab showed me that authorization is a separate layer: *what* a signed-in user may do. It also made the client–server boundary clearer. Hiding a button with `<Show>` only improves the experience; it is not security, because anyone can send a `DELETE` request with a tool like curl. The real rule lives in the back-end middleware, which returns `401` for anonymous users and `403` for non-admins. Both sides have to agree on the same role name, which is why it lives in one constant on each side.

### Setting up roles in Clerk

1. Clerk Dashboard > **Organization settings** > **Enable Organizations**.
   - In the dialog, choose **Membership optional**, so users who aren't in an organization can still sign in and add entries. ("Membership required", the default, forces every user to create or join an organization.)
   - Turn **off** **Allow user-created Organizations**. Otherwise anyone could create their own organization and become its admin.
2. **Organizations > Create Organization**: name it `Pixell River Financial`.
3. In the organization's **Members** tab, add your user with the **Admin** role, and a second test user with the **Member** role.
4. In the app, sign in and select **Pixell River Financial** in the organization switcher in the navigation. Roles only apply to the *active* organization, so if no organization is selected you are treated as a regular user.

| Action | Anonymous | Signed in (member / no organization) | Admin |
| --- | --- | --- | --- |
| View employees and roles | Yes | Yes | Yes |
| Add employees and roles | No (401) | Yes | Yes |
| Edit or delete employees | No (401) | No (403) | Yes |
| Delete roles | No (401) | No (403) | Yes |
