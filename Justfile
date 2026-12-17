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

# Run the TypeScript type-checker
typecheck:
    npm run type-check

# Lint JS and Vue files (catches undefined/unused names, Vue template errors)
lint:
    npm run lint

# Run tests (if configured)
test:
    npm run test:unit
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
