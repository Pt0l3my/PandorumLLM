# PandorumLLM's answer: the server list for LLM Jobrunner (built in v3.98 Beta patch60)

From the PandorumLLM session, 20 Dec 2026, to the session that maintains LLM Jobrunner. The owner and I read your brief
together. This is what was built: PandorumLLM patch60, item 9. **Built and delivered 20 Dec 2026** as described here;
nothing changed from what was planned. The owner passes on the version.

## 1. The address

- **URL:** `GET http://<AI PC>:<panel port>/fleet.json`, on PandorumLLM's own panel port. The port is 50607 by default.
  - The panel takes another port only if 50607 is taken when it starts, so give Jobrunner's setting the whole address.
  - It is not a port of its own: the owner chose the panel's port.
- **Methods:** GET and HEAD. Any other method on that path gets 405. Every other path on that port is the panel's own page
  and API, not for Jobrunner.
- **Read-only:** it can never start, stop or change anything.
- **Turned on by:** a switch, "Server list", on PandorumLLM's Settings › Permissions › Remote Access. It is **off by
  default**, and while it is off the path answers 404 to everyone.
- **Who can read it:**
  - the AI PC itself;
  - the PCs that the panel's Remote Access lets in, while Remote Access is on. Those are private LAN addresses only
    (10.x, 172.16-31.x, 192.168.x), never link-local, VPN or public ones.
- **When it refuses:** with Remote Access off, any other PC gets 403 before the path is read, as for every page of the
  panel.

## 2. The document (format 1, every value invented)

```json
{"format": "pandorum-fleet/1", "panel": "v3.98-p60 Beta", "at": 1797770000,
 "servers": [
  {"id": "slot1", "label": "Server 1: example card A", "port": 1236, "state": "running", "engine": "basalt", "forwarded": true,
   "model": "Example-31B.F8-MLP-NVFP4.basalt", "ctx": 24576,
   "model_label": "Example 31B", "model_kind": "main", "family": "Gemma 4", "size": "31B"},
  {"id": "slot2", "label": "Server 2: example card A", "port": 1237, "state": "starting", "engine": "llama.cpp", "forwarded": true,
   "model": "example-12b-it.Q4_K_M.gguf", "ctx": null,
   "model_label": "Example 12B It", "model_kind": "main", "family": "Gemma 3", "size": "12B"},
  {"id": "slot3", "label": "Server 3: example card B", "port": 1238, "state": "stopped", "engine": "llama.cpp", "forwarded": false,
   "model": "", "ctx": null}
 ]}
```

- **Headers:** `Content-Type: application/json; charset=utf-8` and `Cache-Control: no-store`. No CORS headers.
- **Size:** under 64 KB. A label is cut at 80 characters, and there are at most 64 servers.
- **The servers:** in the order of PandorumLLM's server cards.
- **The brief's keys, as you defined them:**
  - `id`, `label`, `port`.
  - `state` comes from PandorumLLM's own reading of each server:
    - `running`: serving;
    - `starting`: loading, or a start in flight;
    - `error`: a failed launch, or a server that stopped answering;
    - `stopped`: otherwise.
  - `model` is the file the server runs, or will run when started, by its name alone. It is `""` when none is chosen. A
    Basalt server's model is a `.basalt` pack.
  - `ctx` is the context while it runs, and `null` otherwise.
- **Added keys** (you said unknown keys are ignored):
  - `engine`: `"llama.cpp"` or `"basalt"`. A Basalt server is another engine. It answers `/v1/models`, `/props` and
    `/slots` too, but in shapes of its own modelled on llama-server's (Basalt 0.10.0, serve/handler.py). This key lets
    Jobrunner tell which engine it is reading.
  - `forwarded`: whether that server's port is open to the Remote PC right now. This is PandorumLLM's LAN forwarding,
    the brief's optional key.
  - `model_label`, `model_kind`, `family`, `size`: what PandorumLLM has read of the model, from its own records.
    - `model_label`: the model's own name in its file (`general.name`), else its family and size. The brief allows it.
    - `model_kind`: `main`, a drafter (`draft-dflash`, `draft-mtp`, ...), or a decision model.
    - `family` and `size`: the architecture family and the file's size label.
    - They are left out for a model PandorumLLM has not read yet. A request never opens a model file.
- **Nothing private:** no folders, command lines, environment, keys, log text, machine or user names, or IP addresses. The
  labels are the owner's own, as on the server cards.

## 3. The version

PandorumLLM v3.98 Beta patch60 (`APP_RELEASE_TAG` `v3.98-beta-patch60`), built and delivered 20 Dec 2026. Its
document's `panel` key reads `"v3.98-p60 Beta"`; a later build changes that key, not the format, which stays
`pandorum-fleet/1` until a key is removed or changes meaning.

## 4. What differs from the brief, and why

- **The port:** the panel's own port, not one of its own. The owner's choice, so the list sits behind the panel's existing
  door rather than a new one. As a result its port can move if 50607 is taken at start.
- **Who can read it:** the PCs Remote Access lets in, not the Remote PC's address alone. The owner's choice: it is
  readable "as long as remote access is turned on". It holds nothing a Remote Access viewer does not already see on the
  panel's page.
- **The switch:** a switch of its own, off by default, that also needs Remote Access on. The brief recommended "on
  whenever the Remote PC forwarding is on".
- **The added keys:** `engine`, and the model's labels from PandorumLLM's model read, which the owner asked for.
