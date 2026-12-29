# n/process-exit-as-throw

📝 Require that `process.exit()` expressions use the same code path as `throw`.

❌ This rule is [deprecated](https://github.com/eslint-community/eslint-plugin-n/issues/604). This rule does not work with ESLint 8 or later: ESLint's `exports` map does not expose the internal code-path-analysis modules it needs to patch, and since ESLint 9 code-path analysis runs before rule visitors are called, so there is no point at which the rule can install its patch only when it is enabled.

<!-- end auto-generated rule header -->

## 📖 Rule Details

> [!WARNING]
> This rule is deprecated and does not work with ESLint 8 or later. It relied on patching ESLint's internal code-path-analysis modules, which ESLint's `exports` map no longer exposes, and since ESLint 9 code-path analysis runs before rule visitors are called, so the rule cannot install its patch only when it is enabled. It has been removed from the recommended configs. See [#604](https://github.com/eslint-community/eslint-plugin-n/issues/604).

```js
function foo(a) {
    if (a) {
        return new Bar();
    } else {
        process.exit(1);
    }
}
```

ESLint does not mark code after `process.exit()` calls as unreachable like it does with `throw` and `return` expressions, meaning rules like [consistent-return] will still warn.

This rule overrides the default code path analyzer so that code after `process.exit()` calls are marked as unreachable, meaning code like the above will not trigger warnings.

This rule itself never warn code.

## 📚 Related Rules

- [consistent-return]
- [no-fallthrough]
- [no-unreachable]

[consistent-return]: https://eslint.org/docs/latest/rules/consistent-return
[no-fallthrough]: https://eslint.org/docs/latest/rules/no-fallthrough
[no-unreachable]: https://eslint.org/docs/latest/rules/no-unreachable

## 🔎 Implementation

- [Rule source](../../lib/rules/process-exit-as-throw.js)
- [Test source](../../tests/lib/rules/process-exit-as-throw.js)
