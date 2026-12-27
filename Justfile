default:
    @just --list

# Install dependencies
install:
    npm install

# Run the Vite development server (with hot module replacement)
dev:
    npm run dev

# Build the production bundle
build:
    npm run build

# Format the code (Prettier)
format:
    npm run format

# Check the format, and run all static analysis of the code: the recipes from lint to duplicates
check:
    npm run check

# Lint JS and Vue files (catches undefined/unused names, Vue template errors)
lint:
    npm run lint

# Lint the CSS, also in Vue files
lint-css:
    npm run lint:css

# Check the types of the plain JavaScript, from its JSDoc comments
typecheck:
    npm run type-check

# Find unused files, exports and dependencies
unused:
    npm run unused

# Check the import rules of .dependency-cruiser.js
architecture:
    npm run architecture

# Find copied code
duplicates:
    npm run duplicates

workflow_linters := "uv run --no-project --with-requirements .github/requirements-lint.txt"

# Lint the GitHub workflows: errors (actionlint) and security (zizmor)
lint-workflows:
    {{workflow_linters}} actionlint
    {{workflow_linters}} zizmor --offline .github/workflows

# Run tests (if configured)
test:
    npm run test:unit

# Run the browser tests in e2e/ against the production build (once before: npx playwright install --only-shell chromium firefox)
test-e2e:
    npm run test:e2e

coverage:
    npm run test:coverage

zensical := "uvx zensical@0.1.7"
docs_port := "8001"

# Build the documentation site into site/ (a broken link or anchor fails)
docs:
    {{zensical}} build --clean --strict
    python3 scripts/check-terms.py site

# Serve the documentation on http://localhost:8001, rebuilt on changes
docs-serve:
    {{zensical}} serve --dev-addr localhost:{{docs_port}}
