# AI in the Loop – Demo Flow

## Demo 1: Smart Mock Server
**Goal:** Show an AI-powered mock server that generates realistic responses without predefined routes.

**Flow:**
1. Briefly explain the problem with traditional mock servers (static routes, manual updates).
2. Show a simple request sent to the AI mock server.
3. Highlight how the response changes dynamically based on request intent.
4. Modify the request slightly — show how AI adjusts without manual coding.
5. Point out benefits: parallel development, faster testing, reduced API costs.

curl -X POST http://localhost:3000/add-to-cart -H "Content-Type: application/json" -d "{\"item\":\"Laptop\",\"price\":5000}"
curl -X POST http://localhost:3000/add-to-cart -H "Content-Type: application/json" -d "{\"item\":\"Mouse\",\"price\":150}"

curl http://localhost:3000/invoice
curl http://localhost:3000/bill
curl http://localhost:3000/checkout

---

## Demo 2: PRD Analysis & Upgrade Plan
**Goal:** Demonstrate AI as a system architect that reads requirements and outputs a step-by-step upgrade plan.

**Flow:**
1. Present a short PRD excerpt (can be simplified for the audience).
2. Feed it into the AI agent.
3. Show the AI’s output:
   - Identified requirements
   - Missing details / gaps
   - Structured upgrade plan
4. Emphasize that the human still reviews — but AI saves time in initial planning.

googledocs tool only work in workspace env
---

## Demo 3: Custom AI Agents with Gemini CLI
**Goal:** Show role-specific agents performing targeted tasks.

**Flow:**
1. Introduce the concept of defining agents with clear roles.
2. **Agent 1 – Security Reviewer**
   - Run the agent on a small code snippet with a hidden vulnerability.
   - Show AI detecting the issue and suggesting a fix.
3. **Agent 2 – Knowledge Sharer**
   - Provide a code change (e.g., a new function).
   - Show AI generating clear documentation automatically.
4. **Agent 3 – Feature Presenter**
   - Give a short feature description.
   - Show AI generating a compelling demo script.
5. Wrap up by highlighting the power of combining multiple specialized agents in the dev workflow.
