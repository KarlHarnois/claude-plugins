def added_lines:
  reduce .lines[] as $line (
    {number: .newStart, added: []};
    if $line | startswith("+") then .added += [.number] | .number += 1
    elif $line | startswith(" ") then .number += 1
    else . end
  ) | .added[];

.tool_response
| if .type == "create" then range(1; (.content | split("\n") | length) + 1)
  else .structuredPatch[] | added_lines end
