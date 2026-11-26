#!/bin/sh
# Applies one deliberate defect at a time to a scratch copy and runs the static checks.
# A mutation is "killed" when the expected check fails. Usage: sh tools/mutation-check.sh <scratch-dir>
set -u
SRC=$(cd "$(dirname "$0")/.." && pwd)
W="$1"
run() { # id expected-check description sed-file sed-expr
  rm -rf "$W"; mkdir -p "$W"; (cd "$SRC" && tar --exclude=dist --exclude=.git -cf - .) | (cd "$W" && tar -xf -)
  if [ "$4" = "--rm" ]; then rm -f "$W/$5"; else
    cp "$W/$4" "$W/.before"; sed -i '' "$5" "$W/$4"
    if cmp -s "$W/$4" "$W/.before"; then echo "$1  NOT APPLIED  ($3) — the sed expression matched nothing"; return; fi
  fi
  out=$(cd "$W" && node build.mjs >/dev/null 2>&1 && node tests/check-site.mjs 2>&1)
  if echo "$out" | grep -q "^FAIL  $2"; then r="KILLED"; else r="SURVIVED"; fi
  echo "$1  $r  expected $2 to fail — $3"
}
run M1 T-03 "key removed from kk.json"              src/content/kk.json 's/"nowTitle": "Қазір",//'
run M2 T-03 "untranslated Russian string"           src/content/ru.json 's/"h1": "Образование"/"h1": "Education"/'
run M3 T-11 "private term (school name) added to About" src/content/en.json "s/Graduated from a lyceum in Almaty/Graduated from $(head -n1 "$SRC/.private-terms") lyceum in Almaty/"
run M4 T-11 "personal Gmail added to the footer"    src/content/en.json 's/Hosted on InfinityFree/& someone@gmail.com/'
run M5 T-05 "broken internal link"                  src/templates.mjs 's/href="\${k}.html"/href="\${k}.htm"/'
run M6 T-07 "skip link removed"                     src/templates.mjs 's/<a class="skip-link" href="#main">/<a class="x" href="#main">/'
run M7 T-13 "innerHTML used in main.js"             src/assets/main.js 's/error.textContent = text;/error.innerHTML = text;/'
run M8 T-11 "private-terms file missing"            --rm .private-terms
run M9 T-06 "language link to the wrong page"       src/templates.mjs 's/const href = `..\/\${l}\/\${page === "index" ? "" : `\${page}.html`}`;/const href = `..\/\${l}\/`;/'
run M10 T-03 "only three subjects"                  src/content/en.json 's/"name": "Principles of Programming 1"/"nameX": "x"/'
