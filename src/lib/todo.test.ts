import { describe, expect, it } from "vitest";
import { splitTodos } from "./todo";

describe("splitTodos", () => {
    it("leaves plain text alone", () => {
        expect(splitTodos("hello")).toEqual([{ text: "hello", todo: false }]);
    });
    it("returns nothing for empty text", () => {
        expect(splitTodos("")).toEqual([]);
    });
    it("splits a placeholder out of the middle", () => {
        expect(splitTodos("a [TODO Colin: x] b")).toEqual([
            { text: "a ", todo: false },
            { text: "[TODO Colin: x]", todo: true },
            { text: " b", todo: false },
        ]);
    });
    it("handles placeholders at both ends and back to back", () => {
        expect(splitTodos("[TODO Colin: a][TODO Colin: b]")).toEqual([
            { text: "[TODO Colin: a]", todo: true },
            { text: "[TODO Colin: b]", todo: true },
        ]);
    });
    it("does not treat other brackets as placeholders", () => {
        expect(splitTodos("[note] [TODO: x]")).toEqual([{ text: "[note] [TODO: x]", todo: false }]);
    });
});
