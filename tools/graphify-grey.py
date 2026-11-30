#!/usr/bin/env python3
"""Робить graphify-out/graph.html сірим з темними крапками. Запускати після `graphify update .`"""
import re, pathlib
p = pathlib.Path(__file__).resolve().parent.parent / "graphify-out" / "graph.html"
h = p.read_text(encoding="utf-8")
if "/*tubix-grey*/" not in h:
    css = """<style>/*tubix-grey*/
:root,:root[data-theme]{--bg:#e8e9eb;--panel:#f4f5f6;--border:#d0d3d7;--input-border:#bfc3c8;--text:#1d2024;--text-2:#5b6068;--text-3:#2b2f36;--muted:#6b7079;--count:#6b7079}
#graph,#network,#mynetwork,#graph-container{background:radial-gradient(rgba(29,32,36,.28) 1.2px,transparent 1.6px) 0 0/18px 18px,#e8e9eb!important}
</style>"""
    h = h.replace("</head>", css + "</head>", 1)
greys = ["#1d2024", "#3a3f47", "#555b64", "#6f757e", "#2b2f36", "#4a4f57", "#8a8f97", "#14161a"]
# перефарбувати вузли, зберігаючи розбиття на спільноти
mp = {}
def recolor(m):
    c = m.group(0)
    if c.lower() in ("#ffffff", "#e8e9eb"): return c
    mp.setdefault(c.lower(), greys[len(mp) % len(greys)])
    return mp[c.lower()]
a = h.index("const RAW_NODES") if "const RAW_NODES" in h else 0
h = h[:a] + re.sub(r'(?<=")#[0-9a-fA-F]{6}(?=")', recolor, h[a:])
h = h.replace('"font": {"size": 12, "color": "#ffffff"}', '"font": {"size": 12, "color": "#1d2024"}').replace('"color": "#ffffff"}, "title"', '"color": "#1d2024"}, "title"')
p.write_text(h, encoding="utf-8")
print("graph.html: сіра тема з темними крапками застосована")
