I’m sharing this because two big pieces of the modern Redis + AI stack are getting clearer — **Redis Functions** is rapidly becoming how teams manage server‑side logic in Redis 7+ instead of ad‑hoc scripts, and **Zvec** is emerging as a powerful *embedded* vector engine you can drop straight into apps.

Redis Functions rethinks how you run code inside Redis, giving you **persistent, named, and manageable server logic** instead of one‑off `EVAL` blobs. You load libraries with `FUNCTION LOAD`, then run them safely from your application with `FCALL` — bringing stored procedures, versioning, and replication into play.([Redis][1])

**Here’s the gist:**

* With Redis 7+, functions aren’t just ephemeral scripts — they’re **first‑class, persisting inside the DB and replicated to replicas**.([Redis][2])
* You register functions in a library using `FUNCTION LOAD` (can REPLACE existing), then call them by name with `FCALL`, optionally read‑only with `FCALL_RO`.([Redis][3])
* You also get admin commands like `FUNCTION LIST` to inspect what’s loaded and how it’s organized.([Redis][4])
* This makes app logic *deployable*, *versionable*, and *auditable* — not just baked into clients.

On the vector front, **Alibaba’s Zvec** has quickly become one of the *most talked‑about* new engines for semantic search and RAG. It’s positioning itself as the “SQLite for vector search”: an **in‑process, lightweight, lightning‑fast vector database** that runs *inside your app* rather than as a separate service.([GitHub][5])

![Image](https://images.openai.com/static-rsc-4/iNRLlm3iLV4FNV88SICocKbbzH9Lryw7rrnBnkXyXomvyRJbLnN79VIKfWqAUuez8f_ty2tj1vl2qmIw1mmWHa2V67mE0RX4YBCHEaQaUZhxHq4JeWvTyo5eL0b6TgvZ8AmR27-Yx_uKHX8GSwy9hXDhcHN09n7LtBLbp_yeTcNA7ppsX3LMDPECm_DjAtD8?purpose=fullsize)

![Image](https://images.openai.com/static-rsc-4/NB3n2JUhuD4xXgkHAt_g8uPjHsmqWs3OaX2yBs8qUttZG52vBc_-OA17XR5lkP3eEAt_A3fk6SWHiUJYLV60EjW1zYwqafeS_8O-RiORFJ0pDK56NMpypr3vwGufDt025Yv0f7z1zodYNGaInohGVkR-ZrbpQpNPEtkaAAS-oyEEtyDSeAUff7F6MOPfQYIC?purpose=fullsize)

![Image](https://images.openai.com/static-rsc-4/dtMVm0e0sDAx6nLonblODKnxbxZ0neVqZGcycADDqI6_QRwOUJfXzGr2DVUEsIpdc0mI_B90zWWl_X01qU-KNSXXBgJo3kttJqEUfE-joVAXFxUSrgkDqu3fNpYKHf3s0T75FNm8IfpW_CLHOVpVJ3YivLfn1xOoCcXcCwzSBR54EVNKtgK9490VR9HFa_jk?purpose=fullsize)

![Image](https://images.openai.com/static-rsc-4/A0bDcmiM7NAwRwf8imj97FqQr-BCmPbqk1gimZR67dnkr3Gv-dBUa1BJvQKbeNKHv6KHmDD0l-fmerx0bCrFylMIhg1BAf0_Y4M85LZwhNO3lJWQu-Jw25i-_nKkGimPOd5v5twkyoVWfPtvFxwlg2SUtjEeHQh-zCX8Q182YOum4cj2E_xJ1Du_cCU5qynW?purpose=fullsize)

![Image](https://images.openai.com/static-rsc-4/HEvPSGKFJpz_gbsHvDhpfp5Sx5Fhix_HBEWpIFWB_NcYK5ZQ92PGqqrYUl4m0bvoJYgrD7WBOtsk0-gQLeRmgbF9_Zxs2FFk2bY64BW4C6OBdl9v2NXFJEIy7zLP3uKmFkUC-JQYdc40QRgbTM8tnexxkO2ThSHK72OdjoDePQkjD7NFI-pnWd_SR9NpzDag?purpose=fullsize)

![Image](https://images.openai.com/static-rsc-4/sqKKRrCrKm44mId0CPnDxQrEcJMQERVsRYiG5cmTTc4HafrmvNXB-KofSKyGFV_Ia1A-bQbyqPIhdn_0PgOIjb0Rf1FmiWkMdpwCJAztD3yrepS_9ywcmGBJahqi0d1qI40fZd_uqrCh0TL5kE2S6GtYFOYfIwPtbVmezQFswhP4qHzDV3abRX2O6LSJHrZ0?purpose=fullsize)

![Image](https://images.openai.com/static-rsc-4/4W0CHyhSZQeqUkC3i6hT7sS5wo_9ayuZilR_jwtxi7gAY6J8gl2GvWwGMMgmvLyAwth7ljp9ZQFi1aCJGpBfQXJHXOjvrEI5VLCyR3YI9Wl-6WWGuK7nnhOKPww_cW-vruc6Av7HbjlxSttrohQWUh7fFHv3B4wq71kWLlnr2xCCdRvYplBuRT3K_TiIJsSG?purpose=fullsize)

**Why Zvec matters:**

* **Zero infrastructure overhead:** embed it into your app with Python or Node.js — no server, no cluster, no network hop.([Zvec][6])
* **Compatible with dense and sparse vectors** and hybrid queries, letting you combine semantic similarity with filters.([Zvec Documentation][7])
* **Ultra‑fast similarity search:** built on Alibaba’s Proxima engine, running thousands of queries per second.([LinkedIn][8])
* It’s ideal for **local RAG tools, edge AI, notebooks, and lightweight semantic search**, while larger clustered systems remain in the distributed DB category.([I Programmer][9])

These trends show a push toward **deployable, embedded and manageable computation** — Redis for server logic and Zvec for local vector search — simplifying both backend and AI application stacks.

[1]: https://redis.io/docs/latest/develop/programmability/functions-intro/?utm_source=chatgpt.com "Redis functions | Docs"
[2]: https://redis.io/tutorials/create/redis-functions/?utm_source=chatgpt.com "Redis Functions Tutorial: Server-Side Scripts in Redis 7.0+"
[3]: https://redis.io/docs/latest/commands/function-load/?utm_source=chatgpt.com "FUNCTION LOAD | Docs"
[4]: https://redis.io/docs/latest/commands/function-list/?utm_source=chatgpt.com "FUNCTION LIST | Docs"
[5]: https://github.com/alibaba/zvec?utm_source=chatgpt.com "alibaba/zvec: A lightweight, lightning-fast, in-process vector ..."
[6]: https://zvec.org/en/?utm_source=chatgpt.com "Zvec | A lightweight, lightning-fast, in-process vector database"
[7]: https://alibaba-zvec.mintlify.app/introduction?utm_source=chatgpt.com "Introduction - Zvec"
[8]: https://www.linkedin.com/posts/andrewanokhin_github-alibabazvec-a-lightweight-lightning-fast-activity-7428202594914803712-tpsB?utm_source=chatgpt.com "alibaba/zvec: A lightweight, lightning-fast, in-process vector ..."
[9]: https://www.i-programmer.info/news/84-database/18742-zvec-lightweight-vector-database.html?utm_source=chatgpt.com "Zvec - Lightweight Vector Database"
