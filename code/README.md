# The build in development

`fleet-panel.py` here is the newest build delivered to the owner - newer than anything on `main`, which holds the last
public release. It is replaced with every build; the branch's history keeps the earlier ones.

| Build | Version | Delivered | `fleet-panel.py` sha256 |
|---|---|---|---|
| v3.99 patch5 (gated) | v3.99 Beta patch5 (`APP_PATCH = 5`) | 2026-12-22 | `f1d2892e2c57d4630382cdd4a20a66a70838d58c70b6332a5905bf9bc73a7af2` |
| v3.99 patch4 (gated) | v3.99 Beta patch4 (`APP_PATCH = 4`) | 2026-12-22 | `6a00d1cce662024b1cfd7080ad3f2f01b9ac596980ad7cbf52e8a1f6e6af5963` |
| v3.99 patch3 (gated) | v3.99 Beta patch3 (`APP_PATCH = 3`) | 2026-12-22 | `4f761258c699ad68351e573b0bc096315c92e367db77b20b9abafbb3e1894d4f` |
| v3.99 patch2 (gated) | v3.99 Beta patch2 (`APP_PATCH = 2`) | 2026-12-21 | `54ce9f65f7492307d350d2b7c6ee8a7ada6b6a86ef357ec3689eeaa5e3f47a5d` |
| patch61 (final, gated) | v3.98 Beta patch61 (`APP_PATCH = 61`) | 2026-12-20 | `d5d5aaa20e38f88eb73d7a0464704515e95b83c6baca18e18725ee702355440a` |
| patch60 (final, gated) | v3.98 Beta patch60 (`APP_PATCH = 60`) | 2026-12-20 | `9ddec9b10b3cded2c7282972b91d196196f39444913933abbac04744b1066790` |
| patch59 (final, gated) | v3.98 Beta patch59 (`APP_PATCH = 59`) | 2026-12-20 | `a90b8dcca943a70e2dda074402f471dd14914de6f11fc155f3a7ba2078eb15a4` |
| patch55 (final, gated) | v3.98 Beta patch55 (`APP_PATCH = 55`) | 2026-12-19 | `aa579df938ec722ce54f5f637ac59674174ef0cdabdf03cc9d89b5f2750d6599` |
| patch53 (final, gated) | v3.98 Beta patch53 (`APP_PATCH = 53`) | 2026-12-18 | `1d5b65249203053aedd7aea52194ad2520120c12e9997ffa5d159c6d136a052c` |
| patch52 (final, gated) | v3.98 Beta patch52 (`APP_PATCH = 52`) | 2026-12-18 | `b08753a38bdc3e8de6b8be5a55e9ee2ceb618d267ec8c6f86c610a15f06eb0fb` |
| patch51 (final, gated) | v3.98 Beta patch51 (`APP_PATCH = 51`) | 2026-12-18 | `ef9880f165f9e478dc2d9762da6ef92c984180000655c697f0bbbb8500e476f0` |
| rc25 | v3.98 Beta patch51 (`APP_PATCH = 51`) | 2026-12-17 | `97c8ebb495d8eb6ed7433a424d4ea005009ee58dcc322405e4066f0ad9929487` |
| rc24 | v3.98 Beta patch51 (`APP_PATCH = 51`) | 2026-12-16 | `130977842a933cd7f3f094da87d366731722926af2c8d03b5c8518a35f600ff0` |

- Byte for byte as delivered: CRLF line endings, kept by `.gitattributes`; check it with `sha256sum`.
- A `.py`-only build: compiled and page-checked, not gated. The rest of the release tree (`gate.py`, `CHANGELOG.md`,
  `DEVELOPMENT.md`, `README.txt`, templates, launcher source) is on `main` as of v3.97 Beta, and is brought up to date
  when patch51 closes.
- To see its pages: run `python fleet-panel.py` (Python 3, standard library only) and open the address it prints. With
  no fleet configured it starts empty; the server cards, TTS page and guides are drawn by the page code in the same
  file.
- What it adds over v3.97 Beta: [../agents/plans/](../agents/plans/) - every item and what it built.
