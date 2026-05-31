# Implementation Plan - Makao Property Management App

This plan outlines the complete rebuild and enhancement of the Makao property management application.

## 1. Scope and Goals
- **Objective**: Rebuild the app with a refined "warm minimal" aesthetic and distinct portals for Landlords, Managers, Caretakers, and Tenants.
- **Key Features**:
  - Landing Page & Improved Auth Flow (with approval requests).
  - Landlord Portal: Dashboard KPIs, Property Management, User Approvals, Reports.
  - Manager Portal: Comprehensive property operations (Units, Tenants, Leases, Payments, Water, Expenses, Maintenance).
  - Caretaker Portal: Water reading with live calculations & photo upload, Maintenance tracking.
  - Tenant Portal: Lease overview, Payment history, Water bills, Maintenance requests.
- **Visuals**: Logo "Makao" (black/gold), Playfair Display (headings), DM Sans (body), Background #f7f5f0.

## 2. Affected Areas
- **Frontend**:
  - `src/App.tsx`: Routing and Route Guards.
  - `src/pages/`: LandingPage (new), Login (update), Landlord (update), Manager (update), Caretaker (update), Tenant (update).
  - `src/components/`: Layout, Sidebar, App Bar, UI components (toasts, spinners, empty states).
- **Backend/Supabase**:
  - Auth: Updated sign-up/sign-in logic.
  - Storage: `water-readings` and `maintenance` buckets.
  - DB: Use existing tables/views/functions (RPCs).

## 3. Implementation Phases

### Phase 1: Foundation & Authentication (Landlord Role Priority)
- **Goal**: Create the landing page and the complex auth/approval flow.
- **Tasks**:
  1. Create `src/pages/LandingPage.tsx` with the specified logo and tagline.
  2. Update `src/App.tsx` routing for the new landing page and corrected role guards.
  3. Refactor `src/pages/Login.tsx`:
     - Implement multi-step/conditional Sign Up (dropdown for properties, role selection).
     - Implement Sign In logic to check `is_approved`.
     - Logic for `user_requests` insertion for non-landlords.
- **Owner**: `frontend_engineer`

### Phase 2: Shared UI & Layout Refinement
- **Goal**: Standardize the app bar, sidebar, and global styles.
- **Tasks**:
  1. Update `src/components/Layout.tsx` and `Sidebar.tsx` for mobile responsiveness and role-specific navigation.
  2. Implement the App Bar with the role badge and user profile.
  3. Ensure `src/index.css` correctly applies Playfair Display and DM Sans.
- **Owner**: `frontend_engineer`

### Phase 3: Landlord Portal (Management & Approvals)
- **Goal**: Build the core dashboard and user management for landlords.
- **Tasks**:
  1. Dashboard: KPI cards from views (`v_occupancy`, etc.) and status panels.
  2. Properties Page: CRUD for properties.
  3. Users Page: Tabs for "Pending" (using `v_pending_requests`) and "Approved". Call RPCs `approve_user_request` and `reject_user_request`.
  4. Reports Page: Summary cards.
- **Owner**: `supabase_engineer` (for data/RPC integration) + `frontend_engineer` (for UI)

### Phase 4: Manager Portal (Operational Core)
- **Goal**: Implement high-volume operational screens.
- **Tasks**:
  1. Screens for Units, Tenants, Leases, Payments.
  2. Integration with `property_staff` filtering.
  3. Maintenance management (assignment to caretakers).
- **Owner**: `frontend_engineer`

### Phase 5: Caretaker Portal (Field Operations)
- **Goal**: Specialized screens for water readings and maintenance.
- **Tasks**:
  1. **Water Reading Screen**:
     - Previous reading fetch.
     - Live calculation (consumed * rate + standing charge).
     - Photo upload to `water-readings` bucket.
  2. Maintenance: Status updates for assigned tasks.
- **Owner**: `supabase_engineer` (for storage/calculations) + `frontend_engineer`

### Phase 6: Tenant Portal (Resident Experience)
- **Goal**: Self-service portal for tenants.
- **Tasks**:
  1. Home dashboard with greeting and summary cards.
  2. My Lease: Details and document download.
  3. Payments/Water Bills history and "Pay" buttons.
  4. Maintenance request form with photo upload.
- **Owner**: `frontend_engineer`

### Phase 7: Polish & Validation
- **Goal**: Error handling, empty states, and final testing.
- **Tasks**:
  1. Add loading spinners to all fetches.
  2. Add toast notifications for all success/error actions.
  3. Implement form validation for all inputs.
  4. Cross-role testing of the approval workflow.
- **Owner**: `quick_fix_engineer`

## 4. Dependencies & Risks
- **DB Views**: Relies heavily on `v_occupancy`, `v_rent_due`, `v_pending_requests`, etc.
- **RPC Functions**: Approval/Rejection logic depends on `approve_user_request` and `reject_user_request`.
- **Storage**: Requires existing buckets for `water-readings` and `maintenance`.

## 5. Sequencing Constraints
- Phase 1 (Auth) must be completed first to allow testing of different role portals.
- Phase 3 (Landlord Approvals) should precede Phase 4-6 to allow onboarding of staff/tenants.
- Data fetching logic should be standardized early.
