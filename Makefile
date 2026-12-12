PYTHON ?= python

.PHONY: check test check-repo check-commits

# Everything that runs offline. The commit check needs the remote's default branch: `make check-commits`.
check: test check-repo

test:
	$(PYTHON) -m unittest discover -s tools/tests

check-repo:
	$(PYTHON) tools/check_repo.py

check-commits:
	$(PYTHON) tools/check_commits.py
