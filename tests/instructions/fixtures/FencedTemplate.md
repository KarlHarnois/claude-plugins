# Dispatch

Fill this template, and send it as the worker's prompt:

```markdown
# Summary: <customer>

You utilize the dispute queue.
```

1. Fill the review template:

   ```md
   Review each decision. You utilize the policy line.
   ```

2. Send the filled template.

````markdown
# Build: <title>

Run this command:

```sh
bin/build  # utilize the gate
```

The build utilizes the cache.
````

```sh
# utilize this twice
bin/dispatch --worker summary
```

```text
The worker utilizes the queue.
```

```
The worker utilizes the report.
```

1. ```markdown
   You utilize the summary.
   ```

Then send this template:

```markdown
You utilize the review.
```
