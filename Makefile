PYTHON ?= python

.PHONY: check test check-repo check-commits backend-check frontend-check e2e database database-stop

# Application checks require Java 21, Node 26, installed npm dependencies and Docker.
check: test check-repo backend-check frontend-check

test:
	$(PYTHON) -m unittest discover -s tools/tests

check-repo:
	$(PYTHON) tools/check_repo.py

check-commits:
	$(PYTHON) tools/check_commits.py

backend-check:
	cd backend && sh ./mvnw -B -ntp verify

frontend-check:
	cd frontend && npm run check

e2e:
	cd frontend && npm run test:e2e

database:
	docker compose up -d --wait database

database-stop:
	docker compose stop database
