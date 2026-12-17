#!/bin/sh
# Install the built wheel in isolation and remove Node from the build PATH.
set -eu
sandbox=$(mktemp -d)
trap 'rm -rf "$sandbox"' EXIT
uv venv "$sandbox/env"
uv pip install --python "$sandbox/env/bin/python" dist/*.whl
cp -R example/docs example/zensical.toml "$sandbox/"
PATH="$sandbox/env/bin" "$sandbox/env/bin/zensical" build --strict -f "$sandbox/zensical.toml"
site="$sandbox/site"
test -s "$site/assets/stylesheets/blessing-zensical.css"
test -s "$site/assets/javascripts/blessing-islands.js"
test -s "$site"/assets/javascripts/chunks/BlessAlert-*.js
test "$(grep -c 'data-bless=' "$site/components/index.html")" -eq 16
grep -q 'blessing-islands.js' "$site/index.html"
sed -i '/^\[project.extra\]/a blessing_islands = false' "$sandbox/zensical.toml"
PATH="$sandbox/env/bin" "$sandbox/env/bin/zensical" build --clean -f "$sandbox/zensical.toml"
if grep -q 'blessing-islands.js' "$site/index.html"; then
    echo 'Unexpected island script in CSS-only mode' >&2
    exit 1
fi
