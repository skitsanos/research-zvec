# Terms and Concepts

## Embedding

A numeric representation of text, image, or other content. Similar meanings should produce nearby vectors.

In this project, OpenAI creates the embeddings. Zvec stores and searches them.

## Vector

An array or sparse map of numbers. Dense vectors use fixed-length arrays, such as 256 or 1536 floats. Sparse vectors store only non-zero positions.

## Dimension

The number of values in a dense vector. A collection vector field with dimension `256` can only store vectors of length `256`.

## Collection

A self-contained Zvec storage directory with a schema. Similar to a table in a relational database.

## Document

One record inside a Zvec collection. It has an `id`, scalar `fields`, and vector `vectors`.

## Scalar Field

Non-vector data attached to a document, such as `title`, `tag`, `body`, `price`, or `publish_year`.

## Vector Field

A named vector column in a collection schema, such as `embedding`.

## Vector Index

The data structure Zvec uses to search vectors efficiently.

Common choices:

- `FLAT`: exact brute-force search. Best for demos and correctness baselines.
- `HNSW`: approximate graph search. Good default candidate for production-scale low-latency search.
- `IVF`: cluster-based approximate search. Useful for large datasets with tuning.

## Metric

The distance or similarity function used to compare vectors.

Common choices:

- `COSINE`: common for normalized semantic embeddings.
- `IP`: inner product.
- `L2`: Euclidean distance.

The metric should match how the embedding model is intended to be compared.

## Top K

The number of nearest results requested from a query. `topk: 3` returns three results.

## Score

The similarity or distance score returned by Zvec. Interpret it according to the metric and index configuration. For demos, compare relative ranking first before over-interpreting raw values.

## Redis Function

A named Redis-side Lua function loaded with `FUNCTION LOAD` and invoked with `FCALL` or `FCALL_RO`. Useful for atomic logic near Redis data, but it cannot run Bun or import Zvec.

## In-Process

The database runs inside the application process. Calls are local function calls, not network requests.

This is the key Zvec property for this project.
