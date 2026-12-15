import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { createAdminFormSchema, editAdminFormSchema } from "./admin.validation"
import { strongPasswordSchema } from "./auth.validation"
import { createDoctorFormZodSchema } from "./doctor.validation"
import { PHONE_PATTERN, PROFILE_LIMITS } from "./profile.validation"

/*
 * The API checks the same rules again. contracts/validation-rules.json lists samples both sides
 * must accept or refuse, so a rule changed on one side only fails a test.
 */

type Sample = string | { repeat: string; times: number }
interface Rule { accept: Sample[]; reject: Sample[] }
const contractPath = path.resolve(__dirname, "../../contracts/validation-rules.json")
const contract = JSON.parse(fs.readFileSync(contractPath, "utf8")) as { rules: Record<string, Rule> }
const text = (sample: Sample) => (typeof sample === "string" ? sample : sample.repeat.repeat(sample.times))

type Check = (value: string) => boolean
const zod = (schema: { safeParse: (value: unknown) => { success: boolean } }): Check => (value) => schema.safeParse(value).success
const doctor = createDoctorFormZodSchema.shape
const admin = createAdminFormSchema.shape
const edit = editAdminFormSchema.shape
const optional = (check: Check): Check => (value) => value === "" || check(value)

/** Every website rule that has a twin in the API. Optional fields are checked with a value present. */
const RULES: Record<string, Check[]> = {
  password: [zod(strongPasswordSchema)],
  accountName: [zod(doctor.name), zod(admin.name)],
  editAdminName: [zod(edit.name)],
  accountContact: [zod(doctor.contactNumber), zod(admin.contactNumber), zod(edit.contactNumber)],
  doctorAddress: [zod(doctor.address)],
  doctorDetail: [zod(doctor.qualification), zod(doctor.currentWorkingPlace), zod(doctor.designation)],
  // The profile form checks these by hand (see ProfileDetailsForm).
  profileName: [(value) => value.trim().length >= PROFILE_LIMITS.nameMin && value.trim().length <= PROFILE_LIMITS.nameMax],
  profilePhone: [optional((value) => PHONE_PATTERN.test(value.trim()))],
  profileAddress: [(value) => value.trim().length <= PROFILE_LIMITS.addressMax],
}

describe("website form rules match the shared contract", () => {
  it("covers every rule in the contract", () => {
    expect(Object.keys(RULES).sort()).toEqual(Object.keys(contract.rules).sort())
  })

  for (const [name, rule] of Object.entries(contract.rules)) {
    it(name, () => {
      for (const check of RULES[name] ?? []) {
        for (const sample of rule.accept) expect(check(text(sample)), `${name} should accept "${text(sample)}"`).toBe(true)
        for (const sample of rule.reject) expect(check(text(sample)), `${name} should refuse "${text(sample)}"`).toBe(false)
      }
    })
  }

  // Both projects keep a copy; when they sit side by side (local checkout), they must be identical.
  const apiCopy = path.resolve(__dirname, "../../../L2B6-Backend-PH-Healthcare-Management-System/contracts/validation-rules.json")
  it.skipIf(!fs.existsSync(apiCopy))("is the same file as the API's copy", () => {
    expect(fs.readFileSync(apiCopy, "utf8").replace(/\r\n/g, "\n")).toBe(fs.readFileSync(contractPath, "utf8").replace(/\r\n/g, "\n"))
  })
})
