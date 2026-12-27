import { findVariable } from "@eslint-community/eslint-utils"

/**
 * Check whether a binding may no longer refer to its original value, because it
 * was reassigned or one of its properties was changed.
 * @param {import('estree').Node} node
 * @param {import('eslint').SourceCode} sourceCode
 * @param {Set<import('eslint').Scope.Variable>} [seen]
 * @returns {boolean}
 */
export function isModified(node, sourceCode, seen = new Set()) {
    if (node.type === "MemberExpression") {
        return isModified(node.object, sourceCode, seen)
    }
    if (node.type !== "Identifier") return false
    const variable = findVariable(sourceCode.getScope(node), node)
    if (!variable || seen.has(variable)) return false
    seen.add(variable)
    for (const reference of variable.references) {
        if (reference.isWrite() && !reference.init) return true
        let target = /** @type {import('eslint').Rule.Node} */ (
            reference.identifier
        )
        let parent = target.parent
        while (
            parent?.type === "MemberExpression" &&
            parent.object === target
        ) {
            target = parent
            parent = target.parent
        }
        if (
            (parent?.type === "AssignmentExpression" &&
                parent.left === target) ||
            parent?.type === "UpdateExpression" ||
            (parent?.type === "UnaryExpression" && parent.operator === "delete")
        )
            return true
        // A writable alias can mutate the same object via its properties.
        if (
            parent?.type === "VariableDeclarator" &&
            parent.init === target &&
            parent.id.type === "Identifier" &&
            isModified(parent.id, sourceCode, seen)
        )
            return true
    }
    return variable.defs.some(
        definition =>
            definition.type === "Variable" &&
            definition.node.init != null &&
            isModified(definition.node.init, sourceCode, seen)
    )
}
