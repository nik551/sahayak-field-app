"""Regenerate src/styles/tokens.css from tokens.json.

Run from the repo root:  python3 packages/ui/scripts/gen_tokens.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
tokens = json.loads((ROOT / "tokens.json").read_text(encoding="utf-8"))  # explicit: Windows defaults to cp1252
themes = [t["id"] for t in tokens["color"]["themes"]]
first, others = themes[0], themes[1:]


def resolve(value, theme):
    if isinstance(value, str):
        alias = re.fullmatch(r"\{(.+)\}", value)
        return f"var(--{alias.group(1)})" if alias else value
    return value.get(theme, value[first])


themed = tokens["color"]["tokens"] + tokens.get("shadow", {}).get("tokens", [])
out = ["/* Sahayak tokens — generated from tokens.json by scripts/gen_tokens.py. Do not edit by hand. */"]
out.append(f':root, [data-theme="{first}"] {{')
out += [f'  --{t["name"]}: {resolve(t["value"], first)};' for t in themed]
out.append("}")
for theme in others:
    out.append(f'\n[data-theme="{theme}"] {{')
    out += [f'  --{t["name"]}: {resolve(t["value"], theme)};' for t in themed if not isinstance(t["value"], str)]
    out.append("}")
out.append("\n:root {")
for family in ("spacing", "radius", "size"):
    out += [f'  --{t["name"]}: {t["value"]};' for t in tokens.get(family, {}).get("tokens", [])]
out += [f"  --font-{k}: {v};" for k, v in tokens["type"]["families"].items()]
out.append("}\n")
for group in tokens["type"]["groups"]:
    for s in group["styles"]:
        fam = s.get("family", group["family"])
        decl = [f"font-family: var(--font-{fam})", f'font-size: {s["fontSize"]}',
                f'line-height: {s["lineHeight"]}', f'font-weight: {s["fontWeight"]}']
        if "letterSpacing" in s:
            decl.append(f'letter-spacing: {s["letterSpacing"]}')
        if fam == "mono":
            decl.append("font-variant-numeric: tabular-nums")
        if s["name"] == "caps":
            decl.append("text-transform: uppercase")
        out.append(f'.text-{s["name"]} {{ ' + "; ".join(decl) + "; }")

(ROOT / "src/styles/tokens.css").write_text("\n".join(out) + "\n", encoding="utf-8", newline="\n")
print("wrote", ROOT / "src/styles/tokens.css")
