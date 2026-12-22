"""extract.py <fleet-panel.py>: the page's own styles and named functions out of fleet-panel.py, as the browser gets them"""
import importlib.util, sys, re, json, os, tempfile, shutil
d = tempfile.mkdtemp(); shutil.copyfile(sys.argv[1], d + "/fp.py")
sp = importlib.util.spec_from_file_location("fp", d + "/fp.py"); fp = importlib.util.module_from_spec(sp); sp.loader.exec_module(fp)
P = fp.PAGE.replace("\r\n", "\n").encode("utf-16", "surrogatepass").decode("utf-16")
css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", P, re.S))
open("panel.css", "w", encoding="utf-8").write(css)
js = max(re.findall(r"<script[^>]*>(.*?)</script>", P, re.S), key=len)
open("panel.js", "w", encoding="utf-8").write(js)
print(len(css), len(js)); shutil.rmtree(d)
