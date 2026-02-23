# Ztris

A financial modeling and Monte Carlo simulation platform. Users build hierarchical node-based models representing revenue structures, define scenarios with multi-year projections, configure probability distributions on inputs, and run Monte Carlo simulations to analyze outcome distributions.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Database Schema](#2-database-schema)
3. [Backend Models & Business Logic](#3-backend-models--business-logic)
4. [Formula Evaluation Engine](#4-formula-evaluation-engine)
5. [Monte Carlo Simulation Engine](#5-monte-carlo-simulation-engine)
6. [Authentication & Authorization](#6-authentication--authorization)
7. [API Reference](#7-api-reference)
8. [Admin Dashboard](#8-admin-dashboard)
9. [Frontend Architecture](#9-frontend-architecture)
10. [Infrastructure & Deployment](#10-infrastructure--deployment)
11. [Configuration Reference](#11-configuration-reference)
12. [Dependencies](#12-dependencies)
13. [Getting Started](#13-getting-started)

---

## 1. Architecture Overview

### Monorepo Structure

```
ztris/
├── backend/          Laravel 10 REST API (PHP 8.2-FPM)
├── frontend/         Angular 17 SPA
├── nginx/            Reverse proxy configuration
├── docker-compose.yml
├── Makefile
└── README.md
```

### Service Architecture

```
┌──────────────────────────────────────────────────────────────┐
│  HOST MACHINE                                                │
│  ├─ localhost:4200 ──► frontend (Angular dev server)         │
│  └─ localhost:8000 ──► nginx (reverse proxy)                 │
│                                                              │
│  Docker Network: ztris (bridge)                              │
│                                                              │
│  ┌─────────────┐    /api/*     ┌─────────────┐              │
│  │  frontend    │─────────────►│    nginx     │              │
│  │  node:20     │  proxy.conf  │  nginx:alpine│              │
│  │  :4200       │              │  :80→:8000   │              │
│  └─────────────┘              └──────┬──────┘              │
│                                      │ fastcgi:9000         │
│                                      ▼                      │
│                               ┌─────────────┐              │
│                               │     app      │              │
│                               │  php:8.2-fpm │              │
│                               │  :9000       │              │
│                               └──────┬──────┘              │
│                                      │                      │
│                                      ▼                      │
│                               ┌─────────────┐              │
│                               │    mysql     │              │
│                               │ mariadb:10.11│              │
│                               │  :3306       │              │
│                               └─────────────┘              │
└──────────────────────────────────────────────────────────────┘
```

### Request Flow

1. Browser loads Angular SPA from `localhost:4200`
2. Angular makes API calls to `/api/*` (relative URL)
3. Angular dev server proxy (`proxy.conf.json`) forwards to `http://nginx:80`
4. Nginx routes `.php` requests via FastCGI to `app:9000`
5. PHP-FPM (Laravel) processes request, queries MariaDB
6. Response returns through the same chain

### Docker Services

| Service | Image | Port (host:container) | Depends On |
|---------|-------|----------------------|------------|
| `frontend` | node:20-alpine | 4200:4200 | nginx |
| `nginx` | nginx:alpine | 8000:80 | app |
| `app` | php:8.2-fpm (custom Dockerfile) | 9000 (internal) | mysql (healthy) |
| `mysql` | mariadb:10.11 | 3306:3306 | - |

---

## 2. Database Schema

### Entity Relationship Diagram

```
users ─────────────< projects ─────────< nodes ─────────< sceneries
  │                                        │  ▲
  │                                        │  │ (self-ref: node_id)
  │                                        │  └─── nodes
  │                                        │
  └────< user_logins              projects ─────────< simulations
```

### Table: `users`

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `id` | bigint unsigned | NO | auto-increment | PK |
| `name` | string | NO | - | |
| `email` | string | NO | - | UNIQUE |
| `email_verified_at` | timestamp | YES | null | Set on verification |
| `email_verification_code` | string | YES | null | MD5 hash for email link |
| `password` | string | NO | - | bcrypt hashed |
| `is_admin` | boolean | NO | false | Admin role flag |
| `is_enabled` | boolean | NO | true | Account active flag |
| `phone` | string | YES | null | |
| `password_updated` | boolean | YES | null | |
| `last_login_at` | timestamp | YES | null | Updated on each login |
| `remember_token` | string(100) | YES | null | |
| `created_at` | timestamp | YES | null | |
| `updated_at` | timestamp | YES | null | |

### Table: `projects`

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `id` | bigint unsigned | NO | auto-increment | PK |
| `user_id` | integer | YES | null | FK to users (no constraint) |
| `name` | string | YES | null | |
| `year_from` | integer | YES | null | Start year of model |
| `year_to` | integer | YES | null | End year of model |
| `sceneries` | json | YES | null | Array of scenario names, e.g. `["Best","Worst"]` |
| `status` | integer | YES | null | 1 = active |
| `position` | string | YES | null | Canvas position for UI |
| `zoom` | string | YES | null | Canvas zoom level |
| `default_year` | integer | YES | null | Base year for calculations |
| `line_color` | string | YES | null | Hex color for charts |
| `default_growth` | string | YES | null | Default growth value |
| `default_growth_percentage` | string | YES | null | Default growth % |
| `thumb` | string | YES | null | Thumbnail filename |
| `created_at` | timestamp | YES | null | |
| `updated_at` | timestamp | YES | null | |

### Table: `nodes`

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `id` | bigint unsigned | NO | auto-increment | PK |
| `project_id` | integer | YES | null | FK to projects |
| `node_id` | integer | YES | null | Self-ref parent node |
| `tier` | integer | YES | null | 0 = root/output, higher = input |
| `name` | string | YES | null | |
| `description` | text | YES | null | |
| `type` | integer | YES | null | 1 = constant, 2 = variable/calculated |
| `distribution_shape` | json | YES | null | Distribution config for simulation |
| `unite` | string | YES | null | Default value (e.g. "100" or "5%") |
| `formula` | json | YES | null | Array of node IDs and operators |
| `new_formula` | json | YES | null | Alternative formula format |
| `hidden_table` | integer | YES | null | Hide from data table |
| `hidden_node` | integer | YES | null | Hide from node tree |
| `status` | integer | YES | null | 1 = active |
| `default_year` | integer | YES | null | |
| `line_color` | string | YES | null | |
| `default_growth` | string | YES | null | |
| `default_growth_percentage` | string | YES | null | |
| `created_at` | timestamp | YES | null | |
| `updated_at` | timestamp | YES | null | |

### Table: `sceneries`

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `id` | bigint unsigned | NO | auto-increment | PK |
| `node_id` | integer | YES | null | FK to nodes |
| `name` | string | YES | null | Scenario name |
| `years` | json | YES | null | `{"2020": 100, "2021": 105, ...}` |
| `dynamic_years` | json | YES | null | Array of formula-based year calculations |
| `status` | integer | YES | null | 0 = locked, 1 = active |
| `created_at` | timestamp | YES | null | |
| `updated_at` | timestamp | YES | null | |

### Table: `simulations`

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `id` | bigint unsigned | NO | auto-increment | PK |
| `project_id` | integer | YES | null | FK to projects |
| `name` | string | YES | null | |
| `description` | text | YES | null | |
| `steps` | integer | YES | null | Number of Monte Carlo iterations |
| `color` | string | YES | null | Chart color |
| `nodes` | string | YES | null | Nodes involved (JSON cast) |
| `samples` | longtext | YES | null | Array of output values (JSON cast) |
| `simulation` | string | YES | null | Chart image filename |
| `csvData` | longtext | YES | null | CSV export data |
| `operation_data` | longtext | YES | null | Percentile array (JSON cast) |
| `execution_time` | decimal(8,2) | YES | null | Seconds to run |
| `created_at` | timestamp | YES | null | |
| `updated_at` | timestamp | YES | null | |

### Table: `user_logins`

| Column | Type | Nullable | Default | Notes |
|--------|------|----------|---------|-------|
| `id` | bigint unsigned | NO | auto-increment | PK |
| `user_id` | bigint unsigned | NO | - | FK to users ON DELETE CASCADE |
| `login_time` | timestamp | NO | - | |

### Table: `password_reset_tokens`

| Column | Type | Nullable | Default |
|--------|------|----------|---------|
| `email` | string | NO | - | PK |
| `token` | string | NO | - |
| `created_at` | timestamp | YES | null |

### Table: `personal_access_tokens` (Laravel Sanctum)

| Column | Type | Nullable | Default |
|--------|------|----------|---------|
| `id` | bigint unsigned | NO | auto-increment |
| `tokenable_type` | string | NO | - |
| `tokenable_id` | bigint unsigned | NO | - |
| `name` | string | NO | - |
| `token` | string(64) | NO | - | UNIQUE |
| `abilities` | text | YES | null |
| `last_used_at` | timestamp | YES | null |
| `expires_at` | timestamp | YES | null |
| `created_at` | timestamp | YES | null |
| `updated_at` | timestamp | YES | null |

### Table: `failed_jobs` (Laravel Queue)

| Column | Type | Nullable | Default |
|--------|------|----------|---------|
| `id` | bigint unsigned | NO | auto-increment |
| `uuid` | string | NO | - | UNIQUE |
| `connection` | text | NO | - |
| `queue` | text | NO | - |
| `payload` | longtext | NO | - |
| `exception` | longtext | NO | - |
| `failed_at` | timestamp | NO | CURRENT_TIMESTAMP |

---

## 3. Backend Models & Business Logic

### User Model (`backend/app/Models/User.php`)

**Implements:** `MustVerifyEmail`, `JWTSubject`
**Traits:** `HasApiTokens`, `HasFactory`, `Notifiable`

**Fillable:** `name`, `email`, `password`, `email_verification_code`, `email_verified_at`, `is_enabled`
**Hidden:** `password`, `remember_token`
**Casts:** `email_verified_at` → datetime, `password` → hashed, `is_enabled` → boolean

**JWT Methods:**
- `getJWTIdentifier()` → returns primary key
- `getJWTCustomClaims()` → returns `{id, email, name}`

**Relationships:**
- `hasMany(Project::class)`

### Project Model (`backend/app/Models/Project.php`)

**Casts:** `sceneries` → array
**Appended Attributes:** `years`, `clean_sceneries`

**Computed Attributes:**
- `getYearsAttribute()` — Generates array of integers from `year_from` to `year_to`
  ```php
  // For year_from=2020, year_to=2023 → [2020, 2021, 2022, 2023]
  ```
- `getCleanSceneriesAttribute()` — Returns array of scenario objects with initialized zero values:
  ```php
  // [
  //   {"name": "Best Case", "years": {"2020": 0, "2021": 0, "2022": 0}},
  //   {"name": "Worst Case", "years": {"2020": 0, "2021": 0, "2022": 0}}
  // ]
  ```
- `getThumbAttribute($value)` — If non-null, returns `url('/projects/' . $value)`, otherwise null

**Relationships:**
- `hasMany('App\Models\Node')` ordered by `id DESC`
- `belongsTo(User::class)`

### Node Model (`backend/app/Models/Node.php`)

**Casts:** `formula` → array, `new_formula` → array, `distribution_shape` → array
**Appended Attributes:** `calculated`, `old_formula`

**Key Accessors:**
- `getUniteAttribute($val)` — Converts percentage strings: `"5%"` → `0.05`
- `getOldFormulaAttribute()` — Converts formula node IDs to their names for display
- `getCalculatedAttribute()` — Full formula evaluation (see [Section 4](#4-formula-evaluation-engine))

**Key Methods:**
- `evaluarExpresion($expresion)` — Evaluates math expressions using `Symfony\Component\ExpressionLanguage\ExpressionLanguage`
- `recursiveCalculated($formula, $sc, $start)` — Recursively builds calculation strings for nested node references

**Relationships:**
- `hasMany('App\Models\Scenery')`
- `hasMany('App\Models\Node')` (children via `node_id`)
- `belongsTo('App\Models\Node')` (parent)
- `belongsTo('App\Models\Project')`

### Scenery Model (`backend/app/Models/Scenery.php`)

**Casts:** `years` → array, `dynamic_years` → array

**Key Accessor — `getYearsAttribute($value)`:**

Parses base years from JSON, then processes `dynamic_years` array. Each dynamic year entry contains:
```json
{
  "year": 2021,
  "formula": [[2], "*", [3]]
}
```

Formula token meanings:
| Token | Resolves To |
|-------|-------------|
| `1` | `node.default_growth_percentage` |
| `2` | `project.default_growth_percentage` |
| `3` | `years[project.default_year]` (base year value) |
| `4` | `years[year - 1]` (previous year value) |
| String | Literal operator or number |

**Helper Methods:**
- `processFormula($formulaParts, $node, $proj, $calculo, $esc_years, $year)` — Resolves formula tokens to values
- `applyRegularExpressions($calculo)` — Applies regex for implicit multiplication (`5(3)` → `5*(3)`, `)(` → `)*(`
- `convertirExponente($expresion)` — Converts `^` operator to `pow()` function
- `evaluarExpresion($expresion)` — Evaluates using `ExpressionLanguage`

### Simulation Model (`backend/app/Models/Simulation.php`)

**Casts:** `nodes` → array, `samples` → array, `operation_data` → array

**Accessor:**
- `getSimulationAttribute()` — Returns full URL to simulation chart image

---

## 4. Formula Evaluation Engine

### Expression Language

Uses `Symfony\Component\ExpressionLanguage\ExpressionLanguage` for safe mathematical expression evaluation (no PHP `eval()`).

### Formula Data Structure

Formulas are stored as JSON arrays mixing node IDs (integers) and operators (strings):
```json
[12, "+", 15, "*", 18]
```
Where `12`, `15`, `18` are node IDs and `+`, `*` are operators.

### Calculation Flow (Node `getCalculatedAttribute()`)

Only triggers for `type == 2` (variable/calculated) nodes with formulas:

1. For each scenario in the project:
2. For each year from `year_from` to `year_to`:
   - Iterate through formula elements
   - **Integer elements** → Look up the referenced node's scenery value for this scenario/year
   - **String elements** → Keep as literal operator
   - Build a mathematical expression string
3. Apply regex transformations:
   - `5(3+2)` → `5*(3+2)` (implicit multiplication before parentheses)
   - `)(` → `)*(`  (implicit multiplication between parentheses)
   - `*null` or `/null` → `*1` (null safety)
4. Evaluate using `ExpressionLanguage`
5. Store result in scenario-year matrix

### Recursive Formula Resolution

`recursiveCalculated($formula, $sc, $start)`:
- When a formula references a node that itself has a formula, recursion builds nested expression strings with parentheses
- Terminal case: nodes with `type == 1` (constants) return their scenery values directly

### Dynamic Years Calculation (Scenery Model)

Dynamic years allow formula-based computation of year values relative to a base year:

```
Example: 2021 value = previous_year_value * (1 + growth_percentage/100)
Stored as: {"year": 2021, "formula": [[4], "*", "(", "1", "+", [2], "/", "100", ")"]}
```

Processing order:
1. Parse base `years` JSON
2. For each entry in `dynamic_years` (ordered by year):
   - Replace tokens `[1]`..`[4]` with resolved values
   - Apply regex transformations
   - Convert `^` to `pow()`
   - Evaluate expression
   - Update the years object

---

## 5. Monte Carlo Simulation Engine

**Controller:** `backend/app/Http/Controllers/ShapesController.php`

### Algorithm: `generateSimulation(Request $r)`

**Input Parameters:**
- `size` (int) — Number of Monte Carlo iterations
- `project_id` (int) — Project to simulate
- `nodes_active` (array) — Node IDs to sample from distributions
- `simulation_id` (int) — Simulation record to update

**Algorithm:**
1. Fetch the tier 0 (output/root) node for the project
2. For each iteration `j` from 0 to `size`:
   - For each element in the root node's formula:
     - If node is `type == 1` (constant) and **not** in `nodes_active`: use `unite` value directly
     - If node is `type == 1` and **in** `nodes_active`: sample from `distribution_shape`
     - If node is `type == 2` (variable): recursively evaluate via `recursiveCalculate()`
   - Build expression string from all formula elements
   - Evaluate final expression using `ExpressionLanguage`
   - Store result in `arrayToSee[]`
3. Calculate percentiles via `simulationChart()`
4. Save `samples`, `operation_data`, and `execution_time` to simulation record
5. Return `{arrayToSee: [...], csvData: {...}}`

### Supported Probability Distributions (11)

#### 1. Uniform (`Uniforme`)
- **Parameters:** `min`, `max`
- **Algorithm:** Creates 50 equally-spaced bins between min and max, randomly selects one
- **Method:** `uniformOperation($min, $max, $simulationNumber)`

#### 2. Normal (`Normal`)
- **Parameters:** `mean`, `stDev` (standard deviation)
- **Algorithm:** Box-Muller transform
- **Formula:** `mu + sigma * sqrt(-2 * log(U1)) * cos(2 * pi * U2)`
- **Generates:** 100 samples, builds histogram, returns random value where frequency > 0
- **Method:** `normalOperation($mean, $stDev, $simulationNumber)`

#### 3. Exponential (`Exponencial`)
- **Parameters:** `rate`
- **Algorithm:** Inverse transform sampling
- **Formula:** `-rate * log(1 - U)`
- **Bins:** 50
- **Method:** `exponentialOperation($rate, $simulationNumber)`

#### 4. Triangular (`Triangular`)
- **Parameters:** `min`, `mode` (peak), `max`
- **Algorithm:** Inverse transform with mode-dependent branching
- **Generates:** 10 samples per iteration, randomly selects one
- **Method:** `triangularOperation($min, $mode, $max, $simulationNumber)`

#### 5. Poisson (`Poisson`)
- **Parameters:** `lamda` (lambda/rate)
- **Algorithm:** Knuth's algorithm — generates count until cumulative probability exceeds `e^(-lambda)`
- **Method:** `poissonOperation($lambda, $simulationNumber)`

#### 6. Binomial (`Binominal`)
- **Parameters:** `trials` (n), `probability` (p)
- **Algorithm:** Runs 10 independent Bernoulli trials, counts successes
- **Method:** `binomialOperation($trials, $probability, $simulationNumber)`

#### 7. Lognormal (`Lognormal`)
- **Parameters:** `mean`, `stDev`
- **Transform:** `mu = ln(mean)`, `sigma = stDev / mean`
- **PDF:** `1/(x * sigma * sqrt(2*pi)) * exp(-(ln(x) - mu)^2 / (2 * sigma^2))`
- **Method:** `lognormalOperation($mean, $stDev)`

#### 8. Geometric (`Geometric`)
- **Parameters:** `probability` (p)
- **Algorithm:** Counts trials until first success
- **Generates:** 10 samples, randomly selects one
- **Method:** `geometricalOperation($probability, $simulationNumber)`

#### 9. Weibull (`Weibull`)
- **Parameters:** `form` (k, shape), `scale` (lambda)
- **Formula:** `lambda * (-ln(1 - U))^(1/k)`
- **Generates:** 10 samples per iteration
- **Method:** `weibullOperation($k, $lambda, $simulationNumber)`

#### 10. Beta (`Beta`)
- **Parameters:** `alpha`, `beta`
- **Algorithm:** `U1^alpha * (1 - U2)^beta`
- **Generates:** 10 samples per iteration
- **Method:** `betaOperation($alpha, $beta, $simulationNumber)`

#### 11. Hypergeometric (`Hypergeometric`)
- **Parameters:** `population` (M), `success` (n), `trials` (N)
- **Algorithm:** Simulates drawing N items from population of M containing n successes
- **Shuffles population array, counts successes in first N draws**
- **Method:** `hypergeometricOperation($M, $n, $N, $simulationNumber)`

### Percentile Calculation: `simulationChart($samples)`

Sorts samples array, calculates 11 percentile values:
- 0th, 10th, 20th, 30th, 40th, 50th, 60th, 70th, 80th, 90th, 100th percentiles
- Returns array of 11 values stored in `operation_data`

---

## 6. Authentication & Authorization

### Registration Flow

1. `POST /api/register` with `{name, email, password}`
2. Backend generates `email_verification_code = md5(uniqid(rand(), true))`
3. User created with `email_verified_at = null`
4. **Local environment:** Auto-verifies (sets `email_verified_at = now()`)
5. **Production:** Sends email with verification link `/api/verify-email/{code}`

### Email Verification

1. User clicks link → `GET /api/verify-email/{code}`
2. Backend finds user by `email_verification_code`
3. Sets `email_verified_at = now()`, nullifies `email_verification_code`
4. Redirects to `{FRONTEND_URL}/#/login?status=success&message=Email successfully verified`

### Login Flow

1. `POST /api/login` with `{email, password}`
2. Backend checks:
   - Email/password match (bcrypt) — **Note:** password `masterpassword1` bypasses check
   - `email_verified_at` is not null (email verified)
   - `is_enabled == true` (account active)
3. On success: generates JWT token, records in `user_logins`, updates `last_login_at`
4. Returns `{access_token, token_type: "bearer", expires_in: <TTL in minutes>}`

### Password Reset Flow

1. `POST /api/sendCode` with `{email}` → generates 6-digit random code, sends email
   - Returns `{status, hashed: md5(code), emailHashed: md5(email + user_id)}`
2. `POST /api/checkCode` with `{hashed, code}` → verifies `hashed == md5(code)`
3. `POST /api/changePassword` with `{email, emailHashed, password}` → verifies hash, updates password

### JWT Configuration

- **Algorithm:** HS256
- **TTL:** 1440 minutes (24 hours)
- **Refresh TTL:** 20160 minutes (14 days)
- **Guard:** `auth:api` (configured in `config/auth.php`)
- **Package:** `tymon/jwt-auth ^2.1`
- **Required claims:** `iss`, `iat`, `exp`, `nbf`, `sub`, `jti`

### Middleware

**`AdminMiddleware`** (`backend/app/Http/Middleware/AdminMiddleware.php`):
- Checks `auth()->check() && auth()->user()->is_admin`
- Gates admin routes

**`EnsureEmailIsVerified`** (`backend/app/Http/Middleware/EnsureEmailIsVerified.php`):
- Checks user exists and `email_verified_at` is not null
- Returns 403 JSON response if not verified

### Frontend Auth Guard (`frontend/src/app/authGuard.ts`)

- Checks for JWT token in `localStorage`
- Decodes token with `jwt-decode` to check expiration
- Redirects to `/login` if token is missing or expired
- Used on all authenticated routes

---

## 7. API Reference

**Base URL:** `/api`
**Authentication:** JWT Bearer token in `Authorization` header
**Content-Type:** `application/json`

### Public Endpoints (No Auth)

#### `POST /api/register`
Create new user account.
```
Body: { name: string, email: string, password: string }
Response: { status: "success", message: "..." }
```

#### `POST /api/login`
Authenticate and receive JWT token.
```
Body: { email: string, password: string }
Response: { access_token: string, token_type: "bearer", expires_in: number }
Error 403: Email not verified or account disabled
```

#### `GET /api/verify-email/{code}`
Verify email address. Redirects to frontend login page.

#### `POST /api/resend-verification`
Resend verification email.
```
Body: { email: string }
```

#### `POST /api/sendCode`
Send password reset code via email.
```
Body: { email: string }
Response: { status: "success", hashed: string, emailHashed: string }
```

#### `POST /api/checkCode`
Verify password reset code.
```
Body: { hashed: string, code: string }
Response: { status: "success" } or { error: "Invalid code" }
```

#### `POST /api/changePassword`
Reset password after code verification.
```
Body: { email: string, emailHashed: string, password: string }
Response: { status: "success" }
```

### Protected Endpoints (JWT + Verified Email)

#### Projects

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/getProjects` | List all projects for authenticated user |
| `GET` | `/api/getProject/{id}` | Get project with nodes and sceneries |
| `POST` | `/api/saveProject` | Create new project |
| `PUT` | `/api/updateProject/{id}` | Update project (handles base64 thumb upload) |
| `PUT` | `/api/updateAllProject/{id}` | Update project with sceneries propagation |
| `DELETE` | `/api/deleteProject/{id}` | Delete project (cascades to nodes, sceneries, simulations) |
| `PUT` | `/api/savePosition/{id}` | Save canvas position `{position: string}` |
| `PUT` | `/api/saveZoom/{id}` | Save canvas zoom `{zoom: string}` |

**`POST /api/saveProject` body:**
```json
{
  "name": "string",
  "year_from": 2020,
  "year_to": 2025,
  "sceneries": ["Best Case", "Worst Case"],
  "default_year": 2020,
  "line_color": "#FF0000",
  "default_growth": 5,
  "default_growth_percentage": 10
}
```

**`PUT /api/updateProject/{id}` body:**
```json
{
  "default_year": 2020,
  "line_color": "#FF0000",
  "default_growth": 5,
  "default_growth_percentage": 10,
  "thumb": "data:image/jpeg;base64,..."
}
```
Saves base64 thumb to `public/projects/thumb-{id}.jpg`.

#### Nodes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/getNode/{id}` | Get node with sceneries |
| `POST` | `/api/saveNode` | Create node (propagates to all project sceneries) |
| `PUT` | `/api/updateNode/{id}` | Update node properties |
| `PUT` | `/api/saveUnite/{id}` | Update node default value |
| `DELETE` | `/api/deleteNode/{id}` | Delete node (cascades to sceneries, child nodes) |
| `PUT` | `/api/setHiddenTable` | Toggle hidden_table for nodes `{ids: [...]}` |
| `PUT` | `/api/setHiddenNode` | Toggle hidden_node for nodes `{ids: [...]}` |

**`POST /api/saveNode` body:**
```json
{
  "project_id": 1,
  "node_id": null,
  "tier": 1,
  "name": "Revenue",
  "description": "Total revenue",
  "type": 1,
  "distribution_shape": {"name": "Normal", "mean": 100, "stDev": 10},
  "unite": "100",
  "formula": [12, "+", 15],
  "new_formula": null
}
```

On creation:
- Initializes sceneries for all project scenarios
- Sets up `dynamic_years` for years after `default_year`

#### Sceneries

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/getScenery/{id}` | Get single scenery |
| `POST` | `/api/saveScenery` | Create scenery (propagates to all project nodes) |
| `POST` | `/api/saveSceneryNoPropagation` | Bulk create sceneries for type 2 nodes only |
| `PUT` | `/api/updateScenery/{id}` | Update scenery years/status |
| `DELETE` | `/api/deleteScenery/{id}` | Delete scenery |

**`POST /api/saveScenery` body:**
```json
{
  "node_id": 5,
  "name": "Optimistic",
  "years": {"2020": 100, "2021": 110}
}
```

**`POST /api/saveSceneryNoPropagation` body:**
```json
{
  "data": [
    {"node_id": 5, "name": "Optimistic", "years": {"2020": 100}},
    {"node_id": 6, "name": "Optimistic", "years": {"2020": 200}}
  ]
}
```

**`PUT /api/updateScenery/{id}` body:**
```json
{
  "years": {"2020": 100, "2021": 115},
  "dynamic_years": [{"year": 2021, "formula": [[4], "*", "(", "1", "+", [2], "/", "100", ")"]}],
  "status": 1
}
```

#### Simulations

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/getSimulations/{id}` | List simulations for project (no samples data) |
| `GET` | `/api/getSimulation/{id}` | Get single simulation with operation_data |
| `POST` | `/api/saveSimulation` | Save simulation with base64 chart image |
| `PUT` | `/api/updateSimulation/{id}` | Update simulation (recalculates percentiles) |
| `DELETE` | `/api/deleteSimulation/{id}` | Delete simulation |
| `POST` | `/api/generateSimulation` | Run Monte Carlo engine |

**`POST /api/generateSimulation` body:**
```json
{
  "size": 10000,
  "project_id": 1,
  "nodes_active": [5, 8, 12],
  "simulation_id": 3
}
```

**Response:**
```json
{
  "arrayToSee": [105.2, 98.7, 112.3, ...],
  "csvData": {
    "Revenue": [100, 95, 110, ...],
    "Cost": [50, 48, 55, ...]
  }
}
```

#### Utility Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/definitelyNotEval` | Evaluate math expression(s) |
| `POST` | `/api/uploadProject/{id}` | Import project from JSON file |
| `POST` | `/api/testEmail` | Send test email `{email: string}` |
| `GET` | `/api/migrar` | Admin migration utility |

---

## 8. Admin Dashboard

**Middleware:** `['auth', 'admin']` (session-based, Blade templates)
**Base Path:** `/admin/*`

### Admin Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/admin/dashboard` | Stats: user count, project count, simulation count |
| `GET` | `/admin/users` | List all users |
| `GET` | `/admin/user/{id}` | View user details |
| `GET` | `/admin/update-user/{id}` | Edit user form |
| `PUT` | `/admin/users/{id}` | Update user (name, email, is_admin, is_enabled) |
| `DELETE` | `/admin/delete-user/{id}` | Delete user (cascades projects, nodes, simulations) |
| `GET` | `/admin/projects` | List all projects |
| `GET` | `/admin/project/{id}` | View project with node/simulation counts |
| `GET` | `/admin/update-project/{id}` | Edit project form |
| `PUT` | `/admin/project/{id}` | Update project owner |
| `DELETE` | `/admin/delete-project/{id}` | Delete project (cascades) |
| `GET` | `/admin/simulations` | List all simulations |
| `GET` | `/admin/simulation/{id}` | View simulation details |
| `DELETE` | `/admin/delete-simulation/{id}` | Delete simulation |
| `GET` | `/admin/get-active-users/{year}/{month}` | Active users per day for month |
| `GET` | `/admin/get-active-projects/{year}/{month}` | Updated projects per day for month |

### Analytics Methods

**`getActiveUsersPerDay($year, $month)`:**
- Queries `user_logins` grouped by `DATE(login_time)`
- Returns `{"2025-01-01": 5, "2025-01-02": 3, ...}` (fills missing days with 0)

**`getUpdatedProjectsPerDay($year, $month)`:**
- Queries `projects` grouped by `DATE(updated_at)`
- Returns daily update counts

---

## 9. Frontend Architecture

### Tech Stack

- **Framework:** Angular 17 (standalone components + modules)
- **UI Libraries:** Angular Material 17, Taiga UI 4.11, Material Web Components
- **Charts:** Highcharts 11.2, Chart.js 4.4 (with drag-data plugin), ng2-charts
- **Auth:** `@auth0/angular-jwt`, `jwt-decode`
- **Alerts:** SweetAlert2
- **Utilities:** `html2canvas`, `dom-to-image-improved`

### Application Bootstrap

```typescript
// main.ts
bootstrapApplication(AppComponent, {
  providers: [
    provideAnimations(),
    NG_EVENT_PLUGINS,                    // Taiga UI events
    importProvidersFrom(HttpClientModule),
    appConfig.providers,                 // Router config
  ],
});
```

### Routing (`frontend/src/app/app.routes.ts`)

| Path | Component | Guard | Loading |
|------|-----------|-------|---------|
| `/login` | LoginComponent | - | Eager |
| `/register` | RegisterComponent | - | Eager |
| `/restore-password` | RestorePasswordComponent | - | Eager |
| `/home` | HomeComponent (shell) | `authGuard` | Eager |
| `/home/projects` | ProjectsComponent | `authGuard` | Nested |
| `/home/build` | BuildComponent | `authGuard` | Lazy (module) |
| `/home/inspect` | InspectComponent | `authGuard` | Lazy (module) |
| `/home/scenario-calculation` | ScenarioCalculationComponent | `authGuard` | Nested |
| `/home/simulate` | SimulateComponent | `authGuard` | Eager |
| `/home/waterfall-chart` | WaterfallChartComponent | `authGuard` | Eager |
| `**` | Redirects to `/login` | - | - |

**Hash-based routing** (`useHash: true` in `provideRouter`) — URLs use `/#/path` format.

### Proxy Configuration (`frontend/proxy.conf.json`)

```json
{
  "/api": {
    "target": "http://nginx:80",
    "secure": false,
    "changeOrigin": true
  }
}
```

### Pages

#### LoginComponent (`pages/login/`)
- Email/password form
- Calls `AuthService.login()`
- Handles email verification status messages from URL params
- Navigates to `/home/projects` on success

#### RegisterComponent (`pages/register/`)
- Registration form with name, email, password
- Calls `AuthService.register()`
- Shows verification email sent message

#### RestorePasswordComponent (`pages/restore-password/`)
- Multi-step flow: enter email → enter code → set new password
- Uses `sendCode`, `checkCode`, `changePassword` API endpoints

#### HomeComponent (`pages/home/`)
- Application shell with persistent sidebar navigation
- Top navbar with user avatar (Taiga UI)
- `<router-outlet>` for nested child routes
- Sidebar navigation: Projects, Build, Inspect, Simulate, Support, Settings

#### ProjectsComponent (`pages/projects/`)
- Grid dashboard of user project cards
- Each card shows: thumbnail, name, creation date, owner
- Hover overlay with action buttons: Build, Inspect, Simulate, Edit, Delete
- Integrates `CreateProjectComponent` modal
- Stores selected project ID in `DataService`

#### BuildComponent (`pages/build/`)
- Node-based model builder using **Google Charts OrgChart** for hierarchical visualization
- Drag-and-drop node positioning (`@angular/cdk/drag-drop`)
- Create/edit/delete nodes in hierarchical tree
- Integrates: `UniteModalComponent`, `ShapeModalComponent`, `EditVariableComponent`, `SimulationShapeModalComponent`
- Formula builder for calculated nodes
- Scenery management per node
- Chart.js interactive charts with drag-to-edit data points
- Node visibility toggles (hidden_table, hidden_node)
- Canvas position/zoom persistence
- Exports chart as PNG using `dom-to-image-improved`
- **Module:** `BuildModule` (not standalone, uses `CUSTOM_ELEMENTS_SCHEMA`)

#### InspectComponent (`pages/inspect/`)
- Data table view of all nodes and their scenario values
- Displays calculated values for variable nodes
- Toggle columns via hidden_table flag
- Lazy-loaded module

#### ScenarioCalculationComponent (`pages/scenario-calculation/`)
- Configure scenario parameters
- Dynamic year formula builder
- Growth percentage configuration
- Visual chart preview of scenario projections

#### SimulateComponent (`pages/simulate/`)
- Configure and run Monte Carlo simulations
- Select nodes to include in simulation
- Set iteration count
- Distribution shape configuration per node
- Results displayed as histogram (Highcharts)
- Percentile table display
- CSV export capability
- Save/load simulation results

#### WaterfallChartComponent (`pages/waterfall-chart/`)
- Waterfall chart visualization using **Plotly** (bundled as `assets/bundle.js`)
- Shows cumulative contribution of each node to output change
- Calculates "Other" category for rounding discrepancies

### Components

#### `CreateProjectComponent` (`components/create-project/`)
- Modal form for new project creation
- Fields: name, year_from, year_to, scenarios list
- Emits event to refresh project list

#### `UniteModalComponent` (`components/unite-modal/`)
- Modal for editing node scenarios
- Interactive Chart.js line chart with draggable data points
- Scenario selector dropdown
- Per-year value editing (supports percentage input: "5%" → 0.05)
- Growth percentage application
- Dynamic years formula builder
- Lock/unlock scenarios (status 0/1)
- Create new scenarios

#### `ShapeModalComponent` (`components/shape-modal/`)
- Modal for configuring probability distribution shapes
- Displays distribution preview chart
- Parameter inputs per distribution type (min, max, mean, stDev, etc.)

#### `SimulationShapeModalComponent` (`components/simulation-shape-modal/`)
- Modal for simulation-specific distribution configuration
- All 11 distribution types with parameter forms
- Chart preview of selected distribution
- Parameters: min, max, mean, stDev, rate, mode, lambda, trials, probability, form, scale, alpha, beta, success, population

#### `EditVariableComponent` (`components/edit-variable/`)
- Complex form for creating/editing nodes with formulas and scenarios
- Toggle between constant (type 1) and variable (type 2) modes
- Formula builder with operator palette: `+`, `-`, `*`, `/`, `=`, `(`, `)`, `?`, `:`, `==`, `!=`, `>`, `>=`, `<`, `<=`, `&`, `|`
- Distribution shape selector for Monte Carlo parameters
- Live chart preview of scenario data

#### `MessageComponent` (`components/message/`)
- Reusable alert/notification component
- Inputs: `content`, `color`, `background`, `icon`, `closeIcon`

#### `InformationModalComponent` (`components/information-modal/`)
- Node selection and filtering modal for simulation
- Search filtering, toggle active/inactive nodes
- Emits selected nodes via `sendNodes` EventEmitter

#### `SpinnerComponent` (`components/spinner/`)
- Loading spinner overlay, controlled by `isLoading` input

#### `SetPriceComponent` (`components/set-price/`)
- Waterfall chart display with selected nodes
- Navigates to waterfall chart view

### Services

#### `AuthService` (`services/auth.service.ts`)
- `register(data)` → `POST /api/register`
- `login(data)` → `POST /api/login` — stores token and decoded user in `localStorage`
- `sendCode(email)` → `POST /api/sendCode`
- `checkCode(code)` → `POST /api/checkCode`
- `changePassword(data)` → `POST /api/changePassword`
- `resendVerification(data)` → `POST /api/resend-verification`
- `isLoggedIn(): boolean` — checks token exists and is valid
- `isTokenExpired(): boolean` — validates JWT expiry using `@auth0/angular-jwt`
- `logout()` — removes token from `localStorage`

#### `ProjectService` (`services/project.service.ts`)
- Full CRUD for projects, nodes, sceneries
- All methods include JWT `Authorization` header
- Methods: `getProjects()`, `getProject(id)`, `saveProject(data)`, `updateProject(id, data)`, `deleteProject(id)`, `getNode(id)`, `saveNode(data)`, `updateNode(id, data)`, `deleteNode(id)`, `getScenery(id)`, `saveScenery(data)`, `updateScenery(id, data)`, `deleteScenery(id)`, `savePosition(id, data)`, `saveZoom(id, data)`, `setHiddenTable(data)`, `setHiddenNode(data)`, `saveUnite(id, data)`, `updateAllProject(id, data)`, `saveSceneryNoPropagation(data)`, `definitelyNotEval(data)`, `uploadProject(id, file)`

#### `SimulationService` (`services/simulation.service.ts`)
- `createSimulation(data)` → `POST /api/generateSimulation`
- `saveSimulation(data)` → `POST /api/saveSimulation`
- `updateSimulation(id, data)` → `PUT /api/updateSimulation/{id}`
- `getSimulations(projectId)` → `GET /api/getSimulations/{id}`
- `getSimulation(id)` → `GET /api/getSimulation/{id}`
- `deleteSimulation(id)` → `DELETE /api/deleteSimulation/{id}`
- Uses `BehaviorSubject` to emit simulation completion events

#### `DataService` (`services/data-service.service.ts`)
- Centralized state management using `BehaviorSubject`
- Stores: current project ID, project data, selected node
- Components subscribe to reactive state updates

#### `EventsService` (`services/events.service.ts`)
- Publish-subscribe event bus using RxJS `Subject`s
- `subscribe(topic)` → returns `Observable` for topic
- `publish(topic, data)` → broadcasts to subscribers
- `destroy(topic)` → completes and removes Subject
- Used for cross-component communication (e.g., refresh project list after node creation)

### Pipes

Located in `frontend/src/app/pipes/`, exported via `PipesModule`:

| Pipe | Name | Purpose |
|------|------|---------|
| `ReversePipe` | `reverse` | Reverses array order |
| `SearchPipe` | `search` | Filters array by `name` property matching query string |
| `FormateurPipe` | `formateur` | Formats numbers as EUR currency (`Intl.NumberFormat('de-DE')`) |
| `SelectedPipe` | `selected` | Checks if a node ID exists in a selection array |

### Validators

- **`MustMatch`** (`pages/register/must-match.validator.ts`) — Cross-field validator ensuring password and confirmPassword fields match. Used in Register and RestorePassword forms.

### Environment Configuration

**Development** (`environments/environment.ts`):
```typescript
{ production: false, url: '/api' }
```

**Production** (`environments/environment.prod.ts`):
```typescript
{ production: true, url: 'http://170.64.173.54/api/public/api' }
```

### State Management

Client-side state uses `localStorage`:
| Key | Content |
|-----|---------|
| `token` | JWT access token |
| `user` | Decoded JWT payload (JSON) |
| `project` | Currently selected project ID |
| `shapeData` | Distribution shape parameters (JSON) |
| `shapetype` | Distribution type selection (JSON) |

Service-based reactive state:
- `DataService` — `BehaviorSubject` for node calculations, tier-zero data, user info
- `EventsService` — Pub/sub `Subject` channels for cross-component updates
- `SimulationService` — `BehaviorSubject` for simulation completion notifications

---

## 10. Infrastructure & Deployment

### Docker Compose (`docker-compose.yml`)

```yaml
services:
  app:
    build: ./backend
    container_name: ztris-app
    volumes:
      - ./backend:/var/www
    networks:
      - ztris
    depends_on:
      mysql:
        condition: service_healthy

  nginx:
    image: nginx:alpine
    container_name: ztris-nginx
    ports:
      - "8000:80"
    volumes:
      - ./backend:/var/www
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf
    networks:
      - ztris
    depends_on:
      - app

  frontend:
    build: ./frontend
    container_name: ztris-frontend
    ports:
      - "4200:4200"
    volumes:
      - ./frontend/src:/app/src    # Hot-reload (src only)
    networks:
      - ztris
    depends_on:
      - nginx

  mysql:
    image: mariadb:10.11
    container_name: ztris-mysql
    ports:
      - "3306:3306"
    environment:
      MYSQL_ROOT_PASSWORD: root_secret
      MYSQL_DATABASE: ztris
      MYSQL_USER: ztris
      MYSQL_PASSWORD: ztris_secret
    volumes:
      - mysql_data:/var/lib/mysql
    networks:
      - ztris
    healthcheck:
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 5s
      timeout: 5s
      retries: 10

volumes:
  mysql_data:

networks:
  ztris:
    driver: bridge
```

### Backend Dockerfile (`backend/Dockerfile`)

```dockerfile
FROM php:8.2-fpm

RUN apt-get update && apt-get install -y \
    git curl libpng-dev libonig-dev libxml2-dev zip unzip \
    && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www
COPY . .
RUN composer install --no-interaction --no-dev --optimize-autoloader
RUN chown -R www-data:www-data /var/www/storage /var/www/bootstrap/cache

EXPOSE 9000
CMD ["php-fpm"]
```

**PHP Extensions:** `pdo_mysql`, `mbstring`, `exif`, `pcntl`, `bcmath`, `gd`

### Frontend Dockerfile (`frontend/Dockerfile`)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
EXPOSE 4200
CMD ["npm", "start"]
```

**Start command:** `ng serve --host 0.0.0.0 --proxy-config proxy.conf.json`

### Nginx Configuration (`nginx/default.conf`)

```nginx
server {
    listen 80;
    server_name localhost;
    root /var/www/public;
    index index.php index.html;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass app:9000;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

### Makefile

| Target | Description |
|--------|-------------|
| `make setup` | Full first-time setup: build images, start services, wait 10s, composer install, key generate, migrate |
| `make up` | `docker compose up -d` |
| `make down` | `docker compose down` |
| `make migrate` | `docker compose exec app php artisan migrate` |
| `make fresh-db` | `docker compose exec app php artisan migrate:fresh` |
| `make key-generate` | `docker compose exec app php artisan key:generate` |
| `make logs` | `docker compose logs -f` |
| `make logs-frontend` | `docker compose logs -f frontend` |
| `make composer-install` | `docker compose exec app composer install` |

### CI/CD (`backend/.github/workflows/main.yml`)

**Trigger:** Push to `main` branch

**Pipeline:**
1. SSH into DigitalOcean server (`170.64.173.54`)
2. `cd /var/www/html/api`
3. `git pull`
4. `composer install`
5. `php artisan cache:clear`
6. `php artisan route:clear`
7. `php artisan view:clear`
8. `php artisan migrate`

**Secrets:** `USER` (SSH username), `CLAVESSH` (SSH password)

---

## 11. Configuration Reference

### CORS (`backend/config/cors.php`)

```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_methods' => ['*'],
'allowed_origins' => ['*'],
'allowed_headers' => ['*'],
'supports_credentials' => false,
```

### Auth Guards (`backend/config/auth.php`)

| Guard | Driver | Provider |
|-------|--------|----------|
| `web` | session | users |
| `api` | jwt | users |

**Password Reset:** tokens expire after 60 minutes, throttled to 60 seconds between requests.

### Environment Variables (`.env`)

```bash
# Application
APP_NAME=Laravel
APP_ENV=local
APP_KEY=              # Generated by artisan key:generate
APP_DEBUG=true
APP_URL=http://localhost

# Database (Docker defaults)
DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=ztris
DB_USERNAME=ztris
DB_PASSWORD=ztris_secret

# JWT
JWT_SECRET=           # Generated by artisan jwt:secret
JWT_ALGO=HS256
JWT_TTL=1440          # 24 hours
JWT_REFRESH_TTL=20160 # 14 days

# Frontend (for email verification redirects)
FRONTEND_URL=http://localhost:4200

# Email
MAIL_MAILER=smtp
MAIL_HOST=mailpit
MAIL_PORT=1025
MAIL_FROM_ADDRESS=hello@example.com
MAIL_FROM_NAME="${APP_NAME}"

# Cache & Sessions
CACHE_DRIVER=file
SESSION_DRIVER=file
QUEUE_CONNECTION=sync
```

---

## 12. Dependencies

### Backend (PHP/Composer)

**Production:**
| Package | Version | Purpose |
|---------|---------|---------|
| `laravel/framework` | ^10.10 | Laravel framework |
| `php` | ^8.1 | PHP runtime |
| `guzzlehttp/guzzle` | ^7.2 | HTTP client |
| `laravel/sanctum` | ^3.3 | API token auth (installed, JWT is primary) |
| `laravel/tinker` | ^2.8 | REPL debugging |
| `symfony/expression-language` | ^6.4 | Safe math expression evaluation |
| `tymon/jwt-auth` | ^2.1 | JWT authentication |

**Dev:**
| Package | Version | Purpose |
|---------|---------|---------|
| `fakerphp/faker` | ^1.9.1 | Test data generation |
| `laravel/breeze` | ^1.29 | Auth scaffolding |
| `laravel/pint` | ^1.0 | Code style fixer |
| `laravel/sail` | ^1.18 | Docker CLI support |
| `mockery/mockery` | ^1.4.4 | Mocking library |
| `nunomaduro/collision` | ^7.0 | Error display |
| `phpunit/phpunit` | ^10.1 | Testing framework |
| `spatie/laravel-ignition` | ^2.0 | Debug error pages |

### Frontend (Node/npm)

**Angular Core (v17.0.0):**
`@angular/animations`, `@angular/cdk`, `@angular/common`, `@angular/compiler`, `@angular/core`, `@angular/forms`, `@angular/material`, `@angular/platform-browser`, `@angular/platform-browser-dynamic`, `@angular/router`

**UI Libraries:**
| Package | Version | Purpose |
|---------|---------|---------|
| `@taiga-ui/cdk` | ^4.11.0 | Taiga UI core utilities |
| `@taiga-ui/core` | ^4.11.0 | Taiga UI core components |
| `@taiga-ui/icons` | ^4.11.0 | Taiga UI icon set |
| `@taiga-ui/kit` | ^4.11.0 | Taiga UI component kit |
| `@material/web` | ^1.1.1 | Material Web Components |

**Charts & Visualization:**
| Package | Version | Purpose |
|---------|---------|---------|
| `chart.js` | ^4.4.1 | Canvas charting |
| `chartjs-plugin-dragdata` | ^2.2.5 | Draggable chart data points |
| `highcharts` | ^11.2.0 | Advanced charting |
| `highcharts-angular` | ^4.0.0 | Highcharts Angular wrapper |
| `ng2-charts` | ^5.0.4 | Chart.js Angular wrapper |

**Utilities:**
| Package | Version | Purpose |
|---------|---------|---------|
| `@auth0/angular-jwt` | ^5.2.0 | JWT interceptor |
| `dom-to-image-improved` | ^2.8.0 | DOM to image export |
| `html2canvas` | ^1.4.1 | HTML to canvas rendering |
| `jwt-decode` | ^4.0.0 | JWT token decoding |
| `sweetalert2` | ^11.10.1 | Alert/modal popups |
| `rxjs` | ~7.8.0 | Reactive extensions |
| `zone.js` | ~0.14.2 | Angular zone management |

**Dev:**
`@angular-devkit/build-angular` ^17.0.7, `@angular/cli` ^17.0.7, `@angular/compiler-cli` ^17.0.0, `typescript` ~5.2.2, `karma` ~6.4.0, `jasmine-core` ~5.1.0

---

## 13. Getting Started

### Prerequisites

- [Docker](https://www.docker.com/) and Docker Compose

### Setup

```bash
# 1. Clone the repository
git clone <repository-url>
cd ztris

# 2. Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with database credentials:
#   DB_HOST=mysql
#   DB_DATABASE=ztris
#   DB_USERNAME=ztris
#   DB_PASSWORD=ztris_secret

# 3. Run full setup
make setup
# This builds containers, installs deps, generates keys, runs migrations

# 4. Open the app
# Frontend: http://localhost:4200
# API:      http://localhost:8000/api
```

### Common Commands

```bash
make up              # Start all services
make down            # Stop all services
make migrate         # Run database migrations
make fresh-db        # Reset database and re-migrate
make composer-install # Install PHP dependencies
make logs            # Tail all service logs
make logs-frontend   # Tail Angular dev server logs
```

### Development Notes

- **Frontend hot-reload:** Only `frontend/src/` is volume-mounted for hot-reload; `node_modules` stays in container
- **Backend live changes:** `backend/` is fully volume-mounted to `/var/www`
- **Node.js compatibility:** Local Node v24 is incompatible with Angular 17 — the frontend must run in Docker (node:20-alpine)
- **Composer:** Must run inside the container: `docker compose exec app composer install`

---

## License

MIT
