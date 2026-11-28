# TODO

## Strings

- Support for single quote strings

## `print` statement

- Printing a bracketed expression without a space between `print` and the expression

## `let` statement

- More extensive testing for variable referencing
- Defining two variables with the same name in nested and sister scopes
- Update the documentation

## Error handling

- Handle trailing whitespace at EOL
- Handle trailing whitespace on a blank line between lines of code
- Fail gracefully at unexpected indent
- Internal error if there is an unexpected indent in the then-block

## Naming

- Remove `TOKEN_TYPES_` in the naming

## Comments

- Implement comments
- Add comments to `program.abl`

## Tests

- `simple_program.abl` should not have semicolons.
- More tests for if-statements with their own abl files.

- Add lots of tests (mainly whitespace-related)
  - Mixed `print` statements and stand-alone expressions in the then-block
  - Nested indents
  - Multiple lines in the then-block

## Organisation

- Fix the naming convention mess for node types and token types.
