/**
 * @author Vignesh Anand
 * See LICENSE file in root directory for full license.
 */

//------------------------------------------------------------------------------
// Rule Definition
//------------------------------------------------------------------------------

const querySelector = [
    `MemberExpression`,
    `[computed!=true]`,
    `[object.name="process"]`,
    `[property.name="env"]`,
    `,`,
    `MemberExpression`,
    `[computed=true]`,
    `[object.name="process"]`,
    `[property.value="env"]`,
]

/**
 * @param {unknown} node  [description]
 * @returns {node is import('estree').MemberExpression}
 */
function isMemberExpresion(node) {
    return (
        node != null &&
        typeof node === "object" &&
        "type" in node &&
        node.type === "MemberExpression"
    )
}

/**
 * Checks whether an object pattern only reads allowed variables,
 * as in `const { NODE_ENV } = process.env`.
 *
 * @param {import('estree').Node} node The parent of `process.env`.
 * @param {string[]} allowedVariables The allowed variable names.
 * @returns {boolean}
 */
function readsOnlyAllowed(node, allowedVariables) {
    const pattern =
        (node.type === "VariableDeclarator" && node.id) ||
        (node.type === "AssignmentPattern" && node.left) ||
        // An assignment returns the whole object, so its result must be unused
        (node.type === "AssignmentExpression" &&
            "parent" in node &&
            /** @type {import('estree').Node} */ (node.parent).type ===
                "ExpressionStatement" &&
            node.left)

    return (
        pattern !== false &&
        pattern.type === "ObjectPattern" &&
        pattern.properties.length > 0 &&
        pattern.properties.every(property => {
            if (property.type !== "Property") {
                return false // a rest element reads every other variable
            }
            const { key, computed } = property
            const name =
                key.type === "Literal"
                    ? key.value
                    : !computed && key.type === "Identifier" && key.name
            return typeof name === "string" && allowedVariables.includes(name)
        })
    )
}

/**
 * @typedef {[
 *   {
 *     allowedVariables?: string[]
 *   }?
 * ]} RuleOptions
 */
/** @type {import('./rule-module.js').RuleModule<{RuleOptions: RuleOptions}>} */
export default {
    meta: {
        type: "suggestion",
        docs: {
            description: "disallow the use of `process.env`",
            recommended: false,
            url: "https://github.com/eslint-community/eslint-plugin-n/blob/HEAD/docs/rules/no-process-env.md",
        },
        fixable: void 0,
        schema: [
            {
                type: "object",
                properties: {
                    allowedVariables: {
                        type: "array",
                        items: { type: "string" },
                    },
                },
                additionalProperties: false,
            },
        ],
        messages: {
            unexpectedProcessEnv: "Unexpected use of process.env.",
        },
    },
    create(context) {
        const options = context.options[0] ?? {}
        /** @type {string[]} */
        const allowedVariables = options.allowedVariables ?? []
        return {
            /** @param {import('estree').MemberExpression} node */
            [querySelector.join("")](node) {
                if (
                    "parent" in node &&
                    isMemberExpresion(node.parent) &&
                    node.parent.property != null
                ) {
                    const child = node.parent.property
                    if (
                        (child.type === "Identifier" &&
                            node.parent.computed === false &&
                            allowedVariables.includes(child.name)) ||
                        (child.type === "Literal" &&
                            typeof child.value === "string" &&
                            node.parent.computed === true &&
                            allowedVariables.includes(child.value))
                    ) {
                        return
                    }
                }
                if (
                    "parent" in node &&
                    readsOnlyAllowed(
                        /** @type {import('estree').Node} */ (node.parent),
                        allowedVariables
                    )
                ) {
                    return
                }
                context.report({ node, messageId: "unexpectedProcessEnv" })
            },
        }
    },
}
