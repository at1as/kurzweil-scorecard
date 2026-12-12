.DEFAULT_GOAL := dev
.PHONY: dev run check build export preview deps

# Use the project's .nvmrc if the shell has an older Node on PATH.
NVM_DIR ?= $(HOME)/.nvm
ifneq ($(shell node -p 'parseInt(process.versions.node) >= 22' 2>/dev/null),true)
NODE_BIN := $(shell test -s "$(NVM_DIR)/nvm.sh" && . "$(NVM_DIR)/nvm.sh" --no-use && nvm use --silent >/dev/null && dirname "$$(command -v node)")
ifneq ($(NODE_BIN),)
export PATH := $(NODE_BIN):$(PATH)
endif
endif

deps:
	@node -e 'process.exit(parseInt(process.versions.node) >= 22 ? 0 : 1)' 2>/dev/null || { echo "Install Node.js 22 or newer to run the scorecard." >&2; exit 1; }
	@test -x node_modules/.bin/next || npm ci

run: dev

dev: deps
	npm run data:import
	npm run dev

check: deps
	npm run check

build: deps
	npm run build

export: deps
	npm run export:site

preview: export
	npm run export:preview
