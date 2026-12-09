.POSIX:

.PHONY: all check fmt gen build install
all: build
check:
	npm run format:check
	npm run lint
	npm run typecheck
fmt:
	npm run format
gen:
	npm run render
build: check
	npm run build
install:
	npm ci
