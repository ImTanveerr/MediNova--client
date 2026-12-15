import { describe, expect, it } from "vitest"
import { fmt } from "./define"
import { getDictionaryFor } from "./dictionaries"

type Tree = { [key: string]: string | Tree }
const leaves = (tree: Tree, prefix = ""): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) => (typeof value === "string" ? [[prefix + key, value]] : leaves(value, `${prefix}${key}.`)))
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

const en = new Map(leaves(getDictionaryFor("en") as unknown as Tree))
const bn = new Map(leaves(getDictionaryFor("bn") as unknown as Tree))

describe("translations", () => {
  it("fills placeholders", () => {
    expect(fmt("{n} patients ahead of {name}", { n: 2, name: "you" })).toBe("2 patients ahead of you")
    expect(fmt("missing {x}", {})).toBe("missing {x}")
  })

  it("has every English text in Bangla, and none are empty", () => {
    expect([...en.keys()].filter((k) => !bn.has(k))).toEqual([])
    expect([...bn.entries()].filter(([, v]) => !v.trim()).map(([k]) => k)).toEqual([])
  })

  it("uses the same {placeholders} in both languages", () => {
    const mismatched = [...en.entries()].filter(([key, text]) => JSON.stringify(placeholders(text)) !== JSON.stringify(placeholders(bn.get(key) ?? "")))
    expect(mismatched.map(([key]) => key)).toEqual([])
  })
})
