# Tree Planting Management Implementation TODO

## Status: In Progress

### 1. [x] Database Schema Updates ✅
   - Edited `backend/db/schema.sql`: Added tables for trees, tree_growth, competitions, competition_entries, tree_groups, environmental_impacts
   - Schema applied to DB

### 2. [x] Backend Types ✅
   - Edited `backend/src/types/index.ts`: Added Tree, TreeGrowth, Competition, CompetitionEntry, TreeGroup, EnvironmentalImpact interfaces

### 3. [x] Backend Routes ✅
   - Created `backend/src/routes/trees.ts`: User-facing tree planting API (POST/GET /trees)
   - Integrated into server.ts
   - TODO: Edit `backend/src/routes/admin.ts`: Admin ops (/admin/trees verify/monitor, /admin/competitions, /admin/groups/approve, /admin/tree-stats)

### 4. [x] Frontend Component ✅
   - Created `frontend/src/components/TreeManagement.tsx`: Admin UI with sub-tabs (Verify/Monitor/Competitions/Groups/Impact)

### 5. [ ] Update AdminDashboard
   - Edit `frontend/src/pages/AdminDashboard.tsx`: Add TreeManagement tab

### 6. [ ] Integrate User Trees Page
   - Edit `frontend/src/pages/Trees.tsx`: Replace mocks with real API calls

### 7. [ ] Testing & Followup
   - Backend: Restart server, test endpoints
   - Frontend: `cd frontend && bun dev`, test admin/user features
   - Full testing: Verify/monitor/competitions/approve/track impacts

**Next step: Database schema updates**

