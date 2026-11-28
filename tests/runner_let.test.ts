import { parse } from "../src/abparser/abparser";
import lex from "../src/lexer";
import run from "../src/runner";

// Runs ABLang source and returns what it printed, plus the final variables.
function runSource(source: string): { output: string[]; env: Map<string, any> } {
    const output: string[] = [];
    const spy = jest.spyOn(console, "log").mockImplementation((v) => {
        output.push(String(v));
    });
    const env = new Map<string, any>();
    try {
        run(parse(lex(source)), env);
    } finally {
        spy.mockRestore();
    }
    return { output, env };
}

describe("Runner: let statements", () => {
    it("Should store a number", () => {
        expect(runSource("let i = 5").env.get("i")).toBe(5);
    });

    it("Should store a string", () => {
        expect(runSource('let s = "hi"').env.get("s")).toBe("hi");
    });

    it("Should evaluate complex expressions dynamically", () => {
        const { env } = runSource("let x = (1 + 2) * 3 - 8 / 2");
        expect(env.get("x")).toBe(5);
    });

    it("Should respect operator precedence and parentheses", () => {
        const { env } = runSource(
`let x = 2 + 3 * 4
let y = (2 + 3) * 4
let z = 10 / 2 + 3
`
        );
        expect(env.get("x")).toBe(14);
        expect(env.get("y")).toBe(20);
        expect(env.get("z")).toBe(8);
    });

    it("Should evaluate same-precedence operators left to right", () => {
        const { env } = runSource(
`let x = 8 - 3 - 2
let y = 20 / 5 / 2
`
        );
        expect(env.get("x")).toBe(3);
        expect(env.get("y")).toBe(2);
    });

    it("Should resolve variables recursively inside nested expressions", () => {
        const { env } = runSource(
`let x = 4
let y = x + 2
let x = x * 2
let z = (x + y) / 2
`
        );
        expect(env.get("x")).toBe(8);
        expect(env.get("y")).toBe(6);
        expect(env.get("z")).toBe(7);
    });

    it("Should support boolean expressions built from arithmetic and comparisons", () => {
        const { output } = runSource(
`let x = 5
let y = 2
print x * y > 8
print (x - y) == 3
print (x + y) != 7
`
        );
        expect(output).toEqual(["True", "True", "False"]);
    });

    it("Should store comparison results", () => {
        expect(runSource("let b = 1 + 1 == 2").env.get("b")).toBe(true);
    });

    it("Should read variables in later expressions", () => {
        const { env } = runSource(
`let a = 2
let b = a * 3
let c = (a + b) * a
`
        );
        expect(env.get("b")).toBe(6);
        expect(env.get("c")).toBe(16);
    });

    it("Should print variables", () => {
        const { output } = runSource(
`let a = 4
print a + 1
print a
`
        );
        expect(output).toEqual(["5", "4"]);
    });

    it("Should allow reassigning a variable", () => {
        const { env } = runSource(
`let a = 1
let a = a + 1
`
        );
        expect(env.get("a")).toBe(2);
    });

    it("Should use variables in if conditions", () => {
        const { output } = runSource(
`let a = 3
if a > 2:
    print "big"
if a > 5:
    print "huge"
`
        );
        expect(output).toEqual(["big"]);
    });

    it("Should resolve outer variables inside if blocks", () => {
        const { env } = runSource(
`let a = 1
if a == 1:
    let b = a + 1
`
        );
        expect(env.get("a")).toBe(1);
        expect(env.has("b")).toBe(false);
    });

    it("Should keep block-local variables isolated from the outer scope", () => {
        const { env } = runSource(
`let a = 1
if a == 1:
    let a = 10
    let b = a + 1
`
        );
        expect(env.get("a")).toBe(1);
        expect(env.has("b")).toBe(false);
    });

    it("Should allow nested if blocks to read outer values", () => {
        const { env, output } = runSource(
`let a = 2
if a > 1:
    if a == 2:
        print a + 3
`
        );
        expect(output).toEqual(["5"]);
        expect(env.get("a")).toBe(2);
    });

    it("Should keep nested block shadowing local to the inner block", () => {
        const { env, output } = runSource(
`let a = 1
if a == 1:
    let a = 10
    if a > 5:
        print a
`
        );
        expect(output).toEqual(["10"]);
        expect(env.get("a")).toBe(1);
    });

    it("Should not leak inner-scope variables to outer scope after nested blocks", () => {
        const { env } = runSource(
`let a = 1
if a == 1:
    let x = 99
    if True:
        let y = x + 1
`
        );
        expect(env.get("a")).toBe(1);
        expect(env.has("x")).toBe(false);
        expect(env.has("y")).toBe(false);
    });

    it("Should allow the same name in nested scopes without changing the outer value", () => {
        const { env, output } = runSource(
`let a = 1
if True:
    let a = 2
    if True:
        let a = 3
        print a
    print a
print a
`
        );
        expect(output).toEqual(["3", "2", "1"]);
        expect(env.get("a")).toBe(1);
    });

    it("Should allow the same name in sister scopes", () => {
        const { env, output } = runSource(
`let a = 0
if True:
    let a = 1
    print a
if True:
    let a = 2
    print a
print a
`
        );
        expect(output).toEqual(["1", "2", "0"]);
        expect(env.get("a")).toBe(0);
    });

    it("Should not let a sister scope read a variable defined in another sister scope", () => {
        expect(() =>
            runSource(
`if True:
    let a = 1
if True:
    print a`)
        ).toThrow(/Undefined variable/);
    });

    it("Should resolve a sister-scope initializer from the outer scope, not the other sister", () => {
        const { output } = runSource(
`let a = 5
if True:
    let a = 1
if True:
    let a = a + 2
    print a
`
        );
        expect(output).toEqual(["7"]);
    });

    it("Should not run assignments in a false if block", () => {
        const { env } = runSource(
`let a = 1
if a == 2:
    let b = 5
`);
        expect(env.has("b")).toBe(false);
    });

    it("Should throw a runtime error for undefined variables", () => {
        expect(() => runSource("print missing")).toThrow(/Undefined variable/);
        expect(() => runSource("let a = missing + 1")).toThrow(/Undefined variable/);
    });

    it("Should throw on division by zero in an assignment", () => {
        expect(() => runSource("let a = 1 / 0")).toThrow(/Division by zero/);
    });

    it("Should not mutate the AST when evaluating", () => {
        const ast = parse(lex(
`let a = 1
let b = a + 1
`
        ));
        const first = new Map<string, any>();
        const second = new Map<string, any>();
        run(ast, first);
        run(ast, second);
        expect(second.get("b")).toBe(2);
    });
});
