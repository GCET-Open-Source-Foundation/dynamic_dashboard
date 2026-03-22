PROJECTS := $(wildcard pre_static/*)
STATIC_DIR := $(PWD)/static

all: $(PROJECTS)

$(PROJECTS):
	@echo "Building $@..."
	@cd $@ && bun install && bun run build
	@rm -rf $(STATIC_DIR)/$$(basename $@)
	@mv $@/dist $(STATIC_DIR)/$$(basename $@)
	@echo "Done building $@"

.PHONY: all $(PROJECTS)
