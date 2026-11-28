import * as path from "path";

const PROJECT_DIRECTORY = path.resolve(__dirname, "..");

export const PROGRAM_ABL_PATH = path.join(PROJECT_DIRECTORY, "tests", "program.abl");
export const ABLANG_JS_PATH = path.join(PROJECT_DIRECTORY, "dist", "ablang.js");
export const PROGRAM_ABL_EXPECTED_OUTPUT = `Hello world
14
2
4.5
7.5
11
80
True
123456789
565
heloo
False
True
False
True
False
True

True
True

True
False


Hello

Friends


This should execute.
scope ok
32.5
28.5
7
10
`;
