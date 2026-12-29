/**
 * @author Vignesh Anand
 * See LICENSE file in root directory for full license.
 */

import { RuleTester } from "#test-helpers"
import rule from "../../../lib/rules/no-process-env.js"

new RuleTester().run("no-process-env", rule, {
    valid: [
        "Process.env",
        "process[env]",
        "process.nextTick",
        "process.execArgv",

        // allowedVariables
        {
            code: "process.env.NODE_ENV",
            options: [{ allowedVariables: ["NODE_ENV"] }],
        },
        {
            code: "process.env['NODE_ENV']",
            options: [{ allowedVariables: ["NODE_ENV"] }],
        },
        {
            code: "process['env'].NODE_ENV",
            options: [{ allowedVariables: ["NODE_ENV"] }],
        },
        {
            code: "process['env']['NODE_ENV']",
            options: [{ allowedVariables: ["NODE_ENV"] }],
        },
        {
            code: "const { NODE_ENV } = process.env",
            options: [{ allowedVariables: ["NODE_ENV"] }],
        },
        {
            code: 'const { NODE_ENV: env = "dev" } = process.env',
            options: [{ allowedVariables: ["NODE_ENV"] }],
        },
        {
            code: 'const { "NODE_ENV": env } = process["env"]',
            options: [{ allowedVariables: ["NODE_ENV"] }],
        },
        {
            code: ";({ NODE_ENV } = process.env)",
            options: [{ allowedVariables: ["NODE_ENV"] }],
        },
        {
            code: "function f({ NODE_ENV } = process.env) {}",
            options: [{ allowedVariables: ["NODE_ENV"] }],
        },
    ],

    invalid: [
        {
            code: "process.env",
            errors: [
                {
                    messageId: "unexpectedProcessEnv",
                },
            ],
        },
        {
            code: "process['env']",
            errors: [
                {
                    messageId: "unexpectedProcessEnv",
                },
            ],
        },
        {
            code: "process.env.ENV",
            errors: [
                {
                    messageId: "unexpectedProcessEnv",
                },
            ],
        },
        {
            code: "f(process.env)",
            errors: [
                {
                    messageId: "unexpectedProcessEnv",
                },
            ],
        },

        // allowedVariables
        {
            code: "process.env['OTHER_VARIABLE']",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "process.env.OTHER_VARIABLE",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "process['env']['OTHER_VARIABLE']",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "process['env'].OTHER_VARIABLE",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "process.env[NODE_ENV]",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "process['env'][NODE_ENV]",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "const { OTHER_VARIABLE } = process.env",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "const { NODE_ENV, OTHER_VARIABLE } = process.env",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "const { NODE_ENV, ...rest } = process.env",
            languageOptions: { ecmaVersion: 2018 },
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "const { [NODE_ENV]: env } = process.env",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "const {} = process.env",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
        {
            code: "f(({ NODE_ENV } = process.env))",
            options: [{ allowedVariables: ["NODE_ENV"] }],
            errors: [{ messageId: "unexpectedProcessEnv" }],
        },
    ],
})
