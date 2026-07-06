#!/usr/bin/env bash
# Converts all PNGs in public/assets/images/ to WebP, updates source references,
# and removes the original PNGs.
#
# Prerequisites: cwebp (brew install webp)
# Usage: bash scripts/convert-png-to-webp.sh [--dry-run]

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IMAGES_DIR="$ROOT/public/assets/images"
SRC_DIR="$ROOT/src"
INDEX_HTML="$ROOT/index.html"
DRY_RUN=false
QUALITY=80

if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=true
  echo "=== DRY RUN — no files will be modified ==="
fi

if ! command -v cwebp &>/dev/null; then
  echo "Error: cwebp not found. Install with: brew install webp"
  exit 1
fi

# Phase 1: Convert PNGs to WebP
converted=0
skipped=0
saved_bytes=0

echo ""
echo "Phase 1: Converting PNGs to WebP (quality=$QUALITY)..."
echo ""

while IFS= read -r png; do
  webp="${png%.png}.webp"

  # Skip if WebP already exists and is newer
  if [[ -f "$webp" && "$webp" -nt "$png" ]]; then
    skipped=$((skipped + 1))
    continue
  fi

  png_size=$(stat -f%z "$png" 2>/dev/null || stat -c%s "$png" 2>/dev/null)

  if $DRY_RUN; then
    echo "  [dry-run] Would convert: ${png#"$ROOT/"}"
    converted=$((converted + 1))
  elif cwebp -q "$QUALITY" -quiet "$png" -o "$webp" 2>/dev/null; then
    webp_size=$(stat -f%z "$webp" 2>/dev/null || stat -c%s "$webp" 2>/dev/null)
    saved=$((png_size - webp_size))
    saved_bytes=$((saved_bytes + saved))
    echo "  Converted: ${png#"$ROOT/"} ($(( png_size / 1024 ))KB → $(( webp_size / 1024 ))KB)"
    converted=$((converted + 1))
  else
    echo "  SKIPPED (not a valid PNG): ${png#"$ROOT/"}"
  fi
done < <(find "$IMAGES_DIR" -name '*.png' -type f)

echo ""
echo "  Converted: $converted | Skipped (already exists): $skipped"
if ! $DRY_RUN && [[ $saved_bytes -gt 0 ]]; then
  echo "  Space saved: $(( saved_bytes / 1024 / 1024 ))MB"
fi

# Phase 2: Update source references (.png → .webp)
echo ""
echo "Phase 2: Updating source references..."
echo ""

ref_count=0
while IFS= read -r file; do
  # Only update references to /assets/images/ paths (not external URLs or type declarations)
  if grep -q '/assets/images/.*\.png' "$file"; then
    matches=$(grep -c '/assets/images/.*\.png' "$file")
    if $DRY_RUN; then
      echo "  [dry-run] Would update $matches refs in: ${file#"$ROOT/"}"
    else
      sed -i '' 's|/assets/images/\([^"'\'']*\)\.png|/assets/images/\1.webp|g' "$file"
      echo "  Updated $matches refs in: ${file#"$ROOT/"}"
    fi
    ref_count=$((ref_count + matches))
  fi
done < <(find "$SRC_DIR" "$INDEX_HTML" -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.css' -o -name '*.html' \) 2>/dev/null)

echo ""
echo "  Total references updated: $ref_count"

# Phase 3: Remove original PNGs
echo ""
echo "Phase 3: Removing original PNGs..."
echo ""

removed=0
while IFS= read -r png; do
  webp="${png%.png}.webp"
  # Only remove if the WebP replacement exists
  if [[ -f "$webp" ]]; then
    if $DRY_RUN; then
      echo "  [dry-run] Would remove: ${png#"$ROOT/"}"
    else
      rm "$png"
    fi
    removed=$((removed + 1))
  else
    echo "  WARNING: No WebP found, keeping: ${png#"$ROOT/"}"
  fi
done < <(find "$IMAGES_DIR" -name '*.png' -type f)

echo ""
echo "  Removed: $removed PNGs"

# Phase 4: Update vite-env.d.ts module declaration
VITE_ENV="$SRC_DIR/vite-env.d.ts"
if [[ -f "$VITE_ENV" ]] && ! grep -q "declare module '\*\.webp'" "$VITE_ENV"; then
  if $DRY_RUN; then
    echo ""
    echo "Phase 4: [dry-run] Would add *.webp module declaration to vite-env.d.ts"
  else
    echo "" >> "$VITE_ENV"
    echo "declare module '*.webp' {" >> "$VITE_ENV"
    echo "  const src: string" >> "$VITE_ENV"
    echo "  export default src" >> "$VITE_ENV"
    echo "}" >> "$VITE_ENV"
    echo ""
    echo "Phase 4: Added *.webp module declaration to vite-env.d.ts"
  fi
fi

echo ""
echo "=== Done ==="
