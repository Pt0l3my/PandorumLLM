"""A .py update as its named zip: python3 -I agents/pack-py.py <fleet-panel.py> <folder for the zip>

The name comes from the file's own release tag (v3.99-beta-patch3 -> PandorumLLM-v3_99-Beta-patch3-update.zip); inside is fleet-panel.py alone,
under that name - the panel's Update takes an archive by it. The zip is read back and compared; both sha256 are printed."""
import hashlib, os, re, sys, zipfile

data = open(sys.argv[1], "rb").read()
tag = re.search(rb'(?m)^APP_RELEASE_TAG = "v(\d+)\.(\d+)-beta-(patch\d+)"', data)
if not tag:
    sys.exit("its APP_RELEASE_TAG names no patch")
name = "PandorumLLM-v%s_%s-Beta-%s-update.zip" % tuple(x.decode("ascii") for x in tag.groups())
out = os.path.join(sys.argv[2], name)
info = zipfile.ZipInfo("fleet-panel.py")
info.compress_type, info.external_attr = zipfile.ZIP_DEFLATED, 0o644 << 16
with zipfile.ZipFile(out, "w") as z:
    z.writestr(info, data, compresslevel=9)
with zipfile.ZipFile(out) as z:
    if z.namelist() != ["fleet-panel.py"] or z.read("fleet-panel.py") != data:
        sys.exit("the zip does not read back as the file")
sha = lambda b: hashlib.sha256(b).hexdigest()
print("%s\n  zip            %s\n  fleet-panel.py %s" % (out, sha(open(out, "rb").read()), sha(data)))
