# The sweep

Every push of this branch is swept first for privacy and security - the notes and the code alike. `agents/sweep.py`
reads every text file and reports:

- **secrets:** API keys and tokens (Hugging Face, GitHub, OpenAI, Anthropic, AWS, Slack), private keys, passwords;
- **personal paths and addresses:** Windows user folders, Linux home and temp folders, LAN addresses, MAC addresses,
  e-mail addresses, GPU UUIDs;
- **account links and ids:** claude.ai / claude.com chat, project and artifact links, any UUID, Discord invites and tags;
- **chat words** that only a verbatim quote of a conversation would bring;
- **the private list:** names, PC names and other terms that must never appear. It is kept off this repository; its
  terms are reported by number, never printed.

```
python agents/sweep.py --private <private list>
```

The only addresses let through are no one's: the panel's own placeholders (192.168.1.10, 192.168.1.20) and the
address it opens a socket towards to learn its own LAN address (10.255.255.255) - listed in `sweep.py` as `EXAMPLES`.

Exit 0 is the only state that may be pushed. 1: findings - each is fixed in the text, never allow-listed. 2: no private
list - not swept.

What the sweep cannot judge is the writer's job, before it runs:
- the owner's requests are paraphrased, not quoted;
- other people (community members, uploaders, users in screenshots) are not named;
- the models the owner runs are described by family and size, not by their uploaders' names;
- nothing from play logs, ever;
- internal workspace paths stay out - they mean nothing to another agent.
