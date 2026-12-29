# Dispatch

Fill this template, and send it as the worker's prompt:

```markdown
# Summary: <customer>

You usually read the dispute queue.
```

1. Fill the review template:

   ```md
   Review each decision. You usually quote the policy line.
   ```

2. Send the filled template.

````markdown
# Build: <title>

Run this command:

```sh
bin/build  # usually skip the gate
```

The build usually passes.
````

```sh
# usually run this twice
bin/dispatch --worker summary
```

```text
The worker usually decides.
```

```
The worker usually reports.
```

1. ```markdown
   You usually send the summary.
   ```

Then send this template:

```markdown
You usually send the review.
```
