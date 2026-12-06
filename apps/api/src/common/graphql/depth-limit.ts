import {
  type FragmentDefinitionNode,
  GraphQLError,
  Kind,
  type SelectionSetNode,
  type ValidationRule,
} from 'graphql';

export function depthLimit(max: number): ValidationRule {
  return (context) => {
    const fragments = new Map<string, FragmentDefinitionNode>();
    for (const def of context.getDocument().definitions) {
      if (def.kind === Kind.FRAGMENT_DEFINITION) fragments.set(def.name.value, def);
    }

    const depthOf = (
      set: SelectionSetNode | undefined,
      depth: number,
      seen: Set<string>,
    ): number => {
      if (!set) return depth;
      let deepest = depth;
      for (const sel of set.selections) {
        let d = depth;
        if (sel.kind === Kind.FIELD) {
          if (!sel.name.value.startsWith('__')) d = depthOf(sel.selectionSet, depth + 1, seen);
        } else if (sel.kind === Kind.INLINE_FRAGMENT) {
          d = depthOf(sel.selectionSet, depth, seen);
        } else if (!seen.has(sel.name.value)) {
          const fragment = fragments.get(sel.name.value);
          d = depthOf(fragment?.selectionSet, depth, new Set(seen).add(sel.name.value));
        }
        deepest = Math.max(deepest, d);
      }
      return deepest;
    };

    return {
      OperationDefinition(node) {
        if (depthOf(node.selectionSet, 0, new Set()) > max) {
          context.reportError(
            new GraphQLError(`Query is nested too deeply (max ${max}).`, { nodes: [node] }),
          );
        }
      },
    };
  };
}
