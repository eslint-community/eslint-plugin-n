/**
 * @author Nicholas C. Zakas
 * See LICENSE file in root directory for full license.
 */

import { RuleTester } from "#test-helpers"
import rule from "../../../lib/rules/no-process-exit.js"
const ruleTester = new RuleTester()

ruleTester.run("no-process-exit", rule, {
    valid: [
        "Process.exit()",
        "var exit = process.exit;",
        "f(process.exit)",
        "const exit = 'cwd'; process[exit]()",
        "function run(exit) { process[exit]() }",
    ],

    invalid: [
        {
            code: "process['exit'](1);",
            errors: [{ messageId: "noProcessExit" }],
        },
        {
            code: "const method = 'exit'; process[method](0);",
            errors: [{ messageId: "noProcessExit" }],
        },
        {
            code: "process.exit(0);",
            errors: [
                {
                    messageId: "noProcessExit",
                },
            ],
        },
        {
            code: "process.exit(1);",
            errors: [
                {
                    messageId: "noProcessExit",
                },
            ],
        },
        {
            code: "f(process.exit(1));",
            errors: [
                {
                    messageId: "noProcessExit",
                },
            ],
        },
    ],
})
