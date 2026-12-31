"""Publish the simulator at /play/ and keep the original walkthrough at the site root."""

from pathlib import Path
from shutil import copyfile

from markdown_it import MarkdownIt

root = Path(__file__).resolve().parents[1]
site = root / "_site"
deck = root / "output/pdf/playtest-1.2.pdf"
page = (root / "docs/gameplay-v1.2.html").read_text(encoding="utf-8")
readme = (root / "README.md").read_text(encoding="utf-8")
rules, _ = readme.split("<!-- end:rules -->")

# The published page and the PDF live side by side. The 3D project stays on GitHub.
rules = rules.replace("(https://weichipan.github.io/boardgame/)", "(#)")
rules = rules.replace("(output/pdf/", "(")
rules = rules.replace("(#角色与场景原型)", "(https://github.com/weichipan/boardgame#角色与场景原型)")
md = MarkdownIt(options_update={"html": False}).enable("table")
tokens = md.parse(rules)
for i, token in enumerate(tokens):
    if token.type == "heading_open" and token.tag == "h2":
        token.attrSet("id", tokens[i + 1].content)
article = md.renderer.render(tokens, md.options, {})
article = article.replace("<table>", '<div class="scroller"><table>').replace("</table>", "</table></div>")
article += '<p><a href="index.html" download="八份口供-推演与规则.html">保存离线推演与完整规则</a></p>'

start = page.index('<article id="rules">') + len('<article id="rules">')
end = page.index("</article>", start)
page = page[:start] + article + page[end:]
page = page.replace('href="../output/pdf/', 'href="')
page = page.replace('href="../simulator/index.html"', 'href="https://weichipan.github.io/boardgame/play/"')
play = site / "play"
play.mkdir(parents=True, exist_ok=True)
for asset in ("index.html", "table.css", "engine.js", "bot.js", "app.js"):
    copyfile(root / "simulator" / asset, play / asset)
copyfile(deck, site / deck.name)
(site / "index.html").write_text(page, encoding="utf-8")
