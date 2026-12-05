---
title: "What syncing a legacy AS400 ERP into WooCommerce taught me"
description: "An hourly, unattended sync for thousands of SKUs: the four things that broke in production and the patterns that fixed them."
date: 2026-12-03
tags: [Python, Automation, APIs]
---

A tyre retailer kept its catalogue in an **AS400 ERP** and sold online through **WooCommerce**. Getting products from one into the other was a manual import. It didn't scale across thousands of SKUs, and the shop quietly drifted out of date without anyone noticing.

The goal: an engine that runs every hour, unattended, and keeps the store matching the ERP.

## The pipeline

The design was straightforward on paper:

1. **Ingest** the ERP's export over FTP.
2. **Parse** its 26 columns into clean records.
3. **Match** each record to a product by SKU.
4. **Diff** against what's live, deciding *create*, *update* or *skip*.
5. **Write** only the changes through the WooCommerce REST API.

Cron runs it hourly. Then production happened.

## What broke

### 1. The sync didn't fit in its window

Making one REST call per product, one after another, meant a full run took longer than the hour it had. Runs started overlapping.

### 2. The API pushed back

Speeding things up by firing requests faster earned a wall of **HTTP 429 Too Many Requests** responses.

### 3. Duplicate SKUs

Retries and partial failures created duplicate products, the worst kind of bug for a shop because customers see it.

### 4. Crashes meant starting over

If a run died halfway through, the next one had no idea what had already been done.

## What fixed it

**Batching and a thread pool.** WooCommerce accepts batched writes, so instead of one request per product, the engine groups changes and sends batches in parallel from a small thread pool. Fewer, bigger requests, several at a time.

**Retry with exponential backoff.** When the API says "slow down", the right answer is to wait, and to wait longer each time it repeats. A simplified version of the pattern:

```python title="retry.py"
import random
import time

def with_backoff(request, retries=5, base=1.0):
    for attempt in range(retries):
        response = request()
        if response.status_code != 429:
            return response
        # 1s, 2s, 4s, 8s… plus jitter so parallel workers don't retry in lockstep
        time.sleep(base * 2 ** attempt + random.uniform(0, 0.5))
    raise RuntimeError("Gave up after repeated rate limiting")
```

**De-duplicate before every write.** The engine checks what already exists before creating anything, so a retried or repeated run can't create a second copy. In other words, every write is **idempotent**.

**A resumable state file.** After each successful batch, the engine records an MD5 hash of what it wrote. A crashed run picks up where it stopped, and unchanged products are skipped cheaply.

## The takeaways

- **Assume every external API will rate-limit you.** Build backoff in from day one.
- **Make writes idempotent.** If running something twice can do damage, it eventually will.
- **Unattended jobs need memory.** A small state file turns "start over" into "carry on".
- **Diff before you write.** Most hours, most products haven't changed; the fastest request is the one you skip.

The result replaced manual catalogue updates with an hourly job that nobody has to think about, and earned a 5-star rating from the client.
