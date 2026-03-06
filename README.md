# Payload CMS Dynamic Workflow Engine

This repository demonstrates a robust, dynamically configurable Workflow Engine built entirely using Payload CMS v3 and TypeScript. It allows enterprise clients to define and attach multi-step approval, review, and sign-off processes to any arbitrary content collection.

## Architecture & Logic
The system is designed as a standalone **Payload Plugin** combined with custom **Admin UI components**:

### File & Folder Structure
- `src/collections/`
  - `Workflows.ts`: Schema for defining workflows, steps, assignees, and conditions.
  - `WorkflowInstances.ts`: Tracks an active workflow against a specific document.
  - `WorkflowLogs.ts`: An immutable collection capturing all audit trails (actions, dates, users, comments).
- `src/plugins/workflowEngine/`
  - `index.ts`: The core Plugin logic. Automatically securely injects `afterChange` hooks into specified collections (e.g. `blog-posts` or `contracts`).
  - `engine.ts`: Evaluates workflows linearly. Uses context-flags safely to avoid Payload cyclical updates.
  - `conditionEvaluator.ts`: Safely parses dynamic text expressions (e.g. `amount > 10000`) securely without `eval()`.
  - `endpoints.ts`: REST APIs exposed for manual triggering and status fetching.
- `src/components/`
  - Custom React Server & Client Components (`WorkflowPanel` / `WorkflowActions`).
  - These dynamically mount into the Payload CMS sidebar (or standard editor) to provide inline "Approve", "Reject", and "Add Comment" capabilities based on user Role or ID.

### Plugin Logic Flow
1. **Trigger**: Whenever a document in a configured collection is created or updated.
2. **Evaluation**: The `engine.ts` fetches matching workflows and triggers the condition evaluator.
3. **Action Routing**: If a condition matches, execution pauses pending manual action by the `assignedUser` or `assignedRole`. If conditions fail, steps are automatically skipped.

## Sample Workflows
An Admin can create workflows inside the Payload CMS `/admin/collections/workflows`.

**Example: High-Value Contract Approval**
- Target Collection: `contracts`
- **Step 1:** Review by `editor` role (Condition: `amount > 1000`).
- **Step 2:** Final Approval by `admin` role (Condition: `amount > 10000`).

*(If a contract is created for `$500`, the workflow skips both steps and auto-approves. If it's `$5000`, only the editor reviews it. If it's `$50,000`, it requires both editor and admin signatures).*

## Demo Credentials
To test out the workflow engines, different roles are simulated with these predefined accounts (created locally via `pnpm seed`):

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@workflow.dev` | `Admin@123` |
| **Editor** | `editor@workflow.dev` | `Editor@123` |
| **Reviewer** | `reviewer@workflow.dev` | `Review@123` |

## Setup Instructions
To run this project locally, ensure you have Node.js 20+ and `pnpm` installed.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/abhisheksssss/-Dynamic-Workflow-Management-System-.git
   cd workflow-engine
   ```

2. **Environment Variables:**
   Copy the example environment variables:
   ```bash
   cp .env.example .env
   ```
   *Ensure you have a PostgreSQL database running and update `DATABASE_URL` in `.env`*.

3. **Install Dependencies:**
   ```bash
   pnpm install
   ```

4. **Initialize Database & Seed Data:**
   Run the setup script to populate the Database schemas and generate the demo users, contracts, and blog posts.
   ```bash
   pnpm run seed
   ```

5. **Start the Development Server:**
   ```bash
   pnpm dev
   ```
   Open `http://localhost:3000/admin` to access Payload CMS.

## Deployment Guide (Vercel)
Payload v3 Native features first-class support for Next.js App Router, meaning it seamlessly deploys to Vercel.

1. Create a new project on [Vercel](https://vercel.com/new).
2. Connect this GitHub Repository.
3. **Environment Variables Setup**:
   Add the following secrets in your Vercel Project Settings:
   - `DATABASE_URL` (Provide an external Postgres Provider URL like Supabase or Neon).
   - `PAYLOAD_SECRET` (A string of random characters).
4. **Deploy**. Vercel will automatically detect Next.js and build the project using `next build`.
5. Run migrations/seeding against your production database using an external terminal.


